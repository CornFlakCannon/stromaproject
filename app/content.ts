/**
 * Every word on the site, in both languages, plus the contact details and the
 * gallery manifest. One file so a change of address or a new work is a one-stop
 * edit — nothing here is duplicated inside a component.
 */

import { FRAMMENTI, POESIE, RACCONTI, ROMANZI } from "./testi";

/** A bilingual string. Rendered by <T> as two spans; CSS shows one. */
export type Copy = { it: string; en: string };

export const CONTACT = {
  email: "stroma.production@gmail.com",
  /** The handle as it is written, without the @. */
  instagram: "stroma.project",
  /* The profile's canonical address, trailing slash included. A plain https
     link on purpose: on a phone with the app installed, iOS and Android hand
     exactly this kind of link to the Instagram app; an `instagram://` scheme
     would do nothing anywhere the app is missing. See components/Instagram. */
  instagramUrl: "https://www.instagram.com/stroma.project/",
} as const;
/* ─────────────────────────────────────────────────────────────────────────── */

export const NAV: { label: Copy; target: number }[] = [
  { label: { it: "Manifesto", en: "Manifesto" }, target: 1 },
  { label: { it: "Chi siamo", en: "Who we are" }, target: 2 },
  { label: { it: "Progetti", en: "Projects" }, target: 3 },
  { label: { it: "Galleria", en: "Gallery" }, target: 4 },
  { label: { it: "Contatti", en: "Contact" }, target: 5 },
];

/** The phone's menu (TopBar): the burger's name and the way out of the panel. */
export const MENU = {
  name: { it: "Menu", en: "Menu" } satisfies Copy,
  close: { it: "Chiudi", en: "Close" } satisfies Copy,
};

export const HERO = {
  seed: {
    it: '"Ciò che costituisce la trama fondamentale o la matrice di sostegno di un organo, di un tessuto o di una cellula."',
    en: '"What constitutes the fundamental loom or the sustaining matrix of an organ, a tissue or a cell"',
  } satisfies Copy,
  scroll: { it: "Scorri", en: "Scroll" } satisfies Copy,
};

export const MANIFESTO = {
  eyebrow: { it: "", en: "" } satisfies Copy,
  /** The headline, split so the two halves can arrive on different beats. */
  headline: [
    { it: "Leggi il nostro", en: "If you got" },
    { it: "manifesto", en: "this far, listen" },
  ] satisfies Copy[],
  /* TODO — copy definitiva. Una riga sola: il senso della parola, non il manifesto.
     Il testo lungo è la tavola in MANIFESTO_PAGE.image, sotto. */
  teaser: {
    it: "Stroma è un",
    en: "Stroma is the",
  } satisfies Copy,
  teaser_emphasis: {
    it: " percorso",
    en: " path",
  },
  teaser_rest: {
    it: ", la trama del nostro organismo",
    en: ", the loom of our organism",
  },
  cta: { it: "Leggi il manifesto", en: "Read the manifesto" } satisfies Copy,
};

/**
 * The manifesto itself. The panel on the home page is a taste; this is the text,
 * read in the card that slides in beside that panel (ManifestoAside) — and the
 * text is a PLATE, not copy: it was set by hand as one SVG, white ink on
 * nothing, type outlined to paths, with its own title set into it — so the card shows the picture and
 * nothing else, and content.ts carries only the caption and the close. The
 * words themselves live in manifesto.md at the repo root.
 */
export const MANIFESTO_PAGE = {
  image: {
    src: "/MANIFESTION.svg",
    /** The SVG's viewBox (mm ×100): its shape, for the zoomable card. */
    width: 19673,
    height: 13793,
    /** What a screen reader gets instead of the picture. */
    alt: {
      it: "Il manifesto di STROMA, composto a mano su una tavola.",
      en: "The STROMA manifesto, typeset by hand on a single plate.",
    } satisfies Copy,
  },
  close: { it: "Chiudi", en: "Close" } satisfies Copy,
};

/** One of the member's own works, outside Stroma: a picture and its name, seen
 *  one at a time on their page (components/Slides). */
export type Work = Photo & { caption: Copy };

/**
 * A member of the collective, and their portfolio: the Chi siamo panel lists
 * them, and each has a page of their own at /chi-siamo/<id>. `name` is
 * deliberately not bilingual — a name is a name.
 *
 * `photo` is optional: a new name can arrive before their portrait does,
 * without next/image 404ing on a file that isn't there and leaving a broken
 * box. Until the field is filled, every face of them draws their initial
 * instead. Dropping the file into public/people/ and filling this in is the
 * whole handover — no component changes, the panel lays out any count.
 * Portrait 3:4, at least 900×1200, EXIF rotation baked into the pixels and the
 * metadata stripped. Nothing recolours it downstream, so framing and light are
 * on the photograph.
 *
 * What they made WITH Stroma is not listed here: their page reads it off the
 * credits — a project's `author` and `cast` — so a new work credits everyone
 * in it without a second edit (see `creditsOf`).
 */
export type Member = {
  /** The page's address (/chi-siamo/<id>) and the photo's filename
   *  (public/people/<id>.jpg). A public address: choose it once. */
  id: string;
  name: string;
  /** Their discipline, in a word or two: shown beside the name. */
  role: Copy;
  /** `position` is the CSS object-position of the tight crops on the Chi
   *  siamo panel — a tall strip, a wide band on a phone — which keep a sliver
   *  of the picture: it puts the eyes in it. Absent: a third of the way down,
   *  centred, where a portrait's eyes usually are. */
  photo?: { src: string; width: number; height: number; position?: string };
  /** One line in their own voice, the first thing under their face. Absent
   *  while it is being written: the page then leaves it out. */
  bio?: Copy;
  /** A few lines. Not a CV — the parts of one that matter here. May be empty
   *  while it is being written: the page then leaves out the whole block. */
  cv: Copy[];
  /** Their own work, outside Stroma. Absent or empty: the page has no gallery. */
  works?: Work[];
  /** Where else to find them. `label` is what the link reads — a handle or a
   *  domain ("@nome", "nome.it"), so it needs no translation. */
  links?: { label: string; href: string }[];
};

/* Il ruolo è la riga accanto al nome: la carica, se c'è, e la disciplina di
   ognuno. Lavori personali (`works`) e link (`links`) sono facoltativi: finché
   mancano, la pagina di quella persona non li mostra. */
