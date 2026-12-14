# UI/UX-onderzoek: wat we kunnen verbeteren

Stand: december 2026. Dit bestand bundelt het onderzoek op het internet en de
vergelijking met deze app. Het is een plan, geen wijziging aan de code.

## 1. De lat die telt

- **Verplicht voor een publieke dienst**: EN 301 549. Die norm neemt WCAG 2.1
  niveau AA over. Sinds 28 juni 2025 geldt de Europese toegankelijkheidswet
  (EAA) voor diensten die aan consumenten worden aangeboden; er is geen
  overgangsperiode voor websites.
- **Beste praktijk**: WCAG 2.2 AA. Die versie is achterwaarts compatible en
  voegt negen criteria toe. De vijf die deze app raken:
  - 2.4.11 Focus niet bedekt: een vast element (kop, footer, paneel) mag een
    element met toetsenbordfocus niet helemaal verbergen.
  - 2.5.8 Doelgrootte: elk bedienbaar element is minstens 24 bij 24 pixels.
  - 2.5.7 Slepen: wat je kan slepen, moet ook met één klik kunnen.
  - 3.2.6 Consistente hulp: hulp staat op elke pagina op dezelfde plek.
  - 3.3.7 Geen dubbele invoer: vraag dezelfde gegevens niet twee keer.

Bronnen: W3C WCAG 2.2, WAI "Understanding Target Size", NHS-richtlijnen,
EU-lex samenvatting EAA, EN 301 549.

## 2. Wat al goed zit

- Elk antwoord streamt en noemt een bron op antwerpen.be.
- De lege chat toont vier echte vragen en geen "stel maar iets".
- De lijst stopt met volgen zodra de lezer omhoog scrolt.
- Toetsenbordnavigatie, zichtbare focus en `prefers-reduced-motion` zijn geregeld.
- De kleuren halen het contrast; er is geen tracking en geen cookiebanner.
- Een nieuwe vraag stopt de vorige aanvraag op de server.

## 3. Wat het onderzoek aanraadt en wij missen

### P0: toegankelijkheid en wet

1. **Stopknop tijdens het antwoord.** De code breekt de aanvraag al af, maar de
   bezoeker ziet geen knop. Onderzoek noemt dit de eerste ontbrekende knop in
   chatinterfaces.
2. **Knop "Naar beneden"** als de lezer omhoog scrolt. Nu blijft de nieuwe tekst
   buiten beeld zonder signaal.
3. **Rode focus op het invoervak.** `focus-within:border-red` laat het vak
   branden alsof er een fout is. Een neutrale rand met een dunne rode ring past
   beter bij de huisstijl.
4. **Aankondigen voor schermlezers.** De wachttekst heeft `role="status"`, maar
   het groeiende antwoord wordt niet aangekondigd. Een `aria-live="polite"` op
   het laatste antwoord, of een korte statuszin, helpt.
5. **Doelgroottes nalopen.** De kopieerknop is 28 px; controleer de
   geschiedenis- en downloadiconen op mobiel op 24 px.

### P1: vertrouwen in het antwoord

6. **Bron als eigen regel onder het antwoord**, niet alleen als link in de tekst.
   NN/g: toon de bron zichtbaar, met een betekenisvolle naam, dicht bij de
   bewering. Microsoft en Yale zeggen hetzelfde: citaten helpen mensen
   controleren.
7. **Label "AI-antwoord"** met een korte verificatienoot bij elk antwoord.
8. **Feedback per antwoord**: "Klopt dit?" met twee duimpjes, en "Opnieuw" om
   hetzelfde te vragen. Nu kan de bezoeker alleen kopiëren.
9. **Modelnaam weghalen bij de invoer.** `openai/gpt-oss-120b` is nuttig voor de
   maker, niet voor de burger. Zet hem achter een "Model"-menu of toon hem
   alleen in de technische sectie.

### P2: rust en moderne details

10. **Invoervak**: Placeholder met een voorbeeldvraag, Enter verstuurt,
    Shift+Enter geeft een nieuwe regel, en de teller `0/1000` verschijnt pas
    boven 80 procent.
11. **Volgvragen** na een antwoord: twee of drie chips met "Wat kost het?",
    "Waar is het loket?" en "Welke uren?".
12. **Mobiel**: houd rekening met `env(safe-area-inset-bottom)` onder het
    invoervak en met het toetsenbord dat de hoogte verkleint (`dvh` doet dat al).
13. **Rust in de kop**: de rode band is sterk; op mobiel staan er vijf
    elementen. Overweeg de telefoon en de sitelink in het menu te zetten.

## 4. Volgorde en omvang

| #   | Taak                                | Impact | Omvang |
| --- | ----------------------------------- | ------ | ------ |
| 1   | Stopknop in het invoervak           | hoog   | S      |
| 2   | "Naar beneden"-knop                 | midden | S      |
| 3   | Neutrale focus op het invoervak     | midden | S      |
| 4   | `aria-live` voor het antwoord       | hoog   | S      |
| 5   | Bronregel onder elk antwoord        | hoog   | M      |
| 6   | Label "AI-antwoord" plus noot       | midden | S      |
| 7   | Duimpjes en "Opnieuw"               | midden | M      |
| 8   | Modelnaam achter een menu           | laag   | S      |
| 9   | Invoervak verfijnen (Enter, teller) | midden | S      |
| 10  | Volgvraag-chips                     | midden | M      |
| 11  | Mobiele kop opruimen                | laag   | M      |

Eerste slice, ongeveer één dag: 1 tot en met 4 en 6. Die raakt geen
servercode en is direct meetbaar met een toetsenbord en een schermlezer.

Gebouwd in december 2026: 1 tot en met 5, 8 en 9. De rest staat nog open.

## 5. Bronnen

- WCAG 2.2: https://www.w3.org/TR/WCAG22
- Doelgrootte 2.5.8: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum
- Focus niet bedekt 2.4.11: https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum
- Nieuwe criteria in WCAG 2.2 (NHS): https://service-manual.nhs.uk/accessibility/new-criteria-in-wcag-2-2
- Europese toegankelijkheidswet: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML?uri=LEGISSUM:4403933
- EN 301 549 en WCAG: https://accessibilitycertified.eu/knowledge/law
- NN/g, 10 richtlijnen voor AI-chatbots: https://www.nngroup.com/articles/ai-chatbots-design-guidelines/
- NN/g, bronnen in chatinterfaces: https://www.nngroup.com/articles/explainable-ai/
- Microsoft, UX voor generatieve AI: https://learn.microsoft.com/en-us/microsoft-cloud/dev/copilot/isv/ux-guidance
- Yale, AI in de ervaring: https://usability.yale.edu/integrating-ai-into-the-experience
- Chatstaten van leeg tot fout: https://www.kraftbase.com/blog/ai-chatbot-ux-best-practices
