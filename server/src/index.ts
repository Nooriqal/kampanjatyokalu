import express from 'express'
import cors from 'cors'

type Kampanja = {
  id: number
  nimi: string
  tuote: string
  hintaSentteina: number
  alennus: number
  alku: string
  loppu: string
  lisatiedot: string
  era: number
  myyty: number
  hyvaksytty: boolean
}

type KampanjaSyote = {
  nimi?: string
  tuote?: string
  hintaSentteina?: number
  alennus?: number
  alku?: string
  loppu?: string
  lisatiedot?: string
  era?: number
}

let kampanjat: Kampanja[] = [
  {
    id: 1,
    nimi: 'Joulukampanja',
    tuote: 'Fazerin sininen 200 g',
    hintaSentteina: 349,
    alennus: 20,
    alku: '2026-12-01',
    loppu: '2026-12-24',
    lisatiedot: 'Hyllynpäätyesittely. Mainos asiakaslehdessä viikolla 49.',
    era: 500,
    myyty: 320,
    hyvaksytty: true,
  },
  {
    id: 2,
    nimi: 'Tammikuun ale',
    tuote: 'Valio Oltermanni 900 g',
    hintaSentteina: 1299,
    alennus: 15,
    alku: '2026-12-27',
    loppu: '2027-01-15',
    lisatiedot: 'Toimittaja vahvistaa toimitusmäärän viikolla 51.',
    era: 300,
    myyty: 0,
    hyvaksytty: false,
  },
]

let seuraavaId = 3

function tarkista(syote: KampanjaSyote): string {
  const { nimi, tuote, hintaSentteina, alennus, alku, loppu, era } = syote
  if (
    !nimi ||
    !tuote ||
    hintaSentteina === undefined ||
    alennus === undefined ||
    !alku ||
    !loppu ||
    era === undefined
  ) {
    return 'Täytä kaikki pakolliset kentät.'
  }
  if (typeof hintaSentteina !== 'number' || !Number.isInteger(hintaSentteina) || hintaSentteina < 1) {
    return 'Hinnan pitää olla yli 0 €.'
  }
  if (typeof alennus !== 'number' || alennus < 1 || alennus > 100) {
    return 'Alennuksen pitää olla 1–100 %.'
  }
  if (typeof era !== 'number' || !Number.isInteger(era) || era < 1) {
    return 'Kampanjaerän pitää olla vähintään 1 kpl.'
  }
  if (loppu < alku) {
    return 'Päättymispäivä ei voi olla ennen alkamispäivää.'
  }
  return ''
}

const app = express()
app.use(cors())
app.use(express.json())

// Hae kaikki kampanjat
app.get('/api/kampanjat', (_req, res) => {
  res.json(kampanjat)
})

// Hae yksi kampanja
app.get('/api/kampanjat/:id', (req, res) => {
  const kampanja = kampanjat.find((k) => k.id === Number(req.params.id))
  if (!kampanja) {
    res.status(404).json({ virhe: 'Kampanjaa ei löytynyt.' })
    return
  }
  res.json(kampanja)
})

// Lisää kampanja
app.post('/api/kampanjat', (req, res) => {
  const syote: KampanjaSyote = req.body
  const virhe = tarkista(syote)
  if (virhe) {
    res.status(400).json({ virhe })
    return
  }

  const uusi: Kampanja = {
    id: seuraavaId++,
    nimi: syote.nimi!.trim(),
    tuote: syote.tuote!.trim(),
    hintaSentteina: syote.hintaSentteina!,
    alennus: syote.alennus!,
    alku: syote.alku!,
    loppu: syote.loppu!,
    lisatiedot: (syote.lisatiedot ?? '').trim().slice(0, 300),
    era: syote.era!,
    myyty: 0,
    hyvaksytty: false,
  }
  kampanjat.push(uusi)
  res.status(201).json(uusi)
})

// Muokkaa kampanjaa
app.put('/api/kampanjat/:id', (req, res) => {
  const id = Number(req.params.id)
  const vanha = kampanjat.find((k) => k.id === id)
  if (!vanha) {
    res.status(404).json({ virhe: 'Kampanjaa ei löytynyt.' })
    return
  }

  const syote: KampanjaSyote = req.body
  const virhe = tarkista(syote)
  if (virhe) {
    res.status(400).json({ virhe })
    return
  }
  if (syote.era! < vanha.myyty) {
    res.status(400).json({
      virhe: `Kampanjaerä ei voi olla pienempi kuin jo myyty määrä (${vanha.myyty} kpl).`,
    })
    return
  }

  const paivitetty: Kampanja = {
    ...vanha,
    nimi: syote.nimi!.trim(),
    tuote: syote.tuote!.trim(),
    hintaSentteina: syote.hintaSentteina!,
    alennus: syote.alennus!,
    alku: syote.alku!,
    loppu: syote.loppu!,
    lisatiedot: (syote.lisatiedot ?? '').trim().slice(0, 300),
    era: syote.era!,
    hyvaksytty: false,
  }
  kampanjat = kampanjat.map((k) => (k.id === id ? paivitetty : k))
  res.json(paivitetty)
})

// Hyväksy kampanja
app.patch('/api/kampanjat/:id/hyvaksy', (req, res) => {
  const kampanja = kampanjat.find((k) => k.id === Number(req.params.id))
  if (!kampanja) {
    res.status(404).json({ virhe: 'Kampanjaa ei löytynyt.' })
    return
  }
  kampanja.hyvaksytty = true
  res.json(kampanja)
})

// Kirjaa myyntiä
app.patch('/api/kampanjat/:id/myynti', (req, res) => {
  const kampanja = kampanjat.find((k) => k.id === Number(req.params.id))
  if (!kampanja) {
    res.status(404).json({ virhe: 'Kampanjaa ei löytynyt.' })
    return
  }

  const maara = req.body.maara
  if (typeof maara !== 'number' || !Number.isInteger(maara) || maara < 1) {
    res.status(400).json({ virhe: 'Anna myyty määrä (vähintään 1 kpl).' })
    return
  }

  const jaljella = kampanja.era - kampanja.myyty
  if (maara > jaljella) {
    res.status(400).json({ virhe: `Erässä on jäljellä vain ${jaljella} kpl.` })
    return
  }

  kampanja.myyty += maara
  res.json(kampanja)
})

// Poista kampanja
app.delete('/api/kampanjat/:id', (req, res) => {
  const id = Number(req.params.id)
  if (!kampanjat.some((k) => k.id === id)) {
    res.status(404).json({ virhe: 'Kampanjaa ei löytynyt.' })
    return
  }
  kampanjat = kampanjat.filter((k) => k.id !== id)
  res.status(204).end()
})

const PORTTI = 3001

app.listen(PORTTI, () => {
  console.log(`Palvelin käynnissä: http://localhost:${PORTTI}`)
})