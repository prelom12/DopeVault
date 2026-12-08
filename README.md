# DopeVault Cockpit (mk13)

**DopeVault Cockpit** er ein mobilorientert ballistikkalkulator, skuddlogg og skyttarperm bygd som ei sjølvkøyrande Progressive Web App (PWA). Appen er laga for rask bruk på skytebana og i felt, med full støtte for offline-bruk og lokal lagring utan eksterne tenarar.

---

## Hovudfunksjonar

### Kalkulator og ballistikk
* **Ballistikk-motor:** Støttar G1- og G7-modellar, siktelinje, innskytingsavstand, temperaturjustert utgangsfart ($V_0$), lufttrykk/høgd over havet, luftfukt, helling og spinndrift.
* **Klikkverdiar:** Støttar `0,1 MIL`, `0,05 MIL`, `0,2 MIL`, samt `¼ MOA`, `⅛ MOA`, `½ MOA` og `1 MOA`.
* **Interaktivt vindhjul:** Drei hjulet for å velje vindretning etter klokka (1–12) og kombiner med vindstyrke i m/s.
* **Feltmodus:** Eige forenkla grensesnitt med store tal, raske avstandsknappar (`−10`, `−1`, `+1`, `+10`) og skjerm-våkenhald (`Wake Lock`).
* **Klikktabell og kulebane:** Visuell kulebanegraf (15–600 m) og klikktabell frå 25 til 600 meter.

### Kalibrering per kombinasjon (D.O.P.E.)
* **Isolerte profilar:** Kvar kombinasjon av **våpen + ammunisjon** har sin eigen kalibreringsprofil. Logga treff påverkar aldri andre kombinasjonar eller oppgitte grunndata.
* **Lærande kalibrering:** Logg faktiske klikk i felt eller på bane for å tilpasse $V_0$, ballistisk koeffisient (BC) og vindfaktor, og følg utviklinga frå oppgitt til kalibrert verdi over tid.

### Utstyr, skuddteljar og pussing
* **Utstyrsoversikt:** Administrer fleire våpen og ammunisjonstypar med automatisk oppteljing av skudd og økter per våpen, ammunisjon og kombinasjon.
* **Vedlikehald / pussing:** Set pussintervall per våpen med automatisk nedteljing basert på registrerte skudd og eigen pusselogg.

### Økter og skyttarperm
* **Økt- og stevnelogg:** Støttar trening, cup og stevne med oppsett for mellom anna NJFF Jaktfeltcup, DFS Jegerklasse, DFS Baneskyting, DFS Feltskyting og fri trening med skiveinndeling og cup-sammendrag.
* **Skyttarinfo og dokument:** Lagre skyttarinfo og bilete av våpenkort, medlemskort, kursbevis og jegeravgift lokalt med utløpsvarsel.

---

## Installasjon på mobil (PWA)

Appen blir publisert via **GitHub Pages** og kan installerast direkte på startskjermen utan adressefelt og faner:

1. Opne GitHub Pages-lenkja https://prelom12.github.io/DopeVault/ i **Chrome** (Android) eller **Safari** (iOS).
2. **Android (Chrome):** Trykk på menyen (`⋮`) → **Installer app** eller **Legg til på startskjermen**.
3. **iPhone (Safari):** Trykk på **Del**-ikonet → **Legg til på Hjem-skjerm**.

---

## Filstruktur i repositoryet

```text
.
├── index.html             # Komplett applikasjon (HTML, CSS og JavaScript)
├── manifest.json          # PWA-manifest for fullskjerm (standalone) og appikon
├── sw.js                  # Service Worker for offline-støtte og hurtiglager
├── icon-192.png           # Appikon 192×192 (valfritt, SVG-fallback finst i manifest)
├── icon-512.png           # Appikon 512×512 (valfritt)
├── icon-maskable-512.png  # Maskerbart appikon for Android (valfritt)
├── apple-touch-icon.png   # Ikon for iOS-heimeskjerm (valfritt)
└── README.md              # Denne dokumentasjonen
```

---

## Datalagring og sikkerheitskopi

* **100 % lokal lagring:** Alle våpen, ammunisjonstypar, kalibreringar og økter ligg lokalt i nettlesarens `localStorage` (`skuddlogg-v1`), medan dokumentbilete ligg i `IndexedDB` (`skuddlogg-img`).
* **Ingen skyteneste:** Data blir aldri sendt til eksterne tenarar.
* **Sikkerheitskopi:** Bruk **Data og sikkerheitskopi → Last ned fil** (inkluderer dokumentbilete) eller **Vis som tekst** inne i appen for å ta jamlege reservekopiar. Eldre sikkerheitskopiar frå `mk11` og `mk12c` blir automatisk migrerte ved oppstart eller import.
