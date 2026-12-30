# DopeVault

**Versjon 1.6** – ballistikkalkulator, skuddlogg og skyttarperm for rifleskyttarar og jegerar.

DopeVault er ei sjølvstendig nettapp (PWA) som du installerer på mobil, nettbrett eller PC. Appen fungerer utan nett på skytebana, og alle data ligg lokalt på eininga di. Ingenting blir sendt til eksterne tenarar.

Trykk på **DopeVault** øvst i appen for å opne denne sida.

---

## Nytt i versjon 1.6

- **Sikte-HUD** viser høgde og vind, med avstandsknappar og **Feltmodus** rett under.
- **Kort** som du opnar ved å trykke: Vind, Forhold, Utstyr, Kalibrering, D.O.P.E. og Klikktabell. Opne økter og skyttarsida er òg delte inn i kort.
- **Backup** har fått eigen knapp øvst, og Kalkulator, Økter og Skyttar ligg nedst på skjermen.
- **Breie skjermar:** to kolonnar, og førehandsvising av økter (trykk ein gong til for å opne).
- **Jakttider:** ny knapp på Skyttar-sida som viser kva som er lov å jakte på i dag.
- **Skyttarinfo** redigerer du ved å trykke på skyttarkortet.
- Cup-diagram i øktlista, og gul ramme på dokument som har gått ut eller går ut om under 60 dagar.

## Nytt i versjon 1.5

- Nytt felt: **Nullpunkt** (klikk ned frå toppen av kikkertsiktet), lagra per våpen + ammunisjon og vist i feltmodus.
- Meir kompakt feltmodus, og gullfarga knapp når modusen er på.
- Nytt vindhjul, og raude sletteknappar.

## Kalkulator og ballistikk

- **Ballistikkmotor** med G1- og G7-modellar, siktehøgd, innskytingsavstand, temperaturjustert utgangsfart (V0), lufttrykk eller høgd over havet, luftfukt, helling og spinndrift.
- **Klikkverdiar:** 0,1 MIL, 0,05 MIL, 0,2 MIL, ¼ MOA, ⅛ MOA, ½ MOA og 1 MOA.
- **Vindhjul:** drei hjulet til klokkeretninga vinden kjem frå (1–12), og vel vindfart i m/s (kortet **Vind**).
- **Feltmodus:** store tal, all glødeffekt er slått av for betre kontrast, og skjermen held seg vaken.
- **Kulebanegraf** (15–600 m) og **klikktabell** (25–600 m).

## Kalibrering per kombinasjon (D.O.P.E.)

- Kvar kombinasjon av **våpen + ammunisjon** har sin eigen kalibreringsprofil. Ei kalibrering påverkar aldri andre kombinasjonar, og oppgitte grunndata blir aldri overskrivne.
- Logg kor mange klikk du faktisk trong, så tilpassar kalkulatoren V0, BC og vindfaktor. Du kan følgje utviklinga frå oppgitt til kalibrert verdi.

## Utstyr, skuddteljar og pussing

- **Nullpunkt:** noter på kortet «Aktiv kombinasjon» kor mange klikk det er frå toppen og ned til nullpunktet. Talet høyrer til våpen + ammunisjon og byter når du byter kombinasjon.
- Fleire våpen og ammunisjonstypar, med automatisk teljing av skudd og økter per våpen, ammunisjon og kombinasjon.
- Pussintervall per våpen med nedteljing basert på registrerte skudd, og eigen pusselogg.

## Økter

- Trening, cup og stevne, med oppsett for NJFF Jaktfeltcup, NJFF Jaktfelt ute, DFS Jegerklasse, DFS Baneskyting, DFS Feltskyting og fri trening med skiveinndeling.
- Cup-samandrag med dei beste rundane og tilleggsverdiar (skille, inner, innertiarar).

## Kongsberg import

Skyt du på elektroniske skiver frå Kongsberg Targets, kan treffa hentast automatisk frå live.kongsbergtargets.com.

**1. Installer loggaren (éin gong)**

1. Installer **Firefox** på nettbrettet eller mobilen.
2. Legg til utvidinga **Violentmonkey** (eller Tampermonkey) i Firefox.
3. Opne https://prelom12.github.io/DopeVault/dopevault-kt-loggar.user.js i Firefox, og trykk **Installer**. Seinare oppdateringar kjem automatisk.

**2. På skytebana**

