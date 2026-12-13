export const NL = {
  app: {
    tagline: "Stadsdiensten en loketten",
    phoneLabel: "Bel de stad",
    siteLabel: "antwerpen.be",
    demoNote:
      "Dit is een demo-assistent en geen officieel kanaal van stad Antwerpen.",
    madeBy: "Gemaakt door",
    portfolioLabel: "Portfolio",
    githubLabel: "GitHub",
  },
  city: {
    districtsTitle: "Districten",
    districtsNote: "Linkeroever hoort bij het district Antwerpen (2050).",
    countersTitle: "Loketten",
    countersNote:
      "Elf loketten: zeven stadsloketten en vier regioloketten. Elk loket werkt enkel op afspraak.",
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
  },
  validation: {
    required: "Typ eerst een vraag.",
    notOnlyWhitespace: "Vraag mag niet alleen spaties bevatten.",
    minLength: (min: number) => `Vraag moet minimaal ${min} tekens bevatten.`,
    maxLength: (max: number) => `Vraag mag maximaal ${max} tekens bevatten.`,
  },
  connection: {
    checking: "Controleren",
    checkingDescription: "Verbinding met de assistent wordt gecontroleerd",
    online: "Online",
    onlineDescription: "Verbonden met de assistent",
    offline: "Niet bereikbaar",
    offlineDescription: "Geen verbinding met de server",
    ollamaOffline: "Assistent offline",
    ollamaOfflineDescription: "Het taalmodel is niet bereikbaar",
  },
} as const;
