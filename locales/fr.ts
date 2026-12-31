export const fr = {
  common: {
    blitz: "Blitz",
    rapid: "Rapide",
    bullet: "Bullet",
    online: "En ligne",
    unrated: "Non classé",
    contact: "Contact",
    website: "Site web",
    visitWebsite: "Voir le site",
    cancel: "Annuler",
    loading: "Chargement…",
    player: "joueur",
    players: "joueurs",
    adding: "Ajout…",
    requestFailed: "La requête a échoué",
    networkError: "Erreur réseau. Réessayez.",
    unknown: "Inconnu",
  },
  errors: {
    invalidJson: "JSON invalide",
    invalidRequest: "Requête invalide",
    missingTournamentName: "Le nom du tournoi est obligatoire",
    missingStartDate: "La date de début est obligatoire",
    invalidStartDate: "Date de début invalide",
    startInFuture: "Le tournoi doit commencer dans le futur",
    database: "La base de données n'est pas configurée sur le serveur.",
    invalidTournament: "Données du tournoi invalides",
    missingUsername: "Pseudo manquant",
    invalidUsernameRules:
      "Pseudo invalide (1 à 50 lettres, chiffres, tiret bas ou trait d'union).",
    invalidUsername: "Pseudo invalide",
    missingClubName: "Le nom du club est obligatoire",
    invalidClub: "Données du club invalides",
    missingCreatorName: "Le nom du créateur est obligatoire",
    invalidCreator: "Données du créateur invalides",
    invalidRatingType: "Type de classement invalide.",
    missingCompetition: "Identifiant de compétition ou pseudo manquant.",
    competitionNotFound: "Compétition introuvable.",
    registrationClosed: "Les inscriptions sont closes pour cette compétition.",
    profileNotFound: "Profil Chess.com introuvable.",
    accountTooNew:
      "Le compte Chess.com doit avoir au moins 60 jours à la date de début.",
    signupClosed: "Les inscriptions sont closes.",
    puzzleLoad: "Impossible de charger un problème.",
    puzzleIncomplete: "La réponse du problème est incomplète.",
    minRating: "Le classement minimum en {type} est {rating}.",
  },
  nav: {
    primary: "Principal",
    mobile: "Menu",
    footer: "Pied de page",
    language: "Langue",
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
    github: "Voir le code source sur GitHub",
    whatsapp: "Rejoindre la communauté WhatsApp",
    links: {
      players: {
        label: "Joueurs",
        blurb: "Classements et activité des joueurs suivis",
      },
      prodige: {
        label: "Prodige League",
        blurb: "Saison rapide en ligne, 15 nov.–31 déc. 2026",
      },
      puzzles: {
        label: "Problèmes",
        blurb: "Tactiques issues de Lichess",
      },
      top: {
        label: "Top 100",
        blurb: "Classements camerounais sur Chess.com, Lichess et FIDE",
      },
      tournaments: {
        label: "Tournois",
        blurb: "Prochains événements à jouer ou à suivre",
      },
      pastOnline: {
        label: "En ligne passés",
        blurb: "Résultats des tournois en ligne précédents",
      },
      speedRun: {
        label: "Course au classement",
        blurb: "Défis chronométrés de gain de points",
      },
      clubs: {
        label: "Clubs",
        blurb: "Clubs locaux et rendez-vous",
      },
      creators: {
        label: "Créateurs",
        blurb: "Streams, chaînes et réseaux",
      },
      chessCameroon: {
        label: "Chess Cameroon",
        blurb: "Le point de départ pour « chess cameroon »",
      },
      eloGains: {
        label: "Gains",
        blurb: "Les plus fortes progressions du mois",
      },
      merch: {
        label: "Boutique",
        blurb: "T-shirts et sweats Mboachess",
      },
    },
  },
  footer: {
    tagline:
      "Promouvoir les échecs auprès des joueurs camerounais, et de celles et ceux qui veulent suivre leurs amis et coéquipiers sur Chess.com.",
  },
  home: {
    metaTitle:
      "Mboachess — Les échecs au Cameroun | Joueurs, clubs et tournois",
    metaDescription:
      "Le rendez-vous des échecs au Cameroun. Suivez les classements, trouvez un club, consultez les tournois et rejoignez la communauté.",
    kicker: "Mboachess",
    title: "Les échecs au Cameroun,",
    titleAccent: "en direct.",
    lede: "Classements, activité en direct et têtes de liste des joueurs camerounais sur Chess.com, plus les tournois, les clubs et les problèmes.",
    viewRatings: "Voir les classements",
    addPlayer: "Ajouter un joueur",
    playersTracked: "Joueurs suivis",
    onlineNow: "En ligne",
    topBlitz: "Meilleur blitz",
    topRapid: "Meilleur rapide",
    ratingsTitle: "Classements",
    ratingsDescription:
      "Blitz et rapide via l'API publique de Chess.com. Le point vert indique une activité dans les {minutes} dernières minutes.",
    leadersTitle: "Têtes de liste",
    leadersDescription:
      "Les trois meilleurs classements en blitz et en rapide parmi les joueurs suivis.",
    exploreTitle: "Explorer",
    exploreDescription:
      "Tournois, clubs, créateurs et le reste des échecs au Cameroun.",
    submitTitle: "Ajouter un joueur",
    submitDescription:
      "Absent de la liste ? Indiquez un pseudo Chess.com : il apparaîtra dans le tableau.",
    jsonLd:
      "Le rendez-vous des échecs au Cameroun. Joueurs, clubs, tournois et communauté.",
  },
  ratings: {
    searchLabel: "Rechercher un joueur",
    searchPlaceholder: "Rechercher un pseudo…",
    sortBy: "Trier par",
    player: "Joueur",
    name: "Nom",
    lastSeen: "Vu",
    justNow: "à l'instant",
    minutesAgo: "il y a {count} min",
    hoursAgo: "il y a {count} h",
    daysAgo: "il y a {count} j",
    matches: "{matches} sur {total} joueurs",
    showing: "{visible} affichés sur {total}",
    noMatch: "Aucun joueur ne correspond à « {query} ».",
    addThem: "Les ajouter à la liste",
    showTop: "Afficher les {count} premiers",
    showAll: "Afficher les {count} joueurs",
    missingRatings: "Certains classements manquent :",
    bannedTitle: "Comptes bannis",
    bannedLede:
      "Chess.com a fermé ces comptes. Ils restent listés ici, hors du classement principal.",
    bannedShowing: "{count} compte fermé",
    bannedShowingMany: "{count} comptes fermés",
    noActiveMatch:
      "Aucun joueur actif ne correspond à « {query} ». Voir les comptes bannis ci-dessous.",
    closed: "Fermé",
    closedFairPlay: "Fermé (fair-play)",
    closedTitle: "Chess.com a fermé ce compte",
    closedFairPlayTitle:
      "Chess.com a fermé ce compte pour manquement au fair-play",
    unknownCountry: "Inconnu",
    online: "En ligne",
  },
  leaders: {
    top: "Top {label}",
    empty: "Aucun joueur classé pour le moment.",
    first: "1",
  },
  chart: {
    title: "Répartition des classements",
    empty: "Pas encore de joueurs classés à afficher.",
    description:
      "Comment les classements blitz et rapide se répartissent parmi les joueurs suivis.",
    avgBlitz: "Blitz moyen",
    avgRapid: "Rapide moyen",
    rated: "{count} classés",
    aria: "Courbe des classements. Blitz moyen {blitz}, rapide moyen {rapid}.",
    unavailable: "indisponible",
    caption:
      "Joueurs par tranche de 100 points. Les pointillés indiquent les moyennes.",
    hoverBlitz: "Blitz {value}",
    hoverRapid: "Rapide {value}",
  },
  online: {
    title: "En ligne",
    description:
      "Joueurs suivis avec une activité Chess.com dans les {minutes} dernières minutes.",
    count: "{count} {noun}",
    emptyTitle: "Personne n'est en ligne pour le moment",
    emptyBody:
      "Les avatars apparaissent ici quand des joueurs suivis sont actifs sur Chess.com.",
    oneOnline: "{name} est en ligne",
    manyOnline: "{names} sont en ligne",
  },
  explore: {
    seasonLive: "Saison en cours",
    seasonStarts: "Début le 15 nov.",
    prodigeMore: "Résultats, classement et inscription.",
  },
  usernameForm: {
    label: "Ajouter votre pseudo Chess.com",
    placeholder: "ex. hikaru",
    submit: "Ajouter le joueur",
    required: "Indiquez votre pseudo Chess.com.",
    already: "Ce pseudo est déjà dans la liste.",
    added: "Pseudo ajouté. Il apparaîtra dans le tableau des classements.",
  },
  puzzles: {
    metaTitle: "Problèmes d'échecs | mboachess",
    metaDescription:
      "Résolvez des tactiques de la base Lichess. Choisissez un thème et une difficulté, trouvez le meilleur coup et enchaînez.",
    title: "Problèmes d'échecs",
    ledeBefore:
      "L'adversaire joue en premier. Trouvez la meilleure réponse, puis continuez jusqu'à la fin de la tactique. Les problèmes viennent de",
    ledeAfter: ".",
    loading: "Chargement d'un problème…",
    loadingDaily: "Chargement du problème du jour…",
    watch: "Regardez le coup de l'adversaire.",
    wrong: "Ce n'est pas le bon coup. Réessayez.",
    best: "Meilleur coup.",
    solutionShown: "Voici la solution.",
    clean: "Résolu sans erreur.",
    missed: "Résolu après une erreur. La série repart à zéro.",
    turn: "{side} doit jouer. Trouvez le meilleur coup.",
    turnCheck: "{side} est en échec. Trouvez le meilleur coup.",
    sanTurn: "{san}. {rest}",
    checkmate: "Échec et mat",
    solved: "Résolu",
    inARow: "{count} d'affilée",
    hint: "Indice",
    hintAgain: "Indice encore",
    hintShown: "Indice affiché",
    solution: "Solution",
    retry: "Recommencer",
    next: "Problème suivant",
    theme: "Thème",
    difficulty: "Difficulté",
    filterNote:
      "La difficulté est relative à un classement problème de 1500. Changer un filtre charge un nouveau problème.",
    daily: "Jouer le problème du jour",
    dailyCurrent: " · c'est le problème du jour",
    streak: "Série",
    solvedStat: "Résolus",
    missedStat: "Ratés",
    bestStreak: "Meilleure série {count}",
    rating: "Classement {rating}",
    plays: "{count} parties",
    viewGame: "Voir la partie",
    you: "· vous",
    white: "Blancs",
    black: "Noirs",
    themes: {
      mix: "Mélange",
      opening: "Ouverture",
      middlegame: "Milieu de partie",
      endgame: "Finale",
      mate: "Mat",
      mateIn1: "Mat en 1",
      mateIn2: "Mat en 2",
      fork: "Fourchette",
      pin: "Clouage",
      skewer: "Enfilade",
      discoveredAttack: "Attaque à la découverte",
      sacrifice: "Sacrifice",
      hangingPiece: "Pièce en prise",
      trappedPiece: "Pièce enfermée",
      backRankMate: "Mat du couloir",
      promotion: "Promotion",
      kingsideAttack: "Attaque côté roi",
      queensideAttack: "Attaque côté dame",
      defensiveMove: "Coup défensif",
      crushing: "Écrasant",
      advantage: "Avantage",
      short: "Court",
      long: "Long",
      master: "Parties de maîtres",
    },
    difficulties: {
      easiest: "Très facile",
      easier: "Facile",
      normal: "Normal",
      harder: "Difficile",
      hardest: "Très difficile",
    },
  },
  board: {
    label: "Échiquier",
    choosePromotion: "Choisir une pièce de promotion",
    promoteTo: "Promouvoir en {piece}",
    pieces: {
      p: "pion",
      n: "cavalier",
      b: "fou",
      r: "tour",
      q: "dame",
      k: "roi",
    },
  },
  clubs: {
    metaTitle: "Clubs d'échecs au Cameroun | mboachess",
    metaDescription:
      "Trouvez et rejoignez des clubs d'échecs au Cameroun. Horaires, lieux et contacts des communautés locales.",
    title: "Clubs d'échecs",
    lede: "Trouvez un club près de chez vous. Ajoutez le vôtre pour rencontrer d'autres joueurs.",
    empty: "Aucun club pour le moment. Ajoutez le premier !",
    all: "Tous les clubs ({count})",
    addTitle: "Ajouter votre club",
    addLede: "Faites connaître votre club",
    name: "Nom du club *",
    namePlaceholder: "ex. Club d'échecs de Yaoundé",
    location: "Lieu",
    locationPlaceholder: "ex. Yaoundé, Cameroun",
    schedule: "Horaires",
    schedulePlaceholder: "ex. Tous les samedis à 14 h",
    description: "Description",
    descriptionPlaceholder: "Présentez brièvement votre club…",
    contactPerson: "Personne à contacter",
    contactPlaceholder: "Nom du contact",
    phone: "Téléphone",
    phonePlaceholder: "ex. +237 659 46 17 38",
    email: "E-mail",
    emailPlaceholder: "club@exemple.com",
    website: "Site web",
    submit: "Ajouter le club",
    nameRequired: "Le nom du club est obligatoire.",
    added: "Club ajouté.",
  },
  creators: {
    metaTitle: "Créateurs de contenu échecs au Cameroun | mboachess",
    metaDescription:
      "Découvrez les créateurs d'échecs du Cameroun : chaînes, streams et réseaux de la communauté.",
    title: "Créateurs de contenu",
    lede: "Découvrez les créateurs d'échecs du Cameroun. Partagez votre contenu et rejoignez la communauté.",
    empty: "Aucun créateur pour le moment. Ajoutez le premier profil !",
    all: "Tous les créateurs ({count})",
    addTitle: "Ajouter un créateur",
    addLede: "Partagez votre contenu échecs avec la communauté",
    name: "Nom *",
    namePlaceholder: "ex. ChessMaster Pro",
    contentType: "Type de contenu",
    contentTypePlaceholder: "ex. vidéos, streams, articles, cours",
    description: "Description",
    descriptionPlaceholder: "Présentez brièvement votre contenu…",
    email: "E-mail",
    emailPlaceholder: "createur@exemple.com",
    phone: "Téléphone",
    phonePlaceholder: "ex. +237 659 46 17 38",
    website: "Site web",
    socials: "Réseaux",
    submit: "Ajouter le créateur",
    nameRequired: "Le nom du créateur est obligatoire.",
    added: "Créateur ajouté.",
  },
  tournaments: {
    metaTitle: "Tournois d'échecs au Cameroun | mboachess",
    metaDescription:
      "Consultez et ajoutez les prochains tournois d'échecs au Cameroun, sur place ou en ligne.",
    title: "Tournois",
    lede: "Prochains tournois d'échecs. Ajoutez le vôtre pour le partager.",
    pastLink: "Voir les tournois en ligne passés",
    prodigeKicker: "Saison 2026",
    prodigeTitle: "Prodige League",
    prodigeLede:
      "Rapide en ligne sur Chess.com, du 15 nov. au 31 déc. Voir la saison.",
    empty: "Aucun tournoi à venir. Ajoutez le premier !",
    upcoming: "À venir ({count})",
    online: "En ligne",
    starts: "Début :",
    ends: "Fin :",
    link: "Lien du tournoi",
    dayLeft: "jour restant",
    daysLeft: "jours restants",
    pastMetaTitle: "Tournois d'échecs en ligne passés | mboachess",
    pastMetaDescription:
      "Parcourez les tournois d'échecs en ligne déjà disputés par la communauté mboachess.",
    pastTitle: "Tournois en ligne passés",
    pastLede:
      "Événements en ligne déjà terminés. Les vainqueurs sont récupérés sur Chess.com quand le lien pointe vers un tournoi Chess.com.",
    upcomingLink: "Voir les tournois à venir",
    pastEmpty: "Aucun tournoi en ligne passé pour le moment.",
    pastCount: "En ligne passés ({count})",
    past: "Passé",
    winner: "Vainqueur",
    winners: "Vainqueurs",
    winnerMissing: "Vainqueur pas encore disponible sur Chess.com",
    started: "Commencé :",
    ended: "Terminé :",
    detailMeta: "{name} | Tournoi d'échecs | mboachess",
    detailMetaFallback: "Détail du tournoi | mboachess",
    detailDescription:
      "Détails de {name} sur mboachess : dates, lieu et inscription.",
    detailDescriptionFallback: "Informations sur le tournoi",
    back: "← Tournois",
    startsIn: "Commence dans",
    hours: "h",
    minutes: "min",
    seconds: "s",
    description: "Description",
    viaChesscom: "via Chess.com",
    details: "Détails du tournoi",
    startDate: "Date de début",
    endDate: "Date de fin",
    germanTime: "Heure allemande : {time}",
    location: "Lieu",
    locationPlaceholder: "ex. Yaoundé, Douala",
    viewDetails: "Voir le tournoi",
    addTitle: "Ajouter un tournoi",
    addLede: "Proposez un tournoi à la communauté",
    name: "Nom du tournoi *",
    namePlaceholder: "ex. Championnat national 2026",
    yourTimezone: "Votre fuseau :",
    timezoneHelp:
      "Saisissez les heures dans votre heure locale. Elles sont enregistrées en UTC et affichées dans votre fuseau.",
    startLabel: "Début * (votre heure)",
    endLabel: "Fin (votre heure)",
    germanPreview: "→ Heure allemande : {time}",
    onlineToggle: "Tournoi en ligne",
    linkLabel: "Lien du tournoi",
    linkPlaceholder: "ex. https://www.chess.com/tournament/…",
    linkHelp:
      "Utilisez une URL de tournoi Chess.com pour récupérer automatiquement les vainqueurs une fois l'événement passé.",
    phone: "Téléphone",
    phonePlaceholder: "ex. +237 659 46 17 38",
    descriptionPlaceholder: "Présentez brièvement le tournoi…",
    submit: "Ajouter le tournoi",
    nameRequired: "Le nom du tournoi est obligatoire.",
    startRequired: "La date de début est obligatoire.",
    added: "Tournoi ajouté.",
  },
  chessCameroon: {
    metaTitle: "Chess Cameroon | clubs, événements et joueurs",
    metaDescription:
      "Chess Cameroon : un point d'entrée simple pour les échecs au Cameroun — clubs, tournois, communautés et classements sur Chess.com, Lichess et FIDE.",
    title: "Chess Cameroon",
    lede: "Un guide court pour qui cherche « chess cameroon » : où jouer, comment suivre les joueurs en ligne, et par où commencer.",
    lookup: "Recherche de joueurs Chess.com",
    play: "Jouer sur Chess.com",
    whereTitle: "Où jouer",
    whereBody:
      "Vous cherchez des échecs sur l'échiquier au Cameroun ? Commencez par les clubs de votre ville (Yaoundé, Douala, Bafoussam, Garoua, et ailleurs). Beaucoup de groupes s'organisent sur WhatsApp ou Facebook.",
    whereTip:
      "Demandez les rendez-vous hebdomadaires, les tournois rapides ou les séances débutants, selon votre niveau.",
    browseClubs: "Voir les clubs →",
    followTitle: "Suivre les joueurs en ligne",
    followBody:
      "Une grande partie des recherches « chess cameroon » concerne les joueurs et leurs classements. Parcourez les joueurs camerounais sur Chess.com, Lichess et la liste FIDE, ou cherchez un pseudo sur la page d'accueil.",
    followSubmit:
      "Vous constituez une liste de joueurs camerounais ? Envoyez des pseudos pour qu'ils apparaissent dans le tableau.",
    topLink: "Top 100 →",
    ratingsLink: "Ouvrir les classements →",
    newTitle: "Vous débutez ?",
    newLede:
      "Si vous commencez les échecs au Cameroun, ou si vous y revenez, un bon parcours est :",
    step1: "Apprendre les bases (mats, tactique, finales) et jouer en rapide.",
    step2:
      "Rejoindre un groupe local et jouer sur l'échiquier quand c'est possible.",
    step3:
      "Suivre vos progrès en ligne (classement, revue de parties, séries de problèmes).",
    also: "Voir aussi les",
    tournaments: "tournois",
    and: "et les",
    creators: "créateurs de contenu",
  },
  topPlayers: {
    metaTitle: "Meilleurs joueurs camerounais | Chess.com, Lichess et FIDE",
    metaDescription:
      "Classements des joueurs camerounais sur Chess.com et Lichess, et liste FIDE officielle de la fédération CMR.",
    title: "Meilleurs joueurs camerounais",
    lede: "Les meilleurs joueurs camerounais sur Chess.com, Lichess et la liste FIDE. Changez de plateforme et de cadence, puis chargez la suite du classement.",
    sources: "Plateforme",
    chesscom: "Chess.com",
    lichess: "Lichess",
    fide: "FIDE",
    noteChesscom: "Classement camerounais en direct sur Chess.com.",
    noteLichess:
      "Joueurs ayant indiqué le Cameroun sur Lichess, classés depuis les équipes et clubs camerounais publics. Au moins 5 parties.",
    noteFide: "Classement FIDE officiel de la fédération CMR{month}.",
    tablist: "Type de classement",
    standard: "Standard",
    cameroon: "Cameroun",
    record: "{wins}V / {losses}D / {draws}N",
    game: "{count} partie",
    games: "{count} parties",
    worldRank: "Rang mondial {rank}",
    ratingChange: "{change} depuis la liste précédente",
    born: "Naissance {year}",
    empty: "Ce classement n'a pas pu être chargé. Réessayez dans un instant.",
    showing: "{visible} affichés sur {total}",
    rating: "Classement {mode}",
    loadMore: "Voir plus ({count})",
    full: "Top {count} entier affiché.",
  },
  prodige: {
    metaTitle: "Prodige League 2026 | Tournoi d'échecs en ligne au Cameroun",
    metaDescription:
      "Saison officielle 2026, du 15 novembre au 31 décembre : format individuel, rapide 10+0, 100 % en ligne sur Chess.com.",
    imageAlt: "Prodige League, saison officielle 2026",
    eventName: "Prodige League — Saison officielle 2026",
    kicker: "Un seul objectif : le titre",
    tagline: "La compétition qui révèle les talents",
    season: "Saison officielle 2026",
    dates: "15 novembre – 31 décembre 2026",
    playoffsTitle: "Deuxième partie",
    playoffsLede:
      "Six joueurs ont réglé les frais pour continuer. Chaque match se joue en trois parties de 15 minutes. Les points se mettent à jour après chaque partie.",
    playoffsLink: "Voir les matchs et les points",
    finalsTitle: "Échecs d'Or",
    finalsLede:
      "Les quatre joueurs qualifiés s'affrontent tous. Chaque match compte une partie blitz de 5 minutes, puis trois parties rapides de 10 minutes.",
    finalsLink: "Voir les 4 qualifiés et les confrontations",
    arenasTitle: "Les arènes",
    arenasLede:
      "Six journées de qualification sur Chess.com. Elles ont eu lieu le 15, le 19, le 22, le 24 et le 28 novembre, et le 6 décembre 2026.",
    day: "Jour {day}",
    first: "1er",
    pointsShort: "{points} pts",
    standingsLink: "Classement et parties",
    upcoming: "À venir",
    standingsTitle: "Classement général",
    standingsLede:
      "Top 16 qualifié, selon les points accumulés sur les arènes terminées.",
    standingsEmpty: "Le classement apparaîtra après la première arène.",
    rewardsTitle: "Récompenses",
    rewardsLede:
      "Plusieurs prix sont calculés sur les mêmes arènes : le plus de victoires, la plus grosse surprise, l'assiduité, la plus longue série, et d'autres. Ils se mettent à jour quand une arène se termine.",
    rewardsLink: "Voir les récompenses",
    withdrewTitle: "Joueurs qui abandonnent",
    withdrewLede:
      "Ils quittent la compétition. Ils ne font pas partie du top 16 qualifié. Leurs résultats restent sur chaque arène.",
    withdrew: "Abandon",
    bannedTitle: "Joueurs bannis",
    bannedLede:
      "Exclus du top 16. Leurs points ne comptent pas pour la qualification.",
    banned: "Banni",
    points: "Pts",
    dayPoints: "J{day} {points}",
    pathTitle: "Le parcours de la saison",
    factsTitle: "Jouer, apprendre, progresser, devenir prodige",
    englishTitle: "In English",
    englishBody:
      "Prodige League is an individual online rapid tournament (10+0) on Chess.com, from 15 November to 31 December 2026 in Cameroon. Registration is closed. The arenas and the overall top 16 are above, followed by the season path and the format.",
    partnersTitle: "Organisation et partenaires",
    facts: [
      { label: "Format", value: "Individuel" },
      { label: "Compétition", value: "100 % en ligne" },
      { label: "Plateforme", value: "Chess.com" },
      { label: "Cadence", value: "Rapide 10+0" },
      { label: "Inscriptions", value: "Illimitées" },
    ],
    steps: [
      {
        title: "Qualifications",
        detail: "15 nov. → 26 déc.",
        note: "Inscriptions illimitées",
      },
      {
        title: "Classement général",
        detail: "Accumulation des points",
        note: "",
      },
      { title: "Top 16", detail: "Meilleurs joueurs du classement", note: "" },
      { title: "Masters des Prodiges", detail: "Top 16 → Top 4", note: "" },
      { title: "Échecs d'Or", detail: "Grande finale Top 4", note: "" },
    ],
    partners: [
      { name: "Prodige League", detail: "Ensemble vers l'excellence" },
      { name: "CENT", detail: "Conseil Échiquéen National des Tournois" },
      { name: "Union Académie", detail: "Former · Accompagner · Révéler" },
      { name: "Chess.com", detail: "Partenaire officiel" },
      { name: "Structures nationales des échecs", detail: "Partenaires" },
    ],
  },
  prodigeArena: {
    metaTitle: "Arène {day} · Prodige League | mboachess",
    metaDescription:
      "Classement et parties de l'arène {day} de la Prodige League ({date}).",
    metaDescriptionFallback:
      "Classement et parties d'une arène de la Prodige League.",
    back: "← Prodige League",
    day: "Jour {day}",
    summary:
      "{status}{when} · {players} joueurs · {games} parties. Les points et les liens des parties viennent de Chess.com et sont enregistrés sur mboachess.",
    whenJoin: " · {when}",
    chesscom: "Voir l'arène sur Chess.com",
    standings: "Classement",
    noStandings: "Aucun classement enregistré pour cette arène.",
    player: "Joueur",
    points: "Points",
    wins: "V",
    draws: "N",
    losses: "D",
    legend:
      "V victoires, N nulles, D défaites, d'après les parties de l'arène.",
    games: "Parties",
    noGames: "Aucune partie enregistrée pour cette arène.",
    viewGame: "Voir la partie",
    datePending: "Date à définir",
    status: {
      finished: "Terminée",
      inProgress: "En cours",
      registration: "Inscriptions ouvertes",
      results: "Résultats",
    },
    saveFailed:
      "Résultats Chess.com affichés. L'enregistrement en base a échoué.",
    stale:
      "Chess.com n'a pas répondu. Résultats enregistrés lors d'une visite précédente.",
    loadFailed: "Les résultats n'ont pas pu être chargés depuis Chess.com.",
  },
  prodigePlayer: {
    metaTitle: "{username} · Prodige League | mboachess",
    metaDescription:
      "Profil Prodige League de {username} : {points} points, {arenas} arènes, {games} parties.",
    metaDescriptionFallback: "Profil Prodige League de {username}.",
    lede: "Points, résultats et parties des arènes de qualification déjà terminées.",
    ledePlayoff:
      "Points, résultats et parties des arènes de qualification, et du match de deuxième partie.",
    ledeFinals:
      "Points, résultats et parties des arènes de qualification, de la deuxième partie, et de l'Échecs d'Or.",
    playoff: "Deuxième partie",
    finals: "Échecs d'Or",
    finalsPending: "À jouer",
    playoffMatch: "Match n°{number}",
    playoffScore: "{points} – {opponentPoints} contre {opponent}",
    playoffForfeit: "Adversaire absent",
    playoffForfeitLoss: "Absent",
    bannedNote:
      "Ce joueur est banni : ses points ne comptent pas pour le top 16.",
    withdrewNote:
      "Ce joueur abandonne la compétition : il ne fait pas partie du top 16 qualifié.",
    chesscom: "Profil Chess.com",
    season: "Saison",
    rank: "Rang",
    points: "Points",
    arenas: "Arènes",
    games: "Parties",
    wins: "Victoires",
    draws: "Nulles",
    losses: "Défaites",
    record: "{wins}V {draws}N {losses}D",
    rating: "{label} {rating}",
    win: "Victoire",
    draw: "Nulle",
    loss: "Défaite",
    white: "Blancs",
    black: "Noirs",
    against: " contre ",
  },
  prodigeSignup: {
    title: "Inscription",
    closed: "Les inscriptions sont closes.",
    sorted: "La liste est classée par Elo rapide, la cadence de la saison.",
    playersTitle: "Joueurs inscrits",
    loading: "Chargement des joueurs…",
    loadFailed: "La liste des joueurs n'a pas pu être chargée.",
    empty: "Aucun joueur inscrit pour le moment.",
    more: "Voir plus ({count})",
    registeredOn: "Inscrit le {date}",
    registered: "Inscrit",
    online: "En ligne",
    count: "{count} {noun}",
  },
  prodigeRewards: {
    metaTitle: "Récompenses · Prodige League | mboachess",
    metaDescription:
      "Récompenses de la Prodige League, calculées sur les arènes terminées : victoires, surprises, assiduité, série, podiums et mats.",
    kicker: "Saison 2026",
    title: "Récompenses",
    lede: "Chaque prix est recalculé à partir des arènes terminées enregistrées sur mboachess. Rien n'est saisi à la main.",
    update:
      "Arènes terminées prises en compte : {arenas}. Parties enregistrées : {games}. Quand une nouvelle arène est ajoutée au calendrier et que ses parties sont enregistrées, les vainqueurs changent à la visite suivante. Une arène encore en cours n'est pas comptée.",
    bannedNote:
      "Les joueurs bannis du top 16 ne reçoivent pas de récompense. Leurs parties comptent pour les autres : une victoire contre un joueur banni reste une victoire.",
    shared: "Partagée par {count} joueurs.",
    holder: "W",
    empty: "Personne pour le moment.",
    nextUpsets:
      "Les autres grands écarts, pour situer la partie qui tient la récompense.",
    gameLine:
      "{winner} ({winnerRating}) avec {color} a battu {loser} ({loserRating}), {finish}.",
    white: "les Blancs",
    black: "les Noirs",
    finish: {
      checkmated: "échec et mat",
      resigned: "abandon",
    },
    stats: {
      wins: "{primary} victoires · {secondary} parties",
      giantKiller: "+{primary} points de classement · jour {secondary}",
      upsets:
        "{primary} victoires surprise · {secondary} points d'écart au total",
      games: "{primary} parties · {secondary} arènes",
      attendance: "Toutes les arènes terminées ({count})",
      streak: "{primary} victoires d'affilée · jour {secondary}",
      black:
        "{primary} victoires avec les Noirs · {secondary} parties avec les Noirs",
      podiums: "Podiums : {primary} · Premières places : {secondary}",
      checkmates: "{primary} mats",
    },
    rewards: {
      wins: {
        title: "Plus de victoires",
        body: [
          "Cette récompense va au joueur qui a gagné le plus de parties sur l'ensemble des arènes terminées.",
          "Une victoire est une partie que Chess.com a comptée comme gagnée. Le total est le même que la colonne V de chaque arène, additionné sur la saison.",
        ],
        rules: [
          "Les mats, les abandons, les départs de l'arène et les drapeaux comptent tous comme une victoire.",
          "Les nulles et les défaites ne comptent pas.",
          "Si plusieurs joueurs ont le même nombre de victoires, ils partagent la récompense.",
        ],
      },
      giantKiller: {
        title: "Coup de géant",
        body: [
          "Cette récompense va à la partie où l'écart de classement entre le vainqueur et le perdant est le plus grand.",
          "Le classement est celui affiché par Chess.com au moment de la partie, pas le classement actuel du joueur.",
        ],
        rules: [
          "Seules les parties finies par échec et mat ou par abandon comptent.",
          "Une victoire parce que l'adversaire a quitté l'arène, ou parce que son temps est tombé à zéro, ne compte pas.",
          "L'écart est le classement de l'adversaire moins celui du vainqueur. Il doit être strictement positif.",
          "Si deux parties ont exactement le même écart, elles partagent la récompense.",
        ],
      },
      upsets: {
        title: "Chasseur de favoris",
        body: [
          "Cette récompense va au joueur qui a battu le plus souvent un adversaire mieux classé que lui.",
          "Chaque victoire de ce type compte pour un, que l'écart soit petit ou grand. La somme des écarts ne sert qu'à départager une égalité.",
        ],
        rules: [
          "Comme pour le coup de géant, seules les victoires par mat ou par abandon comptent.",
          "Battre un adversaire du même classement, ou moins bien classé, ne compte pas.",
          "Si deux joueurs ont le même nombre de victoires surprise, celui dont la somme des écarts est la plus grande passe devant.",
          "S'ils restent à égalité, ils partagent la récompense.",
        ],
      },
      games: {
        title: "Plus de parties",
        body: [
          "Cette récompense va au joueur qui a disputé le plus de parties dans les arènes terminées.",
          "Elle récompense le temps passé à jouer, pas le score. Une victoire, une nulle et une défaite comptent chacune pour une partie.",
        ],
        rules: [
          "Chaque partie enregistrée compte pour les deux joueurs.",
          "Si plusieurs joueurs ont le même nombre de parties, ils partagent la récompense.",
        ],
      },
      attendance: {
        title: "Assiduité",
        body: [
          "Cette récompense va à chaque joueur présent au classement de toutes les arènes terminées.",
          "Apparaître au classement suffit : le nombre de parties jouées dans l'arène ne change rien. Quand une nouvelle arène se termine, il faut aussi y avoir joué, sinon la récompense est perdue. Une arène passée ne se rejoue pas.",
        ],
        rules: [
          "Une arène à venir, ou encore en cours, ne fait pas encore partie du compte.",
          "Plusieurs joueurs peuvent détenir la récompense en même temps.",
        ],
      },
      streak: {
        title: "Plus longue série",
        body: [
          "Cette récompense va au joueur qui a enchaîné le plus de victoires d'affilée à l'intérieur d'une même arène.",
          "Les parties sont lues dans l'ordre où elles se sont terminées. Une victoire prolonge la série. Une nulle ou une défaite la remet à zéro. La série ne passe pas d'une arène à l'autre : chaque journée repart de zéro.",
        ],
        rules: [
          "Toutes les victoires comptées par Chess.com prolongent la série, y compris quand l'adversaire quitte ou perd au temps.",
          "Le jour affiché est celui de l'arène où la série a été réalisée.",
          "Si plusieurs joueurs atteignent la même longueur, ils partagent la récompense.",
        ],
      },
      black: {
        title: "Meilleur avec les Noirs",
        body: [
          "Cette récompense va au joueur qui a gagné le plus de parties avec les pièces noires.",
          "Les parties jouées avec les Blancs ne comptent pas, même gagnées. Elle distingue les joueurs qui gagnent sans avoir l'avantage du premier trait.",
        ],
        rules: [
          "Une victoire avec les Noirs est une partie où Chess.com a donné la victoire au joueur qui avait les Noirs.",
          "Si plusieurs joueurs ont le même nombre de victoires avec les Noirs, ils partagent la récompense.",
        ],
      },
      podiums: {
        title: "Podiums",
        body: [
          "Cette récompense va au joueur qui a fini le plus souvent dans les trois premiers d'une arène.",
          "La place est celle du classement Chess.com enregistré à la fin de l'arène. Une première, une deuxième et une troisième comptent chacune pour un podium.",
        ],
        rules: [
          "Le nombre de premières places est affiché à côté, mais il ne départage pas. Seul le nombre de podiums décide.",
          "Si plusieurs joueurs ont le même nombre de podiums, ils partagent la récompense.",
        ],
      },
      checkmates: {
        title: "Échecs et mat",
        body: [
          "Cette récompense va au joueur qui a fait le plus d'échecs et mat.",
          "Elle ne reprend pas toutes les victoires. Un abandon, un départ de l'arène ou un drapeau compte pour le plus de victoires, mais pas comme un mat.",
        ],
        rules: [
          "Une partie compte seulement quand le résultat de l'adversaire est un échec et mat.",
          "Si plusieurs joueurs ont le même nombre de mats, ils partagent la récompense.",
        ],
      },
    },
  },
  prodigePlayoffs: {
    metaTitle: "Deuxième partie · Prodige League | mboachess",
    metaDescription:
      "Matchs de la deuxième partie de la Prodige League : six joueurs, trois matchs, trois parties de 15 minutes, points après chaque partie.",
    back: "← Prodige League",
    kicker: "Deuxième partie",
    title: "Les matchs",
    lede: "Six joueurs ont réglé les frais d'admission pour continuer. Ils jouent trois matchs. Black_Tekson et tearofchess jouent ensuite trois parties pour la 4e place, car seuls quatre joueurs passent à la suite.",
    rules:
      "Chaque match se joue en {games} parties de {minutes} minutes. Une victoire vaut 1 point, une nulle ½, une défaite 0. Le match pour la 4e place se joue en trois parties. Le score se met à jour après chaque partie terminée.",
    update:
      "Les parties comptent à partir du {start}. Parties enregistrées : {games}. Chaque partie jouée renvoie vers Chess.com.",
    standings: "Points",
    standingsLede:
      "Classement des six joueurs selon les points marqués, y compris le match pour la 4e place.",
    qualified: "Les {count} premiers continuent vers la suite du tournoi.",
    finalsLink: "Voir l'Échecs d'Or",
    player: "Joueur",
    points: "Pts",
    played: "P",
    wins: "V",
    draws: "N",
    losses: "D",
    legend: "P parties, V victoires, N nulles, D défaites. Victoire 1, nulle ½.",
    matches: "Matchs",
    match: "Match n°{number}",
    fourthMatch: "Match pour la 4e place",
    game: "Partie {number}",
    pending: "À jouer",
    forfeit: "Adversaire absent",
    afterGame:
      "Après la partie {number} : {left} {leftPoints} – {rightPoints} {right}",
    elo: "{rating} Elo",
    unrated: "Non classé",
    winner: "Vainqueur",
    viewGame: "Voir la partie",
    status: {
      upcoming: "À venir",
      in_progress: "En cours",
      finished: "Terminé",
      tied: "Égalité",
    },
    saveFailed:
      "Les résultats n'ont pas pu être enregistrés en base.",
    stale:
      "Résultats enregistrés lors d'une visite précédente.",
    loadFailed: "Les parties enregistrées n'ont pas pu être chargées.",
  },
  prodigeFinals: {
    metaTitle: "Échecs d'Or · Prodige League | mboachess",
    metaDescription:
      "Finale Top 4 de la Prodige League : quatre joueurs, six confrontations, une partie blitz de 5 minutes et trois parties rapides de 10 minutes.",
    back: "← Prodige League",
    kicker: "Échecs d'Or",
    title: "Les 4 qualifiés",
    lede: "Black_Tekson, HAS_VEGAS, Nmsisriser1570 et wettwaters sont qualifiés. Ils jouent six confrontations, chacun contre chacun.",
    rules:
      "Chaque match se joue en {blitzGames} partie blitz de {blitzMinutes} minutes, puis {rapidGames} parties rapides de {rapidMinutes} minutes. Une victoire vaut 1 point, une nulle ½, une défaite 0. Au total : {totalGames} parties, {gamesPerPlayer} par joueur. Le score se met à jour après chaque partie terminée.",
    update:
      "Parties enregistrées : {games} sur {total}. Chaque partie jouée renvoie vers Chess.com.",
    qualified: "Les 4 qualifiés",
    standings: "Points",
    standingsLede:
      "Classement des quatre joueurs selon les points marqués dans les six confrontations.",
    player: "Joueur",
    points: "Pts",
    played: "P",
    wins: "V",
    draws: "N",
    losses: "D",
    legend: "P parties, V victoires, N nulles, D défaites. Victoire 1, nulle ½.",
    matches: "Les 6 confrontations",
    match: "Match n°{number}",
    game: "Partie {number}",
    rapidGame: "Rapide {minutes} min",
    blitzGame: "Blitz {minutes} min",
    pending: "À jouer",
    afterGame:
      "Après la partie {number} : {left} {leftPoints} – {rightPoints} {right}",
    elo: "{rating} Elo",
    unrated: "Non classé",
    winner: "Vainqueur",
    viewGame: "Voir la partie",
    status: {
      upcoming: "À venir",
      in_progress: "En cours",
      finished: "Terminé",
      tied: "Égalité",
    },
    saveFailed: "Les résultats n'ont pas pu être enregistrés en base.",
    stale: "Résultats enregistrés lors d'une visite précédente.",
    loadFailed: "Les parties enregistrées n'ont pas pu être chargées.",
  },
  speedRun: {
    metaTitle: "Course au classement | mboachess",
    metaDescription:
      "Créez et suivez des courses au classement avec des comptes Chess.com.",
    title: "Course au classement",
    lede: "Les participants s'inscrivent avec un compte Chess.com pendant 24 heures. Ensuite, la course dure 2 jours et le plus fort gain net de classement l'emporte.",
    eligibility: "Conditions",
    eligibilityBody:
      "Le compte Chess.com doit avoir au moins 60 jours au départ, et au moins 400 de classement dans la cadence du défi.",
    createTitle: "Créer une course",
    createLede:
      "Les inscriptions ouvrent tout de suite et se ferment après 24 heures. La compétition dure ensuite exactement 2 jours.",
    fieldTitle: "Titre",
    titlePlaceholder: "Course au classement",
    ratingType: "Cadence",
    description: "Description",
    descriptionPlaceholder:
      "Format, règles, et ce que les joueurs doivent savoir.",
    prize: "Prix",
    prizePlaceholder: "Exemple : 25 000 FCFA + trophée",
    scheduleNote:
      "Chaque course suit le même calendrier : 24 heures pour s'inscrire, puis 2 jours de compétition.",
    creating: "Création…",
    create: "Créer la compétition",
    created:
      "Compétition créée. Les inscriptions sont ouvertes pendant 24 heures.",
    createFailed: "Impossible de créer la compétition.",
    emptyAdmin:
      "Aucune compétition. Créez-en une ci-dessus pour ouvrir les inscriptions.",
    empty: "Aucune compétition pour le moment. Revenez bientôt.",
    count: "Courses au classement ({count})",
    ratingOf: "Classement {type}",
    winner: "Vainqueur",
    net: "net",
    starts: "Début :",
    ends: "Fin :",
    players: "Joueurs :",
    prizeLabel: "Prix :",
    seeResults: "Voir les résultats →",
    open: "Ouvrir la compétition →",
    detailMeta: "{name} | Course au classement | mboachess",
    detailDescription:
      "Suivez {name} sur mboachess : inscriptions, classement et résultats.",
    detailDescriptionFallback: "Une course au classement.",
    back: "← Courses au classement",
    detailLede:
      "Inscriptions, règles, prix et classement complet de cette compétition.",
    backToList: "Toutes les courses",
    tracking: "Suivi du classement {type}.",
    registrationCloses: "Inscriptions closes dans {time}",
    endsIn: "Fin dans {time}",
    registrationWindow: "Fenêtre d'inscription",
    to: "au",
    competitionStart: "Début",
    competitionEnd: "Fin",
    joinTitle: "Rejoindre cette compétition",
    username: "Pseudo Chess.com",
    joining: "Inscription…",
    join: "Rejoindre",
    already: "Ce compte est déjà inscrit.",
    joined: "Inscription enregistrée.",
    joinFailed: "Impossible de rejoindre la compétition.",
    leaderboard: "Classement",
    leaderboardLede: "Trié par le plus fort gain net depuis le début.",
    playersCount: "Joueurs : {count}",
    noPlayers: "Aucun joueur inscrit pour le moment.",
    rank: "Rang #{rank}",
    start: "Départ",
    current: "Actuel",
    gained: "Gagnés",
    lost: "Perdus",
    lastSync: "Dernière synchro :",
    waiting: "En attente du départ",
    winnerAria: "Vainqueur : {name}",
    topGain: "Plus fort gain net en {type}",
    netPoints: "points de classement nets",
    prizeBanner: "Prix : {prize}",
    status: {
      registrationOpen: "Inscriptions ouvertes",
      upcoming: "Bientôt",
      running: "En cours",
      finished: "Terminée",
    },
  },
  eloGains: {
    metaTitle: "Gains mensuels | Mboachess",
    metaDescription:
      "Les quatre plus fortes progressions en rapide et en blitz parmi les joueurs suivis, jour après jour.",
    title: "Gains mensuels",
    lede: "Chaque soir, le classement Chess.com des joueurs suivis est enregistré. À partir du 5 de chaque mois, les quatre plus fortes progressions en rapide et en blitz se mettent à jour ici chaque jour. Un nouveau mois ouvre un nouveau graphique.",
    waiting:
      "Les relevés ont commencé. Le premier graphique, celui de décembre, sera affiché le 5 décembre.",
    months: "Mois",
    gain: "{gain} sur le mois",
    empty: "Pas encore de classement {cadence} pour ce mois.",
    aria: "Courbe quotidienne en {cadence} pour {month}.",
  },
  merch: {
    metaTitle: "Boutique Mboachess | T-shirts et sweats",
    metaDescription:
      "T-shirts et sweats Mboachess pour les joueurs d'échecs au Cameroun. Les commandes ouvrent bientôt.",
    kicker: "Boutique",
    title: "Portez Mboachess",
    lede: "T-shirts vert forêt, chacun avec un motif d'échecs différent, plus le sweat. Ouvrez un article pour choisir la taille : les commandes ouvrent bientôt.",
    imageAlt:
      "T-shirt et sweat verts posés sur un échiquier, chacun imprimé d'un damier, d'une reine noire et du texte mboachess.com.",
    banner:
      "La boutique n'est pas encore ouverte. Les articles sont prêts, et le bouton d'achat sera actif dès le lancement.",
    productsHeading: "Articles",
    tshirt: "T-shirt",
    hoodie: "Sweat",
    size: "Taille",
    comingSoon: "Bientôt disponible",
    viewDetails: "Voir l'article",
    back: "← Boutique",
    detailMeta: "{name} | Boutique Mboachess",
    details: "Détails",
    colour: "Couleur",
    colourValue: "Vert forêt",
    sizes: "Tailles",
    sizesValue: "S, M, L, XL, XXL",
    print: "Impression",
    printValue: "Motif imprimé sur la poitrine",
    more: "D'autres articles",
    products: {
      "tee-green": {
        name: "T-shirt vert forêt",
        imageAlt:
          "T-shirt vert forêt avec un échiquier, une reine noire et mboachess.com.",
        description:
          "Coton, coupe droite, échiquier, reine noire et mboachess.com imprimés sur la poitrine.",
      },
      "tee-got-this": {
        name: "T'inquiète, je gère",
        imageAlt:
          "T-shirt vert forêt avec un échiquier, une bulle Don't worry, I got this, et mboachess.com.",
        description:
          "Échiquier complet et un pion qui assure qu'il gère la situation, avec mboachess.com en dessous.",
      },
      "tee-knight": {
        name: "Cavalier",
        imageAlt:
          "T-shirt vert forêt avec un buste de cavalier en noir et blanc et mboachess.com.",
        description: "Portrait d'un cavalier, encadré en noir et blanc, avec mboachess.com en dessous.",
      },
      "tee-thinking": {
        name: "Je réfléchis",
        imageAlt:
          "T-shirt vert forêt avec le texte I'm thinking, un échiquier couvert de flèches rouges, et mboachess.com.",
        description:
          "I'm thinking, une barre de chargement, et un échiquier plein de calculs, avec mboachess.com en dessous.",
      },
      "tee-think": {
        name: "Think",
        imageAlt:
          "T-shirt vert forêt avec le mot think formé de lettres et de pièces d'échecs, un reflet, et mboachess.com.",
        description:
          "Le mot think, dont certaines lettres sont des pièces, avec son reflet et mboachess.com en dessous.",
      },
      "tee-queen": {
        name: "Reine mosaïque",
        imageAlt:
          "T-shirt vert forêt avec une reine formée de petites pièces, du vert au bleu, et mboachess.com.",
        description:
          "Une reine composée de dizaines de petites pièces, du vert au bleu, avec mboachess.com en dessous.",
      },
      "tee-gambit": {
        name: "Gambit du roi",
        imageAlt:
          "T-shirt vert forêt avec le texte 1. e4 e5 2. f4 et mboachess.com.",
        description: "Les premiers coups du gambit du roi : 1. e4 e5 2. f4, avec mboachess.com en dessous.",
      },
      "tee-moon": {
        name: "Partie au clair de lune",
        imageAlt:
          "T-shirt vert forêt avec un chat et un écureuil qui jouent aux échecs sous la lune, et mboachess.com.",
        description:
          "Un chat et un écureuil jouent une partie sous la pleine lune, avec mboachess.com en dessous.",
      },
      "tee-gold-king": {
        name: "Roi doré",
        imageAlt:
          "T-shirt vert forêt avec un roi doré debout sur un petit échiquier et mboachess.com.",
        description: "Un roi doré dressé sur un petit échiquier, avec mboachess.com en dessous.",
      },
      "tee-cruelty": {
        name: "Animal Cruelty",
        imageAlt:
          "T-shirt vert forêt avec une grille, un cavalier, le texte Animal Cruelty, et mboachess.com.",
        description:
          "Une grille d'échiquier et une tête de cavalier sous le titre Animal Cruelty, avec mboachess.com en dessous.",
      },
      "tee-trio": {
        name: "Trois pièces",
        imageAlt:
          "T-shirt vert forêt avec un cavalier, un roi et une tour en bleu et orange, et mboachess.com.",
        description: "Cavalier, roi et tour, éclairés en bleu et en orange, avec mboachess.com en dessous.",
      },
      "tee-passant": {
        name: "En passant",
        imageAlt:
          "T-shirt vert forêt avec deux pions, des flèches, le texte En passant, et mboachess.com.",
        description: "Deux pions et le coup en passant, écrit en grand, avec mboachess.com en dessous.",
      },
      "tee-collage": {
        name: "Collage",
        imageAlt:
          "T-shirt vert forêt avec quatre cases colorées de motifs d'échecs et mboachess.com.",
        description: "Quatre cases vintage : pièces, main sur le roi, et cavalier, avec mboachess.com en dessous.",
      },
      "tee-passant-ornate": {
        name: "En passant orné",
        imageAlt:
          "T-shirt vert forêt avec un pion dans un cadre violet, le texte En passant, et mboachess.com.",
        description: "Un pion dans un cadre orné, avec la mention en passant et mboachess.com en dessous.",
      },
      "tee-panels": {
        name: "Panneaux",
        imageAlt:
          "T-shirt vert forêt avec des panneaux colorés de silhouettes de pièces et mboachess.com.",
        description: "Roi, dame et pions en panneaux usés, du vert au bleu, avec mboachess.com en dessous.",
      },
      "tee-passant-row": {
        name: "Quatre pions",
        imageAlt:
          "T-shirt vert forêt avec quatre pions sous le texte En passant, et mboachess.com.",
        description: "Quatre pions alignés sous le texte en passant, avec mboachess.com en dessous.",
      },
      "hoodie-green": {
        name: "Sweat vert forêt",
        imageAlt:
          "Sweat vert forêt à capuche avec un échiquier, une reine noire et mboachess.com.",
        description:
          "Sweat à capuche, poche kangourou, même échiquier, reine et mboachess.com sur le devant.",
      },
    },
  },
} as const

type DeepString<T> = T extends string
  ? string
  : T extends number
    ? number
    : T extends readonly (infer U)[]
      ? readonly DeepString<U>[]
      : T extends object
        ? { [K in keyof T]: DeepString<T[K]> }
        : T

export type Dictionary = DeepString<typeof fr>
