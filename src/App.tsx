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

type Tila = 'Käynnissä' | 'Tulossa' | 'Päättynyt'

const alkuKampanjat: Kampanja[] = [
  { id: 1, nimi: 'Joulukampanja', alku: '2026-12-01', loppu: '2026-12-24' },
  { id: 2, nimi: 'Alennusmyynti', alku: '2026-12-27', loppu: '2027-01-15' },
  { id: 3, nimi: 'Ystävänpäivä', alku: '2027-02-07', loppu: '2027-02-14' },
  { id: 4, nimi: 'Black Friday', alku: '2026-11-20', loppu: '2026-11-30' },
]

const tilaLuokka: Record<Tila, string> = {
  'Käynnissä': 'tila tila-kaynnissa',
  'Tulossa': 'tila tila-tulossa',
  'Päättynyt': 'tila tila-paattynyt',
}

function tanaan(): string {
  const d = new Date()
  const kuukausi = String(d.getMonth() + 1).padStart(2, '0')
  const paiva = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${kuukausi}-${paiva}`
}

function suomeksi(pvm: string): string {
  const [vuosi, kuukausi, paiva] = pvm.split('-')
  return `${Number(paiva)}.${Number(kuukausi)}.${vuosi}`
}

function laskeTila(kampanja: Kampanja): Tila {
  const nyt = tanaan()
  if (nyt < kampanja.alku) return 'Tulossa'
  if (nyt > kampanja.loppu) return 'Päättynyt'
  return 'Käynnissä'
}

function App() {
  const [kampanjat, setKampanjat] = useState<Kampanja[]>(alkuKampanjat)
  const [nimi, setNimi] = useState('')
  const [alku, setAlku] = useState('')
  const [loppu, setLoppu] = useState('')
  const [virhe, setVirhe] = useState('')
  const [poistettu, setPoistettu] = useState<Poistettu | null>(null)

  const [muokattavaId, setMuokattavaId] = useState<number | null>(null)
  const [muokNimi, setMuokNimi] = useState('')
  const [muokAlku, setMuokAlku] = useState('')
  const [muokLoppu, setMuokLoppu] = useState('')

  function lisaaKampanja() {
    if (!nimi || !alku || !loppu) {
      setVirhe('Täytä kaikki kentät.')
      return
    }
    if (loppu < alku) {
      setVirhe('Päättymispäivä ei voi olla ennen alkamispäivää.')
      return
    }

    const uusi: Kampanja = { id: Date.now(), nimi, alku, loppu }
    setKampanjat([...kampanjat, uusi])

    setNimi('')
    setAlku('')
    setLoppu('')
    setVirhe('')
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

  function aloitaMuokkaus(kampanja: Kampanja) {
    setMuokattavaId(kampanja.id)
    setMuokNimi(kampanja.nimi)
    setMuokAlku(kampanja.alku)
    setMuokLoppu(kampanja.loppu)
  }

  function tallennaMuokkaus() {
    if (!muokNimi || !muokAlku || !muokLoppu || muokLoppu < muokAlku) return

    setKampanjat(
      kampanjat.map((k) =>
        k.id === muokattavaId
          ? { ...k, nimi: muokNimi, alku: muokAlku, loppu: muokLoppu }
          : k,
      ),
    )
    setMuokattavaId(null)
  }

  function peruutaMuokkaus() {
    setMuokattavaId(null)
  }

  const jarjestetyt = [...kampanjat].sort((a, b) => a.alku.localeCompare(b.alku))
  const kaynnissa = kampanjat.filter((k) => laskeTila(k) === 'Käynnissä').length
  const tulossa = kampanjat.filter((k) => laskeTila(k) === 'Tulossa').length
  const paattyneet = kampanjat.filter((k) => laskeTila(k) === 'Päättynyt').length

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-merkki">KT</span>
          <span>Kampanjatyökalu</span>
        </div>
      </header>

      <main className="sisalto">
        <div className="sivun-otsikko">
          <h1>Kampanjat</h1>
          <p>Hallitse markkinointikampanjoita yhdessä paikassa.</p>
        </div>

        <section className="tilastot">
          <div className="tilasto">
            <span className="tilasto-luku">{kaynnissa}</span>
            <span className="tilasto-nimi">Käynnissä</span>
          </div>
          <div className="tilasto">
            <span className="tilasto-luku">{tulossa}</span>
            <span className="tilasto-nimi">Tulossa</span>
          </div>
          <div className="tilasto">
            <span className="tilasto-luku">{paattyneet}</span>
            <span className="tilasto-nimi">Päättyneet</span>
          </div>
        </section>

        <div className="ruudukko">
          <section className="kortti">
            <h2>Uusi kampanja</h2>
            <form
              className="lomake"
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

              {virhe && <p className="virhe">{virhe}</p>}

              <button type="submit" className="painike-paa">
                Lisää kampanja
              </button>
            </form>
          </section>

          <section className="kortti">
            <h2>Kaikki kampanjat ({kampanjat.length})</h2>

            {poistettu && (
              <div className="ilmoitus">
                <span>
                  Poistettu: <strong>{poistettu.kampanja.nimi}</strong>
                </span>
                <button className="painike-linkki" onClick={kumoaPoisto}>
                  Kumoa
                </button>
              </div>
            )}

            {jarjestetyt.length === 0 && (
              <p className="tyhja">Ei kampanjoita. Lisää ensimmäinen lomakkeella.</p>
            )}

            <ul className="lista">
              {jarjestetyt.map((kampanja) => {
                const tila = laskeTila(kampanja)

                return (
                  <li key={kampanja.id} className="rivi">
                    {muokattavaId === kampanja.id ? (
                      <div className="muokkaus">
                        <input value={muokNimi} onChange={(e) => setMuokNimi(e.target.value)} />
                        <input
                          type="date"
                          value={muokAlku}
                          onChange={(e) => setMuokAlku(e.target.value)}
                        />
                        <input
                          type="date"
                          value={muokLoppu}
                          onChange={(e) => setMuokLoppu(e.target.value)}
                        />
                        <div className="toiminnot">
                          <button className="painike-paa" onClick={tallennaMuokkaus}>
                            Tallenna
                          </button>
                          <button className="painike" onClick={peruutaMuokkaus}>
                            Peruuta
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="rivi-tiedot">
                          <span className="rivi-nimi">{kampanja.nimi}</span>
                          <span className="rivi-aika">
                            {suomeksi(kampanja.alku)} – {suomeksi(kampanja.loppu)}
                          </span>
                        </div>
                        <span className={tilaLuokka[tila]}>{tila}</span>
                        <div className="toiminnot">
                          <button className="painike" onClick={() => aloitaMuokkaus(kampanja)}>
                            Muokkaa
                          </button>
                          <button
                            className="painike painike-vaara"
                            onClick={() => poistaKampanja(kampanja.id)}
                          >
                            Poista
                          </button>
                        </div>
                      </>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        </div>
      </main>
    </div>
  )
}

export default App