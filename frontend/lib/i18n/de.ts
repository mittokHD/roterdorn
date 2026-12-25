import type { EditorialSectionSlug, RezensionType } from "@/lib/types";

const readingTime = (minutes: number) => `${minutes} Min. Lesezeit`;

export const de = {
  dateLocale: "de-DE",

  meta: {
    ogLocale: "de_DE",
    siteTitle: "roterdorn — Rezensionen, Artikel und Interviews",
    description: "Ehrliche und ausführliche Rezensionen zu Büchern, Filmen, Musik, Spielen und Events.",
    keywords: [
      "Rezensionen", "Bücher", "Filme", "Spiele", "Musik", "Events", "Artikel",
      "Interviews", "Reviews", "roterdorn",
    ],
  },

  types: {
    Buch: { label: "Buch", plural: "Bücher", description: "Romane, Sachbücher, Comics" },
    Film: { label: "Film", plural: "Filme", description: "Kino, Streaming, Dokus" },
    Musik: { label: "Musik", plural: "Musik", description: "Alben, Singles, Live" },
    Spiel: { label: "Spiel", plural: "Spiele", description: "PC, Konsole, Tabletop" },
    Event: { label: "Event", plural: "Events", description: "Konzerte, Messen, Festivals" },
  } as Record<RezensionType, { label: string; plural: string; description: string }>,

  // Keys are the German values used in URLs; only the display text is translated.
  subcategories: {} as Record<string, string>,

  sections: {
    neuigkeiten: { label: "Neuigkeiten", singular: "Neuigkeit", description: "Meldungen rund um roterdorn." },
    artikel: { label: "Artikel", singular: "Artikel", description: "Artikel der Redaktion." },
    interview: { label: "Interviews", singular: "Interview", description: "Interviews der Redaktion." },
  } as Record<EditorialSectionSlug, { label: string; singular: string; description: string }>,

  taxonomyLabels: {
    buchkategorie: "Kategorie",
    buchautor: "Autor",
    herausgeber: "Herausgeber",
    zeichner: "Zeichner",
    buchsprecher: "Sprecher",
    buchverlag: "Verlag",
    buchgenre: "Genre",
    filmkategorie: "Kategorie",
    darsteller: "Darsteller",
    regie: "Regie",
    filmstudio: "Filmstudio",
    filmgenre: "Genre",
    serie: "Serie",
    spielkategorie: "Kategorie",
    spielautor: "Autor",
    publisher: "Verlag / Publisher",
    spielentwickler: "Entwickler",
    spielgenre: "Genre",
    releasekategorie: "Kategorie",
    musiker: "Musiker",
    label: "Label",
    musikgenre: "Genre",
  } as Record<string, string>,

  rating: { weak: "Schwach", solid: "Solide", strong: "Stark" },

  common: {
    home: "Startseite",
    search: "Suche",
    about: "Über uns",
    login: "Anmelden",
    logout: "Abmelden",
    register: "Registrieren",
    profile: "Profil",
    all: "Alle",
    editor: "Redakteur",
    readingTime,
    backTo: (name: string) => `Zurück zu ${name}`,
    unexpectedError: "Ein unerwarteter Fehler ist aufgetreten.",
  },

  header: { openMenu: "Menü öffnen", closeMenu: "Menü schließen" },

  footer: {
    tagline: "Ehrliche Rezensionen zu Büchern, Filmen, Musik und Spielen. Unabhängig und mit Leidenschaft.",
    categories: "Kategorien",
    more: "Mehr",
    imprint: "Impressum",
    privacy: "Datenschutz",
    rights: "Alle Rechte vorbehalten.",
    madeWith: "Gebaut mit ❤️ und viel Kaffee",
  },

  home: {
    heroBefore: "Entdecke, was",
    heroHighlight: "wirklich",
    heroAfter: "zählt.",
    heroText:
      "Ehrliche Rezensionen zu Büchern, Filmen, Musik und Spielen — geschrieben mit Leidenschaft und einem kritischen Auge.",
    heroCta: "Rezensionen durchsuchen",
    latestReviews: "Neueste Rezensionen",
    showAll: "Alle ansehen →",
    noReviewsTitle: "Noch keine Rezensionen",
    noReviewsText:
      "Es wurden noch keine Rezensionen veröffentlicht. Sobald Inhalte im CMS angelegt werden, erscheinen sie hier.",
    latestComments: "Neueste Kommentare",
    noComments: "Noch keine freigeschalteten Kommentare vorhanden.",
    commentOn: (title: string) => `Zu: ${title}`,
  },

  category: {
    metaTitle: (plural: string) => `${plural} — Rezensionen`,
    metaDescription: (plural: string) => `Alle ${plural}-Rezensionen auf roterdorn.`,
    intro: "Alle Rezensionen in der Kategorie",
    sorting: "Sortierung",
    newest: "Neueste",
    oldest: "Älteste",
    categoryLabel: "Kategorie",
    genreLabel: "Genre",
    emptyGenre: (plural: string, genre: string) => `Keine ${plural} im Genre „${genre}“`,
    emptyGenreText: "Versuche ein anderes Genre oder entferne den Filter.",
    empty: (plural: string) => `Noch keine ${plural}`,
    emptyText: "In dieser Kategorie wurden noch keine Rezensionen veröffentlicht.",
  },

  music: {
    titles: { label: "Labels", musikgenre: "Musikgenres", musiker: "Musiker" },
    entries: (count: number) => `${count} Einträge`,
    noEntries: "Keine Einträge für diesen Buchstaben.",
  },

  review: {
    description: (title: string, rating: number | null) =>
      `Rezension: ${title}${rating != null ? ` — Bewertung: ${rating}/10` : ""}`,
    author: "Autor",
    by: (name: string) => `von ${name}`,
    similar: "Ähnliche Rezensionen",
    affiliateTitle: "Bezugslink",
    affiliateNote: "Dieser Beitrag enthält Affiliate-Links.",
  },

  details: {
    title: (type: RezensionType) =>
      ({ Buch: "Buchdetails", Film: "Filmdetails", Musik: "Musikdetails", Spiel: "Spieldetails", Event: "Eventdetails" })[type],
    pages: "Seiten",
    publisherHouse: "Verlag",
    published: "Erschienen",
    ageRating: "FSK",
    duration: "Dauer",
    minutes: (count: number) => `${count} Min.`,
    director: "Regie",
    year: "Jahr",
    platform: "Plattform",
    developer: "Entwickler",
    publisher: "Publisher",
    artist: "Künstler",
    location: "Ort",
    date: "Datum",
    organizer: "Veranstalter",
  },

  taxonomy: {
    metaDescription: (name: string) => `Rezensionen zu ${name} auf roterdorn.`,
    count: (count: number) => (count === 1 ? "1 rezensiertes Werk" : `${count} rezensierte Werke`),
  },

  editorial: {
    onSite: (title: string) => `${title} auf roterdorn.`,
    empty: (label: string) => `Keine ${label}`,
    emptyText: "Für diese Rubrik gibt es noch keine Einträge.",
  },

  comments: {
    heading: "Kommentare",
    none: "Noch keine Kommentare. Sei der Erste!",
    loginRequired: "Um einen Kommentar zu schreiben, musst du angemeldet sein.",
    write: "Kommentar schreiben",
    submitted: "Kommentar eingereicht!",
    pendingApproval: "Dein Kommentar wird nach Freigabe angezeigt.",
    writeAnother: "Noch einen Kommentar schreiben",
    placeholder: "Dein Kommentar...",
    sending: "Wird gesendet...",
    submit: "Kommentar abschicken",
    moderation: "Kommentare werden vor der Veröffentlichung geprüft.",
    sendFailed: "Kommentar konnte nicht gesendet werden.",
  },

  search: {
    intro: "Durchsuche alle Rezensionen nach Titel.",
    placeholder: "Titel eingeben...",
    submit: "Suchen",
    searching: "Suche...",
    failed: "Suche fehlgeschlagen",
    results: (total: number, query: string) => `${total} Ergebnis${total !== 1 ? "se" : ""} für "${query}"`,
    showingLatest: (count: number) => `(die neuesten ${count} werden angezeigt)`,
    noneTitle: "Keine Ergebnisse",
    noneText: (query: string) =>
      `Für "${query}" wurden keine Rezensionen gefunden. Versuche einen anderen Suchbegriff.`,
    startTitle: "Suche starten",
    startText: "Gib einen Suchbegriff ein, um Rezensionen zu finden.",
  },

  auth: {
    noAccount: "Noch kein Konto?",
    registerNow: "Jetzt registrieren",
    identifier: "E-Mail oder Benutzername",
    password: "Passwort",
    loggingIn: "Wird angemeldet...",
    loginFailed: "Anmeldung fehlgeschlagen.",
    hasAccount: "Bereits ein Konto?",
    loginNow: "Jetzt anmelden",
    username: "Benutzername",
    email: "E-Mail",
    passwordConfirm: "Passwort bestätigen",
    passwordMismatch: "Passwörter stimmen nicht überein.",
    passwordTooShort: "Passwort muss mindestens 6 Zeichen lang sein.",
    registering: "Wird registriert...",
    createAccount: "Konto erstellen",
    registerFailed: "Registrierung fehlgeschlagen.",
  },

  profile: {
    notLoggedIn: "Nicht angemeldet",
    notLoggedInText: "Melde dich an, um dein Profil zu sehen.",
    totalComments: "Kommentare gesamt",
    published: "Veröffentlicht",
    yourComments: "Deine Kommentare",
    noComments: "Du hast noch keine Kommentare geschrieben.",
    waiting: (count: number) => `${count} Kommentar${count !== 1 ? "e" : ""} warten auf Freischaltung.`,
    pending: "Ausstehend",
  },

  pages: {
    germanOnly: "",
    about: {
      title: "Über uns",
      description: "Das Team hinter roterdorn.",
      intro: "Die Menschen hinter der Redaktion und ihren Rezensionen.",
    },
    imprint: {
      title: "Impressum",
      description: "Impressum und Anbieterkennzeichnung von roterdorn.",
      intro: "Anbieterkennzeichnung, Kontakt, Redaktion und rechtliche Hinweise.",
    },
    privacy: {
      title: "Datenschutz",
      description: "Datenschutzerklärung von roterdorn.",
      intro: "Informationen zur Verarbeitung personenbezogener Daten auf roterdorn.",
    },
  },

  errors: {
    notFoundTitle: "Seite nicht gefunden",
    notFoundText:
      "Diese Rezension oder Seite existiert leider nicht (mehr). Eventuell wurde sie bei der Migration verschoben.",
    backHome: "← Zurück zur Startseite",
    crashTitle: "Ein Fehler ist aufgetreten!",
    crashText: "Beim Laden dieser Seite ist leider etwas schiefgelaufen. Bitte versuche es noch einmal.",
    reload: "Neu laden",
  },

  api: {
    invalidRequest: "Ungültige Anfrage.",
    commentTooShort: "Kommentar muss mindestens 3 Zeichen lang sein.",
    commentTooLong: "Kommentar darf maximal 1000 Zeichen lang sein.",
    invalidReviewId: "Ungültige Rezensions-ID.",
    identifierMissing: "E-Mail oder Benutzername fehlt.",
    passwordTooShort: "Passwort muss mindestens 6 Zeichen lang sein.",
    usernameTooShort: "Benutzername muss mindestens 3 Zeichen lang sein.",
    usernameTooLong: "Benutzername darf maximal 30 Zeichen lang sein.",
    invalidEmail: "Ungültige E-Mail-Adresse.",
    tooManyLogins: (seconds: number) => `Zu viele Anmeldeversuche. Bitte warte ${seconds} Sekunden.`,
    tooManyRegistrations: (seconds: number) => `Zu viele Registrierungsversuche. Bitte warte ${seconds} Sekunden.`,
    tooManyRequests: (seconds: number) => `Zu viele Anfragen. Bitte warte ${seconds} Sekunden.`,
    loginFailed: "Anmeldung fehlgeschlagen.",
    registerFailed: "Registrierung fehlgeschlagen.",
    commentLoginRequired: "Du musst angemeldet sein, um einen Kommentar zu schreiben.",
    invalidSession: "Ungültige Sitzung. Bitte erneut anmelden.",
    commentFailed: "Kommentar konnte nicht erstellt werden.",
    internal: "Interner Serverfehler.",
  },
};

export type Dictionary = typeof de;