export const CHI_SIAMO = {
  /** The panel's heading, one line, and the eyebrow of a member's page. */
  title: { it: "Chi siamo", en: "Who we are" } satisfies Copy,
  /** Under the names while nobody is pointed at: where the role will show. */
  hint: { it: "Scegli un nome", en: "Pick a name" } satisfies Copy,
  /** The way back from a member's page, to this panel (`/#chi-siamo`). */
  back: { it: "Torna a chi siamo", en: "Back to who we are" } satisfies Copy,
  /** The headings of a member's page. */
  works: { it: "Lavori", en: "Works" } satisfies Copy,
  /** The word in front of the works player's counter: "Lavoro 1 / 4". */
  work: { it: "Lavoro", en: "Work" } satisfies Copy,
  elsewhere: { it: "Altrove", en: "Elsewhere" } satisfies Copy,
  items: [
    {
      id: "mattia",
      name: "Mattia Dagli Orti",
      role: { it: "Fondatore, sceneggiatore", en: "Founder, screenwriter" },
      photo: {
        src: "/people/mattia.jpg",
        width: 1200,
        height: 1600,
        position: "50% 27%",
      },
      bio: {
        it: "La possibilità dell'arte si nasconde nella capacità dell'autore di coincidere con il medium che sceglie.",
        en: "The possibility of art hides in the author's ability to coincide with the chosen medium.",
      },
      cv: [
        {
          it: "Lettere Moderne e Scienze delle Religioni tracciano alcune tappe della mia formazione.",
          en: "Modern Literature and Religious Studies mark some of the stages of my education.",
        },
        {
          it: "Eclettico autodidatta, accetto sfide che mi spingono al di fuori delle mie competenze coinvolgendo teatro, programmazione, matematica, arte visiva digitale, arte generativa.",
          en: "An eclectic autodidact, I take on challenges that push me beyond my skills, across theatre, programming, mathematics, digital visual art and generative art.",
        },
      ],
    },
    {
      id: "alexandra",
      name: "Alexandra Frabetti",
      role: { it: "Fondatrice, regista", en: "Founder, director" },
      photo: {
        src: "/people/alexandra.jpg",
        width: 1200,
        height: 1600,
        position: "61% 24%",
      },
      bio: {
        it: "I am wearing dark glasses today because I am seeing the future and it's looking very bright.",
        en: "I am wearing dark glasses today because I am seeing the future and it's looking very bright.",
      },
      cv: [
        {
          it: "Psicologa di formazione, regista per provocazione, appassionata di politica, cinema e rapporti di potere.",
          en: "A psychologist by training, a director by provocation, passionate about politics, cinema and power relations.",
        },
        {
          it: "Mi piace stare in bilico tra l'immaginario e il reale, in un percorso che fa incontrare teatro, cinema, arti pittoriche, lasciando spazio alla sperimentazione.",
          en: "I like to stand between the imaginary and the real, travelling along a path that unites theater, cinema, painting, leaving space for experimentation",
        },
      ],
    },
    {
      id: "ted",
      name: "Ted Alushani",
      role: { it: "Ingegnere del suono", en: "Sound engineer" },
      photo: {
        src: "/people/ted.jpg",
        width: 1200,
        height: 1600,
        position: "77% 28%",
      },
      bio: {
        it: "Chi non crede alle storie non piange.",
        en: "Those who do not believe in stories do not cry.",
      },
      cv: [
        {
          it: "Mia mamma voleva che facessi il dottore... che si fotta (ti voglio bene mamma). Laureato in ingegneria biomedica, passo il mio tempo con tossicodipendenti (per lavoro) e studio ingegneria del suono.",
          en: "My mum wanted me to be a doctor... fuck that (love you, mum). I have a degree in biomedical engineering, I spend my time with drug addicts (for work) and I study sound engineering.",
        },
        {
          it: "Da soli possiamo fare ben poco, è assieme che possiamo fare la differenza.",
          en: "Alone we can do little, together we can make the difference.",
        },
      ],
    },
    {
      id: "giulio",
      name: "Giulio Tellina",
      role: { it: "Artista scientifico", en: "Scientific artist" },
      photo: {
        src: "/people/giulio.jpg",
        width: 1200,
        height: 1600,
        position: "55% 47%",
      },
      bio: {
        it: "Arte e natura sono i più grandi laboratori di sperimentazione che abbia mai conosciuto.",
        en: "Art and nature are the greatest laboratories of experimentation I have ever known.",
      },
      cv: [
        {
          it: "La passione per la biologia e l'ecologia mi ha reso uno scienziato; il desiderio di decifrarne la complessità mi ha reso un artista.",
          en: "My passion for biology and ecology made me a scientist; the wish to decipher their complexity made me an artist.",
        },
        {
          it: "Trasformo dati e conoscenze scientifiche in installazioni ed esperienze artistiche.",
          en: "I turn scientific data and knowledge into installations and artistic experiences.",
        },
      ],
    },
    {
      id: "andrea",
      name: "Andrea Berardi",
      role: { it: "Filmmaker, Fotografo", en: "Filmmaker, Photographer" },
      photo: {
        src: "/people/andrea.jpg",
        width: 1200,
        height: 1600,
        position: "56% 20%",
      },
      bio: {
        it: "In the core a celestial body 'What lies behind your dread?'",
        en: "In the core a celestial body 'What lies behind your dread?'",
      },
      cv: [
        {
          it: "Studente di psicoanalisi, fotografo e filmmaker. Interessato alle arti visive e scoperta dell’alterità. Durante gli anni di studio e i periodi trascorsi a Istanbul, Berlino e Parigi, ho approfondito la mia ricerca espressiva attraverso il teatro fisico e la fotografia, sia digitale che analogica.",
          en: "Psychoanalysis student, photographer and filmmaker, drawn to the visual arts and to the discovery of otherness. During my years of study and the time I spent in Istanbul, Berlin and Paris, I deepened my expressive research through physical theatre and photography, both digital and analogue.",
        },
        {
          it: "Realizzo cortometraggi e opero come direttore della fotografia tra Padova e Parigi.",
          en: "I make short films and work as a director of photography between Padua and Paris.",
        },
      ],
    },
  ] satisfies Member[],
  percorso: { it: "Percorso", en: "Path" } satisfies Copy,
};

/** One concept image in the Galleria strip. Not a project — see `Project` below. */
/** One photograph, at the pixel size of the file in public/. No caption: the
 *  gallery and the backstage are looked at, not read, and the counter under
 *  the player is the only word beside them. */
export type Photo = { src: string; width: number; height: number };

/**
 * The register, shown rather than stated: the collective at work, one
 * photograph at a time. They used to sit under the Opere heading; Opere is the
 * work now, and this is the gallery beside it.
 *
 * The files are the masters in ~/Desktop/PROGRAMMING/stroma_assets/GALLERY/
 * (kept outside the repo) reduced to 1800px on the long side; next/image cuts
 * the srcset from these. The order of `items` is the order of the player —
 * shuffled by hand, so no two of a kind sit side by side. DSC09144 (the two in
 * the kitchen) is turned a quarter clockwise on purpose: the wall is the floor.
 */
export const GALLERIA = {
  eyebrow: { it: "Galleria", en: "Gallery" } satisfies Copy,
  note: { it: "Fotografie", en: "Photographs" } satisfies Copy,
  /** The word in front of the player's counter: "Foto 1 / 18". */
  photo: { it: "Foto", en: "Photo" } satisfies Copy,
  items: [
    { src: "/media/galleria/dsc00794.webp", width: 1800, height: 1200 },
    {
      src: "/media/galleria/colombari-rappresentazione.webp",
      width: 1600,
      height: 1314,
    },
    { src: "/media/galleria/dsc09144.webp", width: 1800, height: 1200 },
    {
      src: "/media/galleria/po-lines-3840x2160.webp",
      width: 1800,
      height: 1013,
    },
    { src: "/media/galleria/p1110721.webp", width: 1800, height: 1352 },
    { src: "/media/galleria/dsc00963.webp", width: 1800, height: 1200 },
    { src: "/media/galleria/dsc07902.webp", width: 1800, height: 1200 },
    { src: "/media/galleria/stroma2.webp", width: 996, height: 660 },
    { src: "/media/galleria/dsc09743.webp", width: 1800, height: 1200 },
    { src: "/media/galleria/dsc00324.webp", width: 1800, height: 1200 },
    {
      src: "/media/galleria/po-lines-2160x3840.webp",
      width: 1013,
      height: 1800,
    },
    { src: "/media/galleria/dsc09686.webp", width: 1800, height: 1200 },
    { src: "/media/galleria/dsc01016.webp", width: 1800, height: 1200 },
    { src: "/media/galleria/p1110820.webp", width: 1800, height: 1352 },
    { src: "/media/galleria/dsc09912.webp", width: 1800, height: 1200 },
    { src: "/media/galleria/dsc07679.webp", width: 1616, height: 1080 },
    {
      src: "/media/galleria/po-lines-4320x7680.webp",
      width: 1013,
      height: 1800,
    },
    { src: "/media/galleria/dsc00913.webp", width: 1800, height: 1200 },
  ] satisfies Photo[],
};

/**
 * A single project, and the page at /opere/<category>/<project>.
 *
 * `cover` is optional for the same reason `Member.photo` is: the pictures do
 * not exist yet, and next/image pointed at a missing file 404s and leaves a
 * broken box. Without one, ProjectCard draws its own typographic placeholder —
 * dropping the file in and filling this field is the whole handover.
 */
