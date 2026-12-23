/*
 * Voorbeelddata voor het customer success dashboard.
 * Alle klantnamen en cijfers zijn verzonnen. Zet hier nooit echte klantdata in.
 *
 * Vorm volgt het Odoo-model uit docs/specificatie.md:
 * - klant (res.partner): naam, rapportGehad (in Odoo: datum "Maandrapport verstuurd op" in de huidige maand)
 * - locatie (locatie.locatie): naam, tickets6m (telling uit x_studio_tickets), netgrens (x_studio_importlimiet_in_kw)
 * - maandcijfers (x_cs_maandcijfers): één regel per locatie per maand. Lege lijst = geen data.
 *   De verwachting loopt mee met het seizoen: hoog in de zomer, laag in de winter (verzonnen verloop).
 * - laden (alleen bij Friday Charge): situatie, aantal laadpunten, en per maand de beschikbaarheid en het aantal
 *   storingen van de laadpunten. De rest van de laadcijfers wordt onderaan dit bestand verzonnen.
 *   Een locatie zonder laden is een gewone batterijlocatie.
 */
window.CS_DATA = {
  peilmaand: "2026-11",
  rapportMaand: "december",
  drempels: {
    prestatie: 90,
    tickets: 3,
    ticketPeriodeMaanden: 6,
    beschikbaarheid: 95,
    beschikbaarheidLaden: 95   // voorstel: zelfde drempel als de batterij
  },
  klanten: [
    {
      id: "brouwer",
      naam: "Metaalbewerking Brouwer B.V.",
      rapportGehad: true,
      locaties: [
        {
          naam: "Hal 1, Almelo",
          tickets6m: 1,
          netgrens: 300,
          maandcijfers: [
            { maand: "2026-06", opbrengst: 2450, verwachting: 2520, piek: 279, overschrijdingen: 0, eigenVerbruik: 40600, beschikbaarheid: 99, storingen: 0 },
            { maand: "2026-07", opbrengst: 2520, verwachting: 2620, piek: 287, overschrijdingen: 0, eigenVerbruik: 36900, beschikbaarheid: 98.9, storingen: 0 },
            { maand: "2026-08", opbrengst: 2320, verwachting: 2420, piek: 277, overschrijdingen: 0, eigenVerbruik: 37800, beschikbaarheid: 98.7, storingen: 0 },
            { maand: "2026-09", opbrengst: 1780, verwachting: 2000, piek: 285, overschrijdingen: 0, eigenVerbruik: 38700, beschikbaarheid: 98.5, storingen: 1 },
            { maand: "2026-10", opbrengst: 1310, verwachting: 1470, piek: 293, overschrijdingen: 0, eigenVerbruik: 39600, beschikbaarheid: 98.4, storingen: 1 },
            { maand: "2026-11", opbrengst: 920, verwachting: 1050, piek: 296, overschrijdingen: 0, eigenVerbruik: 38400, beschikbaarheid: 97.8, storingen: 1 }
          ]
        },
        {
          naam: "Hal 2, Almelo",
          tickets6m: 4,
          netgrens: 300,
          maandcijfers: [
            { maand: "2026-06", opbrengst: 2450, verwachting: 2520, piek: 288, overschrijdingen: 0, eigenVerbruik: 54800, beschikbaarheid: 97.9, storingen: 0 },
            { maand: "2026-07", opbrengst: 2440, verwachting: 2620, piek: 298, overschrijdingen: 0, eigenVerbruik: 54600, beschikbaarheid: 96, storingen: 1 },
            { maand: "2026-08", opbrengst: 2150, verwachting: 2420, piek: 309, overschrijdingen: 2, eigenVerbruik: 54500, beschikbaarheid: 94.2, storingen: 1 },
            { maand: "2026-09", opbrengst: 1720, verwachting: 2000, piek: 319, overschrijdingen: 3, eigenVerbruik: 54400, beschikbaarheid: 92.4, storingen: 2 },
            { maand: "2026-10", opbrengst: 1200, verwachting: 1470, piek: 329, overschrijdingen: 3, eigenVerbruik: 54300, beschikbaarheid: 90.5, storingen: 2 },
            { maand: "2026-11", opbrengst: 800, verwachting: 1050, piek: 334, overschrijdingen: 4, eigenVerbruik: 52300, beschikbaarheid: 88.5, storingen: 3 }
          ]
        }
      ]
    },
    {
      id: "groenrijk",
      naam: "Kwekerij Groenrijk B.V.",
      rapportGehad: true,
      locaties: [
        {
          naam: "Kas 1, Dronten",
          tickets6m: 0,
          netgrens: 600,
          maandcijfers: [
            { maand: "2026-06", opbrengst: 4790, verwachting: 5040, piek: 552, overschrijdingen: 0, eigenVerbruik: 95900, beschikbaarheid: 99.3, storingen: 0 },
            { maand: "2026-07", opbrengst: 5200, verwachting: 5250, piek: 542, overschrijdingen: 0, eigenVerbruik: 92400, beschikbaarheid: 99.8, storingen: 0 },
            { maand: "2026-08", opbrengst: 4680, verwachting: 4830, piek: 533, overschrijdingen: 0, eigenVerbruik: 100400, beschikbaarheid: 99.6, storingen: 0 },
            { maand: "2026-09", opbrengst: 3790, verwachting: 3990, piek: 559, overschrijdingen: 0, eigenVerbruik: 97000, beschikbaarheid: 99.4, storingen: 0 },
            { maand: "2026-10", opbrengst: 2910, verwachting: 2940, piek: 550, overschrijdingen: 0, eigenVerbruik: 93500, beschikbaarheid: 99.9, storingen: 0 },
            { maand: "2026-11", opbrengst: 2040, verwachting: 2100, piek: 548, overschrijdingen: 0, eigenVerbruik: 96000, beschikbaarheid: 99.6, storingen: 0 }
          ]
        },
        {
          naam: "Kas 2, Dronten",
          tickets6m: 1,
          netgrens: 600,
          maandcijfers: [
            { maand: "2026-06", opbrengst: 5090, verwachting: 5040, piek: 531, overschrijdingen: 0, eigenVerbruik: 101300, beschikbaarheid: 99.7, storingen: 0 },
            { maand: "2026-07", opbrengst: 5090, verwachting: 5250, piek: 547, overschrijdingen: 0, eigenVerbruik: 104700, beschikbaarheid: 99.9, storingen: 0 },
            { maand: "2026-08", opbrengst: 4780, verwachting: 4830, piek: 562, overschrijdingen: 0, eigenVerbruik: 108200, beschikbaarheid: 99.5, storingen: 0 },
            { maand: "2026-09", opbrengst: 4030, verwachting: 3990, piek: 577, overschrijdingen: 0, eigenVerbruik: 99300, beschikbaarheid: 99.8, storingen: 0 },
            { maand: "2026-10", opbrengst: 3030, verwachting: 2940, piek: 556, overschrijdingen: 0, eigenVerbruik: 102700, beschikbaarheid: 100, storingen: 0 },
            { maand: "2026-11", opbrengst: 2120, verwachting: 2100, piek: 571, overschrijdingen: 0, eigenVerbruik: 102500, beschikbaarheid: 99.9, storingen: 0 }
          ]
        },
        {
          naam: "Koelhuis, Biddinghuizen",
          tickets6m: 3,
          netgrens: 200,
          maandcijfers: [
            { maand: "2026-06", opbrengst: 2340, verwachting: 2520, piek: 189, overschrijdingen: 0, eigenVerbruik: 61800, beschikbaarheid: 97.9, storingen: 0 },
            { maand: "2026-07", opbrengst: 2460, verwachting: 2620, piek: 191, overschrijdingen: 0, eigenVerbruik: 59500, beschikbaarheid: 97, storingen: 0 },
            { maand: "2026-08", opbrengst: 2170, verwachting: 2420, piek: 193, overschrijdingen: 0, eigenVerbruik: 64700, beschikbaarheid: 95.4, storingen: 1 },
            { maand: "2026-09", opbrengst: 1700, verwachting: 2000, piek: 207, overschrijdingen: 2, eigenVerbruik: 62500, beschikbaarheid: 93.8, storingen: 1 },
            { maand: "2026-10", opbrengst: 1280, verwachting: 1470, piek: 209, overschrijdingen: 3, eigenVerbruik: 60300, beschikbaarheid: 92.9, storingen: 2 },
            { maand: "2026-11", opbrengst: 860, verwachting: 1050, piek: 214, overschrijdingen: 3, eigenVerbruik: 61800, beschikbaarheid: 91.2, storingen: 2 }
          ]
        }
      ]
    },
    {
      id: "linde",
      naam: "Zorgcentrum De Linde",
      rapportGehad: false,
      locaties: [
        {
          naam: "De Linde, Ede",
          tickets6m: 3,
          netgrens: 250,
          maandcijfers: [
            { maand: "2026-06", opbrengst: 2520, verwachting: 2520, piek: 221, overschrijdingen: 0, eigenVerbruik: 43500, beschikbaarheid: 99.2, storingen: 0 },
            { maand: "2026-07", opbrengst: 2500, verwachting: 2620, piek: 228, overschrijdingen: 0, eigenVerbruik: 45000, beschikbaarheid: 99, storingen: 0 },
            { maand: "2026-08", opbrengst: 2320, verwachting: 2420, piek: 234, overschrijdingen: 0, eigenVerbruik: 46500, beschikbaarheid: 98.1, storingen: 1 },
            { maand: "2026-09", opbrengst: 1940, verwachting: 2000, piek: 240, overschrijdingen: 0, eigenVerbruik: 42700, beschikbaarheid: 97.9, storingen: 1 },
            { maand: "2026-10", opbrengst: 1440, verwachting: 1470, piek: 232, overschrijdingen: 0, eigenVerbruik: 44200, beschikbaarheid: 97.7, storingen: 2 },
            { maand: "2026-11", opbrengst: 1000, verwachting: 1050, piek: 238, overschrijdingen: 0, eigenVerbruik: 44100, beschikbaarheid: 97.1, storingen: 2 }
          ]
        }
      ]
    },
    {
      id: "vandijk",
      naam: "Bakkerij Van Dijk",
      rapportGehad: true,
      locaties: [
        {
          naam: "Bakkerij, Hoorn",
          tickets6m: 0,
          netgrens: 150,
          maandcijfers: [
            { maand: "2026-06", opbrengst: 2360, verwachting: 2520, piek: 135, overschrijdingen: 0, eigenVerbruik: 21200, beschikbaarheid: 99.4, storingen: 0 },
            { maand: "2026-07", opbrengst: 2440, verwachting: 2620, piek: 138, overschrijdingen: 0, eigenVerbruik: 21300, beschikbaarheid: 99.3, storingen: 0 },
            { maand: "2026-08", opbrengst: 2200, verwachting: 2420, piek: 141, overschrijdingen: 0, eigenVerbruik: 21500, beschikbaarheid: 99.3, storingen: 0 },
            { maand: "2026-09", opbrengst: 1800, verwachting: 2000, piek: 144, overschrijdingen: 0, eigenVerbruik: 21600, beschikbaarheid: 99.3, storingen: 0 },
            { maand: "2026-10", opbrengst: 1300, verwachting: 1470, piek: 146, overschrijdingen: 0, eigenVerbruik: 21800, beschikbaarheid: 99.3, storingen: 0 },
            { maand: "2026-11", opbrengst: 920, verwachting: 1050, piek: 149, overschrijdingen: 0, eigenVerbruik: 21700, beschikbaarheid: 99.2, storingen: 0 }
          ]
        }
      ]
    },
    {
      id: "dcoost",
      naam: "Distributiecentrum Oost B.V.",
      rapportGehad: true,
      locaties: [
        {
          naam: "DC Zwolle",
          tickets6m: 0,
          netgrens: 800,
          maandcijfers: [
            { maand: "2026-06", opbrengst: 2470, verwachting: 2520, piek: 699, overschrijdingen: 0, eigenVerbruik: 189000, beschikbaarheid: 99.7, storingen: 0 },
            { maand: "2026-07", opbrengst: 2550, verwachting: 2620, piek: 733, overschrijdingen: 0, eigenVerbruik: 184200, beschikbaarheid: 99.6, storingen: 0 },
            { maand: "2026-08", opbrengst: 2460, verwachting: 2420, piek: 719, overschrijdingen: 0, eigenVerbruik: 179400, beschikbaarheid: 99.5, storingen: 0 },
            { maand: "2026-09", opbrengst: 2030, verwachting: 2000, piek: 706, overschrijdingen: 0, eigenVerbruik: 174600, beschikbaarheid: 99.4, storingen: 0 },
            { maand: "2026-10", opbrengst: 1480, verwachting: 1470, piek: 692, overschrijdingen: 0, eigenVerbruik: 169800, beschikbaarheid: 99.9, storingen: 0 },
            { maand: "2026-11", opbrengst: 1070, verwachting: 1050, piek: 702, overschrijdingen: 0, eigenVerbruik: 180400, beschikbaarheid: 99.8, storingen: 0 }
          ]
        },
        {
          naam: "DC Deventer",
          tickets6m: 1,
          netgrens: 800,
          maandcijfers: [
            { maand: "2026-06", opbrengst: 2540, verwachting: 2520, piek: 730, overschrijdingen: 0, eigenVerbruik: 167400, beschikbaarheid: 99.8, storingen: 0 },
            { maand: "2026-07", opbrengst: 2600, verwachting: 2620, piek: 717, overschrijdingen: 0, eigenVerbruik: 180900, beschikbaarheid: 99.6, storingen: 0 },
            { maand: "2026-08", opbrengst: 2350, verwachting: 2420, piek: 753, overschrijdingen: 0, eigenVerbruik: 173800, beschikbaarheid: 99.3, storingen: 0 },
            { maand: "2026-09", opbrengst: 2010, verwachting: 2000, piek: 740, overschrijdingen: 0, eigenVerbruik: 166700, beschikbaarheid: 99.7, storingen: 0 },
            { maand: "2026-10", opbrengst: 1460, verwachting: 1470, piek: 728, overschrijdingen: 0, eigenVerbruik: 180200, beschikbaarheid: 99.5, storingen: 0 },
            { maand: "2026-11", opbrengst: 1030, verwachting: 1050, piek: 744, overschrijdingen: 0, eigenVerbruik: 171900, beschikbaarheid: 99.5, storingen: 0 }
          ]
        },
        {
          naam: "DC Kampen",
          laden: { situatie: "eigen-vloot", laadpunten: 8, beschikbaarheid: [100, 99.4, 98.9, 99, 99.5, 98.7], storingen: [0, 1, 1, 1, 1, 1] },
          tickets6m: 0,
          netgrens: 600,
          maandcijfers: [
            { maand: "2026-06", opbrengst: 2500, verwachting: 2520, piek: 525, overschrijdingen: 0, eigenVerbruik: 124100, beschikbaarheid: 99.4, storingen: 0 },
            { maand: "2026-07", opbrengst: 2520, verwachting: 2620, piek: 540, overschrijdingen: 0, eigenVerbruik: 117700, beschikbaarheid: 99.8, storingen: 0 },
            { maand: "2026-08", opbrengst: 2390, verwachting: 2420, piek: 519, overschrijdingen: 0, eigenVerbruik: 125700, beschikbaarheid: 99.6, storingen: 0 },
            { maand: "2026-09", opbrengst: 1920, verwachting: 2000, piek: 535, overschrijdingen: 0, eigenVerbruik: 119200, beschikbaarheid: 99.9, storingen: 0 },
            { maand: "2026-10", opbrengst: 1460, verwachting: 1470, piek: 514, overschrijdingen: 0, eigenVerbruik: 127200, beschikbaarheid: 99.7, storingen: 0 },
            { maand: "2026-11", opbrengst: 1010, verwachting: 1050, piek: 512, overschrijdingen: 0, eigenVerbruik: 120300, beschikbaarheid: 99.7, storingen: 0 }
          ]
        },
        {
          naam: "DC Hattem",
          tickets6m: 0,
          netgrens: 400,
          maandcijfers: []
        }
      ]
    },
    {
      id: "hendriks",
      naam: "Transportbedrijf Hendriks",
      rapportGehad: true,
      locaties: [
        {
          naam: "Depot, Nijkerk",
          laden: { situatie: "eigen-vloot", laadpunten: 12, beschikbaarheid: [100, 100, 99.3, 100, 100, 100], storingen: [0, 0, 1, 0, 0, 0] },
          tickets6m: 0,
          netgrens: 400,
          maandcijfers: [
            { maand: "2026-06", opbrengst: 2520, verwachting: 2520, piek: 351, overschrijdingen: 0, eigenVerbruik: 63700, beschikbaarheid: 99.6, storingen: 0 },
            { maand: "2026-07", opbrengst: 2520, verwachting: 2620, piek: 359, overschrijdingen: 0, eigenVerbruik: 65800, beschikbaarheid: 99.7, storingen: 0 },
            { maand: "2026-08", opbrengst: 2370, verwachting: 2420, piek: 366, overschrijdingen: 0, eigenVerbruik: 67900, beschikbaarheid: 99.3, storingen: 0 },
            { maand: "2026-09", opbrengst: 1980, verwachting: 2000, piek: 374, overschrijdingen: 0, eigenVerbruik: 62300, beschikbaarheid: 99.4, storingen: 0 },
            { maand: "2026-10", opbrengst: 1480, verwachting: 1470, piek: 357, overschrijdingen: 0, eigenVerbruik: 64400, beschikbaarheid: 99.5, storingen: 0 },
            { maand: "2026-11", opbrengst: 1040, verwachting: 1050, piek: 366, overschrijdingen: 0, eigenVerbruik: 64800, beschikbaarheid: 99.4, storingen: 0 }
          ]
        }
      ]
    },
    {
      id: "brink",
      naam: "Hotel De Brink",
      rapportGehad: true,
      locaties: [
        {
          naam: "Hotel, Apeldoorn",
          laden: { situatie: "derden", laadpunten: 6, beschikbaarheid: [100, 99.2, 100, 98.9, 100, 100], storingen: [0, 1, 0, 1, 0, 0] },
          tickets6m: 0,
          netgrens: 300,
          maandcijfers: [
            { maand: "2026-06", opbrengst: 2470, verwachting: 2520, piek: 271, overschrijdingen: 0, eigenVerbruik: 59300, beschikbaarheid: 99.7, storingen: 0 },
            { maand: "2026-07", opbrengst: 2600, verwachting: 2620, piek: 273, overschrijdingen: 0, eigenVerbruik: 60200, beschikbaarheid: 99.9, storingen: 0 },
            { maand: "2026-08", opbrengst: 2420, verwachting: 2420, piek: 276, overschrijdingen: 0, eigenVerbruik: 61100, beschikbaarheid: 99.4, storingen: 0 },
            { maand: "2026-09", opbrengst: 2010, verwachting: 2000, piek: 278, overschrijdingen: 0, eigenVerbruik: 55000, beschikbaarheid: 99.6, storingen: 0 },
            { maand: "2026-10", opbrengst: 1500, verwachting: 1470, piek: 263, overschrijdingen: 0, eigenVerbruik: 56000, beschikbaarheid: 99.7, storingen: 0 },
            { maand: "2026-11", opbrengst: 1050, verwachting: 1050, piek: 271, overschrijdingen: 0, eigenVerbruik: 58200, beschikbaarheid: 99.9, storingen: 0 }
          ]
        }
      ]
    },
    {
      id: "smit",
      naam: "Akkerbouw Smit V.O.F.",
      rapportGehad: false,
      locaties: [
        {
          naam: "Smit Noord",
          tickets6m: 1,
          netgrens: 250,
          maandcijfers: []
        },
        {
          naam: "Smit Zuid",
          tickets6m: 0,
          netgrens: 250,
          maandcijfers: [
            { maand: "2026-06", opbrengst: 2540, verwachting: 2520, piek: 221, overschrijdingen: 0, eigenVerbruik: 17900, beschikbaarheid: 99.7, storingen: 0 },
            { maand: "2026-07", opbrengst: 2620, verwachting: 2620, piek: 211, overschrijdingen: 0, eigenVerbruik: 19300, beschikbaarheid: 99.5, storingen: 0 },
            { maand: "2026-08", opbrengst: 2370, verwachting: 2420, piek: 217, overschrijdingen: 0, eigenVerbruik: 18500, beschikbaarheid: 99.9, storingen: 0 },
            { maand: "2026-09", opbrengst: 2050, verwachting: 2000, piek: 208, overschrijdingen: 0, eigenVerbruik: 19900, beschikbaarheid: 99.7, storingen: 0 },
            { maand: "2026-10", opbrengst: 1500, verwachting: 1470, piek: 213, overschrijdingen: 0, eigenVerbruik: 19000, beschikbaarheid: 99.5, storingen: 0 },
            { maand: "2026-11", opbrengst: 1090, verwachting: 1050, piek: 203, overschrijdingen: 0, eigenVerbruik: 18900, beschikbaarheid: 99.8, storingen: 0 }
          ]
        }
      ]
    },
    {
      id: "laadhub",
      naam: "Laadhub Veluwe B.V.",
      rapportGehad: false,
      locaties: [
        {
          naam: "Hub A1, Apeldoorn",
          laden: { situatie: "exploitatie", laadpunten: 16, beschikbaarheid: [100, 98.1, 97, 95.6, 94.2, 92.6], storingen: [0, 1, 1, 2, 2, 3] },
          tickets6m: 4,
          netgrens: 1200,
          maandcijfers: [
            { maand: "2026-06", opbrengst: 7440, verwachting: 7560, piek: 1090, overschrijdingen: 0, eigenVerbruik: 30200, beschikbaarheid: 99.1, storingen: 0 },
            { maand: "2026-07", opbrengst: 7690, verwachting: 7880, piek: 1110, overschrijdingen: 0, eigenVerbruik: 29800, beschikbaarheid: 98.6, storingen: 0 },
            { maand: "2026-08", opbrengst: 6900, verwachting: 7240, piek: 1150, overschrijdingen: 0, eigenVerbruik: 31100, beschikbaarheid: 97.2, storingen: 1 },
            { maand: "2026-09", opbrengst: 5510, verwachting: 5980, piek: 1190, overschrijdingen: 0, eigenVerbruik: 30400, beschikbaarheid: 96.1, storingen: 1 },
            { maand: "2026-10", opbrengst: 3850, verwachting: 4410, piek: 1235, overschrijdingen: 2, eigenVerbruik: 29900, beschikbaarheid: 96.8, storingen: 1 },
            { maand: "2026-11", opbrengst: 2600, verwachting: 3150, piek: 1262, overschrijdingen: 3, eigenVerbruik: 30700, beschikbaarheid: 97.4, storingen: 1 }
          ]
        },
        {
          naam: "Hub Zuid, Ede",
          laden: { situatie: "bestaand", laadpunten: 10, beschikbaarheid: [100, 100, 100, 100, 99.6, 100], storingen: [0, 0, 0, 0, 1, 0] },
          tickets6m: 1,
          netgrens: 500,
          maandcijfers: [
            { maand: "2026-06", opbrengst: 3540, verwachting: 3600, piek: 440, overschrijdingen: 0, eigenVerbruik: 12100, beschikbaarheid: 99.5, storingen: 0 },
            { maand: "2026-07", opbrengst: 3740, verwachting: 3750, piek: 452, overschrijdingen: 0, eigenVerbruik: 11800, beschikbaarheid: 99.7, storingen: 0 },
            { maand: "2026-08", opbrengst: 3460, verwachting: 3450, piek: 447, overschrijdingen: 0, eigenVerbruik: 12400, beschikbaarheid: 99.4, storingen: 0 },
            { maand: "2026-09", opbrengst: 2810, verwachting: 2850, piek: 463, overschrijdingen: 0, eigenVerbruik: 12000, beschikbaarheid: 99.6, storingen: 0 },
            { maand: "2026-10", opbrengst: 2130, verwachting: 2100, piek: 458, overschrijdingen: 0, eigenVerbruik: 12300, beschikbaarheid: 99.5, storingen: 0 },
            { maand: "2026-11", opbrengst: 1510, verwachting: 1500, piek: 466, overschrijdingen: 0, eigenVerbruik: 12200, beschikbaarheid: 99.3, storingen: 0 }
          ]
        }
      ]
    },
    {
      id: "veenstra",
      naam: "Melkveehouderij Veenstra",
      rapportGehad: false,
      locaties: [
        {
          naam: "Boerderij, Dokkum",
          tickets6m: 0,
          netgrens: 200,
          maandcijfers: []
        }
      ]
    },
    {
      id: "mulder",
      naam: "Kaasboerderij Mulder",
      rapportGehad: false,
      locaties: [
        {
          naam: "Boerderij, Gouda",
          tickets6m: 0,
          netgrens: 150,
          maandcijfers: []
        }
      ]
    }
  ]
};

