import express from 'express'
import cors from 'cors'

type Kampanja = {
  id: number
  nimi: string
  tuote: string
  alennus: number
  alku: string
  loppu: string
  lisatiedot: string
  hyvaksytty: boolean
}

const kampanjat: Kampanja[] = [
  {
    id: 1,
    nimi: 'Joulukampanja',
    tuote: 'Fazerin sininen 200 g',
    alennus: 20,
    alku: '2026-12-01',
    loppu: '2026-12-24',
    lisatiedot: 'Hyllynpäätyesittely. Mainos asiakaslehdessä viikolla 49.',
    hyvaksytty: true,
  },
  {
    id: 2,
    nimi: 'Tammikuun ale',
    tuote: 'Valio Oltermanni 900 g',
    alennus: 15,
    alku: '2026-12-27',
    loppu: '2027-01-15',
    lisatiedot: 'Toimittaja vahvistaa toimitusmäärän viikolla 51.',
    hyvaksytty: false,
  },
]

const app = express()
app.use(cors())
app.use(express.json())

app.get('/api/kampanjat', (_req, res) => {
  res.json(kampanjat)
})

const PORTTI = 3001

app.listen(PORTTI, () => {
  console.log(`Palvelin käynnissä: http://localhost:${PORTTI}`)
})