export type Project = {
  /** The URL segment inside its category. TODO — these are placeholders, and a
   *  slug is a public address: rename them with the projects' real names before
   *  anything is shared. */
  slug: string;
  title: Copy;
  /** Who made it, as a line under the title on the project's page. Names, so
   *  not bilingual — the same rule as `Member.name`. */
  author?: string;
  /** The line under the title: year, medium, whatever names the thing. */
  meta: Copy;
  /** The grid shows it in duotone; the project's page shows it whole, beside
   *  the text — a poster, a plate, whatever the work's own picture is.
   *  The grid card has a poster's own shape (1:√2, the A-format every poster
   *  here is printed at), so a poster fills it whole. `position` is the CSS
   *  object-position of the crop for a picture of any other shape whose
   *  subject is not at its centre; absent means centre. */
  cover?: { src: string; width: number; height: number; position?: string };
  /** A wide picture across the whole frame, first thing under the title — an
   *  event's horizontal poster. When a project carries one its `cover` serves
   *  the grid card only, and the prose below runs the whole frame, so plates
   *  set between its paragraphs pair up with them in two columns. */
  banner?: Photo;
  /** The page's own prose: paragraphs, and — where a work is best shown
   *  mid-argument — a plate with its caption between them. */
  body: Block[];
  /**
   * A film. The object being here is what reserves the player on the page; the
   * link inside it can arrive later. `embed` is the URL an <iframe> plays —
   * `https://www.youtube-nocookie.com/embed/<id>`, `https://player.vimeo.com/video/<id>`,
   * or whatever another platform hands out as its embed address. `sources`
   * instead is a clip served from public/, in the order the browser should try
   * them, played muted on a loop — a trailer. Until one of the two is filled
   * the page says the film is coming, in one line where the player will be.
   */
  video?: { embed?: string; sources?: Source[] };
  /** Who made it, shown as a strip of faces under the text. */
  cast?: CastMember[];
  /** The strip's heading when "Cast" is the wrong word for it — an event
   *  has collaborators, not a cast. Absent: OPERE.cast. */
  castTitle?: Copy;
  /**
   * A sequence the reader leafs through, one sheet at a time, under the prose
   * — see components/Leaves — with the sequence's own name and a few lines
   * about it above the sheets. The order of `items` is the order of the
   * pages. When a project carries leaves its `cover` serves the grid card
   * only: the sheets are already the work's own picture, and the page does not
   * repeat it beside the text.
   */
  leaves?: { title: Copy; intro: Copy[]; items: Plate[] };
  /**
   * The piece the page closes on, set apart at the foot: a clip on a loop and
   * the text of the work under it. `text` is not bilingual on purpose — a poem
   * is the work, and is no more translated than a name is. One string per
   * stanza, lines joined with "\n".
   */
  coda?: { title: Copy; sources: Source[]; text: string[] };
  /**
   * Texts set as little books on a shelf, under the prose, and read one at a
   * time in a popup — see components/Testi — in one or more groups, a shelf
   * each. A group with a title gets a heading; one without none, for a page
   * whose h1 already names the lot. The order of `items` is the order of the
   * shelf; the group's title (or the project's) is printed on every cover.
   */
  testi?: TestoGroup[];
  /**
   * Photographs from the set, at the foot of the page, looked at one at a time
   * — see components/Slides, the same player as the landing's gallery. The
   * order of `items` is the order of the player.
   */
  backstage?: { title: Copy; items: Photo[] };
  /**
   * A printed work's pages: the work as a book to leaf through (the book
   * swiper), first thing under the title — and the page's `body` under it,
   * in a reading column, as the words that go with the object (the
   * calendar's inside cover). See `Page`. As with `leaves`, a project that
   * carries pages uses its `cover` for the grid card only: the pages are
   * already its picture.
   */
  pages?: Page[];
  /**
   * A printed piece that belongs to the work — a film's fanzine — set at the
   * foot of its page, just before the backstage: its own heading and a few
   * lines, the button that downloads the print-ready `pdf` (a file in
   * public/, to print and fold at home), the sheet itself in the book
   * swiper — two pages are the two sides of one sheet, turned over where it
   * stands — and the words printed on each side, where it has any.
   */
  fanzine?: { title: Copy; intro: Copy[]; pages: Page[]; pdf: string };
  /** There are printed copies left: the page closes on where to ask for one
   *  — the Instagram profile (components/AskForCopy). The site sells nothing
   *  itself. */
  copies?: true;
};

/**
 * One page of a printed work (`Project.pages`, `fanzine.pages`). A Plate, so
 * it is opened the way any plate is — and every one carries `zoom`, because
 * these are pictures, not vectors: the swiper shows the 1200px file, and only
 * someone who opens it to look closely downloads the 2400px one. `name`
 * heads the words printed on it (`text`); `caption` is the line the swiper
 * and the lightbox give it.
 */
export type Page = Plate & {
  name: Copy;
  zoom: Photo;
  /** The film the artwork was born from. The title is as the calendar
   *  prints it, so not bilingual. */
  film?: { title: string; year: string; by: string };
  /** The words printed on it, set out under its name (a fanzine's side). */
  text?: Copy[];
};

/** One text read in the popup. `text` is monolingual for the same reason as
 *  `coda.text`: one string per stanza or paragraph, lines joined with "\n". */
export type Testo = { title: Copy; text: string[] };

export type TestoGroup = { title?: Copy; items: Testo[] };

/** One <source> of a self-hosted clip: the file and its MIME type. */
export type Source = { src: string; type: string };

/**
 * One typeset sheet: the poet's PDF turned into a single vector SVG
 * (`pdftocairo -svg`, glyphs outlined to paths, no background — the same shape
 * as the manifesto's plate), shown on a white sheet at the page's own
 * proportions. The caption names it; on the page it is the line under it.
 */
export type Plate = {
  src: string;
  width: number;
  height: number;
  caption: Copy;
  /** The caption is for screen readers and the lightbox only, not printed
   *  under the picture: the event's photographs need no explanation. */
  quiet?: boolean;
  /** A larger file for the lightbox, where the sheet is a picture rather than
   *  a vector: the page shows `src`, and only someone who opens it to look
   *  closely downloads this (the calendar's pages). Absent: the lightbox
   *  shows `src`, which a vector can do at any size. */
  zoom?: Photo;
};

/** A block of a project's prose: a paragraph, a plate set between two, a
 *  line quoted in the author's own voice with the name it is quoted from, or
 *  a numbered list. A `wide` plate is the one the page leans on: it runs the
 *  whole frame and never sits beside a paragraph. */
export type Block =
  | Copy
  | { figure: Plate; wide?: boolean }
  | { quote: Copy; cite: string }
  | { list: Copy[] };

/**
 * One name in a project's cast. `photo` follows the same rule as
 * `Member.photo`: absent means "draw the initial", never a file that 404s.
 * Square or portrait, the face near the middle — it is shown in a circle.
 */
export type CastMember = {
  name: string;
  /** What they did on this work: regia, fotografia, montaggio… */
  role: Copy;
  photo?: { src: string; width: number; height: number };
};

export type Category = { slug: string; name: Copy; projects: Project[] };

/* TODO — copy definitiva. Ogni progetto ha uno slug (che finisce nell'URL), un
   titolo, una riga di meta e i paragrafi della sua pagina. Aggiungerne uno qui
   crea la sua route: non c'è nient'altro da toccare. */
/** TENEBRE, the clip: webm first (the smaller decode), mp4 for whoever lacks it. */
const TENEBRE_SOURCES: Source[] = [
  { src: "/media/orrori/tenebre.webm", type: "video/webm" },
  { src: "/media/orrori/tenebre.mp4", type: "video/mp4" },
];

/* The placeholder prose of a project that has none yet. Only the disciplines
   commented out below (immagini, suono) use it; back in with them. */
// const todoBody = (): Copy[] => [
//   {
//     it: "TODO — che cos'è il progetto, in due o tre righe.",
//     en: "TODO — what the project is, in two or three lines.",
//   },
//   {
//     it: "TODO — come è nato, con chi, e che cosa ci lega.",
//     en: "TODO — how it came about, with whom, and what ties us to it.",
//   },
// ];

/**
 * A printed page cut for the web, for `Project.pages`: the 1200px picture the
 * page shows and, in hd/, the 2400px one the lightbox opens. `h` is the
 * height of the 1200px one. Each print's PDF is kept in sources/, outside the
 * repo (the calendar's alone is 222 MB); the pages come out of it with
 * `pdfimages -png` and are resized to WebP.
 */
