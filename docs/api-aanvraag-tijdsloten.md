# Aanvraag: API voor vrije tijdsloten in de stadsloketten

Klaar om te versturen naar **opendata@antwerpen.be**, met **info@antwerpen.be** in kopie voor het e-loket. Pas de naam en het e-mailadres onderaan aan.

## Onderwerp

Vraag: publieke API of dataset met vrije afspraakmomenten in de stadsloketten

## Bericht

Beste

Ik bouw een demo-stadsassistent over de diensten van Stad Antwerpen: https://stad-antwerpen.vercel.app. De assistent antwoordt alleen met gegevens van antwerpen.be en zegt duidelijk dat hij geen officieel kanaal is.

Bezoekers vragen vaak welke momenten vrij zijn in een stadsloket. Ik toon nu een voorbeeld op basis van de openingsuren, omdat ik geen bron vind met echte beschikbaarheid. Op het open dataportaal staan locaties en uren, maar geen tijdsloten. Het e-loket toont de vrije momenten pas na aanmelden.

Mijn vraag: is er een publieke of gratis API, feed of dataset met de vrije afspraakmomenten per loket? Of kan ik toegang krijgen tot een bestaande dienst?

Wat ik nodig zou hebben:

- een endpoint dat per loket en per dag de vrije tijden geeft, bijvoorbeeld `GET .../beschikbaar?loket=<id>&datum=2026-12-15`;
- of een dataset die enkele keren per dag ververst;
- de voorwaarden: sleutel of geen sleutel, limieten, licentie, en wie de contactpersoon is.

Het volume is klein: een demo met weinig bezoekers, enkele tientallen verzoeken per dag, met cache aan mijn kant.

Als dit niet kan, hoor ik dat ook graag. Dan laat ik het voorbeeld staan met de juiste uitleg erbij.

Met vriendelijke groet

[naam]
[telefoon of e-mail]

## Technische bijlage

- Wat ik al nagaat: het open dataportaal `portaal-stadantwerpen.opendata.arcgis.com` heeft geen dataset over afspraken of tijdsloten. Zoeken op "afspraak", "afspraken", "tijdslot" en "beschikbaarheid" geeft geen agenda.
- `eloket.antwerpen.be` antwoordt met een 403 op een gewoon verzoek zonder browser. De agenda zit achter een aanmelding.
- Nodig per loket: een id of naam, de datum, en de vrije tijden met de duur van een afspraak. Gesloten dagen en feestdagen mogen ontbreken.
- De demo bewaart geen persoonsgegevens en toont alleen het aantal vrije momenten en de tijden.