1. Opne live.kongsbergtargets.com i Firefox, og gå til di eiga skive. Det grøne DopeVault-panelet nede til høgre viser at loggaren er aktiv.
2. Trykk **Ny økt** i panelet før du startar, og vel deg sjølv i lista om du ikkje alt er valt.
3. **Tøm liste** fjernar andre skyttarar frå lista. Deg sjølv og dine seriar blir verande.
4. Skyt som vanleg. Kvar gong skiva blir nullstilt, blir serien lagra, og ein ny serie startar.
5. Trykk **Last ned** (fil) eller **Kopier** (utklippstavle) når du er ferdig.

**3. I DopeVault**

1. Gå til **Økter**, og trykk **✦ Kongsberg import**.
2. Vel fila, eller lim inn teksten.
3. Vel seriar, våpen, ammunisjon, kategori, programtype og stad. Alle seriane kan bli éi økt, eller éi økt per serie.

Importerte økter får eit **treffbilete** med middeltreffpunkt, gruppestorleik (største avstand senter–senter), snittradius, standardavvik og klikkforslag for å flytte treffpunktet til senter. Treffa blir teikna i rett målestokk på DFS-skiva for avstanden (15, 100, 200 eller 300 m). Andre avstandar får eit mm-rutenett. Har økta fleire seriar, kan du vise éin serie om gongen (dei andre blir grå), og tabellen «Serie for serie» viser korleis middeltreffpunkt og gruppe endra seg mellom seriane.

Loggaren berre les det nettlesaren alt tek imot. Han endrar ingenting på Kongsberg-sida. Han byggjer på eit uoffisielt dataformat, så han kan slutte å virke om Kongsberg endrar sida si.

## Skyttarinfo og dokument

Trykk på skyttarkortet øvst for å endre namn, SkytterID og skyttarlag, og trykk ein gong til for å lukke.

Lagre namn, SkytterID, skyttarlag og bilete av våpenkort, medlemskort, kursbevis og jegeravgift. Appen varslar når eit dokument nærmar seg utløpsdatoen.

## Jakttider

Trykk **Jakttider** på Skyttar-sida. Oversikta viser jakt- og fangsttider for storvilt, rovdyr, småvilt, fugl og sjøpattedyr, og reknar ut frå dagens dato kva som er ope og når det opnar. Julefred og påskefred er med.

- Søk på art eller område, filtrer på gruppe og kaliber/våpen, eller vel ein annan dato.
- Kvar art viser våpenkravet.
- Reglane ligg fast i `jakttider.html` (henta 30.12.2026) og oppdaterer seg ikkje sjølve. Lokale forskrifter, kvotar og stopp i jakta må du sjekke før du går ut.

---

## Installasjon (PWA)

1. Opne https://prelom12.github.io/DopeVault/ i **Chrome** (Android) eller **Safari** (iOS/iPadOS).
2. **Android:** meny (⋮) → **Installer app** eller **Legg til på startskjermen**.
3. **iPhone og iPad:** **Del** → **Legg til på Hjem-skjerm**.

Appen tilpassar seg skjermen i både ståande og liggjande format: éi kolonne på mobil i ståande, og to kolonnar på nettbrett, PC og mobil i liggjande.

## Filer i repositoryet

```text
.
├── index.html                   # Heile appen (HTML, CSS og JavaScript)
├── jakttider.html               # Jakttider, opna frå Skyttar-sida
├── manifest.json                # PWA-manifest
├── sw.js                        # Service worker for offline-bruk
├── dopevault-kt-loggar.user.js  # Userscript for Kongsberg import
├── README.md                    # Denne sida (blir òg vist inne i appen)
├── .nojekyll                    # Får GitHub Pages til å levere README.md urørt
├── icon-192.png                 # Appikon (valfritt)
├── icon-512.png                 # Appikon (valfritt)
├── icon-maskable-512.png        # Maskerbart ikon for Android (valfritt)
└── apple-touch-icon.png         # Ikon for iOS-heimeskjerm (valfritt)
```

## Data og sikkerheitskopi

- Tekstdata ligg i nettlesarens localStorage (`skuddlogg-v1`), og dokumentbilete i IndexedDB (`skuddlogg-img`).
- Data følgjer **ikkje** med mellom einingar eller nettlesarar. Å tømme nettlesardata kan slette alt.
- Ta jamleg sikkerheitskopi med knappen **Backup** øvst i appen. **Last ned fil** tek med dokumentbileta.
- Import av sikkerheitskopi erstattar alt, men dine noverande data blir lagra som reservekopi først. Kongsberg import legg berre til nye økter.
- Sikkerheitskopiar frå eldre versjonar blir migrerte automatisk.

---

Skrifta Chakra Petch er lisensiert under SIL Open Font License 1.1.

DopeVault versjon 1.6 · dataformat 13
