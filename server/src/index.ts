import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import pg from 'pg'

const { Pool, types } = pg

// PostgreSQL palauttaa DATE-sarakkeet oletuksena Date-olioina.
// Tämä pitää ne tekstinä muodossa 2026-12-01.
types.setTypeParser(1082, (arvo) => arvo)

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL puuttuu .env-tiedostosta.')
  process.exit(1)
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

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

// Tietokannassa sarake on hinta_sentteina, koodissa hintaSentteina
const SARAKKEET = `id, nimi, tuote, hinta_sentteina AS "hintaSentteina", alennus,
  alku, loppu, lisatiedot, era, myyty, hyvaksytty`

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
  if (
    typeof hintaSentteina !== 'number' ||
    !Number.isInteger(hintaSentteina) ||
    hintaSentteina < 1
  ) {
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

type Tuote = {
  id: number
  ean: string
  nimi: string
  toimittaja: string
  hintaSentteina: number
}

// Hae tuoterekisteri
app.get('/api/tuotteet', async (_req, res) => {
  const tulos = await pool.query<Tuote>(
    `SELECT id, ean, nimi, toimittaja, hinta_sentteina AS "hintaSentteina"
     FROM tuotteet
     ORDER BY nimi`,
  )
  res.json(tulos.rows)
}) // Hae kaikki kampanjat
app.get('/api/kampanjat', async (_req, res) => {
  const tulos = await pool.query<Kampanja>(`SELECT ${SARAKKEET} FROM kampanjat ORDER BY alku`)
  res.json(tulos.rows)
})

// Hae yksi kampanja
app.get('/api/kampanjat/:id', async (req, res) => {
  const tulos = await pool.query<Kampanja>(`SELECT ${SARAKKEET} FROM kampanjat WHERE id = $1`, [
    Number(req.params.id),
  ])
  if (tulos.rowCount === 0) {
    res.status(404).json({ virhe: 'Kampanjaa ei löytynyt.' })
    return
  }
  res.json(tulos.rows[0])
})

// Lisää kampanja
app.post('/api/kampanjat', async (req, res) => {
  const syote: KampanjaSyote = req.body
  const virhe = tarkista(syote)
  if (virhe) {
    res.status(400).json({ virhe })
    return
  }

  const tulos = await pool.query<Kampanja>(
    `INSERT INTO kampanjat (nimi, tuote, hinta_sentteina, alennus, alku, loppu, lisatiedot, era)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING ${SARAKKEET}`,
    [
      syote.nimi!.trim(),
      syote.tuote!.trim(),
      syote.hintaSentteina,
      syote.alennus,
      syote.alku,
      syote.loppu,
      (syote.lisatiedot ?? '').trim().slice(0, 300),
      syote.era,
    ],
  )
  res.status(201).json(tulos.rows[0])
})

// Muokkaa kampanjaa
app.put('/api/kampanjat/:id', async (req, res) => {
  const id = Number(req.params.id)
  const vanha = await pool.query<{ myyty: number }>('SELECT myyty FROM kampanjat WHERE id = $1', [
    id,
  ])
  if (vanha.rowCount === 0) {
    res.status(404).json({ virhe: 'Kampanjaa ei löytynyt.' })
    return
  }

  const syote: KampanjaSyote = req.body
  const virhe = tarkista(syote)
  if (virhe) {
    res.status(400).json({ virhe })
    return
  }

  const myyty = vanha.rows[0].myyty
  if (syote.era! < myyty) {
    res.status(400).json({
      virhe: `Kampanjaerä ei voi olla pienempi kuin jo myyty määrä (${myyty} kpl).`,
    })
    return
  }

  const tulos = await pool.query<Kampanja>(
    `UPDATE kampanjat
     SET nimi = $1, tuote = $2, hinta_sentteina = $3, alennus = $4,
         alku = $5, loppu = $6, lisatiedot = $7, era = $8, hyvaksytty = false
     WHERE id = $9
     RETURNING ${SARAKKEET}`,
    [
      syote.nimi!.trim(),
      syote.tuote!.trim(),
      syote.hintaSentteina,
      syote.alennus,
      syote.alku,
      syote.loppu,
      (syote.lisatiedot ?? '').trim().slice(0, 300),
      syote.era,
      id,
    ],
  )
  res.json(tulos.rows[0])
})

// Hyväksy kampanja
app.patch('/api/kampanjat/:id/hyvaksy', async (req, res) => {
  const tulos = await pool.query<Kampanja>(
    `UPDATE kampanjat SET hyvaksytty = true WHERE id = $1 RETURNING ${SARAKKEET}`,
    [Number(req.params.id)],
  )
  if (tulos.rowCount === 0) {
    res.status(404).json({ virhe: 'Kampanjaa ei löytynyt.' })
    return
  }
  res.json(tulos.rows[0])
})

// Kirjaa myyntiä
app.patch('/api/kampanjat/:id/myynti', async (req, res) => {
  const id = Number(req.params.id)
  const maara = req.body.maara
  if (typeof maara !== 'number' || !Number.isInteger(maara) || maara < 1) {
    res.status(400).json({ virhe: 'Anna myyty määrä (vähintään 1 kpl).' })
    return
  }

  const nyt = await pool.query<{ era: number; myyty: number }>(
    'SELECT era, myyty FROM kampanjat WHERE id = $1',
    [id],
  )
  if (nyt.rowCount === 0) {
    res.status(404).json({ virhe: 'Kampanjaa ei löytynyt.' })
    return
  }

  const jaljella = nyt.rows[0].era - nyt.rows[0].myyty
  if (maara > jaljella) {
    res.status(400).json({ virhe: `Erässä on jäljellä vain ${jaljella} kpl.` })
    return
  }

  const tulos = await pool.query<Kampanja>(
    `UPDATE kampanjat SET myyty = myyty + $1 WHERE id = $2 RETURNING ${SARAKKEET}`,
    [maara, id],
  )
  res.json(tulos.rows[0])
})

// Poista kampanja
app.delete('/api/kampanjat/:id', async (req, res) => {
  const tulos = await pool.query('DELETE FROM kampanjat WHERE id = $1', [Number(req.params.id)])
  if (tulos.rowCount === 0) {
    res.status(404).json({ virhe: 'Kampanjaa ei löytynyt.' })
    return
  }
  res.status(204).end()
})

// Jos jokin menee pieleen (esim. tietokanta ei vastaa), palautetaan 500
app.use(
  (virhe: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(virhe)
    res.status(500).json({ virhe: 'Palvelimella tapahtui virhe.' })
  },
)

const PORTTI = 3001

app.listen(PORTTI, async () => {
  console.log(`Palvelin käynnissä: http://localhost:${PORTTI}`)
  try {
    await pool.query('SELECT 1')
    console.log('Tietokantayhteys OK ✅')
  } catch (virhe) {
    console.error('Tietokantaan ei saada yhteyttä ❌', virhe)
  }
})