const printed = (dir: string, file: string, h: number) => ({
  src: `${dir}/${file}.webp`,
  width: 1200,
  height: h,
  zoom: { src: `${dir}/hd/${file}.webp`, width: 2400, height: h * 2 },
});

const CAL = "/media/calendario-2027";

/** A month of the calendar: its page, and the film the artwork was born from. */
const month = (
  file: string,
  it: string,
  en: string,
  film: NonNullable<Page["film"]>,
): Page => ({
  ...printed(CAL, file, 1687),
  name: { it, en },
  caption: { it: `${it} — ${film.title}`, en: `${en} — ${film.title}` },
  film,
});

/** The calendar's twelve months, in order. */
const CAL_MONTHS: Page[] = [
  month("01-gennaio", "Gennaio", "January", {
    title: "Waking Life",
    year: "2001",
    by: "Richard Linklater",
  }),
  month("02-febbraio", "Febbraio", "February", {
    title: "Tetsuo: The Iron Man",
    year: "1989",
    by: "Shinya Tsukamoto",
  }),
  month("03-marzo", "Marzo", "March", {
    title: "Todo Modo",
    year: "1976",
    by: "Elio Petri",
  }),
  month("04-aprile", "Aprile", "April", {
    title: "Nostalghia",
    year: "1983",
    by: "Andrej Tarkovskij",
  }),
  month("05-maggio", "Maggio", "May", {
    title: "Persepolis",
    year: "2007",
    by: "Marjane Satrapi",
  }),
  month("06-giugno", "Giugno", "June", {
    title: "Ran 乱",
    year: "1985",
    by: "Akira Kurosawa",
  }),
  month("07-luglio", "Luglio", "July", {
    title: "Camp de Thiaroye",
    year: "1987",
    by: "Ousmane Sembène",
  }),
  month("08-agosto", "Agosto", "August", {
    title: "Travolti da un insolito destino nell'azzurro mare d'agosto",
    year: "1974",
    by: "Lina Wertmüller",
  }),
  month("09-settembre", "Settembre", "September", {
    title: "Mourir à tue-tête",
    year: "1979",
    by: "Claire Poirier",
  }),
  month("10-ottobre", "Ottobre", "October", {
    title: "I segreti di Twin Peaks",
    year: "1990–1991",
    by: "David Lynch, Mark Frost",
  }),
  month("11-novembre", "Novembre", "November", {
    title: "The Color of Pomegranates",
    year: "1969",
    by: "Sergei Parajanov",
  }),
  month("12-dicembre", "Dicembre", "December", {
    title: "Teenage Sex and Death at Camp Miasma",
    year: "2026",
    by: "Jane Schoenbrun",
  }),
];

/** One line of a printed list of films, its parts set apart by a dot. Titles
 *  and names stay as printed, so the line is the same in both languages. */
const filmLine = (...parts: string[]): Copy => {
  const line = parts.join(" · ");
  return { it: line, en: line };
};

/** No Cut December's programme, in running order, as the back of its poster
 *  prints it: title, running time, director. */
const NO_CUT_PROGRAMME = [
  filmLine(
    "I giorni della settimana sono dispari",
    "13′",
    "Alessandro Contursi",
  ),
  filmLine("È morto Paolo Monte", "6′", "Sebastiano Giassi"),
  filmLine(
    "I giorni della vertigine",
    "21′",
    "Alexandra Frabetti, Mattia Dagli Orti",
  ),
  filmLine("Sborde", "23′", "Sebastiano Scapinello"),
  filmLine("A lume di naso", "5′", "Beatrice Mora"),
  filmLine("K.I.D.S.", "20′", "Matteo Galtarossa, Giovanni Barresi"),
];

const NO_CUT = "/media/no-cut-december";

/** A photograph of the evening set into the prose: the 1400px file the page
 *  shows and, in hd/, the 2600px one the lightbox opens. Like every photo on
 *  this page, without a printed caption (`quiet`). */
const noCutPlate = (file: string, portrait: boolean, caption: Copy): Plate => {
  const size = (long: number) =>
    portrait
      ? { width: long * 0.75, height: long }
      : { width: long, height: long * 0.75 };
  return {
    src: `${NO_CUT}/${file}.webp`,
    ...size(1400),
    caption,
    quiet: true,
    zoom: { src: `${NO_CUT}/hd/${file}.webp`, ...size(2600) },
  };
};

/** A photograph of the evening taken on a phone: there is no larger file, so
 *  the lightbox opens the same one. */
const noCutPhonePlate = (
  file: string,
  width: number,
  height: number,
  caption: Copy,
): Plate => {
  const photo = { src: `${NO_CUT}/${file}.webp`, width, height };
  return { ...photo, caption, quiet: true, zoom: photo };
};

const ZINE = "/media/fanzine-tarot";

/**
 * The work, by discipline. A few words on the panel; clicking one drops the
 * others, makes it the heading, and opens its grid — see components/sections/Opere.
 */
