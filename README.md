# Radu Burziņš: Frontend

React 19 + Vite vienas lapas lietotne. Tā izmanto Laravel API autentifikācijai un datiem, kā arī Laravel Reverb ģimenes čata reāllaika notikumiem.

## Prasības

- Node.js 18 vai jaunāks un npm.
- Darbojošs Laravel backend ar MySQL/MariaDB; tā pilna uzstādīšana aprakstīta [backend README](../raduBurzins_back/README.md).
- Reverb vajadzīgs čata reāllaika funkcijām; pārējās API sadaļas darbojas arī bez WebSocket servera.

## Instalēšana

1. Atver frontend mapi:

   ```powershell
   cd raduBurzins_front
   ```

2. Izveido lokālo vides failu:

   ```powershell
   Copy-Item .env.example .env
   ```

   Bash vai macOS/Linux vidē izmanto `cp .env.example .env`.

3. Pārbaudi [vides mainīgos](#vides-mainigie-un-api-proxy). Lokālā Vite režīmā `VITE_API_BASE_URL` var atstāt tukšu, jo `/api` un `/broadcasting/auth` pieprasījumus pārsūta Vite proxy.

4. Instalē atkarības:

   ```powershell
   npm install
   ```

## Palaišana

Vispirms palaid backend API `http://127.0.0.1:8000` un Reverb `127.0.0.1:8080` atsevišķos termināļos. Tad frontend mapē palaid:

```powershell
npm run dev
```

Vite izvada precīzu lokālo adresi; pēc noklusējuma tā ir `http://127.0.0.1:5173`.

## Vides mainīgie un API proxy

Frontend `.env.example` paraugs:

```env
VITE_API_BASE_URL=
VITE_API_PROXY_TARGET=http://127.0.0.1:8000
VITE_REVERB_APP_KEY=local-reverb-key
VITE_REVERB_HOST=127.0.0.1
VITE_REVERB_PORT=8080
VITE_REVERB_SCHEME=http
```

`VITE_API_BASE_URL` lokālā Vite režīmā atstāj tukšu, lai API klients izmantotu relatīvos `/api/...` URL un Vite pārsūtītu tos uz `VITE_API_PROXY_TARGET`. Tas pats proxy apkalpo `/broadcasting/auth`. Ja frontend nav palaists caur Vite proxy, iestati `VITE_API_BASE_URL=http://127.0.0.1:8000`.

Reverb klienta atslēgai `VITE_REVERB_APP_KEY` jāsakrīt ar backend `.env` `REVERB_APP_KEY`. `VITE_REVERB_HOST`, `VITE_REVERB_PORT` un `VITE_REVERB_SCHEME` jāatbilst backend Reverb iestatījumiem. Vides mainīgie tiek nolasīti būvēšanas/palaišanas laikā; pēc `.env` maiņas Vite serveri pārstartē.

Vite proxy darbojas tikai izstrādes serverī. `.env.production` norāda produkcijas API `https://api.raduburzins.lv`; ja vajadzīga cita adrese, maini `VITE_API_BASE_URL`. `VITE_REVERB_*` produkcijas vērtības jānorāda pirms `npm run build`.

Web Push iestatījumam `VITE_VAPID_PUBLIC_KEY` jābūt tādai pašai publiskajai atslēgai kā backend `VAPID_PUBLIC_KEY`. Frontendā nekad neievieto `VAPID_PRIVATE_KEY`. Push paziņojumu reģistrēšanai un instalēšanai vajadzīgs HTTPS; `localhost` ir izņēmums tikai lokālai izstrādei.

## Izskata motīvi

Iestatījumos lietotājs var ieslēgt tumšo motīvu. Izvēle tiek saglabāta šajā pārlūkā un darbojas neatkarīgi no administratora ieslēgtā sezonas motīva; tumšais motīvs un Ziemassvētku akcenti var būt aktīvi vienlaikus.

## Kā pievienot svētku dizainu

Piezīme: dinamiskais imports ielādē sezonas moduli lietotnē tikai aktīva dizaina vai priekšskatījuma laikā, taču pašreizējā Workbox precache konfigurācija var lejupielādēt šos atsevišķos chunkus PWA instalēšanas laikā.

1. Izveido `src/themes/{atslēga}/index.js` un `src/themes/{atslēga}/{atslēga}.css`. CSS izmanto selektoru `html[data-season="{atslēga}"]`, lai dizains neietekmētu parasto lapas režīmu.
2. Eksportē dizaina komponentes no `index.js` un pievieno dinamisku `import()` kartē `src/themes/seasonThemes.js`. Šādi dizaina CSS un dekorācijas tiek ielādētas tikai aktīva dizaina vai priekšskatījuma laikā.
3. Pievieno atslēgu un nosaukumu `raduBurzins_back/config/seasons.php`; `implemented` iestati `true` tikai pēc frontenda dizaina pabeigšanas. Pēc tam izveido vai atjaunini attiecīgo ierakstu Filament sadaļā **Dizains → Svētku dizaini**.
4. Ja dizainam vajadzīgas sveiciena kartītes, atpakaļskaitīšana vai kalendāra atzīmes, eksportē tās pašā dizaina modulī un piesaisti tām `themeKey`.

## cPanel izvietošana

Repozitorija `.cpanel.yml` publicē jau uzbūvēto `dist/` saturu mapē `/home2/raduburz/public_html`; pirms izvietošanas atjauno būvi ar `npm run build` un iekļauj atjaunoto `dist/` Git izmaiņās. cPanel Git Version Control repozitorijam jābūt uz `main` zara.

Būve izmanto `https://api.raduburzins.lv` kā API adresi. `public/.htaccess` nodrošina React maršrutu pāradresēšanu uz `index.html`. Reverb WebSocket servera un `VITE_REVERB_APP_KEY` produkcijas konfigurācija jāiestata atsevišķi; cPanel deploy to automātiski nekonfigurē.

HSTS šajā projektā nav pievienots `.htaccess`; domēna īpašnieks to
aktivizēs tikai pēc HTTPS un drošības pārbaudes.

## Būve, tests un lint

```powershell
npm run build
npm run test
npm run lint
```
