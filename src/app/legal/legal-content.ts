export type Language = 'de' | 'en';

export const LANGUAGES: readonly { readonly code: Language; readonly label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'de', label: 'DE' },
];

export interface LegalSection {
  readonly heading: string;
  readonly paragraphs: readonly string[];
}

export const IMPRINT = {
  address: [
    'Mabian - Fabian Manz',
    'c/o Online-Impressum.de #32298',
    'Europaring 90',
    '53757 Sankt Augustin',
  ],
  email: 'mabian@mein.online-impressum.de',
  secondContactUrl: 'https://mein.online-impressum.de/mabian/#zweiterkontaktweg',
  text: {
    de: {
      title: 'Impressum',
      secondContact: 'Zweiter Kontaktweg',
      note: 'Angaben gemäß § 5 DDG und § 18 Abs. 1 MStV.',
    },
    en: {
      title: 'Legal Notice',
      secondContact: 'Second contact option',
      note: 'Information pursuant to § 5 DDG and § 18 (1) MStV of German law.',
    },
  },
} as const;

const GITHUB_PRIVACY =
  'https://docs.github.com/site-policy/privacy-policies/github-privacy-statement';
const INTERNET_ARCHIVE_PRIVACY = 'https://archive.org/about/terms';

export const PRIVACY: Readonly<
  Record<Language, { readonly title: string; readonly sections: readonly LegalSection[] }>