export const OPERE = {
  eyebrow: { it: "Progetti", en: "Projects" } satisfies Copy,
  hint: { it: "Scegli una disciplina", en: "Pick a discipline" } satisfies Copy,
  back: { it: "Tutti i progetti", en: "All projects" } satisfies Copy,
  empty: { it: "In costruzione", en: "Under construction" } satisfies Copy,
  /** The way out of a project's own page: back to the Progetti panel with
   *  the same discipline open (`/#opere/<categoria>`, see
   *  app/lib/opereHash.ts), so it promises the section it actually lands on.
   *  The panel was called Opere once, and the addresses kept the name: a link
   *  already shared still lands. */
  toWorks: { it: "Torna ai progetti", en: "Back to projects" } satisfies Copy,
  /** What a project's page says in place of the player while `video` carries
   *  neither an `embed` nor `sources`. */
  soon: { it: "Prossimamente", en: "Coming soon" } satisfies Copy,
  /** The button over an embedded film, and the line under it naming who it
   *  loads from ({p}) — nothing is fetched from there until it is pressed. */
  play: { it: "Guarda il film", en: "Watch the film" } satisfies Copy,
  playNote: {
    it: "Il video viene caricato da {p}, che potrebbe raccogliere dati sulla tua visita.",
    en: "The video loads from {p}, which may collect data about your visit.",
  } satisfies Copy,
  /** The eyebrow over a project's strip of faces. */
  cast: { it: "Cast", en: "Cast" } satisfies Copy,
  /** The two arrows of a pager — the leaves' reader (components/Leaves) and
   *  the text popup (components/TestoDialog) — and the word in front of each
   *  one's counter: "Foglio 1 / 5", "Pagina 1 / 5". */
  prev: { it: "Indietro", en: "Back" } satisfies Copy,
  next: { it: "Avanti", en: "Forward" } satisfies Copy,
  leaf: { it: "Foglio", en: "Leaf" } satisfies Copy,
  page: { it: "Pagina", en: "Page" } satisfies Copy,
  /** The full-screen view of one leaf (components/LeafLightbox): the name of
   *  the click that opens it, and its one control. */
  open: { it: "Apri a schermo intero", en: "Open full screen" } satisfies Copy,
  close: { it: "Chiudi", en: "Close" } satisfies Copy,
  /** The button of a project's `fanzine`: the print-ready PDF. */
  download: {
    it: "Scaricala e stampala",
    en: "Download and print it",
  } satisfies Copy,
  /** The foot of a printed work's page (`Project.copies`, AskForCopy): the
   *  label over the Instagram handle. */
  ask: {
    it: "Vuoi una copia? Scrivici su Instagram",
    en: "Want a copy? Message us on Instagram",
  } satisfies Copy,
  categories: [
    {
      slug: "cinema",
      name: { it: "Cinema", en: "Cinema" },
      projects: [
        {
          slug: "i_giorni_della_vertigine",
          title: {
            it: "I GIORNI DELLA VERTIGINE",
            en: "I GIORNI DELLA VERTIGINE",
          },
          author: "Alexandra Frabetti, Mattia Dagli Orti",
          meta: { it: "Cortometraggio", en: "Short film" },
          /* The poster, reduced from the 3508×4961 master (kept outside the
             repo) to a web size: 1200 wide covers the grid card on a large
             phone, the widest it is ever drawn. Quality 80, not the site's
             92: its hairlines are near-noise and would cost 570 KB at 92. */
          cover: {
            src: "/media/vertigine-locandina.webp",
            width: 1200,
            height: 1697,
          },
          body: [
            {
              it: "Quando ti sporgi dal quarto piano e guardi in basso una persona ha le stesse dimensioni di una formica. La vertigine non è solo la nausea, le mani sudate pronte a mollare la presa da un istante all'altro... è una paura atavica: il pre-sentimento della morte.",
              en: "Lean out from the fourth floor and look down: a person is the size of an ant. But vertigo is not only the nausea, the sweating hands ready to lose their grip from one moment to the next... no, it is an ancestral fear: the anticipation of death.",
            },
            {
              it: "\"I giorni della Vertigine\" vuole affrontare le diverse forme che la vertigine sa assumere anche nella quotidiana esistenza di ciascuno. La prigionia ci pervade sin nel profondo, ci stringe all'interno di quattro piccole mura e, fuori, in mura infinitamente più grandi, quelle di un sistema alienante che racchiude tutti noi all'interno di loculi sospesi sul vuoto d'una facile caduta.",
              en: '"I giorni della Vertigine" sets out to unveil the hidden face of everyday life, confronting the many forms vertigo can take. Captivity pervades us to the core: it holds us within four small walls and, outside, within walls infinitely larger, those of an alienating system that shuts each of us inside a burial niche.',
            },
            { it: "Ogni fuga è vana.", en: "Every escape is in vain." },
            {
              it: "Le Colombare, le tombe dei vivi, si ergono a simbolo di questo male che noi stessi viviamo in prima persona.",
              en: "The Colombare, the columbaria, stand as a symbol of an ailment we ourselves live through first-hand.",
            },
          ],
          /* The short on YouTube: https://youtu.be/ORL6HmfGsIc */
          video: {
            embed: "https://www.youtube-nocookie.com/embed/ORL6HmfGsIc",
          },
          /* The faces are square crops in public/people/cast/, cut around the
             face with some air from the masters in stroma_assets/ (the two
             founders and Ted from the portraits already in public/people/,
             Morgan from the gallery's DSC00963, Noemi the one on the right in
             DSC09272). */
          cast: [
            {
              name: "Mattia Dagli Orti",
              role: { it: "Director, actor", en: "Director, actor" },
              photo: {
                src: "/people/cast/mattia.webp",
                width: 800,
                height: 800,
              },
            },
            {
              name: "Alexandra Frabetti",
              role: { it: "Director, actor", en: "Director, actor" },
              photo: {
                src: "/people/cast/alexandra.webp",
                width: 800,
                height: 800,
              },
            },
            {
              name: "Morgan Bonanno",
              role: { it: "Actor", en: "Actor" },
              photo: {
                src: "/people/cast/morgan.webp",
                width: 800,
                height: 800,
              },
            },
            {
              name: "Nicola Brescacin",
              role: {
                it: "Director of photography, camera operator",
                en: "Director of photography, camera operator",
              },
              photo: {
                src: "/people/cast/nicola.webp",
                width: 800,
                height: 800,
              },
            },
            {
              name: "Ted Alushani",
              role: {
                it: "Sound design, boom operator",
                en: "Sound design, boom operator",
              },
              photo: { src: "/people/cast/ted.webp", width: 800, height: 800 },
            },
            {
              name: "Giovanni Barresi",
              role: {
                it: "Gaffer, camera operator",
                en: "Gaffer, camera operator",
              },
              photo: {
                src: "/people/cast/giovanni.webp",
                width: 800,
                height: 800,
              },
            },
            {
              name: "Emma Berto",
              role: {
                it: "Additional gaffer",
                en: "Additional gaffer",
              },
              photo: { src: "/people/cast/emma.webp", width: 800, height: 800 },
            },
            {
              name: "Matilde Bosco",
              role: {
                it: "Continuity supervisor",
                en: "Continuity supervisor",
              },
              photo: {
                src: "/people/cast/matilde.webp",
                width: 800,
                height: 800,
              },
            },
            {
              name: "Noemi Belluzzo",
              role: {
                it: "Continuity supervisor, backstage photography",
                en: "Continuity supervisor, backstage photography",
              },
              photo: {
                src: "/people/cast/noemi.webp",
                width: 800,
                height: 800,
              },
            },
            {
              name: "Andrea Berardi",
              role: {
                it: "Backstage photography",
                en: "Backstage photography",
              },
              photo: {
                src: "/people/cast/andrea.webp",
                width: 800,
                height: 800,
              },
            },
            {
              name: "Lucia Meroni",
              role: { it: "Catering", en: "Catering" },
              photo: {
                src: "/people/cast/lucia.webp",
                width: 800,
                height: 800,
              },
            },
            {
              name: "Sebastiano Scapinello",
              role: {
                it: "Additional boom operator",
                en: "Additional boom operator",
              },
              photo: {
                src: "/people/cast/sebastiano.webp",
                width: 800,
                height: 800,
              },
            },
            {
              name: "Gianmarco Dolino",
              role: {
                it: "Additional boom operator",
                en: "Additional boom operator",
              },
              photo: {
                src: "/people/cast/gianmarco.webp",
                width: 800,
                height: 800,
              },
            },
          ],
          /* The film's fanzine: one A4 sheet, printed on both sides and
             folded. It had a page of its own in Digital Art & Design once;
             that address now forwards here (see MOVED). The front is the
             imposition as it is printed — the panels that stand upside down
             read upright once it is folded. TODO — copy definitiva: the
             lines below only name what is on the sheet. */
          fanzine: {
            title: { it: "Fanzine", en: "Fanzine" },
            intro: [
              {
                it: "Tarot: tre arcani dei tarocchi su un foglio stampato fronte e retro.",
                en: "Tarot: three tarot arcana on one sheet, printed front and back.",
              },
              {
                it: "Nel PDF trovi anche le istruzioni per piegarla.",
                en: "The PDF also has the instructions to fold it.",
              },
            ],
            pages: [
              {
                ...printed(ZINE, "fronte", 1697),
                name: { it: "Fronte", en: "Front" },
                caption: { it: "Fronte", en: "Front" },
                /* The cards' own mottos, Latin and Italian as printed. */
                text: [
                  {
                    it: "La Luna, XVIII — Ad sidera surgo, salgo alle stelle.",
                    en: "The Moon, XVIII — Ad sidera surgo, I rise to the stars.",
                  },
                  {
                    it: "Il Diavolo, XV — Ad carnem redeo, ritorno alla carne.",
                    en: "The Devil, XV — Ad carnem redeo, I return to the flesh.",
                  },
                  {
                    it: "La Papessa, II — Ex nihilo omnia, dal nulla il tutto.",
                    en: "The High Priestess, II — Ex nihilo omnia, from nothing, everything.",
                  },
                ],
              },
              {
                ...printed(ZINE, "retro", 1697),
                name: { it: "Retro", en: "Back" },
                caption: { it: "Retro", en: "Back" },
              },
            ],
            /* The print-ready file: sources/FANZA PDF.pdf (outside git),
               front then back, and the folding instructions as the LAST
               page, so a duplex print still keeps the two sides on one
               sheet. The instructions page is public/istruzioni_fanzine.jpeg
               set on a page of the sheet's own size:
                 magick -size 1166x1650 xc:white \( istruzioni_fanzine.jpeg -filter Lanczos -resize 1050x \) \
                   -gravity center -composite -units PixelsPerInch -density 150 -compress jpeg -quality 90 istruzioni.pdf
                 pdfunite "sources/FANZA PDF.pdf" istruzioni.pdf public/media/fanzine-tarot/i-giorni-della-vertigine-fanzine.pdf */
            pdf: `${ZINE}/i-giorni-della-vertigine-fanzine.pdf`,
          },
          /* From the set. The masters are in stroma_assets/BACKSTAGE/ (outside
             the repo), reduced to 1800px on the long side. */
          backstage: {
            title: { it: "Backstage", en: "Backstage" },
            items: [
              {
                src: "/media/backstage/2025-06-01.webp",
                width: 1800,
                height: 855,
              },
              {
                src: "/media/backstage/ad-carnem-redeo.webp",
                width: 1800,
                height: 1273,
              },
              {
                src: "/media/backstage/dsc00642.webp",
                width: 1800,
                height: 1200,
              },
              {
                src: "/media/backstage/dsc00938.webp",
                width: 1800,
                height: 1200,
              },
              {
                src: "/media/backstage/dsc07640.webp",
                width: 1616,
                height: 1080,
              },
              {
                src: "/media/backstage/dsc07684.webp",
                width: 1616,
                height: 1080,
              },
              {
                src: "/media/backstage/dsc07838.webp",
                width: 1800,
                height: 1200,
              },
              {
                src: "/media/backstage/dsc09145.webp",
                width: 1800,
                height: 1200,
              },
              {
                src: "/media/backstage/dsc09163.webp",
                width: 1800,
                height: 1200,
              },
              {
                src: "/media/backstage/dsc09377.webp",
                width: 1800,
                height: 1200,
              },
              {
                src: "/media/backstage/dsc09875.webp",
                width: 1800,
                height: 1200,
              },
              {
                src: "/media/backstage/dsc09938.webp",
                width: 1800,
                height: 1200,
              },
              {
                src: "/media/backstage/p1110826.webp",
                width: 1800,
                height: 1352,
              },
              {
                src: "/media/backstage/p1120036.webp",
                width: 1800,
                height: 1352,
              },
            ],
          },
        },
        {
          slug: "un_posto_sicuro",
          title: { it: "UN POSTO SICURO", en: "UN POSTO SICURO" },
          author: "Ted Alushani",
          meta: { it: "Documentario", en: "Documentary" },
          /* The poster as Ted sent it (1131×1600 JPEG), re-encoded to WebP
             at its own size. */
          cover: {
            src: "/media/un-posto-sicuro-locandina.webp",
            width: 1131,
            height: 1600,
          },
          body: [
            {
              quote: {
                it: "Il documentario traccia un parallelismo tra la sicurezza nelle relazioni intime e la paura che fa rimanere chiusi nei propri piccoli coni di luce nelle dinamiche sociali. Preferiamo il nostro male familiare e comodo alle nuove incertezze buie, fuori dal cono di luce della nostra sofferta pace.",
                en: "The documentary traces two parallel lines between the safety of intimate relations and the fear that keeps us sealed in our little cones of light of social dynamics. We prefer our familiar and comfortable pain to the new and obscure uncertainties, outside the cone of light of our suffered peace.",
              },
              cite: "Ted Alushani",
            },
          ],
          video: {
            embed: "https://www.youtube-nocookie.com/embed/VaNLh3R3fLE",
          },
          cast: [
            {
              name: "Ted Alushani",
              role: { it: "Director", en: "Director" },
              photo: { src: "/people/cast/ted.webp", width: 800, height: 800 },
            },
          ],
        },
      ],
    },
    {
      slug: "scrittura",
      name: { it: "Scrittura", en: "Writing" },
      projects: [
        {
          slug: "opere-verbo-visuali",
          title: { it: "Opere verbo-visuali", en: "Verbo-visual works" },
          author: "Mattia Dagli Orti",
          /* TODO — copy definitiva della riga sotto il titolo. */
          meta: { it: "Poesia visiva", en: "Visual poetry" },
          /* The grid card only (see `leaves` on Project): one frame of TENEBRE
             at 2 s, cut at the card's own 1:√2 around the eye and its black
             point at the clip's own pixels (700×990 from the 1920×1080 frame)
             — the whole frame shrunk to a card went to mush. */
          cover: {
            src: "/media/orrori/tenebre-eye.webp",
            width: 700,
            height: 990,
          },
          /* TENEBRE as the trailer, the same clip the page closes on. */
          video: { sources: TENEBRE_SOURCES },
          body: [
            {
              it: "Opera verbo-visuale è di per sé una provocazione. La parola suscita l'immagine e l'immagine spesso suscita la parola. L'opposta tendenza di queste due direttrici apre un campo d'azione dove i contrasti e le sinergie si accentuano vicendevolmente, diramando sentieri imprevisti e nuove frontiere espressive. La parola viene scomposta, il linguaggio decostruito, la forma dissezionata e si osa la creazione di un nuovo organismo ibrido, con logiche proprie e nuove significazioni.",
              en: "A verbo-visual work is a provocation in itself. The word calls up the image, and the image often calls up the word. The opposite pull of these two lines opens a field of action where contrasts and synergies sharpen one another, branching into unforeseen paths and new expressive frontiers. The word is taken apart, language deconstructed, form dissected, and a new hybrid organism is dared into being, with a logic of its own and new meanings.",
            },
            {
              figure: {
                src: "/media/orrori/frammento-2.svg",
                width: 595,
                height: 842,
                caption: {
                  it: "Quando? — estratto da Frammenti di Orrori",
                  en: "Quando? — from Frammenti di Orrori",
                },
              },
            },
            {
              it: 'L\'esito è un linguaggio che si avviluppa attorno a sé stesso e si apre al contempo, riferendosi alle parole di cui è composto, alle lettere da cui sono composte le parole stesse e alla condizione umana del lettore. Così si pone, irrisolto, il problema grammatologico di un mondo come testo e una caduta di soggetto-oggetto tra lettore e testo letto, in un annientamento del "Gegenstand" come oggetto che sta contro il soggetto.',
              en: 'The outcome is a language that coils around itself and opens up at the same time, referring to the words it is made of, to the letters those words are made of, and to the human condition of the reader. So the grammatological problem of a world as text is posed, and left unresolved, together with a collapse of subject and object between the reader and the text being read, in an annihilation of the "Gegenstand" as the object that stands against the subject.',
            },
            {
              figure: {
                src: "/media/orrori/frammento-1.svg",
                width: 595,
                height: 842,
                caption: {
                  it: "Chi? — estratto da Frammenti di Orrori",
                  en: "Chi? — from Frammenti di Orrori",
                },
              },
            },
            {
              quote: {
                it: "Nelle mie opere cerco di sposare matematica, programmazione e linguaggio, cercando un nuovo canone inter-mediatico aperto a sperimentazioni",
                en: "In my works I try to wed mathematics, programming and language, in search of a new inter-media canon open to experimentation",
              },
              cite: "Mattia Dagli Orti",
            },
          ],
          /* The four sheets carry their own titles where they have one; the
             fourth is numbered. The sources are the four PDFs, kept outside the
             repo in ~/Desktop/PROGRAMMING/stroma_assets/orrori/. */
          leaves: {
            title: { it: "Frammenti di Orrori", en: "Frammenti di Orrori" },
            intro: [
              {
                it: 'Frammenti di Orrori sono dei componimenti estratti dalla raccolta inedita "Gli orrori" di Mattia Dagli Orti. Si tratta di opere verbo-visive statiche e in movimento dove si esplorano le relazioni tra forme e linguaggio in esperimenti testuali dove il verso, le parole, l\'io del lettore, vengono decostruiti e ricomposti in una catabasi dal sapore grammatologico ed esistenzialista.',
                en: 'Frammenti di Orrori are pieces drawn from the unpublished collection "Gli orrori" by Mattia Dagli Orti. They are verbo-visual works, still and in motion, exploring the relations between form and language in textual experiments where the verse, the words and the reader\'s I are taken apart and put back together in a katabasis of a grammatological and existentialist flavour.',
              },
            ],
            /* The questions first, in the order one asks them; then the rest. */
            items: [
              {
                src: "/media/orrori/frammento-1.svg",
                width: 595,
                height: 842,
                caption: { it: "Chi?", en: "Chi?" },
              },
              {
                src: "/media/orrori/frammento-2.svg",
                width: 595,
                height: 842,
                caption: { it: "Quando?", en: "Quando?" },
              },
              {
                src: "/media/orrori/dove.svg",
                width: 595,
                height: 842,
                caption: { it: "Dove?", en: "Dove?" },
              },
              {
                src: "/media/orrori/come.svg",
                width: 595,
                height: 842,
                caption: { it: "Come?", en: "Come?" },
              },
              {
                src: "/media/orrori/perche.svg",
                width: 595,
                height: 842,
                caption: { it: "Perché?", en: "Perché?" },
              },
              {
                src: "/media/orrori/quattro-morti.svg",
                width: 595,
                height: 842,
                caption: { it: "Quattro morti", en: "Quattro morti" },
              },
              {
                src: "/media/orrori/frammento-3.svg",
                width: 595,
                height: 842,
                caption: { it: "Stroma", en: "Stroma" },
              },
              {
                src: "/media/orrori/frammento-4.svg",
                width: 595,
                height: 842,
                caption: { it: "Frammento IV", en: "Fragment IV" },
              },
            ],
          },
          coda: {
            title: { it: "Tenebre", en: "Tenebre" },
            sources: TENEBRE_SOURCES,
            text: [
              "Andai, tornai, e fu così per ore,\ne tenebre nel mio cuore.",
              "Tornai in una livida coltre,\nandai lontano, poi mi spinsi oltre,\noltre gli un tempo frequentati bivi,\ndove si parla senza niente dire\ndove sta immobile la gente\ncome in un campo\ngli ulivi.",
              "M’accolsero amene\nattorno le più molli tenebre\ne di là dei colli il celebre\nastro celermente eccelse\nsulle celesti nebbie.",
              "Ed io tornai, ma mai senza terrore\ne tenebre nel mio cuore.",
              "Seppi nella mia torre\nlàtere per lunghi giorni\nl’ombra del verbo.\nSe il nostro dire ai suoi dintorni aperto\nha un silenzio in serbo\nè un silenzio di eterni ritorni.",
              "E ritorno in una livida coltre\nDov’è tutto indiviso.\nMuto traggo i miei doni votivi.\nÈ l’ombra del mio viso\nla mia faccia\ncome ogni foto è traccia\ndi negativi.",
              "Non c’è luogo ove io trovi parole\ne tenebre nel mio sole.",
            ],
          },
        },
        {
          slug: "poesie",
          title: { it: "Poesie", en: "Poems" },
          author: "Mattia Dagli Orti",
          /* TODO — copy definitiva della riga sotto il titolo. */
          meta: { it: "Raccolta inedita", en: "Unpublished collection" },
          body: [
            {
              it: "L'esplorazione dell'autore, parallelamente alle sperimentazioni verbo-visuali, si espande anche in una direzione più classica, rifacendosi a forme metriche tradizionali come il sonetto, senza abbandonare la possibilità del verso libero.",
              en: "Alongside the verbo-visual experiments, the author's exploration also reaches in a more classical direction, returning to traditional metrical forms such as the sonnet without giving up the possibility of free verse.",
            },
            {
              it: "I temi vanno dalla domanda sulla possibilità della poesia oggi alla meditazione sulla morte, rimandi che accomunano questa ricerca alle sperimentazioni verbo-visuali con cui si contendono il posto all'interno della raccolta inedita \"Frammenti d'Orrori\".",
              en: 'The themes run from the question of whether poetry is possible today to a meditation on death — echoes this research shares with the verbo-visual experiments it vies with for a place in the unpublished collection "Frammenti d\'Orrori".',
            },
          ],
          testi: [{ items: POESIE }],
        },
        {
          slug: "prosa",
          title: { it: "Prosa", en: "Prose" },
          author: "Mattia Dagli Orti",
          /* TODO — copy definitiva della riga sotto il titolo. */
          meta: {
            it: "Scritti in libertà",
            en: "Fragments, short stories and novels",
          },
          /* TODO — l'introduzione della sezione, da scrivere. */
          body: [
            {
              it: 'Rispetto ai "Frammenti d\'Orrori", dal registro strettamente poetico, gli "Scritti in Libertà" offrono una serie di episodi, scorci nuovamente frammentati, nella contemplazione attiva di una scrittura svincolata dal verso e dalla metrica, ma non per questo scevra dai toni esistenzialisti e dalla problematizzazione del linguaggio.',
              en: 'From the "Frammenti d\'Orrori", chanted through a poetic voice, "Writings in freedom" offers a series of episodes, sights over a fragmented landscape in the active contemplation of a writing free of metric and verses, but still dense with existentialist tones and the linguistic problem.',
            },
          ],
          testi: [
            { title: { it: "Frammenti", en: "Fragments" }, items: FRAMMENTI },
            {
              title: { it: "Scritti in libertà", en: "Short stories" },
              items: RACCONTI,
            },
            // { title: { it: "Romanzi", en: "Novels" }, items: ROMANZI },
          ],
        },
      ],
    },
    {
      slug: "digital-art-design",
      name: { it: "Digital Art & Design", en: "Digital Art & Design" },
      projects: [
        {
          /* Twelve digital artworks, one per month, each born from a film.
             The page's words are the calendar's own inside cover (page 2 of
             the print, which is why that page is not among the pictures),
             set as text under the swiper: its lines as printed and the list
             of films read off the months; its addresses are left out, the
             site already gives them. */
          slug: "calendario-2027",
          title: { it: "Calendario 2027", en: "Calendar 2027" },
          author: "Mattia Dagli Orti, Alexandra Frabetti",
          meta: { it: "Calendario", en: "Calendar" },
          cover: {
            src: `${CAL}/00-copertina.webp`,
            width: 1200,
            height: 1687,
          },
          body: [
            {
              it: "Il tempo si misura in inquadrature.",
              en: "Time is measured in frames.",
            },
            {
              it: "Dodici mesi, dodici film.",
              en: "Twelve months, twelve films.",
            },
            {
              it: "Ogni pagina di questo calendario è un digital artwork originale nato da un film che ci ha appassionato e che ti consigliamo di guardare.",
              en: "Every page of this calendar is an original digital artwork, born from a film that moved us and that we recommend you watch.",
            },
            {
              list: CAL_MONTHS.flatMap(({ film }) =>
                film ? [filmLine(film.title, film.year, film.by)] : [],
              ),
            },
            {
              it: "Illustrazioni originali e impaginazione a cura di Mattia Dagli Orti e Alexandra Frabetti.",
              en: "Original illustrations and layout by Mattia Dagli Orti and Alexandra Frabetti.",
            },
            /* In its own English, as printed. */
            {
              it: "MADE BY HUMANS FOR HUMANS.",
              en: "MADE BY HUMANS FOR HUMANS.",
            },
          ],
          pages: [
            {
              ...printed(CAL, "00-copertina", 1687),
              name: { it: "Copertina", en: "Cover" },
              caption: { it: "Copertina", en: "Cover" },
            },
            ...CAL_MONTHS,
          ],
          copies: true,
        },
      ],
    },
    {
      slug: "eventi",
      name: { it: "Eventi", en: "Events" },
      projects: [
        {
          slug: "no-cut-december",
          title: { it: "No Cut December", en: "No Cut December" },
          meta: { it: "Rassegna di cortometraggi", en: "Short film showcase" },
          /* The vertical poster's front is the grid card; the page opens on
             the horizontal one, made for the screen of the Rex. The back of
             the vertical is the programme, written out below as text. */
          cover: {
            src: `${NO_CUT}/locandina.webp`,
            width: 1200,
            height: 1697,
          },
          banner: {
            src: `${NO_CUT}/locandina-orizzontale.webp`,
            width: 2400,
            height: 1350,
          },
          body: [
            {
              it: 'Il 2 dicembre 2026 ci siamo ritrovati in circa duecento al Cinema Rex di Padova per "No Cut December", la nostra prima rassegna di cortometraggi indipendenti. A fare gli onori di casa c\'era Andrea Opicini, che ha presentato i corti e chiamato sul palco i registi.',
              en: "On 2 December 2026 some two hundred of us gathered at Cinema Rex in Padua for No Cut December, an evening of six independent short films. Our host was Andrea Opicini, who introduced the films and called the directors up on stage.",
            },
            {
              figure: noCutPlate("sala", false, {
                it: "Andrea Opicini sul palco del Cinema Rex",
                en: "Andrea Opicini on the stage of Cinema Rex",
              }),
            },
            {
              it: "La rassegna è nata in collaborazione con l'associazione Thelmo e la rivista La Spremuta, per sostenere il cinema indipendente. Volevamo riunire in una sala lo spirito di chi produce dal basso e restituirne i frutti al pubblico. I corti e i loro registi hanno trovato una calda accoglienza, che portiamo ancora nei nostri cuori.",
              en: "The showcase was made in collaboration with the association Thelmo and the magazine La Spremuta, to support independent cinema. We wanted to bring the spirit of grassroots filmmaking into one room, and to give its fruits back to an audience. The shorts and their directors were met with a warmth we still carry with us.",
            },
            {
              figure: noCutPlate("la-spremuta", true, {
                it: "La Spremuta, edizione speciale",
                en: "La Spremuta, special edition",
              }),
            },
            {
              it: "La serata si è chiusa con un talk sulla produzione dal basso, a coinvolgere registi e pubblico in un dialogo mirato a fornire una testimonianza: è possibile fare il cinema, non è appannaggio di élites, né di produzioni milionarie. È possibile fare il cinema, l'unica 'conditio sine qua non' è farlo assieme.",
              en: "The evening closed with a talk on grassroots production, involving directors and the audience, evolving into a conversation aimed at giving a message: making films is possible, it's not something for the élites, nor for milionaire productions only. It is possible, the only condition is making it together.",
            },
            {
              figure: noCutPhonePlate("in-ascolto", 1070, 1427, {
                it: "In ascolto, durante il talk",
                en: "Listening, during the talk",
              }),
            },
            /* The picture the page leans on, so its files are larger than
               the other plates' and cropped to 16:10, to fit on one screen
               at the width of the frame. */
            {
              wide: true,
              figure: {
                src: `${NO_CUT}/talk.webp`,
                width: 2400,
                height: 1500,
                caption: { it: "Il talk finale", en: "The closing talk" },
                quiet: true,
                zoom: {
                  src: `${NO_CUT}/hd/talk.webp`,
                  width: 3600,
                  height: 2250,
                },
              },
            },
            {
              it: "Il programma della serata:",
              en: "The evening's programme:",
            },
            { list: NO_CUT_PROGRAMME },
          ],
          /* In the order of the evening: the foyer, the doors, the stage. */
          backstage: {
            title: { it: "La serata", en: "The evening" },
            items: [
              { src: `${NO_CUT}/volantini.webp`, width: 1800, height: 1350 },
              { src: `${NO_CUT}/tavolo.webp`, width: 1350, height: 1800 },
              { src: `${NO_CUT}/banchetto.webp`, width: 1200, height: 1600 },
              {
                src: `${NO_CUT}/stretta-di-mano.webp`,
                width: 1800,
                height: 1350,
              },
              { src: `${NO_CUT}/foyer.webp`, width: 1800, height: 1350 },
              { src: `${NO_CUT}/proiettore.webp`, width: 1350, height: 1800 },
              { src: `${NO_CUT}/tenda.webp`, width: 1800, height: 1350 },
              { src: `${NO_CUT}/platea.webp`, width: 1800, height: 1350 },
              { src: `${NO_CUT}/palco.webp`, width: 1350, height: 1800 },
              { src: `${NO_CUT}/al-microfono.webp`, width: 1200, height: 1535 },
              { src: `${NO_CUT}/ospiti.webp`, width: 1800, height: 1350 },
              {
                src: `${NO_CUT}/davanti-al-palco.webp`,
                width: 1146,
                height: 1528,
              },
            ],
          },
        },
      ],
    },
    /* Off the wall for now: three placeholder projects and no pictures yet.
       Back in as soon as there is a series to show. */
    // {
    //   slug: "immagini",
    //   name: { it: "Immagini", en: "Images" },
    //   projects: [
    //     { slug: "progetto-uno", title: { it: "TODO — prima serie", en: "TODO — first series" }, meta: { it: "Fotografia", en: "Photography" }, body: todoBody() },
    //     { slug: "progetto-due", title: { it: "TODO — seconda serie", en: "TODO — second series" }, meta: { it: "Studio generativo", en: "Generative study" }, body: todoBody() },
    //     { slug: "progetto-tre", title: { it: "TODO — terza serie", en: "TODO — third series" }, meta: { it: "Illustrazione", en: "Illustration" }, body: todoBody() },
    //   ],
    // },
    // {
    //   slug: "suono",
    //   name: { it: "Suono", en: "Sound" },
    //   projects: [
    //     { slug: "progetto-uno", title: { it: "TODO — primo pezzo", en: "TODO — first piece" }, meta: { it: "Composizione", en: "Composition" }, body: todoBody() },
    //     { slug: "progetto-due", title: { it: "TODO — secondo pezzo", en: "TODO — second piece" }, meta: { it: "Field recording", en: "Field recording" }, body: todoBody() },
    //     { slug: "progetto-tre", title: { it: "TODO — terzo pezzo", en: "TODO — third piece" }, meta: { it: "Dal vivo", en: "Live" }, body: todoBody() },
    //   ],
    // },
  ] satisfies Category[],
};

