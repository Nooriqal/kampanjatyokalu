# Kampanjatyökalu

🔗 **Live-demo:** https://kampanjatyokalu.vercel.app

Selainpohjainen työkalu, jolla kauppa ja tavarantoimittaja suunnittelevat tarjouskampanjoita yhdessä. Kauppa luo kampanjan, toimittaja hyväksyy sen, ja molemmat näkevät kampanjoiden tilan yhdellä silmäyksellä.

## Ominaisuudet

- **Kampanjan luonti:** nimi, tuote, alennus %, aikaväli ja vapaamuotoiset lisätiedot
- **Hyväksyntä:** uusi kampanja odottaa toimittajan hyväksyntää; muokkaus palauttaa sen hyväksyttäväksi
- **Tilat:** Käynnissä, Tulossa ja Päättynyt lasketaan automaattisesti päivämääristä
- **Yhteenveto ja näkymät:** yhteenvetokortti avaa oman näkymän, jossa on vain kyseisen tilan kampanjat
- **Kampanjan tietosivu:** kaikki tiedot, kesto päivinä sekä hyväksyntä, muokkaus ja poisto
- **Muokkaus ja poisto:** poiston voi kumota
- **Validointi:** pakolliset kentät, alennus 1–100 % ja päättymispäivä ei ennen alkamispäivää
- **Tallennus:** kampanjat säilyvät selaimen localStorageen sivun päivityksen yli
- **Responsiivinen:** toimii myös puhelimella
- **Saavutettavuus:** kaikki toiminnot ovat painikkeita, joita voi käyttää näppäimistöllä

## Teknologiat

- React
- TypeScript
- Vite
- CSS (omat tyylit, CSS-muuttujat)
- ESLint
- Vercel (automaattinen julkaisu jokaisesta pushista)

## Käynnistys omalla koneella

```bash
git clone https://github.com/Nooriqal/kampanjatyokalu.git
cd kampanjatyokalu
npm install
npm run dev
```

Avaa selaimessa http://localhost:5173

## Jatkokehitys

- [x] v1: Käyttöliittymä (React + TypeScript), CRUD, hyväksyntä, näkymät, localStorage
- [ ] v2: REST API (Node.js + TypeScript) ja kommentointi kaupan ja toimittajan välillä
- [ ] v3: Tietokanta (PostgreSQL), jolloin kauppa ja toimittaja näkevät saman datan
- [ ] v4: Kirjautuminen ja roolit (kauppa / toimittaja) sekä React Router
- [ ] v5: Julkaisu Azureen Terraformilla, testit ja GitHub Actions