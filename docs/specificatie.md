**FRIDAY ENERGY**   |   Volle stroom vooruit

**SPECIFICATIE  ·  v0.8  ·  16 DECEMBER 2026  ·  INTERN**

# Customer success dashboard in Odoo

*Wat we willen zien en wat daarvoor gebouwd moet worden.*

## 1. Wat we willen

Eén scherm in Odoo dat laat zien welke klanten aandacht nodig hebben. Twee dingen bepalen dat: hoe de batterij presteert tegenover de businesscase, en hoeveel tickets er zijn. Daarnaast zien we per klant of het maandrapport deze maand is verstuurd.

- Bovenaan **vier tegels** met het aantal klanten per health score: rood, oranje, groen en geen data. Klik op een tegel filtert de lijst.
- Daaronder een **lijst van klanten** met zes kolommen: klant, health score, prestatie tegenover de businesscase, tickets in de laatste 6 maanden, **rapport gehad** (vinkje) en **rapport** (knop Bekijk rapport).
- Per klant een knop **Bekijk rapport** die de pdf van het maandrapport opent. Het rapport is per klant, de rest van het dashboard per locatie.
- Klik op een klant en de **locaties klappen eronder open**. De meeste klanten hebben één locatie, het maximum is vier. Per locatie: naam, health score, prestatie en tickets.
- Klik op een locatie opent het **locatiedashboard** (sectie 2).
- Sortering: rood, oranje, groen, geen data. Binnen een kleur de laagste prestatie bovenaan.
- Zoeken op klant en op locatie. Een treffer op een locatie toont de klant met die locatie opengeklapt.
- Locaties met laadinfra van Friday Charge hebben het label **Charge**. Een knop in de lijstkop beperkt de lijst tot klanten met minstens één Charge-locatie.
- Alleen klanten met minstens één locatie in de stage **Klantvoorraad (Installed-base)**.