> = {
  de: {
    title: 'Datenschutzerklärung',
    sections: [
      {
        heading: 'Verantwortlicher',
        paragraphs: [
          'Verantwortlich für die Datenverarbeitung auf dieser Seite ist die im Impressum genannte Person.',
        ],
      },
      {
        heading: 'Hosting',
        paragraphs: [
          'Diese Seite wird über GitHub Pages bereitgestellt, einen Dienst der GitHub Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA.',
          'Beim Abruf der Seite erhebt GitHub technisch notwendige Zugriffsdaten in Server-Logfiles, darunter die IP-Adresse des abrufenden Geräts. Auf Umfang und Dauer dieser Verarbeitung habe ich keinen Einfluss. Rechtsgrundlage ist das berechtigte Interesse an einer sicheren und zuverlässigen Bereitstellung der Seite nach Art. 6 Abs. 1 lit. f DSGVO.',
          `Einzelheiten dazu finden sich in der Datenschutzerklärung von GitHub unter ${GITHUB_PRIVACY}.`,
        ],
      },
      {
        heading: 'Import der Goodreads-Bibliothek',
        paragraphs: [
          'Die CSV-Datei, die Sie aus Goodreads exportieren und hier auswählen, wird ausschließlich in Ihrem Browser gelesen und nicht hochgeladen. Übernommen werden nur Bücher aus dem „Read“-Regal, und zwar Titel, Autor, ISBN, Seitenzahl, Erscheinungsjahr, Bewertungen, Lesedatum und Regalnamen. Rezensionen und private Notizen aus der Datei werden nicht übernommen.',
          'Damit das Regal beim nächsten Besuch noch da ist, speichert die Seite diese Angaben und die gewählte Gestaltung im lokalen Speicher (localStorage) Ihres Browsers. Das ist für die von Ihnen gewünschte Funktion unbedingt erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG). Die Bücher bleiben dort, bis Sie sie über „Update books“ und „Remove my books from this browser“ entfernen, die Gestaltung, bis Sie die Websitedaten im Browser löschen.',
        ],
      },
      {
        heading: 'Buchcover',
        paragraphs: [
          'Um die Buchcover zu finden, sendet Ihr Browser die ISBNs der importierten Bücher an Open Library, einen Dienst des Internet Archive, 300 Funston Avenue, San Francisco, CA 94118, USA, und lädt die Cover von dessen Servern. Dabei wird auch die IP-Adresse Ihres Geräts übertragen. Titel, Bewertungen und Lesedaten werden nicht gesendet. Rechtsgrundlage ist das berechtigte Interesse an einer vollständigen Darstellung des Regals nach Art. 6 Abs. 1 lit. f DSGVO.',
          `Einzelheiten finden sich in den Nutzungs- und Datenschutzbestimmungen des Internet Archive unter ${INTERNET_ARCHIVE_PRIVACY}.`,
        ],
      },
      {
        heading: 'Keine Cookies, keine Analyse',
        paragraphs: [
          'Diese Anwendung setzt keine Cookies und bindet keine Analyse-, Tracking- oder Werbedienste ein. Im Browser gespeichert werden nur die oben genannten Angaben.',
        ],
      },
      {
        heading: 'Keine weiteren Inhalte von Dritten',
        paragraphs: [
          'Die Schriftarten werden von derselben Adresse ausgeliefert wie die Seite selbst. Außer den oben genannten Abrufen bei Open Library werden keine Inhalte von fremden Servern nachgeladen.',
          'Die Fußzeile und diese Erklärung enthalten Verweise auf fremde Seiten. Eine Verbindung dorthin entsteht erst, wenn ein solcher Verweis angeklickt wird.',
        ],
      },
      {
        heading: 'Ihre Rechte',
        paragraphs: [
          'Sie haben das Recht auf Auskunft über die zu Ihnen gespeicherten Daten sowie auf deren Berichtigung, Löschung oder Einschränkung der Verarbeitung. Wenden Sie sich dafür an die im Impressum genannte Adresse.',
          'Daneben steht Ihnen ein Beschwerderecht bei einer Datenschutz-Aufsichtsbehörde zu.',
        ],
      },
    ],
  },
  en: {
    title: 'Privacy Policy',
    sections: [
      {
        heading: 'Controller',
        paragraphs: [
          'The person named in the legal notice is responsible for the data processing on this site.',
        ],
      },
      {
        heading: 'Hosting',
        paragraphs: [
          'This site is served through GitHub Pages, a service of GitHub Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA.',
          'When the site is requested, GitHub records technically necessary access data in server log files, including the IP address of the requesting device. I have no influence over the scope or the duration of that processing. The legal basis is the legitimate interest in providing the site securely and reliably, Art. 6(1)(f) GDPR.',
          `The details are set out in GitHub's privacy statement at ${GITHUB_PRIVACY}.`,
        ],
      },
      {
        heading: 'Importing the Goodreads library',
        paragraphs: [
          'The CSV file you export from Goodreads and choose here is read in your browser only and is not uploaded. Only books on the "read" shelf are taken over, with their title, author, ISBN, page count, year of publication, ratings, reading date and shelf names. Reviews and private notes in the file are left out.',
          'So that the shelf is still there on your next visit, the site keeps these details and the style you picked in the local storage (localStorage) of your browser. This is strictly necessary for the function you asked for (§ 25(2) no. 2 TDDDG of German law). The books stay there until you remove them through "Update books" and "Remove my books from this browser", the style until you clear the site data in your browser.',
        ],
      },
      {
        heading: 'Book covers',
        paragraphs: [
          'To find the book covers, your browser sends the ISBNs of the imported books to Open Library, a service of the Internet Archive, 300 Funston Avenue, San Francisco, CA 94118, USA, and loads the covers from its servers. This also transmits the IP address of your device. Titles, ratings and reading dates are not sent. The legal basis is the legitimate interest in showing the shelf in full, Art. 6(1)(f) GDPR.',
          `The details are set out in the Internet Archive's terms of use and privacy policy at ${INTERNET_ARCHIVE_PRIVACY}.`,
        ],
      },
      {
        heading: 'No cookies, no analytics',
        paragraphs: [
          'This application sets no cookies and embeds no analytics, tracking or advertising services. Only the details named above are stored in the browser.',
        ],
      },
      {
        heading: 'No other third-party content',
        paragraphs: [
          'The fonts are served from the same address as the site itself. Apart from the requests to Open Library described above, nothing is loaded from outside servers.',
          'The footer and this policy link to external sites. A connection is made only once such a link is followed.',
        ],
      },
      {
        heading: 'Your rights',
        paragraphs: [
          'You have the right to information about the data held about you, and to its correction, deletion or the restriction of its processing. Please write to the address given in the legal notice.',
          'You also have the right to lodge a complaint with a data protection supervisory authority.',
        ],
      },
    ],
  },
};
