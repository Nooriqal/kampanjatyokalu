const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

export type Kampanja = {
  id: number
  nimi: string
  tuote: string
  alennus: number
  alku: string
  loppu: string
  lisatiedot: string
  hyvaksytty: boolean
}

export type KampanjaSyote = {
  nimi: string
  tuote: string
  alennus: number
  alku: string
  loppu: string
  lisatiedot: string
}

async function pyynto<T>(polku: string, asetukset?: RequestInit): Promise<T> {
  let vastaus: Response
  try {
    vastaus = await fetch(`${API_URL}${polku}`, {
      headers: { 'Content-Type': 'application/json' },
      ...asetukset,
    })
  } catch {
    throw new Error('Palvelimeen ei saada yhteyttä. Onko backend käynnissä?')
  }

  if (!vastaus.ok) {
    const data = await vastaus.json().catch(() => ({}))
    throw new Error(data.virhe ?? 'Jokin meni pieleen.')
  }

  if (vastaus.status === 204) return undefined as T
  return vastaus.json()
}

export function haeKampanjat() {
  return pyynto<Kampanja[]>('/api/kampanjat')
}

export function lisaaKampanja(syote: KampanjaSyote) {
  return pyynto<Kampanja>('/api/kampanjat', {
    method: 'POST',
    body: JSON.stringify(syote),
  })
}

export function muokkaaKampanjaa(id: number, syote: KampanjaSyote) {
  return pyynto<Kampanja>(`/api/kampanjat/${id}`, {
    method: 'PUT',
    body: JSON.stringify(syote),
  })
}

export function hyvaksyKampanja(id: number) {
  return pyynto<Kampanja>(`/api/kampanjat/${id}/hyvaksy`, { method: 'PATCH' })
}

export function poistaKampanja(id: number) {
  return pyynto<void>(`/api/kampanjat/${id}`, { method: 'DELETE' })
}