Prototype: `index.html` in deze map, of het ontwerp in Claude Design (https://claude.ai/artifact/TW5GAvHAbGBbT1m6tHtFYD). Namen en cijfers daarin zijn voorbeelden.

## 2. Het locatiedashboard

Per locatie zien we hier wat er fout ging. Het scherm opent als je in de lijst op een locatie klikt, met een knop terug naar de klanten.

- Bovenaan: locatie, klant en de health score van de laatste volledige maand, met prestatie en tickets.
- Een **maandkeuze** over de laatste 6 maanden. Standaard de laatste volledige maand.
- Een blok **Wat ging er mis in [maand]** met elke afwijking in één zin, bijvoorbeeld: netgrens 3 keer overschreden, hoogste piek 214 kW bij een grens van 200 kW. Bij 3 of meer tickets in de laatste 6 maanden komt daar ook een regel bij. Tickets hebben geen maandcijfer, dus die regel verandert niet met de maandkeuze. Geen afwijking: Niets afwijkends.
- Zeven tegels: de zes gegevens hieronder en **Tickets** (aantal in de laatste 6 maanden, drempel 3 of meer). Een afwijking staat in rood. De tickettegel verandert niet met de maandkeuze.
- Een tabel met de zes maandgegevens over de laatste 6 maanden, zodat je ziet wanneer het misging.
- **Doorklikken.** Elke tegel opent een detailscherm met een knop terug naar de locatie. Ook elke regel bij Wat ging er mis heeft een link Details. De detailschermen volgen de maandkeuze.

| Tegel | Detailscherm toont (alles over de gekozen maand, de cijfers als tabel klapt open) |
| --- | --- |
| Opbrengst uit de markt | Lijn van de opbrengst opgebouwd over de maand, tegenover de businesscase en de drempel van 90%. Staven met de opbrengst per dag |
| Hoogste netpiek en Netgrens overschreden | Lijn van de hoogste piek per dag tegenover de netgrens, met een rode stip bij elke overschrijding en daaronder de momenten |
| Eigen verbruik | Lijn van het verbruik per dag, met de vorige maand ter vergelijking en het gemiddelde |
| Beschikbaarheid | Kalender van de maand met een vakje per dag: rood bij een storing, grijs bij gepland onderhoud. Staven met de uren niet beschikbaar per dag en de momenten van de onderbrekingen |
| Storingen | Kalender van de maand met een rood vakje op elke dag met een storing, en staven met de duur per storing |
| Tickets | Kalender van de maand met een gekleurd vakje op elke dag met een ticket (opgelost of in behandeling) en de tickets van die maand. De samenvatting noemt ook het totaal over 6 maanden |

- Een locatie zonder maandcijfers toont dat in één regel, zonder tegels en tabel.

### 2.1 Friday Charge op het locatiedashboard

Charge is geen apart segment maar een bundel: een locatie is Charge als laadinfra tot wat wij leveren hoort (Denkkader Charge v4.5). Levert de klant de palen zelf, dan is het een gewone batterijlocatie en verandert er niets. De batterij blijft op elke Charge-locatie staan, dus alle regels uit sectie 2 en 3 gelden ongewijzigd.

Op een Charge-locatie komt erbij:

- Onder de titel de situatie, het aantal laadpunten en de rol van de batterij. **Verschuiver** bij een eigen vloot, want de laadvraag is verschuifbaar. **Buffer** bij laden voor derden, een laadplein of een bestaande laadlocatie, want wie aankomt laadt nu.
- Onder Wat ging er mis staan twee **tabbladen**: **Batterij en aansluiting** (grafiek, de zeven bestaande tegels en de tabel) en **Laden** (de tegels hieronder). Elk tabblad toont het aantal afwijkingen in woorden. Netpiek, netgrens en tickets blijven bij de aansluiting, want ze horen bij de locatie. Een locatie zonder laadinfra heeft geen tabbladen.
- De regels bij Wat ging er mis krijgen twee regels erbij voor laadpunten: beschikbaarheid onder de drempel en een of meer storingen.

| Tegel onder Laden | Eenheid | Afwijking als (voorstel) | Opent |
| --- | --- | --- | --- |
| Geladen energie | kWh | Geen; ter vergelijking met vorige maand | Laden |
| Beschikbaarheid laadpunten | % van de maand | Onder 95% | Laadpunten |
| Storingen laadpunten | aantal | Meer dan 0 | Laadpunten |
| Kostprijs per kWh | euro per kWh | Geen; ter vergelijking met vorige maand | Laden |
| Batterij en laden samen | geen cijfer, een doorklik | Geen | Batterij en laden samen |

| Detailscherm | Toont (alles over de gekozen maand) |
| --- | --- |
| Laden | Lijn van de geladen energie per dag met het gemiddelde, en lijn van de kostprijs per kWh per dag met het gewogen gemiddelde |
| Laadpunten | Kalender met een rood vakje op elke dag met een storing aan een laadpunt, en staven met de duur per storing met het aantal laadpunten dat stillag |
| Batterij en laden samen | Lijn van de hoogste piek per dag op de aansluiting met en zonder batterij, tegenover de netgrens. Staven met de geladen energie per dag, direct van het net en via de batterij. De samenvatting zegt op hoeveel dagen de netgrens zonder batterij was overschreden, en hoeveel nu |

**De health score verandert niet.** Prestatie en tickets blijven de twee onderdelen. Een storing aan een laadpunt komt als ticket binnen en telt zo mee. De beschikbaarheid van de laadpunten telt niet apart mee (voorstel, zie sectie 6).

**Grenzen uit het denkkader.** Het dashboard toont kWh, kostprijs en storingen, geen tarieven, bezetting of omzet op een plein: de commerciële exploitatie is van de exploitant. HBE's en ERE's staan er niet als dienst van Friday. Performance fee en vaste vergoeding komen niet in het dashboard of het klantrapport.

| Gegeven | Eenheid | Gebruikt voor | Afwijking als (voorstel) |
| --- | --- | --- | --- |
| Opbrengst uit de markt | euro | Maandrapport | Onder 90% van de businesscase |
| Hoogste netpiek | kW | Maandrapport | Boven de netgrens van de locatie |
| Aantal keren dat de netgrens is overschreden | aantal | Maandrapport | Meer dan 0 |
| Eigen verbruik | kWh | Maandrapport | Geen; ter vergelijking met vorige maand |
| Beschikbaarheid | % van de maand | Maandrapport, health score vraag 1 | Onder 95% |
| Aantal storingen | aantal | Maandrapport | Meer dan 0 |
| Tickets (6 maanden) | aantal | Health score | 3 of meer |

*De netgrens is de importlimiet van de locatie (bestaand veld). Drempels 90% en 95% zijn instelbaar (zie 4.5).*

## 3. De health score

De health score hoort bij de locatie en heeft twee onderdelen. Elk onderdeel is op koers of wijkt af.

| Onderdeel | Hoe we het meten | Wijkt af als |
| --- | --- | --- |
| Prestatie | Opbrengst van de laatste volledige maand, gedeeld door de verwachte opbrengst uit de businesscase voor die maand, in procenten. | Onder 90% |
| Tickets | Aantal tickets aan de locatie dat in de laatste 6 maanden is aangemaakt. | 3 of meer |

| Score | Regel |
| --- | --- |
| Groen | Prestatie en tickets zijn allebei op koers. |
| Oranje | Eén van de twee wijkt af. |
| Rood | Allebei wijken af. |
| Geen data | Opbrengst of verwachting voor de laatste maand ontbreekt. Op tickets alleen geven we geen score. |

*De drempels (90% en 3 tickets in 6 maanden) zijn een eerste voorstel. Maak ze instelbaar (zie 4.5).*

### 3.1 Seizoen

De opbrengst van de batterij hangt deels af van het seizoen, onder meer door het aantal zonuren. Daarom vergelijkt de prestatie elke maand met de **verwachting van dezelfde maand**. Een winterse maand met een lage verwachting en een lage opbrengst staat dus op koers. De regel en de drempel van 90% veranderen niet.

- **De verwachting per kalendermaand komt uit de businesscase.** Heeft die alleen een jaartotaal, dan moet iemand het verdelen met een seizoensprofiel per locatie. Dat profiel hangt af van hoeveel de opbrengst van die locatie van zon afhangt. De verdeling komt uit het businesscasemodel en wordt niet verzonnen.
- **Cumulatieve prestatie (voorstel).** Op het locatiedashboard staat onder de grafiek de opbrengst en de verwachting opgeteld vanaf januari tot en met de gekozen maand, met het percentage. Eén slechte maand door weer valt zo minder op. Het cijfer is ter informatie en telt niet mee in de health score.
- **Weer corrigeren we niet.** Een zonarme maand kan onder de verwachting blijven. Dat staat als oorzaak in de toelichting van de CSM. Een weercorrectie vraagt weerdata en maakt de score moeilijk uit te leggen, dus die komt niet in deze versie.

*In het prototype lopen de voorbeeldverwachtingen van juni tot en met november af, en het cumulatieve cijfer telt over de zes maanden die in beeld zijn.*

### Van locaties naar de klant

| Op de klantregel | Regel |
| --- | --- |
| Health score | De slechtste score van zijn locaties: rood boven oranje boven groen. Geen data alleen als geen enkele locatie data heeft. |
| Prestatie | Opbrengst van alle locaties met data samen, gedeeld door hun verwachting samen. |
| Tickets | Opgeteld over alle locaties. |
| Rapport gehad | Per klant, niet per locatie. Eén maandrapport per klant. |

## 4. Wat er in Odoo moet komen

### 4.1 Nieuw model: maandcijfers per locatie

Eén regel per locatie per maand, bijvoorbeeld als model `x_cs_maandcijfers`. Dit model voedt de prestatie in de health score én het locatiedashboard.

| Veld | Type | Toelichting |
| --- | --- | --- |
| Locatie | many2one `locatie.locatie` | Verplicht. |
| Maand | date | Eerste dag van de maand. Eén regel per locatie per maand. |
| Opbrengst uit de markt | monetary, EUR | Werkelijke opbrengst van die maand. |
| Verwachting | monetary, EUR | Verwachte opbrengst uit de businesscase voor **die kalendermaand**. Niet één vast bedrag per maand: in de winter ligt de verwachting lager dan in de zomer (zie 3.1). |
| Prestatie | float, berekend | Opbrengst gedeeld door verwachting, maal 100. |
| Hoogste netpiek | float, kW | Hoogste piek op de netaansluiting in die maand. |
| Overschrijdingen netgrens | integer | Aantal keren dat de piek boven de importlimiet kwam. |
| Eigen verbruik | float, kWh | Verbruik van de klant in die maand. |
| Beschikbaarheid | float, % | Deel van de maand dat de batterij beschikbaar was. |
| Storingen | integer | Aantal storingen in die maand. |

Vullen: elke maand met een import (csv of xlsx), één regel per locatie, tot er een koppeling met de monitoring is.

### 4.2 Nieuwe velden op de locatie

Op `locatie.locatie`. Berekend en opgeslagen, zodat het dashboard erop kan tellen en filteren.

| Veld | Type | Hoe berekend |
| --- | --- | --- |
| Prestatie laatste maand | float (%) | Prestatie uit de maandcijfers van de laatste volledige maand. Leeg als die regel ontbreekt. |
| Tickets 6 mnd | integer | Aantal tickets in `x_studio_tickets` met een aanmaakdatum in de laatste 6 maanden. |
| Health score | selection: groen, oranje, rood, geen data | De regel uit sectie 3. |
| Laadinfra geleverd | boolean | Ja als laadinfra tot het geleverde geheel hoort. Dit bepaalt of de locatie het label Charge krijgt en de tegels onder Laden. |
| Charge-situatie | selection: eigen vloot, laden voor derden, laadplein als exploitatie, bestaande laadlocatie | Alleen bij laadinfra geleverd. De rol van de batterij volgt hieruit: verschuiver bij eigen vloot, anders buffer. |
| Aantal laadpunten | integer | Alleen bij laadinfra geleverd. |

Herberekenen: elke nacht met een geplande actie, omdat de periode van 6 maanden elke dag verschuift. En direct als er maandcijfers of een ticket bijkomen.

### 4.3 Nieuwe velden op de klant

Op `res.partner`. De eerste drie zijn berekend uit de locaties van de klant, met de regels uit sectie 3.

| Veld | Type | Hoe gevuld |
| --- | --- | --- |
| Health score klant | selection, berekend | Slechtste score van de locaties. |
| Prestatie klant | float (%), berekend | Som opbrengst gedeeld door som verwachting van de locaties met data. |
| Tickets 6 mnd klant | integer, berekend | Som van de locaties. |
| Maandrapport verstuurd op | date | De CSM vinkt aan in het dashboard; dat zet de datum op vandaag. Het vinkje staat aan als de datum in de huidige maand valt. Uitvinken maakt het veld leeg. |

### 4.4 Bestaande velden die we gebruiken

| Technische naam | Gebruik |
| --- | --- |
| `name` | Naam van de locatie. |
| `partner_id` | De klant (Odoo-contact). |
| `x_studio_tickets` | De tickets van de locatie. |
| `x_aa_stage_id` | Alleen stage Klantvoorraad (Installed-base) in het dashboard. |
| `x_studio_importlimiet_in_kw` | De netgrens in het locatiedashboard. Nu een tekstveld: moet een getal worden. |

### 4.5 Instellingen

Vier instelbare waarden, bijvoorbeeld als systeemparameter:

- **Drempel prestatie:** 90 (%)
- **Drempel tickets:** 3
- **Periode tickets:** 6 (maanden)
- **Drempel beschikbaarheid:** 95 (%)

### 4.6 Detailgegevens voor de doorklikschermen

De detailschermen hebben regels onder de maandcijfers nodig. Ze moeten optellen tot het maandcijfer, zodat tegel en detail niet van elkaar afwijken.

| Wat | Velden | Moet optellen tot |
| --- | --- | --- |
| Dagcijfer per locatie | datum, opbrengst (euro), eigen verbruik (kWh), hoogste piek (kW) | Opbrengst en eigen verbruik van de maand, en de hoogste piek van de maand is de hoogste netpiek |
| Netpiek | datum en tijd, piek (kW), duur in minuten | Het aantal boven de netgrens is het aantal overschrijdingen, de hoogste is de hoogste netpiek |
| Onderbreking | begin, einde, oorzaak, soort (storing of gepland onderhoud), status | Het aantal storingen, en samen de beschikbaarheid van de maand |
| Ticket | nummer, datum, onderwerp, status | Tickets 6 mnd (bestaand veld `x_studio_tickets`) |

*In het prototype zijn deze regels verzonnen en afgeleid van de maandcijfers.*

### 4.7 Laadcijfers per locatie (Charge)

Alleen voor locaties met laadinfra geleverd. Eén regel per locatie per maand, bijvoorbeeld als model `x_cs_laadcijfers`, of extra velden op `x_cs_maandcijfers`.

| Veld | Type | Toelichting |
| --- | --- | --- |
| Geladen energie | float, kWh | Totaal van de maand. |
| Beschikbaarheid laadpunten | float, % | Laadpunt-uren beschikbaar gedeeld door alle laadpunt-uren van de maand. Een storing aan 3 van 12 laadpunten telt voor een kwart van die uren. |
| Storingen laadpunten | integer | Aantal storingen in die maand. |
| Kostprijs per kWh | float, euro | Gewogen gemiddelde van de maand: de kosten van de geladen energie gedeeld door de geladen kWh. |

Detailregels voor de doorklikschermen, die optellen tot het maandcijfer:

| Wat | Velden | Moet optellen tot |
| --- | --- | --- |
| Dagcijfer laden | datum, geladen kWh, via de batterij kWh, kostprijs per kWh, hoogste piek zonder batterij (kW) | Geladen energie van de maand. De kostprijs van de maand is het gewogen gemiddelde van de dagen |
| Laadstoring | begin, duur, aantal laadpunten, oorzaak, status | Het aantal storingen, en samen de beschikbaarheid van de laadpunten |

De hoogste piek per dag mét batterij is het bestaande dagcijfer van de aansluiting. De batterij-opbrengst uit de markt blijft in de bestaande maandcijfers staan.

*In het prototype zijn ook deze cijfers verzonnen. Vier voorbeeldklanten hebben Charge: drie met één of meer locaties erbij (een eigen vloot, een hotel met laden voor derden) en Laadhub Veluwe met een laadplein en een bestaande laadlocatie.*

## 5. Het dashboard bouwen

De CSM zet het rapportvinkje in het scherm zelf. De Dashboards-app kan alleen tonen, dus een gewone Odoo-weergave past beter. Voorstel:

- Een menu **Customer success** met dit scherm als startpunt.
- Een lijst van klanten met de locaties als uitklapbare regels eronder. Een lijst van locaties gegroepeerd op klant komt dicht in de buurt, als de groepsregel de klantvelden en het vinkje kan tonen.
- Daarboven de vier tellers per health score, die de lijst filteren.
- Het locatiedashboard als eigen scherm, geopend vanuit de locatieregel.

De technische vorm kies je zelf. Het prototype laat zien wat we willen zien en wat klikbaar moet zijn.

## 6. Nog te regelen

- **Maandcijfers.** Wie zet de opbrengst en de andere cijfers elke maand in Odoo? Tot dat geregeld is, staat bijna elke locatie op geen data.
- **Verwachting per maand.** De businesscase bestaat nog niet in een vaste vorm in Odoo. Iemand moet per locatie de verwachte opbrengst per kalendermaand invullen, met het seizoen erin (zie 3.1). Is er alleen een jaartotaal, dan is een seizoensprofiel per locatie nodig.
- **Cumulatieve prestatie.** Bevestigen of het cijfer vanaf januari op het locatiedashboard komt, en of het later een eigen drempel krijgt.
- **Welke tickets tellen.** Alle tickets, of alleen tickets met de oorzaak bij ons? Storingen bij de netbeheerder of in de eigen installatie van de klant tellen in het CS-plan niet mee.
- **Drempels.** Na een paar maanden meten bevestigen of bijstellen.
- **Beschikbaarheid in de health score.** De lijst noemt beschikbaarheid bij health score vraag 1. De score in sectie 3 gebruikt nu alleen prestatie en tickets. Vastleggen hoe beschikbaarheid meetelt.
- **Bron van de zes gegevens.** Ze komen uit de monitoring. Welke bron en wie de maandcijfers aanlevert, is nog open.
- **Laadkant in de health score.** Voorstel: de score blijft prestatie en tickets, en laadstoringen tellen via tickets mee. Beschikbaarheid van de laadpunten, met drempel 95% als voorstel, telt niet apart mee. Bevestigen of bijstellen.
- **Bron van de laaddata.** Geladen kWh, beschikbaarheid en storingen komen waarschijnlijk uit het platform van de CPO-partner en niet uit Odoo. Welke bron en wie de cijfers aanlevert, is nog open.
- **Kostprijs per kilometer.** Bij een eigen vloot rekent de klant in kostprijs per kilometer. Dat vraagt kilometergegevens die we waarschijnlijk niet hebben, dus het dashboard toont kostprijs per kWh. Besluit of kilometers later erbij komen.
- **Rapportvinkje.** Nu zet de CSM het met de hand. Gaat het maandrapport later vanuit Odoo de deur uit, dan kan de datum vanzelf gevuld worden.

## 7. Niet in deze versie

Onvrede, betrokkenheid, de CSM per klant, check-ins, en het maken en versturen van het maandrapport zelf. Die komen later, als dit dashboard draait.

## Wijzigingen

- **v0.8, 16 december 2026:** seizoen. De verwachting is per kalendermaand en loopt mee met het seizoen (nieuwe sectie 3.1). Op het locatiedashboard komen een cumulatieve prestatie als voorstel en de rijen Businesscase en Prestatie in de tabel. De health score is niet gewijzigd.
- **v0.7, 16 december 2026:** Friday Charge. Locaties met laadinfra krijgen het label Charge, een tweede groep tegels Laden en drie detailschermen: Laden, Laadpunten en Batterij en laden samen. Nieuwe sectie 2.1, velden in 4.2, nieuwe sectie 4.7 en drie punten in sectie 6. De health score is niet gewijzigd.
- **v0.6, 16 december 2026:** de zeven tegels en de regels bij Wat ging er mis openen een detailscherm met grafieken (sectie 2). Nieuwe sectie 4.6 met de detailgegevens die daarvoor nodig zijn.
- **v0.5, 16 december 2026:** een knop Bekijk rapport per klant in de lijst, die het maandrapport als pdf opent. Het rapport staat niet op het locatiedashboard.
- **v0.4, 16 december 2026:** tickets per locatie als zevende tegel op het locatiedashboard en als regel bij Wat ging er mis.
- **v0.3, 16 december 2026:** locatiedashboard met de zes maandgegevens, model uitgebreid tot maandcijfers per locatie, importlimiet als netgrens, drempel beschikbaarheid.
- **v0.2, 16 december 2026:** lijst per klant in plaats van per locatie, locaties uitklapbaar onder de klant, regels van locatie naar klant, vinkje maandrapport met het veld Maandrapport verstuurd op, en een gewone Odoo-weergave in plaats van de Dashboards-app.
- **v0.1, 14 december 2026:** eerste versie.

	Friday Energy: Customer success dashboard in Odoo · Intern · v0.8	fridayenergy.nl
