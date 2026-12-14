import { CITY } from "@/lib/constants";

/** One wording for the demo warning, used in the footer and the sources. */
const DEMO_NOTICE =
  "Dit is een demo-assistent en geen officieel kanaal van stad Antwerpen.";

export const NL = {
  app: {
    tagline: "Stadsdiensten en loketten",
    phoneLabel: "Bel de stad",
    siteLabel: "antwerpen.be",
    demoNote: DEMO_NOTICE,
    madeBy: "Gemaakt door",
    portfolioLabel: "Portfolio",
    githubLabel: "GitHub",
    skipToContent: "Naar de inhoud",
    menuLabel: "Menu",
  },
  nav: {
    start: "Start",
    chat: "Gesprek",
  },
  landing: {
    heroTitle: "Vraag het de stad",
    heroBody:
      "Een assistent over documenten, loketten, afval en meldingen in Antwerpen. De antwoorden komen uit de gegevens van antwerpen.be.",
    heroPrimary: "Stel je vraag",
    heroSecondary: "Bekijk de loketten",
    heroNote:
      "Een account is niet nodig en er is geen tracking. De antwoorden komen alleen uit de stadsgegevens.",
    heroTryLabel: "Probeer meteen",
    heroImageAlt:
      "Schermafbeelding van de stadsassistent met een antwoord over de identiteitskaart.",
    heroImageCaption:
      "Een echt antwoord over de identiteitskaart, met de prijs en de link naar antwerpen.be.",
    factsTitle: "Wat je krijgt",
    facts: [
      {
        title: "Een antwoord met een bron",
        body: "Elk antwoord verwijst naar de pagina op antwerpen.be waar het vandaan komt.",
      },
      {
        title: "Loket, adres en uren",
        body: "Elf loketten met adres en uren. Van Berchem en Borsbeek staan de uren niet op antwerpen.be.",
      },
      {
        title: "Prijs en stappen",
        body: "Wat een document kost, wat je meeneemt en waar je het afhaalt.",
      },
    ],
    questionsTitle: "Dit kan je vragen",
    questionsIntro:
      "Kies een vraag. De assistent opent en zoekt het antwoord op.",

    countersTitle: "Elf loketten",
    countersIntro:
      "Je mag in elk loket terecht voor bijna elke aanvraag, ook als je in een ander district woont. Elk loket werkt enkel op afspraak.",
    countersNote:
      "Regioloketten zijn op dinsdag en donderdag tot 20 u open en op zaterdagvoormiddag. Betaal met bankkaart of een betaalapp; cash kan alleen in loket Deurne.",
    countersUnknown: `Van Berchem en Borsbeek staan de uren niet op antwerpen.be. Bel ${CITY.phone} of kijk op ${CITY.lokettenUrl}.`,
    countersLink: "Alle loketten en uren",
    tableName: "Loket",
    documentName: "Document",
    priceLabel: "Prijs",
    tableType: "Type",
    tableAddress: "Adres",
    tableHours: "Openingsuren",
    documentsTitle: "Documenten en prijzen",
    documentsIntro:
      "Prijzen van antwerpen.be, december 2026. Ze kunnen wijzigen.",
    documentsLink: "Alle prijzen",
    stepsTitle: "Zo vraag je een document aan",
    steps: [
      {
        title: "Maak een afspraak",
        body: "Kies een loket en een tijdstip via antwerpen.be/producten. Een eID vraag je ten laatste drie weken voor de vervaldatum aan.",
      },
      {
        title: "Kom persoonlijk langs",
        body: "Breng je huidige document en je bankkaart of betaalapp mee. Je vingerafdruk wordt aan het loket genomen.",
      },
      {
        title: "Haal je kaart af",
        body: "Haal de kaart op in hetzelfde loket, binnen drie maanden, met je pincode en je oude kaart.",
      },
    ],
    districtsTitle: "Tien districten",
    districtsIntro: "Antwerpen telt tien districten, elk met een postcode.",
    howTitle: "Zo werkt het",
    howIntro:
      "Een gesprek met een taalmodel dat alleen de stadsgegevens leest.",
    howSteps: [
      {
        title: "Je typt een vraag",
        body: "Over een document, een loket, afval of een melding.",
      },
      {
        title: "Het model leest de stadsgegevens",
        body: "Alleen het databestand telt. Staat iets er niet in, dan zegt de assistent dat.",
      },
      {
        title: "Je krijgt een antwoord met een link",
        body: "Het antwoord streamt meteen en noemt de bron op antwerpen.be.",
      },
    ],
    archTitle: "Hoe de server en de AI werken",
    archIntro:
      "Volg een vraag van je toetsenbord tot het antwoord en de opslag. Kies een stap om te zien wat daar gebeurt.",
    archStepLabel: "Stap",
    archSteps: [
      {
        title: "De vraag gaat naar de server",
        body: "De browser stuurt je vraag, het gesprek-id en het model als POST /api/chat. Zodra er tekst terugkomt, staat die meteen op het scherm.",
        facts: [
          "Het gesprek-id maakt de browser zelf en bewaart het in localStorage.",
          "Je locatie blijft in de browser. Alleen de naam van het dichtstbijzijnde loket komt in het antwoord.",
        ],
      },
      {
        title: "Eén functie vangt elke route",
        body: "Op Vercel draait één functie, api/[...slug].ts. Die geeft elk /api/*-pad door aan de Express-app. Elke route is één padstuk en het id reist als ?id=.",
        facts: [
          "Lokaal draait dezelfde app op poort 3000; Vite geeft /api door.",
          "Routes: health, models, chat, history, export, live, session en function.",
        ],
      },
      {
        title: "De server controleert de vraag",
        body: "Zod keurt de vraag en het id voor er iets gebeurt. Een vraag telt 5 tot 1.000 tekens en het id moet een UUID zijn. Twee limieten op aanvragen beschermen het model.",
        facts: [
          "Te veel aanvragen? Dan antwoordt de server met 429.",
          "De browser bewaart de antwoorden niet in de cache.",
        ],
      },
      {
        title: "De stadsgegevens komen uit één bron",
        body: "De server leest prompts/StadAntwerpen.md en vult de placeholders met de loketten, uren, prijzen, districten en contactgegevens uit packages/shared/index.ts. Daarna kiest hij de delen die bij je vraag passen.",
        facts: [
          "De prijstabel gaat altijd mee; dat is de enige prijsbron.",
          "De prompt noemt ook welke dag vandaag en morgen is.",
        ],
      },
      {
        title: "De AI schrijft het antwoord",
        body: "Het model krijgt de regels, de gekozen stadsgegevens en de laatste berichten van het gesprek (standaard 10). Het antwoordt in het Nederlands en noemt de bron. Welk model antwoordt, stel je in met LLM_MODEL.",
        facts: [
          "Temperatuur 0,1: het model blijft dicht bij de cijfers uit de gegevens.",
          "Standaard in de code: gemma3:4b, lokaal of via een OpenAI-compatibele dienst.",
        ],
      },
      {
        title: "Het antwoord stroomt terug",
        body: "De server stuurt het antwoord in stukken als server-sent events: {chunk} per stuk en {done:true} op het eind. Een hartslag elke 15 seconden houdt de verbinding open.",
        facts: [
          "Sluit je het tabblad, dan stopt de server de generatie.",
          "Een vraag die de server al kent, komt uit de cache en speelt af op leessnelheid.",
        ],
      },
      {
        title: "Het gesprek blijft bewaard",
        body: "Na elk antwoord schrijft de server het gesprek naar Postgres. Bij een herlaadbeurt haalt de browser het terug met GET /api/history?id=.",
        facts: [
          "Zonder database werkt de chat ook, maar dan is er geen geschiedenis.",
          "Ben je ingelogd, dan hangt het gesprek aan je account.",
        ],
      },
    ],
    techLine:
      "React en TypeScript in de browser. Express op de server. Een taalmodel via Ollama of een OpenAI-compatibele dienst, gestreamd met server-sent events.",
    techLink: "Bekijk de code op GitHub",
    sourcesTitle: "Bronnen en grenzen",
    sources: [
      "Alle gegevens komen van antwerpen.be, gelezen in december 2026.",
      `Openingsuren veranderen. Controleer ze op ${CITY.lokettenUrl} of bel ${CITY.phone}.`,
      "Van Berchem en Borsbeek publiceert de stad geen uren. De assistent zegt dan dat hij ze niet heeft.",
      DEMO_NOTICE,
    ],
    contactTitle: "Contact",
    meldingenLabel: "Een melding maken",
    productsLabel: "Een afspraak maken",
  },
  city: {
    districtsTitle: "Districten",
    districtsNote: "Linkeroever hoort bij het district Antwerpen (2050).",
    countersTitle: "Loketten",
    countersNote: `${CITY.loketten.length} loketten: ${
      CITY.loketten.filter((loket) => loket.type === "stadsloket").length
    } stadsloketten en ${
      CITY.loketten.filter((loket) => loket.type === "regioloket").length
    } regioloketten. Elk loket werkt enkel op afspraak.`,
    countersExtra:
      "Regioloketten zijn op dinsdag en donderdag tot 20 u open en op zaterdagvoormiddag.",
    countersLink: "Alle loketten",
    linksTitle: "Veelgevraagd",
  },
  chat: {
    title: "Vraag het de stad",
    subtitle:
      "Documenten, loketten, afval en meldingen. De stadsassistent zoekt het op.",
    placeholder: "Stel je vraag aan de stad",
    introTitle: "Waarmee kan ik helpen?",
    introBody:
      "Stel je vraag over documenten, loketten, afval of meldingen. Je krijgt een antwoord uit de stadsgegevens.",
    sendAriaLabel: "Verstuur vraag",
    inputAriaLabel: "Vraag aan de stadsassistent",
    typingLabel: "De stadsassistent zoekt het op",
    footerNote:
      "Antwoorden komen uit de stadsgegevens. Controleer wat voor jou geldt op antwerpen.be.",
    errorMessage: "Er ging iets mis. Probeer het opnieuw.",
    ollamaTimeoutError:
      "De assistent reageert niet. Probeer het later opnieuw.",
    ollamaConnectionError:
      "De assistent is niet bereikbaar. Probeer het later opnieuw.",
    retryLabel: "Opnieuw proberen",
    copyLabel: "Kopieer antwoord",
    copyDoneLabel: "Antwoord gekopieerd",
    modelSelectorLabel: "Model",
    modelMenuHint: "Kies welk model antwoordt",
    stopLabel: "Stop met genereren",
    jumpToBottom: "Naar beneden",
    aiLabel: "AI-antwoord",
    aiNote:
      "Dit antwoord komt van een taalmodel. Controleer het bij de bron of op antwerpen.be.",
    sourceLabel: "Bron",
    modelListLabel: "Beschikbare modellen",
    exportLabel: "Download",
    exportHint: "Bewaar dit gesprek als bestand",
    exportBusy: "Bezig…",
    exportError: "Download mislukt",
    newConversation: "Nieuw",
    locationTitle: "Mag ik je locatie gebruiken?",
    locationBody:
      "Dan zoek ik het stadsloket dat het dichtst bij je is. Je locatie blijft in je browser en gaat niet naar de server.",
    locationAllow: "Gebruik mijn locatie",
    locationDecline: "Nee, vraag naar mijn district",
    locationSearching: "Ik zoek je locatie…",
    locationDenied:
      "Ik kan je locatie niet ophalen. In welk district ben je? Dan noem ik het juiste loket.",
    locationUnavailable:
      "Je browser ondersteunt geen locatie. In welk district ben je? Dan noem ik het juiste loket.",
    slotsTitle: "Vrije tijdsloten",
    slotsSelectLoket:
      "Kies een loket en een dag. Dan zie je welke momenten vrij zijn.",
    slotsLoket: "Loket",
    slotsFree: "vrij",
    slotsBusy: "vol",
    slotsPickPrompt: "Kies een vrij moment in de lijst.",
    slotsPicked: (time: string) =>
      `${time} is vrij. Boek dat moment op antwerpen.be.`,
    slotsBook: "Boek je afspraak op antwerpen.be",
    slotsNone:
      "Voor dit loket staan er geen uren in de gegevens. Bekijk de vrije momenten op antwerpen.be.",
    slotsNote:
      "Let op: dit zijn voorbeeldmomenten uit de openingsuren van het loket. De echte vrije uren zie je bij het boeken op antwerpen.be.",
    slotsClose: "Sluit de tijdsloten",
    nearestLoketAnswer: (
      hits: { name: string; address: string; distance: string }[]
    ) => {
      const [nearest, other] = hits;
      if (!nearest) return NL.chat.locationDenied;

      const second = other
        ? ` Ook dichtbij: **${other.name}**, ${other.address} (${other.distance}).`
        : "";

      return `Het dichtstbijzijnde stadsloket is **${nearest.name}**, ${nearest.address}, op ongeveer ${nearest.distance} in vogelvlucht.${second} Maak je afspraak via ${CITY.productsUrl} en bekijk alle loketten op ${CITY.lokettenUrl}.`;
    },
    newConversationHint: "Begin een nieuw gesprek",
    liveLabel: "Live",
    liveHint:
      "Een ander tabblad met dit gesprek ziet nieuwe antwoorden meteen.",
    signIn: "Inloggen",
    signOut: "Uitloggen",
    signInTitle: "Inloggen",
    signUpTitle: "Account maken",
    signInBody: "Met een account blijft je gesprek aan jou gekoppeld.",
    nameLabel: "Naam",
    emailLabel: "E-mail",
    passwordLabel: "Wachtwoord",
    authSubmit: "Doorgaan",
    authBusy: "Bezig…",
    closeLabel: "Sluiten",
    authInvalidEmail: "Vul een geldig e-mailadres in.",
    authWrongPassword: "E-mail of wachtwoord klopt niet.",
    authEmailTaken: "Dit e-mailadres heeft al een account.",
    authPasswordShort: "Gebruik minstens 8 tekens voor het wachtwoord.",
    authGenericError: "Er ging iets mis. Probeer het opnieuw.",
    switchToSignUp: "Nog geen account? Maak er een.",
    switchToSignIn: "Heb je al een account? Log in.",
  },
  validation: {
    required: "Typ eerst een vraag.",
    notOnlyWhitespace: "Vraag mag niet alleen spaties bevatten.",
    minLength: (min: number) => `Vraag moet minimaal ${min} tekens bevatten.`,
    maxLength: (max: number) => `Vraag mag maximaal ${max} tekens bevatten.`,
  },
  connection: {
    label: "Status van de assistent",
    checking: "Controleren",
    checkingDescription: "Verbinding met de assistent wordt gecontroleerd",
    online: "Online",
    onlineDescription: "Verbonden met de assistent",
    offline: "Niet bereikbaar",
    offlineDescription: "Geen verbinding met de server",
    modelOffline: "Assistent offline",
    modelOfflineDescription: "Het taalmodel is niet bereikbaar",
  },
} as const;
