# Customer success dashboard (prototype)

Klikbaar prototype van het customer success dashboard dat Friday Energy in Odoo laat bouwen. Het laat zien wat we in Odoo willen zien en hoe het werkt. Het is geen productiecode: de developer bouwt het echte dashboard in Odoo, aan de hand van dit prototype en `docs/specificatie.md`.

## Starten

Open `index.html` in een browser. Er is geen build en geen npm.
Wil je een lokale server: `python3 -m http.server 8000` en open http://localhost:8000.

## Structuur

```
index.html          kader (Odoo-achtige balk en zijmenu) en de scripts
css/styles.css      alle stijl; kleuren als variabelen in :root
js/data.js          voorbeelddata (window.CS_DATA), in de vorm van het Odoo-model
js/app.js           regels, weergave en routering
assets/             logo Friday Energy en voorbeeldrapport (pdf)
docs/               specificatie voor de developer (markdown en Word)
```

Drie schermen, gekozen via de hash:

- `#/` klantoverzicht: vier tegels met het aantal klanten per health score (klik filtert), zoeken op klant en locatie, een lijst van klanten met de locaties uitklapbaar eronder (1 tot 4 per klant), en per klant een vinkje "Rapport gehad".
- `#/locatie/<klantId>/<nr>` locatiedashboard: health score van de locatie, maandkeuze, "Wat ging er mis in [maand]", zeven tegels (de zes maandgegevens en tickets over 6 maanden), en een tabel van de laatste 6 maanden. De tegels en de regels bij "Wat ging er mis" zijn links naar het detailscherm.
- `#/locatie/<klantId>/<nr>/<onderwerp>` detailscherm, onderwerp is `opbrengst`, `net`, `eigen`, `beschikbaarheid`, `storingen` of `tickets`, en bij Charge ook `laden`, `laadpunten` of `samenspel`. Toont altijd de gekozen maand: grafieken (lijn en staaf als losse SVG's in `js/app.js`, geen bibliotheek, breedte volgt het scherm) en een kalender met een vakje per dag, met de cijfers als tabel erachter. De detailregels staan onderaan `js/data.js` en zijn afgeleid van de maandcijfers.

Friday Charge (laadpalen en laadpleinen, v0.7): een locatie met `laden` in `js/data.js` is een Charge-locatie. Ze heeft het label Charge, een tabblad Laden naast het tabblad Batterij en aansluiting en drie extra detailschermen. De batterij blijft erbij, en de health score is ongewijzigd. Locaties zonder `laden` zijn gewone batterijlocaties. Houd je aan de grenzen uit het Charge-denkkader: geen tarieven, bezetting of omzet van een plein, HBE's en ERE's niet als dienst van Friday, performance fee niet in het dashboard.

## Werkafspraken

- Vanilla HTML, CSS en JavaScript. Geen framework, geen build, geen ES-modules: `index.html` moet ook vanaf schijf openen.
- Alle tekst in de interface is Nederlands.
- Alleen voorbeelddata in `js/data.js`. Zet hier nooit echte klantnamen, medewerkers of cijfers uit Odoo of de klantlijst in.
- De regels staan op twee plekken: in `js/app.js` (sectie Regels en de functie `fout` in het locatiedashboard) en in `docs/specificatie.md`. Pas je een regel of drempel aan, pas dan beide aan en zet onder Wijzigingen in de specificatie een regel met het nieuwe versienummer. De Word-versie in `docs/` maak je daarna opnieuw, of je vraagt het in Claude.
- Drempels komen uit `CS_DATA.drempels`; zet ze nergens anders vast.
- Toegankelijk: echte `<button>` en `<a>`, zichtbare focus, tekstcontrast minstens 4.5:1, klikdoelen minstens 44 px. Kleur nooit als enige signaal: een status heeft altijd ook een woord.
- Het moet ook op een smal scherm werken.
- Controleer na een wijziging in een browser: overzicht, een tegel aanklikken, een klant uitklappen, zoeken op "koel", een locatie openen, een andere maand kiezen, terug, en een locatie zonder data (`#/locatie/dcoost/3`).

## Huisstijl Friday Energy

- Font: Quicksand, via Google Fonts. In het dashboard alleen Regular (400) en Medium (500), geen Bold, en labels in gewone zinnen met een hoofdletter vooraan, niet in hoofdletters (besluit na de unslop-ronde van december 2026).
- Vier merkkleuren, geen andere voor merkelementen:
  - donkergroen `#4A7572`: lijnen, kaders, tabelkoppen, iconen
  - blauwgroen `#009578`: accent, knoppen, markeringen
  - donkerblauw `#003A5D`: titels en tekst
  - korenblauw `#008FDB`: highlights, links, focus
- Rood, oranje, groen en grijs zijn alleen statuskleuren voor de health score (variabelen in `:root`).
- Logo: `assets/friday-energy-logo.png`, groen, alleen op een lichte achtergrond. Niet vervormen, niet hertekenen, geen filter om het wit te maken. Een witte variant bestaat nog niet.
- Schrijf altijd "Friday Energy": twee woorden, twee hoofdletters. Webadres `fridayenergy.nl`.
- Geen gedachtestreepje als pauze in een zin.
- Is de skill `fe-canon` beschikbaar, dan gaat `huisstijl.md` daaruit boven deze lijst.

## Wat vaststaat en wat nog open is

Vast (besloten door de gebruiker):
- Health score per locatie uit twee onderdelen: prestatie tegenover de businesscase en aantal tickets. Geen onvrede en geen betrokkenheid.
- Lijst per klant met de locaties eronder; klik op een locatie opent het locatiedashboard.
- Vinkje "Rapport gehad" per klant voor het maandelijkse rapport.
- De zes gegevens op het locatiedashboard en waarvoor ze gebruikt worden (tabel in de specificatie).
- De verwachting uit de businesscase is per kalendermaand en loopt mee met het seizoen (v0.8): de prestatie vergelijkt elke maand met de verwachting van die maand. Het cumulatieve cijfer op het locatiedashboard is ter informatie en telt niet mee in de score. Alle zeven tegels openen een detailscherm (v0.6). De totalen daar kloppen met de tegel; houd dat zo als je de voorbeelddata aanpast. Dat geldt ook voor de laadcijfers.
- Per klant een knop "Bekijk rapport" in de lijst die het maandrapport (pdf) opent (`assets/voorbeeldrapport.pdf`, verzonnen cijfers, v0.5). Het rapport staat niet op het locatiedashboard.
- Tickets per locatie staan ook als zevende tegel op het locatiedashboard en als regel bij "Wat ging er mis" (v0.4).

Voorstel, nog te bevestigen (zie sectie 6 van de specificatie):
- Drempels: prestatie 90%, 3 tickets in 6 maanden, beschikbaarheid 95%.
- Klant krijgt de score van zijn slechtste locatie.
- Wat "health score vraag 1" bij beschikbaarheid betekent.

## Herkomst

De eerste versie is gemaakt in Claude Design: https://claude.ai/artifact/TW5GAvHAbGBbT1m6tHtFYD
Dit project is daarvan afgeleid. Wijzigingen hier gaan niet vanzelf terug naar dat ontwerp.
