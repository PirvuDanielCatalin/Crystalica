# Politica de cookies și tehnologii similare

Ultima actualizare: `[DATA ULTIMEI ACTUALIZARI]`

Această politică explică modul în care **`[DENUMIRE OPERATOR]`** utilizează cookie-uri și tehnologii similare (localStorage, sessionStorage, identificatori de sesiune) pe site-ul **Crystalica** (`https://crystalica.pages.dev`), în conformitate cu Legea nr. 506/2004 și GDPR.

## 1. Ce sunt cookie-urile

Cookie-urile sunt fișiere text mici stocate pe dispozitivul tău de către site-ul pe care îl vizitezi. Tehnologiile similare includ stocarea locală (`localStorage`, `sessionStorage`), pixeli sau identificatori tehnici folosiți de scripturile site-ului.

## 2. Categorii de cookie-uri utilizate

### a) Strict necesare (nu necesită consimțământ)

Sunt indispensabile pentru funcționarea site-ului, securitate și autentificare:

| Nume / furnizor | Scop | Tip | Durată |
| --- | --- | --- | --- |
| Cookie-uri și stocare **Clerk** (`__client_uat`, `__session`, altele specifice domeniului Clerk) | autentificare, menținerea sesiunii, securitate cont | esențial | sesiune / până la `[DURATA]` |
| Cookie-uri **Cloudflare** (`__cf_bm`, `cf_clearance`, altele) | securitate, protecție anti-bot, rutare CDN, echilibrare | esențial/securitate | sesiune / până la 1 an |

Aceste cookie-uri nu pot fi dezactivate fără a afecta funcționarea site-ului.

### b) Funcționale / opționale – widget de chat Botpress

Widgetul **Botpress Webchat** este încărcat pe site din `cdn.botpress.cloud` și `files.bpcontent.cloud`. În funcție de configurația furnizorului și de interacțiunea ta cu chatul, acesta poate seta cookie-uri sau stocare locală pentru a păstra sesiunea/istoricul chatului și preferințele widgetului.

| Nume / furnizor | Scop | Tip | Durată |
| --- | --- | --- | --- |
| Botpress Webchat (cookie-uri/stocare locală) | păstrarea sesiunii de chat, afișarea widgetului, preferințe | funcțional / opțional | sesiune / conform furnizorului |

Dacă nu interacționează cu chatul, poți bloca/șterge aceste cookie-uri din setările navigatorului.

> **Notă de implementare:** pentru conformitate deplină, widgetul Botpress (sau eventualele cookie-uri nesentinale) trebuie încărcat numai după obținerea consimțământului, cu excepția cazului în care este configurat să nu seteze cookie-uri/stocare locală și să fie strict necesar funcționării. Până la implementarea unui banner de consimțământ, documentul trebuie corelat cu configurația reală a widgetului.

### c) Fonturi Google (fără cookie-uri de urmărire)

Site-ul încarcă fonturile **Google Fonts** de la `fonts.googleapis.com` și `fonts.gstatic.com`. Aceasta nu presupune cookie-uri de publicitate, dar browserul transmite adresa IP și informații tehnice către Google pentru livrarea fontului. Dacă dorești, poți bloca aceste domenii; site-ul va folosi fonturi de rezervă.

### d) Analiză și marketing

În implementarea actuală **nu sunt utilizate** instrumente de analiză web (ex. Google Analytics), pixeli de publicitate sau cookie-uri de marketing. Dacă vor fi adăugate, politica va fi actualizată și se va solicita consimțământul prealabil, acolo unde legea o impune.

## 3. Consimțământ și gestionare

- Cookie-urile strict necesare pot fi setate fără consimțământ, în temeiul necesității furnizării serviciului și al securității.
- Cookie-urile/scripturile opționale (ex. chat, analiză) sunt folosite numai cu consimțământul tău, exprimat prin bannerul de cookies, dacă acesta este activat.
- Poți retrage oricând consimțământul prin setările bannerului sau prin ștergerea cookie-urilor din navigator.
- Setări cookie în browsere populare: Chrome, Firefox, Safari, Edge – secțiunea „Confidențialitate și securitate” / „Setări site-uri”.
- Dezactivarea cookie-urilor strict necesare poate face imposibilă autentificarea sau menținerea sesiunii.

## 4. Durata de stocare

Cookie-urile de sesiune expiră la închiderea browserului; cookie-urile persistente expiră conform duratei indicate de furnizor sau până la ștergerea lor manuală. Lista completă a cookie-urilor active poate fi verificată în instrumentele dezvoltatorului din browser (Application → Cookies / Local Storage).

## 5. Mai multe informații

- Despre prelucrarea datelor cu caracter personal: [politica-de-confidentialitate.md](./politica-de-confidentialitate.md)
- Contact: `[EMAIL CONFIDENTIALITATE]`
- Autoritatea de supraveghere: **ANSPDCP** – [https://www.dataprotection.ro](https://www.dataprotection.ro)
