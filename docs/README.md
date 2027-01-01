# Documentație legală Crystalica

Acest director conține modele de documente legale pentru site-ul **Crystalica** (`https://crystalica.pages.dev`), întocmite ținând cont de legislația din România și Uniunea Europeană (GDPR – Regulamentul (UE) 2016/679, Legea nr. 190/2018, Directiva ePrivacy transpusă prin Legea nr. 506/2004, reglementările privind comerțul electronic și protecția consumatorilor).

> **Important:** Documentele sunt modele operaționale și **nu constituie consultanță juridică**. Înainte de publicare, un avocat trebuie să le verifice și trebuie completate toate câmpurile marcate cu `[...]`.

## Fișiere

| Fișier | Rol |
| --- | --- |
| `informatii-legale.md` | Identificarea operatorului, date de contact, informații obligatorii |
| `politica-de-confidentialitate.md` | Politica de confidențialitate și informarea GDPR (art. 13–14) |
| `politica-de-cookies.md` | Politica privind cookie-urile și tehnologiile similare |
| `termeni-si-conditii.md` | Termeni și condiții de utilizare a site-ului |
| `registru-prelucrari-gdpr.md` | Registrul intern al activităților de prelucrare (art. 30 GDPR) |
| `procedura-gestionare-incidente.md` | Procedura internă pentru incidente de securitate / breșe de date |
| `cerere-drepturi-persoana-vizata.md` | Model pentru exercitarea drepturilor persoanei vizate |

## Date obligatoriu de completat înainte de publicare

Înlocuiește toate aparițiile placeholders-urilor:

- `[DENUMIRE OPERATOR]` – numele complet al persoanei fizice/PFA/SRL-ului care administrează site-ul
- `[FORMA JURIDICA]` – ex. PFA, SRL
- `[CUI / CIF]` – dacă operatorul este persoană juridică/PFA
- `[NUMAR REGISTRU COMERT]` – dacă este cazul
- `[ADRESA SEDIU]` – adresa completă
- `[EMAIL CONFIDENTIALITATE]` – ex. `contact@crystalica.com` sau adresă dedicată
- `[TELEFON]` – dacă este cazul
- `[NUMAR AUTORIZATIE ANSPDCP]` – doar dacă operatorul desfășoară o activitate care necesită autorizare
- `[DATA INTRARE IN VIGOARE]` / `[DATA ULTIMEI ACTUALIZARI]`
- `[LINK PAGINA TERMENI]`, `[LINK PAGINA CONFIDENTIALITATE]`, `[LINK PAGINA COOKIES]` – după publicarea documentelor ca pagini pe site

## Servicii și prelucrări identificate în implementarea actuală

Documentele reflectă funcționalitățile existente la data redactării:

- **Clerk** (`@clerk/clerk-js`, încărcat din CDN-ul Clerk) – autentificare, cont utilizator, afișare nume/avatar, gestionarea colecțiilor/favoritelor în `unsafeMetadata` Clerk.
- **Cloudflare Pages / Workers** – găzduire, distribuție CDN, securitate, jurnale tehnice, funcții SSR pentru profil.
- **Botpress Webchat** – widget de chat încărcat din `cdn.botpress.cloud` și `files.bpcontent.cloud` (poate seta cookie-uri/stocare locală și poate prelucra mesajele utilizatorului).
- **Google Fonts** – fonturi încărcate de la `fonts.googleapis.com` / `fonts.gstatic.com` (transmite adresa IP a vizitatorului).
- **Formular/e-mail de contact** – `contact@crystalica.com`.
- Nu au fost identificate instrumente de analiză/statistică, publicitate, plăți online sau alte scripturi de urmărire.

## Pași obligatorii înainte de lansarea în producție

1. Completează toate placeholders-urile și actualizează datele de contact.
2. Publică politica de confidențialitate, politica de cookies și termenii și condițiile ca pagini accesibile din footer (link-uri permanente, ușor vizibile).
3. Implementează un mecanism de consimțământ pentru cookie-urile/scripturile neesențiale (în special widgetul Botpress, dacă acesta se încarcă automat și setează cookie-uri sau stocare locală) înainte de încărcarea scriptului; cookie-urile strict necesare (autentificare Clerk, securitate Cloudflare) pot fi folosite fără consimțământ.
4. Verifică dacă widgetul Botpress și setările Clerk sunt configurate pentru a nu prelucra date excesive; semnează DPAs cu furnizorii (Clerk, Cloudflare, Botpress) și verifică temeiul transferurilor internaționale (SCC/Data Privacy Framework).
5. Configurează o adresă dedicată pentru cereri GDPR și un proces intern de răspuns în maximum 1 lună (prelungibil cu maximum 2 luni în cazuri justificate).
6. Recomandare suplimentară: încarcă fonturile local (self-host) în locul Google Fonts, pentru a elimina transmiterea adresei IP către Google și a reduce riscurile de conformitate.
7. Păstrează dovada consimțămintelor și actualizează registrul de prelucrări ori de câte ori se adaugă servicii noi (ex. analytics, plăți, newsletter).
8. Nu publica documentele fără revizuire juridică și fără adaptarea la forma juridică reală a operatorului.

## Note

- Documentele sunt redactate în limba română, site-ul adresându-se publicului din România.
- Dacă operatorul este o persoană fizică (**PFA**/persoană fizică autorizată), anumite mențiuni privind registrul comerțului pot fi ajustate de avocat/contabil.
- Această documentație nu creează obligații suplimentare pentru vizitatori până la publicarea sa pe site într-o formă aprobată.
