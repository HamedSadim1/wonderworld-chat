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
      "Geen account en geen tracking. De antwoorden komen alleen uit de stadsgegevens.",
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
        body: "Elf loketten met adres en openingsuren, ook voor vandaag en morgen.",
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
    districtsIntro:
      "Antwerpen telt tien districten, elk met een eigen postcode.",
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
    techLine:
      "React en TypeScript in de browser. Express op Bun op de server. Een lokaal model via Ollama, gestreamd met server-sent events.",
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
    countersSubtitle: "Stadsloketten en regioloketten",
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