/*
 * Detailgegevens voor de doorklikschermen op het locatiedashboard.
 * Verzonnen, en afgeleid van de maandcijfers hierboven, zodat de totalen kloppen met de tegels:
 * opbrengst en eigen verbruik per dag tellen op tot het maandcijfer, het aantal overschrijdingen en
 * storingen komt overeen, en de onderbrekingen samen geven de beschikbaarheid.
 * In Odoo komen dit echte records (zie docs/specificatie.md, sectie 4.6). Dit is alleen voor het prototype.
 */
(function () {
  'use strict';
  var STORING_TEKST = ['Communicatiestoring', 'Storing omvormer', 'Netuitval bij de klant', 'Storing batterijbeheer', 'Verbinding met de meter verbroken'];
  var LADEN_TEKST = ['Laadpunt geeft een foutmelding', 'Laadpas wordt niet herkend', 'Laadpunt reageert niet', 'Communicatie met het laadplatform verbroken'];
  var LADEN_STORING = ['Storing in het laadpunt', 'Verbinding met het laadplatform verbroken', 'Storing in de voeding van de laadpunten', 'Firmware-update mislukt'];
  var ONDERWERP = ['Vraag over de maandcijfers', 'Verbinding met de batterij', 'Foutmelding op de omvormer', 'Vraag over de factuur', 'Afspraak voor onderhoud', 'Wijziging contactpersoon', 'Melding van de netbeheerder'];

  function zaad(tekst) { var h = 2166136261; for (var i = 0; i < tekst.length; i++) { h ^= tekst.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function maker(tekst) { var s = zaad(tekst) || 1; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  function aantalDagen(ym) { return new Date(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)), 0).getDate(); }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  var LADEN_BASIS = { 'eigen-vloot': 55, derden: 38, exploitatie: 95, bestaand: 70 }; // kWh per laadpunt per dag
  function kies(lijst, r) { return lijst[Math.floor(r() * lijst.length)]; }

  // Verdeel een totaal over n dagen met wat spreiding. De som klopt altijd.
  function verdeel(totaal, n, r) {
    var w = [], som = 0, i;
    for (i = 0; i < n; i++) { w.push(0.55 + r() * 0.9); som += w[i]; }
    var uit = [], rest = totaal;
    for (i = 0; i < n; i++) { var v = i === n - 1 ? rest : Math.round(totaal * w[i] / som); uit.push(v); rest -= v; }
    return uit;
  }

  window.CS_DATA.klanten.forEach(function (k) {
    k.locaties.forEach(function (l, nr) {
      l.details = {};
      l.maandcijfers.forEach(function (m) {
        var r = maker(k.id + nr + m.maand), n = aantalDagen(m.maand), ym = m.maand;
        var d = { opbrengstPerDag: verdeel(m.opbrengst, n, r), eigenVerbruikPerDag: verdeel(m.eigenVerbruik, n, r) };

        // Pieken: de hoogste momenten van de maand, de overschrijdingen bovenaan.
        var aantal = Math.max(5, m.overschrijdingen), pieken = [], i;
        for (i = 0; i < aantal; i++) {
          var kw, boven = i < m.overschrijdingen;
          if (i === 0) kw = m.piek;
          else if (boven) kw = l.netgrens + Math.max(1, Math.round((m.piek - l.netgrens) * (0.25 + r() * 0.6)));
          else kw = Math.round(Math.min(m.piek, l.netgrens) * (0.86 + r() * 0.1));
          pieken.push({ dag: 1 + Math.floor(r() * n), tijd: p2(7 + Math.floor(r() * 12)) + ':' + p2(15 * Math.floor(r() * 4)), kw: kw, boven: boven && kw > l.netgrens, kwartieren: 1 + Math.floor(r() * 4) });
        }
        pieken.sort(function (a, b) { return b.kw - a.kw; });
        d.pieken = pieken;
        // Hoogste piek per dag: alle andere dagen blijven onder de laagste piek in de lijst.
        var plafond = pieken[pieken.length - 1].kw * 0.98, perDag = [];
        for (i = 0; i < n; i++) perDag.push(Math.round(Math.min(plafond, l.netgrens * (0.5 + r() * 0.28))));
        pieken.forEach(function (p) { perDag[p.dag - 1] = Math.max(perDag[p.dag - 1], p.kw); });
        d.piekPerDag = perDag;

        // Onderbrekingen: elke storing is er een, de rest van de uren is gepland onderhoud.
        var uren = Math.round((100 - m.beschikbaarheid) / 100 * n * 24 * 10) / 10, ond = [], storingUren = 0;
        if (m.storingen > 0) {
          var deel = uren * (m.storingen > 0 && uren > 1 ? 0.8 : 1), w = [], ws = 0;
          for (i = 0; i < m.storingen; i++) { w.push(0.5 + r()); ws += w[i]; }
          for (i = 0; i < m.storingen; i++) {
            var u = Math.round(deel * w[i] / ws * 10) / 10; storingUren += u;
            ond.push({ type: 'storing', dag: 1 + Math.floor(r() * n), start: p2(Math.floor(r() * 12)) + ':' + p2(15 * Math.floor(r() * 4)), uren: u, oorzaak: kies(STORING_TEKST, r), opgelost: true });
          }
        }
        var onderhoud = Math.round((uren - storingUren) * 10) / 10;
        if (onderhoud > 0.05) ond.push({ type: 'onderhoud', dag: 1 + Math.floor(r() * n), start: '02:00', uren: onderhoud, oorzaak: 'Gepland onderhoud', opgelost: true });
        ond.sort(function (a, b) { return a.dag - b.dag; });
        d.onderbrekingen = ond; d.uren = uren;
        l.details[ym] = d;
      });


      // Friday Charge: laadcijfers per maand, afgeleid van wat in de locatie staat.
      if (l.laden) {
        var ld = l.laden, base = 0.17 + maker(k.id + nr + 'kost')() * 0.07;
        ld.rol = ld.situatie === 'eigen-vloot' ? 'verschuiver' : 'buffer';
        ld.maandcijfers = []; ld.details = {};
        l.maandcijfers.forEach(function (m, mi) {
          var r = maker(k.id + nr + 'laden' + m.maand), n = aantalDagen(m.maand), ym = m.maand, d = l.details[ym], i;
          var geladen = Math.round(ld.laadpunten * LADEN_BASIS[ld.situatie] * n * (0.9 + r() * 0.2) / 10) * 10;
          var perDag = verdeel(geladen, n, r), kostDag = [], kostSom = 0;
          for (i = 0; i < n; i++) { var kd = Math.round(base * (0.88 + r() * 0.26) * 1000) / 1000; kostDag.push(kd); kostSom += kd * perDag[i]; }
          var via = perDag.map(function (v) { var f = ld.rol === 'verschuiver' ? 0.28 + r() * 0.14 : 0.14 + r() * 0.14; return Math.round(v * f); });

          // Storingen van laadpunten: de uren en het aantal laadpunten bepalen samen de beschikbaarheid.
          var doel = (100 - ld.beschikbaarheid[mi]) / 100 * ld.laadpunten * n * 24, st = [], w = [], ws = 0, puntUren = 0, ns = ld.storingen[mi];
          for (i = 0; i < ns; i++) { w.push(0.5 + r()); ws += w[i]; }
          for (i = 0; i < ns; i++) {
            var punten = Math.max(1, Math.min(ld.laadpunten, Math.round(ld.laadpunten * (0.1 + r() * 0.45)))), uren = Math.max(0.5, Math.round(doel * w[i] / ws / punten * 10) / 10);
            puntUren += uren * punten;
            st.push({ dag: 1 + Math.floor(r() * n), start: p2(Math.floor(r() * 18)) + ':' + p2(15 * Math.floor(r() * 4)), uren: uren, punten: punten, oorzaak: kies(LADEN_STORING, r), opgelost: true });
          }
          st.sort(function (a, b) { return a.dag - b.dag; });
          var besch = Math.round((100 - puntUren / (ld.laadpunten * n * 24) * 100) * 10) / 10;

          // Hoogste piek per dag op de aansluiting zonder batterij: nooit lager dan met batterij.
          var zonder = d.piekPerDag.map(function (v) { var plus = Math.round(l.netgrens * (0.05 + r() * 0.22) * (v >= l.netgrens * 0.85 ? 1.3 : 1)); return v + plus; });
          ld.maandcijfers.push({ maand: ym, geladenKwh: geladen, beschikbaarheid: besch, storingen: ns, kostprijs: Math.round(kostSom / geladen * 1000) / 1000 });
          ld.details[ym] = { geladenPerDag: perDag, viaBatterijPerDag: via, kostprijsPerDag: kostDag, storingen: st, piekZonderBatterij: zonder };
        });
      }

      // Tickets van de laatste 6 maanden (aantal klopt met tickets6m)
      var rt = maker(k.id + nr + 'tickets'), tickets = [];
      for (var t = 0; t < l.tickets6m; t++) {
        var maand = 6 + Math.floor(rt() * 6), dag = 1 + Math.floor(rt() * 27);
        tickets.push({ nr: 'T-' + (4100 + Math.floor(rt() * 800)), datum: '2026-' + p2(maand) + '-' + p2(dag), onderwerp: kies(l.laden ? ONDERWERP.concat(LADEN_TEKST) : ONDERWERP, rt), status: rt() < 0.7 ? 'Opgelost' : 'In behandeling' });
      }
      tickets.sort(function (a, b) { return a.datum < b.datum ? 1 : -1; });
      l.ticketLijst = tickets;
    });
  });
})();
