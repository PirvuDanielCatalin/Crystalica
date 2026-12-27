import type { IconName } from '../components/magazine/icon-paths';

export type ShopTheme = 'stonemania' | 'universul';

export interface MagazineShop {
  slug: string;
  name: string;
  theme: ShopTheme;
  established: string;
  kicker: string;
  tagline: string;
  lead: string;
  storyTitle: string;
  story: string[];
  panelLead: string;
  panelPoints: string[];
  logo: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
  heroImage: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
  gallery: Array<{
    src: string;
    alt: string;
    caption: string;
    width: number;
    height: number;
  }>;
  highlights: Array<{
    icon: IconName;
    title: string;
    text: string;
  }>;
  categories: Array<{
    icon: IconName;
    title: string;
    text: string;
  }>;
  visit: {
    address: string;
    addressShort: string;
    addressNote: string;
    hours: Array<{ days: string; hours: string }>;
    hoursShort: string;
    secondLocation?: {
      label: string;
      address: string;
      hours: string;
    };
    phones: Array<{ display: string; href: string }>;
    whatsapp?: { display: string; href: string };
    email: string;
    website: string;
    websiteLabel: string;
    mapsUrl: string;
    transport: string[];
    visitNote: string;
  };
  socials: Array<{
    label: string;
    handle: string;
    href: string;
    icon: IconName;
  }>;
  sources: Array<{
    label: string;
    href: string;
  }>;
  verified: string;
}

