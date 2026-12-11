import { useEffect, useState } from 'react'
import './App.css'
import * as api from './api'
import type { Kampanja } from './api'

type Poistettu = {
  kampanja: Kampanja
  paikka: number
}

type Tila = 'Käynnissä' | 'Tulossa' | 'Päättynyt'

type Suodatin = 'Kaikki' | Tila | 'Odottaa'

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

function kestoPaivina(alku: string, loppu: string): number {
  const erotus = new Date(loppu).getTime() - new Date(alku).getTime()
  return Math.round(erotus / 86400000) + 1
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

function virheViesti(e: unknown): string {
  return e instanceof Error ? e.message : 'Jokin meni pieleen.'
}

function App() {
  const [kampanjat, setKampanjat] = useState<Kampanja[]>([])
  const [lataa, setLataa] = useState(true)
  const [yleisVirhe, setYleisVirhe] = useState('')

  const [suodatin, setSuodatin] = useState<Suodatin>('Kaikki')
  const [valittuId, setValittuId] = useState<number | null>(null)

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

  useEffect(() => {
    api
      .haeKampanjat()
      .then(setKampanjat)
      .catch((e) => setYleisVirhe(virheViesti(e)))
      .finally(() => setLataa(false))
  }, [])

  function avaaNakyma(uusi: Suodatin) {
    setSuodatin(uusi)
    setValittuId(null)
    setMuokattavaId(null)
    window.scrollTo({ top: 0 })
  }

  function avaaKampanja(id: number) {
    setValittuId(id)
    setMuokattavaId(null)
    window.scrollTo({ top: 0 })
  }

  function suljeKampanja() {
    setValittuId(null)
    setMuokattavaId(null)
    window.scrollTo({ top: 0 })
  }

  async function lisaaKampanja() {
    const viesti = tarkista(nimi, tuote, alennus, alku, loppu)
    if (viesti) {
      setVirhe(viesti)
      return
    }

    try {
      const uusi = await api.lisaaKampanja({
        nimi,
        tuote,
        alennus: Number(alennus),
        alku,
        loppu,
        lisatiedot,
      })
      setKampanjat([...kampanjat, uusi])

      setNimi('')
      setTuote('')
      setAlennus('')
      setAlku('')
      setLoppu('')
      setLisatiedot('')
      setVirhe('')
    } catch (e) {
      setVirhe(virheViesti(e))
    }
  }

  async function hyvaksyKampanja(id: number) {
    try {
      const paivitetty = await api.hyvaksyKampanja(id)
      setKampanjat(kampanjat.map((k) => (k.id === id ? paivitetty : k)))
    } catch (e) {
      setYleisVirhe(virheViesti(e))
    }
  }

  async function poistaKampanja(id: number) {
    const paikka = kampanjat.findIndex((k) => k.id === id)
    const kampanja = kampanjat[paikka]

    try {
      await api.poistaKampanja(id)
      setPoistettu({ kampanja, paikka })
      setKampanjat(kampanjat.filter((k) => k.id !== id))
      if (valittuId === id) suljeKampanja()
    } catch (e) {
      setYleisVirhe(virheViesti(e))
    }
  }

  async function kumoaPoisto() {
    if (!poistettu) return
    const { kampanja, paikka } = poistettu

    try {
      let palautettu = await api.lisaaKampanja({
        nimi: kampanja.nimi,
        tuote: kampanja.tuote,
        alennus: kampanja.alennus,
        alku: kampanja.alku,
        loppu: kampanja.loppu,
        lisatiedot: kampanja.lisatiedot,
      })
      if (kampanja.hyvaksytty) {
        palautettu = await api.hyvaksyKampanja(palautettu.id)
      }

      const uusiLista = [...kampanjat]
      uusiLista.splice(paikka, 0, palautettu)
      setKampanjat(uusiLista)
      setPoistettu(null)
    } catch (e) {
      setYleisVirhe(virheViesti(e))
    }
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

  async function tallennaMuokkaus() {
    if (muokattavaId === null) return

    const viesti = tarkista(muokNimi, muokTuote, muokAlennus, muokAlku, muokLoppu)
    if (viesti) {
      setMuokVirhe(viesti)
      return
    }

    try {
      const paivitetty = await api.muokkaaKampanjaa(muokattavaId, {
        nimi: muokNimi,
        tuote: muokTuote,
        alennus: Number(muokAlennus),
        alku: muokAlku,
        loppu: muokLoppu,
        lisatiedot: muokLisatiedot,
      })
      setKampanjat(kampanjat.map((k) => (k.id === paivitetty.id ? paivitetty : k)))
      setMuokattavaId(null)
    } catch (e) {
      setMuokVirhe(virheViesti(e))
    }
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

  const valittu = kampanjat.find((k) => k.id === valittuId)

  const kaynnissa = kampanjat.filter((k) => laskeTila(k) === 'Käynnissä').length
  const tulossa = kampanjat.filter((k) => laskeTila(k) === 'Tulossa').length
  const paattyneet = kampanjat.filter((k) => laskeTila(k) === 'Päättynyt').length
  const odottaa = kampanjat.filter((k) => !k.hyvaksytty).length

  const nakymanOtsikko =
    suodatin === 'Kaikki'
      ? 'Kaikki kampanjat'
      : suodatin === 'Odottaa'
        ? 'Odottaa hyväksyntää'
        : suodatin === 'Päättynyt'
          ? 'Päättyneet'
          : suodatin

  function hyvaksyntaMerkki(kampanja: Kampanja) {
    return (
      <span className={kampanja.hyvaksytty ? 'tila tila-hyvaksytty' : 'tila tila-odottaa'}>
        {kampanja.hyvaksytty ? 'Hyväksytty' : 'Odottaa hyväksyntää'}
      </span>
    )
  }

  function toimintoPainikkeet(kampanja: Kampanja) {
    return (
      <div className="toiminnot">
        {!kampanja.hyvaksytty && (
          <button className="painike-paa" onClick={() => hyvaksyKampanja(kampanja.id)}>
            Hyväksy
          </button>
        )}
        <button className="painike" onClick={() => aloitaMuokkaus(kampanja)}>
          Muokkaa
        </button>
        <button className="painike painike-vaara" onClick={() => poistaKampanja(kampanja.id)}>
          Poista
        </button>
      </div>
    )
  }

  const muokkausLomake = (
    <div className="muokkaus">
      <input placeholder="Nimi" value={muokNimi} onChange={(e) => setMuokNimi(e.target.value)} />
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
      <input type="date" value={muokAlku} onChange={(e) => setMuokAlku(e.target.value)} />
      <input type="date" value={muokLoppu} onChange={(e) => setMuokLoppu(e.target.value)} />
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
  )

  const listaSisalto = (
    <>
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

      {lataa && <p className="tyhja">Ladataan kampanjoita…</p>}

      {!lataa && naytettavat.length === 0 && (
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
                muokkausLomake
              ) : (
                <>
                  <button
                    className="rivi-tiedot rivi-linkki"
                    onClick={() => avaaKampanja(kampanja.id)}
                  >
                    <span className="rivi-nimi">{kampanja.nimi}</span>
                    <span className="rivi-tuote">
                      {kampanja.tuote} · <span className="alennus">−{kampanja.alennus} %</span>
                    </span>
                    <span className="rivi-aika">
                      {suomeksi(kampanja.alku)} – {suomeksi(kampanja.loppu)}
                    </span>
                  </button>
                  <div className="merkit">
                    <span className={tilaLuokka[tila]}>{tila}</span>
                    {hyvaksyntaMerkki(kampanja)}
                  </div>
                  {toimintoPainikkeet(kampanja)}
                </>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-merkki">KT</span>
          <span>Kampanjatyökalu</span>
        </div>
      </header>

      <main className="sisalto">
        {yleisVirhe && (
          <p className="virhe">
            {yleisVirhe}{' '}
            <button className="painike-linkki" onClick={() => setYleisVirhe('')}>
              Sulje
            </button>
          </p>
        )}

        {valittu ? (
          <>
            <button className="takaisin" onClick={suljeKampanja}>
              ← {nakymanOtsikko}
            </button>

            <div className="sivun-otsikko">
              <h1>{valittu.nimi}</h1>
              <p>{valittu.tuote}</p>
            </div>

            <section className="kortti">
              {muokattavaId === valittu.id ? (
                muokkausLomake
              ) : (
                <>
                  <div className="merkit-rivi">
                    <span className={tilaLuokka[laskeTila(valittu)]}>{laskeTila(valittu)}</span>
                    {hyvaksyntaMerkki(valittu)}
                  </div>

                  <dl className="tiedot">
                    <dt>Tuote</dt>
                    <dd>{valittu.tuote}</dd>
                    <dt>Alennus</dt>
                    <dd className="alennus">−{valittu.alennus} %</dd>
                    <dt>Alkaa</dt>
                    <dd>{suomeksi(valittu.alku)}</dd>
                    <dt>Päättyy</dt>
                    <dd>{suomeksi(valittu.loppu)}</dd>
                    <dt>Kesto</dt>
                    <dd>{kestoPaivina(valittu.alku, valittu.loppu)} päivää</dd>
                    <dt>Lisätiedot</dt>
                    <dd>{valittu.lisatiedot || '–'}</dd>
                  </dl>

                  {toimintoPainikkeet(valittu)}
                </>
              )}
            </section>
          </>
        ) : suodatin === 'Kaikki' ? (
          <>
            <div className="sivun-otsikko">
              <h1>Kampanjat</h1>
              <p>Kauppa ja tavarantoimittaja suunnittelevat tarjouskampanjat yhdessä.</p>
            </div>

            <section className="tilastot">
              <button className="tilasto" onClick={() => avaaNakyma('Käynnissä')}>
                <span className="tilasto-luku">{kaynnissa}</span>
                <span className="tilasto-nimi">Käynnissä</span>
              </button>
              <button className="tilasto" onClick={() => avaaNakyma('Tulossa')}>
                <span className="tilasto-luku">{tulossa}</span>
                <span className="tilasto-nimi">Tulossa</span>
              </button>
              <button className="tilasto" onClick={() => avaaNakyma('Päättynyt')}>
                <span className="tilasto-luku">{paattyneet}</span>
                <span className="tilasto-nimi">Päättyneet</span>
              </button>
              <button className="tilasto" onClick={() => avaaNakyma('Odottaa')}>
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
                      <input
                        type="date"
                        value={loppu}
                        onChange={(e) => setLoppu(e.target.value)}
                      />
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

              <section className="kortti">
                <h2>Kaikki kampanjat ({kampanjat.length})</h2>
                {listaSisalto}
              </section>
            </div>
          </>
        ) : (
          <>
            <button className="takaisin" onClick={() => avaaNakyma('Kaikki')}>
              ← Etusivu
            </button>

            <div className="sivun-otsikko">
              <h1>{nakymanOtsikko}</h1>
              <p>{naytettavat.length} kampanjaa</p>
            </div>

            <section className="kortti">{listaSisalto}</section>
          </>
        )}
      </main>
    </div>
  )
}

export default App