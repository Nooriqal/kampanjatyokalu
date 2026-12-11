import { useRef, useState } from 'react'
import './App.css'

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

type Poistettu = {
  kampanja: Kampanja
  paikka: number
}

type Tila = 'Käynnissä' | 'Tulossa' | 'Päättynyt'

type Suodatin = 'Kaikki' | Tila | 'Odottaa'

const alkuKampanjat: Kampanja[] = [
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
  {
    id: 3,
    nimi: 'Ystävänpäivä',
    tuote: 'Marabou suklaalevy 180 g',
    alennus: 25,
    alku: '2027-02-07',
    loppu: '2027-02-14',
    lisatiedot: '',
    hyvaksytty: false,
  },
  {
    id: 4,
    nimi: 'Black Friday',
    tuote: 'Paulig Juhla Mokka 500 g',
    alennus: 30,
    alku: '2026-11-20',
    loppu: '2026-11-30',
    lisatiedot: '',
    hyvaksytty: true,
  },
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

function tarkista(
  nimi: string,
  tuote: string,
  alennus: string,
  alku: string,
  loppu: string,
): string {
  if (!nimi || !tuote || !alennus || !alku || !loppu) return 'Täytä kaikki pakolliset kentät.'
  const luku = Number(alennus)
  if (luku < 1 || luku > 100) return 'Alennuksen pitää olla 1–100 %.'
  if (loppu < alku) return 'Päättymispäivä ei voi olla ennen alkamispäivää.'
  return ''
}

function App() {
  const [kampanjat, setKampanjat] = useState<Kampanja[]>(alkuKampanjat)
  const [suodatin, setSuodatin] = useState<Suodatin>('Kaikki')
  const listaRef = useRef<HTMLElement>(null)

  const [nimi, setNimi] = useState('')
  const [tuote, setTuote] = useState('')
  const [alennus, setAlennus] = useState('')
  const [alku, setAlku] = useState('')
  const [loppu, setLoppu] = useState('')
  const [lisatiedot, setLisatiedot] = useState('')
  const [virhe, setVirhe] = useState('')

  const [poistettu, setPoistettu] = useState<Poistettu | null>(null)

  const [muokattavaId, setMuokattavaId] = useState<number | null>(null)
  const [muokNimi, setMuokNimi] = useState('')
  const [muokTuote, setMuokTuote] = useState('')
  const [muokAlennus, setMuokAlennus] = useState('')
  const [muokAlku, setMuokAlku] = useState('')
  const [muokLoppu, setMuokLoppu] = useState('')
  const [muokLisatiedot, setMuokLisatiedot] = useState('')
  const [muokVirhe, setMuokVirhe] = useState('')

  function vaihdaSuodatin(uusi: Suodatin) {
    setSuodatin(suodatin === uusi ? 'Kaikki' : uusi)
    listaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function lisaaKampanja() {
    const viesti = tarkista(nimi, tuote, alennus, alku, loppu)
    if (viesti) {
      setVirhe(viesti)
      return
    }

    const uusi: Kampanja = {
      id: Date.now(),
      nimi,
      tuote,
      alennus: Number(alennus),
      alku,
      loppu,
      lisatiedot: lisatiedot.trim(),
      hyvaksytty: false,
    }
    setKampanjat([...kampanjat, uusi])

    setNimi('')
    setTuote('')
    setAlennus('')
    setAlku('')
    setLoppu('')
    setLisatiedot('')
    setVirhe('')
  }

  function hyvaksyKampanja(id: number) {
    setKampanjat(kampanjat.map((k) => (k.id === id ? { ...k, hyvaksytty: true } : k)))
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
    setMuokTuote(kampanja.tuote)
    setMuokAlennus(String(kampanja.alennus))
    setMuokAlku(kampanja.alku)
    setMuokLoppu(kampanja.loppu)
    setMuokLisatiedot(kampanja.lisatiedot)
    setMuokVirhe('')
  }

  function tallennaMuokkaus() {
    const viesti = tarkista(muokNimi, muokTuote, muokAlennus, muokAlku, muokLoppu)
    if (viesti) {
      setMuokVirhe(viesti)
      return
    }

    setKampanjat(
      kampanjat.map((k) =>
        k.id === muokattavaId
          ? {
              ...k,
              nimi: muokNimi,
              tuote: muokTuote,
              alennus: Number(muokAlennus),
              alku: muokAlku,
              loppu: muokLoppu,
              lisatiedot: muokLisatiedot.trim(),
              hyvaksytty: false,
            }
          : k,
      ),
    )
    setMuokattavaId(null)
  }

  function peruutaMuokkaus() {
    setMuokattavaId(null)
  }

  const jarjestetyt = [...kampanjat].sort((a, b) => a.alku.localeCompare(b.alku))

  const naytettavat = jarjestetyt.filter((k) => {
    if (suodatin === 'Kaikki') return true
    if (suodatin === 'Odottaa') return !k.hyvaksytty
    return laskeTila(k) === suodatin
  })

  const kaynnissa = kampanjat.filter((k) => laskeTila(k) === 'Käynnissä').length
  const tulossa = kampanjat.filter((k) => laskeTila(k) === 'Tulossa').length
  const paattyneet = kampanjat.filter((k) => laskeTila(k) === 'Päättynyt').length
  const odottaa = kampanjat.filter((k) => !k.hyvaksytty).length

  const listanOtsikko =
    suodatin === 'Kaikki'
      ? 'Kaikki kampanjat'
      : suodatin === 'Odottaa'
        ? 'Odottaa hyväksyntää'
        : suodatin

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
          <p>Kauppa ja tavarantoimittaja suunnittelevat tarjouskampanjat yhdessä.</p>
        </div>

        <section className="tilastot">
          <button
            className={suodatin === 'Käynnissä' ? 'tilasto aktiivinen' : 'tilasto'}
            onClick={() => vaihdaSuodatin('Käynnissä')}
          >
            <span className="tilasto-luku">{kaynnissa}</span>
            <span className="tilasto-nimi">Käynnissä</span>
          </button>
          <button
            className={suodatin === 'Tulossa' ? 'tilasto aktiivinen' : 'tilasto'}
            onClick={() => vaihdaSuodatin('Tulossa')}
          >
            <span className="tilasto-luku">{tulossa}</span>
            <span className="tilasto-nimi">Tulossa</span>
          </button>
          <button
            className={suodatin === 'Päättynyt' ? 'tilasto aktiivinen' : 'tilasto'}
            onClick={() => vaihdaSuodatin('Päättynyt')}
          >
            <span className="tilasto-luku">{paattyneet}</span>
            <span className="tilasto-nimi">Päättyneet</span>
          </button>
          <button
            className={suodatin === 'Odottaa' ? 'tilasto aktiivinen' : 'tilasto'}
            onClick={() => vaihdaSuodatin('Odottaa')}
          >
            <span className="tilasto-luku">{odottaa}</span>
            <span className="tilasto-nimi">Odottaa hyväksyntää</span>
          </button>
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
                Kampanjan nimi
                <input
                  placeholder="Esim. Kevätkampanja"
                  value={nimi}
                  onChange={(e) => setNimi(e.target.value)}
                />
              </label>

              <div className="lomake-rivi">
                <label>
                  Tuote
                  <input
                    placeholder="Esim. Fazerin sininen"
                    value={tuote}
                    onChange={(e) => setTuote(e.target.value)}
                  />
                </label>
                <label>
                  Alennus %
                  <input
                    type="number"
                    min="1"
                    max="100"
                    placeholder="20"
                    value={alennus}
                    onChange={(e) => setAlennus(e.target.value)}
                  />
                </label>
              </div>

              <div className="lomake-rivi">
                <label>
                  Alkaa
                  <input type="date" value={alku} onChange={(e) => setAlku(e.target.value)} />
                </label>
                <label>
                  Päättyy
                  <input type="date" value={loppu} onChange={(e) => setLoppu(e.target.value)} />
                </label>
              </div>

              <label>
                <span>
                  Lisätiedot <span className="valinnainen">(valinnainen)</span>
                </span>
                <textarea
                  rows={3}
                  maxLength={300}
                  placeholder="Esim. hyllypaikka, mainosmateriaali, toimitusmäärä"
                  value={lisatiedot}
                  onChange={(e) => setLisatiedot(e.target.value)}
                />
              </label>

              {virhe && <p className="virhe">{virhe}</p>}

              <button type="submit" className="painike-paa">
                Lisää kampanja
              </button>
            </form>
          </section>

          <section className="kortti" ref={listaRef}>
            <div className="kortti-otsikko">
              <h2>
                {listanOtsikko} ({naytettavat.length})
              </h2>
              {suodatin !== 'Kaikki' && (
                <button className="painike-linkki" onClick={() => setSuodatin('Kaikki')}>
                  Näytä kaikki
                </button>
              )}
            </div>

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

            {naytettavat.length === 0 && (
              <p className="tyhja">
                {suodatin === 'Kaikki'
                  ? 'Ei kampanjoita. Lisää ensimmäinen lomakkeella.'
                  : 'Ei kampanjoita tässä tilassa.'}
              </p>
            )}

            <ul className="lista">
              {naytettavat.map((kampanja) => {
                const tila = laskeTila(kampanja)

                return (
                  <li key={kampanja.id} className="rivi">
                    {muokattavaId === kampanja.id ? (
                      <div className="muokkaus">
                        <input
                          placeholder="Nimi"
                          value={muokNimi}
                          onChange={(e) => setMuokNimi(e.target.value)}
                        />
                        <input
                          placeholder="Tuote"
                          value={muokTuote}
                          onChange={(e) => setMuokTuote(e.target.value)}
                        />
                        <input
                          type="number"
                          min="1"
                          max="100"
                          className="kapea"
                          value={muokAlennus}
                          onChange={(e) => setMuokAlennus(e.target.value)}
                        />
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
                        <textarea
                          rows={2}
                          maxLength={300}
                          placeholder="Lisätiedot"
                          value={muokLisatiedot}
                          onChange={(e) => setMuokLisatiedot(e.target.value)}
                        />
                        {muokVirhe && <p className="virhe">{muokVirhe}</p>}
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
                          <span className="rivi-tuote">
                            {kampanja.tuote} · <span className="alennus">−{kampanja.alennus} %</span>
                          </span>
                          <span className="rivi-aika">
                            {suomeksi(kampanja.alku)} – {suomeksi(kampanja.loppu)}
                          </span>
                          {kampanja.lisatiedot && (
                            <span className="rivi-lisatiedot">{kampanja.lisatiedot}</span>
                          )}
                        </div>
                        <div className="merkit">
                          <span className={tilaLuokka[tila]}>{tila}</span>
                          <span
                            className={
                              kampanja.hyvaksytty ? 'tila tila-hyvaksytty' : 'tila tila-odottaa'
                            }
                          >
                            {kampanja.hyvaksytty ? 'Hyväksytty' : 'Odottaa hyväksyntää'}
                          </span>
                        </div>
                        <div className="toiminnot">
                          {!kampanja.hyvaksytty && (
                            <button
                              className="painike-paa"
                              onClick={() => hyvaksyKampanja(kampanja.id)}
                            >
                              Hyväksy
                            </button>
                          )}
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