/**
 * Addresses that were shared before their work moved, and where it lives now.
 * The static export has no server to answer with a redirect, so each one is
 * still prerendered — as a page that forwards (app/opere/[categoria]/[slug]).
 */
export const MOVED: { categoria: string; slug: string; to: string }[] = [
  /* The fanzine had a page of its own before it joined its film. */
  {
    categoria: "digital-art-design",
    slug: "tarot",
    to: "/opere/cinema/i_giorni_della_vertigine#fanzine",
  },
];

/** Find a project by the two URL segments. Returns null for an address that
 *  names nothing, which the route turns into a 404. */
export function findProject(
  categoria: string,
  slug: string,
): { category: Category; project: Project } | null {
  // Widened on purpose: `satisfies` keeps each category's literal shape, and
  // the optional fields only some projects carry would otherwise vanish from
  // the union the page reads.
  const category: Category | undefined = OPERE.categories.find(
    (c) => c.slug === categoria,
  );
  const project = category?.projects.find((p) => p.slug === slug);
  return category && project ? { category, project } : null;
}

export const CONTATTO = {
  eyebrow: {
    it: "Facci sentire chi sei",
    en: "Let us hear who you are",
  } satisfies Copy,
  headline: [
    { it: "Costruiamo", en: "Let's build" },
    { it: "un organo", en: "a new organ" },
  ] satisfies Copy[],
  lead: {
    it: "che pulsi per l'arte e la vita.",
    en: "that beats for art and for life.",
  } satisfies Copy,
  /** The two ways to reach us, each under its own word: Instagram to
   *  follow, the email to write to. */
  follow: {
    it: "Seguici su Instagram",
    en: "Follow us on Instagram",
  } satisfies Copy,
  writeTo: { it: "Scrivici", en: "Write to us" } satisfies Copy,
  subject: { it: "Sono qui", en: "I am here" } satisfies Copy,
};