const mapUrl = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export const magazineShops: MagazineShop[] = [
  {
    slug: 'stonemania',
    name: 'StoneMania',
    theme: 'stonemania',
    established: 'Din 2013',
    kicker: 'Cristale naturale & bijuterii din pietre semiprețioase',
    tagline:
      'Un showroom-spectacol pe Bd. I.C. Brătianu, cu mii de cristale, pietre și bijuterii lucrate în atelier propriu.',
    lead:
      'Showroom-ul StoneMania din București reunește cristale naturale, pietre semiprețioase, brățări, coliere și obiecte pentru casă, într-un spațiu central în care poți alege piesele pe viu.',
    storyTitle: 'De la atelierul de bijuterii la un univers de pietre',
    story: [
      'Fondată în 2013, StoneMania Bijou a pornit ca un mic atelier de bijuterii și a ajuns unul dintre cele mai cunoscute nume din România pentru cristale naturale și pietre semiprețioase. În showroom-ul principal de pe Bd. Ion C. Brătianu nr. 12 găsești atât piese de colecție, cât și bijuterii lucrate manual, brățări din pietre naturale, coliere, cadouri și obiecte Feng Shui sau de aromaterapie.',
      'Catalogul online include peste 20.000 de produse, cu retur gratuit în 30 de zile, conform condițiilor afișate pe site. Pentru cei care vor să vadă pietrele înainte de a cumpăra, showroom-ul din București este locul potrivit: asistență în alegerea pietrelor, sfaturi despre purtare și posibilitatea de a descoperi bijuteriile lucrate în atelierul propriu.',
    ],
    panelLead:
      'Showroom central cu cristale naturale, pietre semiprețioase și bijuterii lucrate în atelier propriu, plus un catalog online de peste 20.000 de produse.',
    panelPoints: [
      'Cristale, brățări, coliere și obiecte Feng Shui sau de aromaterapie',
      'Atelier propriu de bijuterii și retur gratuit în 30 de zile pentru comenzile online',
      'Program extins: L–V 09:00–20:00, sâmbătă și duminică 10:00–18:00',
    ],
    logo: {
      src: '/images/magazine/stonemania-logo.png',
      alt: 'Sigla StoneMania — It’s About Your Energy',
      width: 600,
      height: 120,
    },
    heroImage: {
      src: '/images/magazine/stonemania-showroom.webp',
      alt: 'Interiorul showroom-ului StoneMania din București, cu rafturi de cristale, brățări și coliere',
      width: 1500,
      height: 1000,
    },
    gallery: [
      {
        src: '/images/magazine/stonemania-jewelry-1.webp',
        alt: 'Perete cu sute de coliere și brățări din pietre colorate în showroom-ul StoneMania',
        caption: 'Rafturi întregi de coliere și brățări din pietre colorate',
        width: 960,
        height: 640,
      },
      {
        src: '/images/magazine/stonemania-showroom-2.webp',
        alt: 'Rafturi cu pietre semiprețioase și statuete decorative în showroom-ul StoneMania',
        caption: 'Pietre semiprețioase și obiecte decorative, pe rafturile showroom-ului',
        width: 960,
        height: 640,
      },
      {
        src: '/images/magazine/stonemania-jewelry-2.webp',
        alt: 'Vitrine și tăvițe cu bijuterii și pietre șlefuite în StoneMania',
        caption: 'Vitrine cu bijuterii și pietre șlefuite, pregătite pentru alegere',
        width: 960,
        height: 640,
      },
    ],
    highlights: [
      {
        icon: 'pin',
        title: 'Showroom central, ușor de ajuns',
        text: 'Pe Bd. I.C. Brătianu nr. 12, pe traseul dintre Piața Universității și Piața Unirii.',
      },
      {
        icon: 'globe',
        title: 'Peste 20.000 de produse online',
        text: 'Catalog amplu de cristale, pietre și bijuterii, cu livrare în toată țara.',
      },
      {
        icon: 'gem',
        title: 'Atelier propriu de bijuterii',
        text: 'Piesele sunt lucrate în atelierul StoneMania și pot fi alese pe loc, cu ajutorul echipei.',
      },
      {
        icon: 'shieldCheck',
        title: 'Retur gratuit 30 de zile',
        text: 'Comenzile online pot fi returnate gratuit în 30 de zile, conform condițiilor de pe site.',
      },
    ],
    categories: [
      {
        icon: 'gem',
        title: 'Cristale & minerale',
        text: 'Ametiste, cuarțuri, citrine, obsidian și alte cristale naturale, în forme brute sau șlefuite.',
      },
      {
        icon: 'sparkles',
        title: 'Bijuterii din pietre',
        text: 'Brățări, coliere, cercei și inele lucrate în atelierul propriu, cu pietre naturale.',
      },
      {
        icon: 'gift',
        title: 'Pietre semiprețioase & cadouri',
        text: 'Pietre pentru colecție, purtare zilnică sau cadou, alese după culoare și energie.',
      },
      {
        icon: 'leaf',
        title: 'Feng Shui & aromaterapie',
        text: 'Obiecte și accesorii inspirate de tradiția Feng Shui, alături de idei pentru relaxare acasă.',
      },
    ],
    visit: {
      address: 'Bd. Ion C. Brătianu nr. 12, Sector 3, București',
      addressShort: 'Bd. I.C. Brătianu 12',
      addressNote: 'Pe bulevardul central care leagă Piața Universității de Piața Unirii.',
      hours: [
        { days: 'Luni – Vineri', hours: '09:00 – 20:00' },
        { days: 'Sâmbătă – Duminică', hours: '10:00 – 18:00' },
      ],
      hoursShort: 'L–V 09:00–20:00 · S–D 10:00–18:00',
      secondLocation: {
        label: 'Al doilea showroom',
        address: 'Bd. Carol I nr. 25, București',
        hours: 'Luni – Vineri: 09:00 – 17:00 · Sâmbătă – Duminică: închis',
      },
      phones: [{ display: '0766 613 696', href: 'tel:+40766613696' }],
      whatsapp: { display: '0766 613 696', href: 'https://wa.me/40766613696' },
      email: 'contact@stonemania.ro',
      website: 'https://www.stonemania.ro/',
      websiteLabel: 'stonemania.ro',
      mapsUrl: mapUrl('StoneMania Bijou, Bd. Ion C. Brătianu 12, București'),
      transport: [
        'Metrou M2 — Piața Universității sau Piața Unirii, apoi câteva minute de mers pe jos',
      ],
      visitNote:
        'Sună înainte de vizită dacă cauți o piesă anume sau vrei să verifici disponibilitatea în showroom.',
    },
    socials: [
      {
        label: 'Facebook',
        handle: 'pietresemipretioase',
        href: 'https://www.facebook.com/pietresemipretioase',
        icon: 'facebook',
      },
      {
        label: 'Instagram',
        handle: '@stonemaniabijou',
        href: 'https://www.instagram.com/stonemaniabijou/',
        icon: 'instagram',
      },
      {
        label: 'TikTok',
        handle: '@stonemaniabijou',
        href: 'https://www.tiktok.com/@stonemaniabijou',
        icon: 'music',
      },
      {
        label: 'YouTube',
        handle: 'StoneMania Official',
        href: 'https://www.youtube.com/c/stonemaniabijouofficial/',
        icon: 'youtube',
      },
    ],
    sources: [
      { label: 'Site oficial StoneMania', href: 'https://www.stonemania.ro/' },
      {
        label: 'Pagina showroom-ului din București',
        href: 'https://www.stonemania.ro/magazin-pietre-semipretioase-in-bucuresti/',
      },
    ],
    verified: 'decembrie 2026',
  },
  {
    slug: 'universul-cristalelor',
    name: 'Universul Cristalelor',
    theme: 'universul',
    established: 'Din 2007',
    kicker: 'Minerale, cristale, fosile, meteoriți & bijuterii',
    tagline:
      'O afacere de familie începută cu importuri directe din Brazilia, cu showroom central lângă Piața Sf. Gheorghe.',
    lead:
      'În magazinul din Bd. I.C. Brătianu nr. 5, Universul Cristalelor aduce împreună minerale de colecție, cristale, roci, fosile, meteoriți și bijuterii din pietre naturale, alese direct de la furnizori.',
    storyTitle: 'Un univers de minerale, construit din 2007',
    story: [
      'Universul Cristalelor este o afacere de familie pornită în 2007, cu primul import direct de minerale din Brazilia. Din 2014 magazinul vinde online, iar din toamna anului 2017 are și spațiul fizic din București, de pe Bd. I.C. Brătianu nr. 5.',
      'Selecția este făcută personal de echipă, direct de la furnizori și la târguri internaționale de minerale. O parte dintre piesele de colecție provin din Brazilia, Peru, Maroc, Africa de Sud, India, Pakistan, Indonezia sau China. Magazinul folosește denumiri mineralogice corecte și verifică descrierile, ca să știi exact ce cumperi.',
      'Dincolo de mineralele de colecție, aici găsești fosile, meteoriți, bijuterii cu pietre naturale și cadouri pentru pasionații de geologie. De-a lungul anilor, Universul Cristalelor a colaborat cu Muzeul Geologic Național și a fost prezentă la expoziții de profil.',
    ],
    panelLead:
      'Afacere de familie din 2007, cu import direct de minerale, cristale, fosile, meteoriți și bijuterii din pietre naturale, într-un showroom central.',
    panelPoints: [
      'Minerale, cristale, roci, fosile, meteoriți și bijuterii din pietre naturale',
      'Import direct din Brazilia, Peru, Maroc, India și Africa de Sud',
      'Showroom pe Bd. I.C. Brătianu 5, lângă Piața Sf. Gheorghe',
    ],
    logo: {
      src: '/images/magazine/universul-logo.png',
      alt: 'Sigla Universul Cristalelor',
      width: 600,
      height: 200,
    },
    heroImage: {
      src: '/images/magazine/universul-cristale.webp',
      alt: 'Colaj de minerale și cristale colorate: lapis lazuli, malachit și pietre roșii',
      width: 1000,
      height: 1000,
    },
    gallery: [
      {
        src: '/images/magazine/universul-minerale.webp',
        alt: 'Trei minerale de colecție — azurit albastru, malachit verde și cuarț — pe fundal închis',
        caption: 'Minerale de colecție: azurit, malachit și cristal de cuarț',
        width: 900,
        height: 900,
      },
      {
        src: '/images/magazine/universul-meteoriti.webp',
        alt: 'Patru fragmente de meteoriți pe un fundal închis',
        caption: 'Meteoriți și piese de colecție pentru pasionații de geologie',
        width: 900,
        height: 900,
      },
      {
        src: '/images/magazine/universul-ametist.webp',
        alt: 'Inimi și cristale de ametist violet, brute și șlefuite, pe fundal deschis',
        caption: 'Ametist în forme brute și șlefuite, printre preferatele clienților',
        width: 900,
        height: 900,
      },
    ],
    highlights: [
      {
        icon: 'globe',
        title: 'Import direct din 2007',
        text: 'Minerale și cristale alese din Brazilia, Peru, Maroc, India, Africa de Sud și alte proveniențe.',
      },
      {
        icon: 'pin',
        title: 'Showroom fizic din 2017',
        text: 'Spațiu central pe Bd. I.C. Brătianu nr. 5, lângă Piața Sf. Gheorghe.',
      },
      {
        icon: 'gem',
        title: 'Minerale, fosile & meteoriți',
        text: 'Piese de colecție și curiozități geologice, alături de bijuterii din pietre naturale.',
      },
      {
        icon: 'shieldCheck',
        title: 'Denumiri mineralogice corecte',
        text: 'Descrierile sunt verificate, iar echipa te poate îndruma spre piesa potrivită.',
      },
    ],
    categories: [
      {
        icon: 'gem',
        title: 'Minerale & cristale',
        text: 'Piese brute sau șlefuite, pentru colecție, studiu sau decor, din proveniențe din întreaga lume.',
      },
      {
        icon: 'compass',
        title: 'Fosile & meteoriți',
        text: 'Curiozități din adâncuri și din cosmos, pentru pasionații de geologie și astronomie.',
      },
      {
        icon: 'sparkles',
        title: 'Bijuterii cu pietre naturale',
        text: 'Brățări, coliere și accesorii realizate cu pietre naturale, în modele clasice sau contemporane.',
      },
      {
        icon: 'star',
        title: 'Pietre pentru chakre & zodii',
        text: 'Selecții tematice de cristale pentru chakre, zodii și practici de echilibrare.',
      },
    ],
    visit: {
      address: 'Bd. I.C. Brătianu nr. 5, Sector 3, București',
      addressShort: 'Bd. I.C. Brătianu 5',
      addressNote: 'Lângă Piața Sf. Gheorghe, în zona centrală a Bucureștiului.',
      hours: [
        { days: 'Luni – Vineri', hours: '10:00 – 19:00' },
        { days: 'Sâmbătă', hours: '11:00 – 17:00' },
        { days: 'Duminică', hours: 'Închis' },
      ],
      hoursShort: 'L–V 10:00–19:00 · S 11:00–17:00 · D închis',
      phones: [
        { display: '0799 879 911', href: 'tel:+40799879911' },
        { display: '0725 542 038', href: 'tel:+40725542038' },
      ],
      email: 'office@universulcristalelor.ro',
      website: 'https://universulcristalelor.ro/',
      websiteLabel: 'universulcristalelor.ro',
      mapsUrl: mapUrl('Universul Cristalelor, Bd. I.C. Brătianu 5, București'),
      transport: [
        'Tramvai 21 sau autobuz 381 — stația Piața Sf. Gheorghe',
        'Metrou M2 — Piața Universității (aproximativ 3 minute pe jos)',
        'Metrou M1/M2 — Piața Unirii (aproximativ 5–7 minute pe jos)',
      ],
      visitNote:
        'Pentru piese de colecție sau comenzi speciale, sună înainte pentru a verifica disponibilitatea.',
    },
    socials: [
      {
        label: 'Facebook',
        handle: 'universulcristalelor.ro',
        href: 'https://www.facebook.com/universulcristalelor.ro',
        icon: 'facebook',
      },
      {
        label: 'Instagram',
        handle: '@universulcristalelorofficial',
        href: 'https://www.instagram.com/universulcristalelorofficial/',
        icon: 'instagram',
      },
      {
        label: 'TikTok',
        handle: '@universulcristalelor',
        href: 'https://www.tiktok.com/@universulcristalelor',
        icon: 'music',
      },
      {
        label: 'YouTube',
        handle: 'Universul Cristalelor',
        href: 'https://www.youtube.com/@UniversulCristalelorOfficial',
        icon: 'youtube',
      },
    ],
    sources: [
      { label: 'Site oficial Universul Cristalelor', href: 'https://universulcristalelor.ro/' },
      { label: 'Despre noi', href: 'https://universulcristalelor.ro/despre-noi' },
      { label: 'Contact', href: 'https://universulcristalelor.ro/contact' },
    ],
    verified: 'decembrie 2026',
  },
];

export function getMagazineShop(slug: string): MagazineShop | undefined {
  return magazineShops.find((shop) => shop.slug === slug);
}

export function getOtherMagazineShop(slug: string): MagazineShop | undefined {
  return magazineShops.find((shop) => shop.slug !== slug);
}
