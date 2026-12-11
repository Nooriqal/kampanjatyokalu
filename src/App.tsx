import { useState } from 'react'
import './App.css'

type Kampanja = {
  id: number
  nimi: string
  alku: string
  loppu: string
}

type Poistettu = {
  kampanja: Kampanja
  paikka: number
}

const alkuKampanjat: Kampanja[] = [
  { id: 1, nimi: 'Joulukampanja', alku: '2026-12-01', loppu: '2026-12-24' },
  { id: 2, nimi: 'Alennusmyynti', alku: '2026-12-27', loppu: '2027-01-15' },
  { id: 3, nimi: 'Ystävänpäivä', alku: '2027-02-07', loppu: '2027-02-14' },
]

function App() {
  const [kampanjat, setKampanjat] = useState<Kampanja[]>(alkuKampanjat)
  const [nimi, setNimi] = useState('')
  const [alku, setAlku] = useState('')
  const [loppu, setLoppu] = useState('')
  const [poistettu, setPoistettu] = useState<Poistettu | null>(null)

  function lisaaKampanja() {
    if (!nimi || !alku || !loppu) return

    const uusi: Kampanja = { id: Date.now(), nimi, alku, loppu }
    setKampanjat([...kampanjat, uusi])

    setNimi('')
    setAlku('')
    setLoppu('')
  }

  function poistaKampanja(id: number) {
    const paikka = kampanjat.findIndex((k) => k.id === id)
    setPoistettu({ kampanja: kampanjat[paikka], paikka })
    setKampanjat(kampanjat.filter((k) => k.id !== id))
  }

  function kumoaPoisto() {
    if (!poistettu) return

    const uusiLista = [...kampanjat]
    uusiLista.splice(poistettu.paikka, 0, poistettu.kampanja)
    setKampanjat(uusiLista)
    setPoistettu(null)
  }

  return (
    <main>
      <h1>Kampanjatyökalu</h1>
      <p>Täällä hallitaan kampanjoita.</p>

      <h2>Lisää kampanja</h2>
      <form
        className="kampanjalomake"
        onSubmit={(e) => {
          e.preventDefault()
          lisaaKampanja()
        }}
      >
        <label>
          Nimi
          <input
            placeholder="Esim. Kevätkampanja"
            value={nimi}
            onChange={(e) => setNimi(e.target.value)}
          />
        </label>
        <label>
          Alkaa
          <input type="date" value={alku} onChange={(e) => setAlku(e.target.value)} />
        </label>
        <label>
          Päättyy
          <input type="date" value={loppu} onChange={(e) => setLoppu(e.target.value)} />
        </label>
        <button type="submit">Lisää kampanja</button>
      </form>

      <h2>Kampanjat</h2>

      {poistettu && (
        <p>
          Poistettu: <strong>{poistettu.kampanja.nimi}</strong>{' '}
          <button onClick={kumoaPoisto}>Kumoa</button>
        </p>
      )}

      <ul className="kampanjalista">
        {kampanjat.map((kampanja) => (
          <li key={kampanja.id}>
            <strong>{kampanja.nimi}</strong>: {kampanja.alku} – {kampanja.loppu}{' '}
            <button onClick={() => poistaKampanja(kampanja.id)}>Poista</button>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App