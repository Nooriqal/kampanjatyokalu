import './App.css'

type Kampanja = {
  id: number
  nimi: string
  alku: string
  loppu: string
}

const kampanjat: Kampanja[] = [
  { id: 1, nimi: 'Joulukampanja', alku: '2026-12-01', loppu: '2026-12-24' },
  { id: 2, nimi: 'Alennusmyynti', alku: '2026-12-27', loppu: '2027-01-15' },
  { id: 3, nimi: 'Ystävänpäivä', alku: '2027-02-07', loppu: '2027-02-14' },
]

function App() {
  return (
    <main>
      <h1>Kampanjatyökalu</h1>
      <p>Täällä hallitaan kampanjoita.</p>

      <h2>Kampanjat</h2>
      <ul className="kampanjalista">
        {kampanjat.map((kampanja) => (
          <li key={kampanja.id}>
            <strong>{kampanja.nimi}</strong>: {kampanja.alku} – {kampanja.loppu}
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App