/** Find a member by their page's address. Null for an address that names
 *  nobody, which the route turns into a 404. */
export function findMember(id: string): Member | null {
  // Widened for the reason findProject gives: the optional fields only some
  // members carry would otherwise vanish from the union read off the literal.
  const items: Member[] = CHI_SIAMO.items;
  return items.find((m) => m.id === id) ?? null;
}

/** One line of a member's page under their own words: a work they are
 *  credited on, where it lives, and — when the credits say — the part they
 *  played in it. */
export type Credit = { href: string; title: Copy; kind: Copy; role?: Copy };

/**
 * Everything `name` is credited on, read off the credits themselves: a
 * project's `author` (a comma-separated line) and `cast`. Matched on the
 * name exactly as CHI_SIAMO writes it, so a new work reaches its people's
 * pages without a second edit — and a misspelt name simply does not.
 */
export function creditsOf(name: string): Credit[] {
  const credits: Credit[] = [];
  const categories: Category[] = OPERE.categories;
  for (const c of categories) {
    for (const p of c.projects) {
      const cast = p.cast?.find((m) => m.name === name);
      const author = p.author?.split(",").some((a) => a.trim() === name);
      if (cast || author) {
        credits.push({
          href: `/opere/${c.slug}/${p.slug}`,
          title: p.title,
          kind: c.name,
          role: cast?.role,
        });
      }
    }
  }
  return credits;
}
