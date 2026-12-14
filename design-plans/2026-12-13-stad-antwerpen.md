# Van WonderWorld naar Stad Antwerpen

## Onderzoek

### Identiteit van de stad

- Het officiële logo is de **stralende A**: een witte A op een rood vierkant met oranje stralen, in 2004 ontworpen door LDV United. Het staat sinds 2024 als bekend merk geregistreerd bij het EUIPO en is beschermd in de hele EU. Gebruik zonder toestemming is niet toegestaan, ook niet in een demo.
- De stad gebruikt eigen lettertypen: **Antwerpen** voor titels (drie gewichten, tekens in vijf hoogtes, geïnspireerd op de skyline) en **Sun Antwerpen** voor tekst. Beide zijn auteursrechtelijk beschermd en alleen bedoeld voor toepassingen van de stad.
- De kleuren van de A komen uit de vlag en het wapenschild: **rood en wit**, met oranje stralen.
- De digitale huisstijl vraagt WCAG 2.1 AA en een minimale tekstgrootte van 16px, met 14px als ondergrens voor secundaire informatie.
- Sinds 2026 is de slogan **Allemaal Antwerpenaar**.

**Gevolg voor dit project:** we gebruiken het A-logo en de eigen fonts niet. De app krijgt een typografisch woordmerk "Stad Antwerpen" in een open lettertype, een rood-wit palet en een duidelijke demoverklaring. Zo blijft de herkenning, zonder de beschermde merkelementen te kopiëren.

### Stadsgegevens (bron: antwerpen.be, december 2026)

- Contact: 03 22 11 333, elke werkdag 9 tot 17 uur; info@antwerpen.be; meldingen via meldingen.antwerpen.be.
- Tien districten: Antwerpen (2000–2050), Berchem (2600), Berendrecht-Zandvliet-Lillo (2040), Borgerhout (2140), Borsbeek (2150), Deurne (2100), Ekeren (2180), Hoboken (2660), Merksem (2170), Wilrijk (2610).
- Loketten: zeven stadsloketten en vier regioloketten (Antwerpen-Harmonie, Deurne, Merksem, Wilrijk). Je mag in elk loket terecht, ook buiten je eigen district. Veel zaken kunnen op afspraak of online. Regioloketten zijn op dinsdag en donderdag tot 20 u open en op zaterdagvoormiddag.
- Veelgevraagde diensten: identiteitskaart, adreswijziging, afvalcontainers, meldingen, afspraken.
- Stadhuis: Grote Markt 1, 2000 Antwerpen.

## Ontwerp

- **Palet:** stadrood `#C41230`, dieprood `#960D24`, roodvlak `#FBECEE`, papier `#F3F2EE`, blad `#FFFFFF`, inkt `#161616`, gedempte inkt `#63605C`, oranje `#EF7D00` alleen als signaal, groen `#1C6B3A` voor de online status. De rode waarde is een eigen keuze; de officiële waarden staan achter een toegangspoort en worden hier niet geclaimd.
- **Type:** één familie, Commissioner Variable. Open, goed leesbaar op kleine maten, civic van toon. Geen serif en geen tweede displayfamilie: de stad spreekt met één stem. Basis 16px, secundair 14px, nooit kleiner dan 12px.
- **Vorm:** vierkant en rustig. Panelen met 8px radius, knoppen met 4px, haarlijnen, geen schaduw, geen glas. Het rood draagt het bestuur, het wit draagt de inhoud.
- **Eén accent:** een dunne rivierlijn (de Schelde) onderaan de rode balk, op 10% wit. Verder niets decoratiefs.
- **Layout:** rode balk met woordmerk, telefoon en link; daaronder een smalle rail met districten, loketten en veelgevraagde diensten; daarnaast het gesprek als wit paneel. Op mobiel valt de rail weg en blijft het gesprek over, met contact in de voettekst.
- **Taak:** inwoner of bezoeker stelt een vraag over documenten, loketten, afval of meldingen en krijgt een kort antwoord met de juiste link of het juiste loket.
- **Eerlijkheid:** de voettekst zegt dat dit een demo is en geen officieel kanaal. De chat noemt de bron en verwijst naar antwerpen.be en 03 22 11 333.

## Technische aanpak

1. Server: `prompts/WonderWord.md` wordt `prompts/StadAntwerpen.md` met de stadsgegevens; `chatbox.txt` krijgt de nieuwe rol en het nieuwe invoegpunt `{{cityInfo}}`; `chat.service.ts` leest het nieuwe bestand.
2. Client: `PARK` wordt `CITY` in `lib/constants.ts`, met districten, loketten en links. `nl.ts` krijgt de nieuwe teksten.
3. Stijl: `index.css` krijgt het rode civic systeem; Commissioner vervangt Anybody en Newsreader.
4. Componenten: avatar en logo verdwijnen (merkrecht), het woordmerk staat in de balk. Vraag en antwoord blijven gescheiden: de bezoeker in inkt, de stad in rood.
5. Document: titel, beschrijving, favicon en README gaan mee.
6. Checks: build, typecheck, lint, en screenshots op 1440x900 en 390x844.

## Uitvoering (2026-12-13)

- Server: `StadAntwerpen.md` vervangt `WonderWord.md`; `chatbox.txt` heeft de nieuwe rol en `{{cityInfo}}`; `chat.service.ts` leest het nieuwe bestand.
- Client: `CITY` in `constants.ts`, nieuwe teksten in `nl.ts`, rood civic systeem in `index.css`, Commissioner in plaats van Anybody en Newsreader.
- Logo: geen avatar of merkteken; het woordmerk staat in de rode balk. De favicon is een eenvoudige letter a, geen A-logo.
- Eerlijkheid: de voettekst en de chatnotitie zeggen dat dit een demo is.
- Getest: build en check slagen. Screenshots op 1440x900 en 390x844, leeg en met een echt vraag-en-antwoord via een tijdelijke server. Eén fout hersteld: de introtitel stond nog in de oude serif.
- De oude parkbestanden (`WonderWord.md`, de parkontwerpen) zijn verwijderd of blijven alleen als historie in `design-plans/`.

## Wat we niet doen

- Het A-logo namaken of de fonts van de stad gebruiken.
- Doen alsof dit een officieel stadsproduct is.
- Loketuren per loket beloven: die verschillen en veranderen. De app zegt "op afspraak" en verwijst naar de officiële pagina.
