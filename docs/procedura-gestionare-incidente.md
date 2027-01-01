# Procedură de gestionare a incidentelor de securitate și a breșelor de date

Document intern – versiunea `[VERSIUNE]`, data `[DATA]`  
Operator: **`[DENUMIRE OPERATOR]`**  
Responsabil desemnat: `[NUME / FUNCTIE]`, contact: `[EMAIL / TELEFON]`

## 1. Scop

Această procedură stabilește pașii pentru identificarea, evaluarea, limitarea, investigarea și raportarea incidentelor de securitate care pot afecta datele cu caracter personal, inclusiv obligațiile de notificare către ANSPDCP (în termen de 72 de ore) și de informare a persoanelor vizate, conform art. 33–34 GDPR și Legii nr. 190/2018.

## 2. Definiții

- **Incident de securitate:** orice eveniment care compromite sau poate compromite confidențialitatea, integritatea sau disponibilitatea datelor/sistemelor (acces neautorizat, pierdere, modificare, divulgare, atac, eroare de configurare, indisponibilitate).
- **Breșă de date cu caracter personal:** incidentul care duce la distrugerea, pierderea, modificarea sau divulgarea neautorizată a datelor personale.
- **Risc:** probabilitatea și gravitatea impactului asupra drepturilor și libertăților persoanelor vizate.

## 3. Roluri și responsabilități

- **Responsabil incident:** `[NUME / FUNCTIE]` – coordonează răspunsul, deciziile și comunicările.
- **Echipa tehnică:** `[NUME / FUNCTIE]` – investighează, limitează și remediază.
- **Responsabil GDPR/DPO:** `[NUME / EMAIL]` – evaluează riscul, pregătește notificările și registrul incidentelor.
- **Conducere/operator:** `[NUME]` – aprobă comunicările către autorități și persoanele vizate.

## 4. Pași operaționali

### 4.1 Detecție și raportare internă

Orice persoană care observă un incident îl raportează imediat la `[EMAIL / TELEFON INCIDENTE]`, fără a modifica probele. Se înregistrează: data/ora, descrierea, sistemele afectate, persoanele implicate, acțiunile întreprinse.

### 4.2 Evaluare inițială (în maximum 24 de ore)

Responsabilul incidentului și responsabilul GDPR:

1. confirmă dacă există o breșă de date personale;
2. evaluează riscul pentru persoanele vizate (confidențialitate, integritate, disponibilitate);
3. decid dacă este necesară notificarea ANSPDCP în 72 de ore și/sau informarea persoanelor vizate.

### 4.3 Limitare și remediere

- Izolarea sistemelor/conturilor afectate, revocarea credențialelor și tokenurilor compromise.
- Blocarea accesului neautorizat, aplicarea de patch-uri, verificarea configurărilor (Cloudflare, Clerk, Botpress, conturi e-mail).
- Colectarea și păstrarea dovezilor (jurnale, capturi, timeline) într-un spațiu securizat cu acces restricționat.

### 4.4 Notificare către ANSPDCP

Dacă incidentul prezintă risc pentru drepturile și libertățile persoanelor, notificarea se trimite **în maximum 72 de ore** de la momentul în care operatorul a luat cunoștință de incident, prin mijloacele și formularul puse la dispoziție de ANSPDCP ([https://www.dataprotection.ro](https://www.dataprotection.ro)).

Notificarea include, în măsura disponibilă: natura incidentului, categorii și număr aproximativ de persoane afectate și de înregistrări, date de contact, consecințele probabile, măsurile adoptate și propuse. Dacă nu toate informațiile sunt disponibile la termen, se notifică în termen și se completează ulterior, fără întârziere nejustificată.

### 4.5 Informarea persoanelor vizate

Dacă incidentul prezintă un risc ridicat, persoanele vizate se informează fără întârziere nejustificată, în limbaj clar și simplu: descrierea incidentului, datele de contact, consecințele probabile și măsurile luate/recomandate. Se poate renunța la informare individuală doar în cazurile permise de art. 34 alin. (3) GDPR, cu documentarea deciziei.

### 4.6 Închidere și lecții învățate

În maximum 30 de zile de la închidere, se întocmește un raport post-incident: cauza rădăcină, impactul, eficiența măsurilor, acțiuni de prevenire, responsabili și termene.

## 5. Registrul incidentelor

Se păstrează un registru intern cu: ID incident, data/ora, descriere, date afectate, risc, notificare ANSPDCP (da/nu, dată, număr), informare persoane vizate (da/nu), măsuri, stare și responsabil.

| ID | Data | Descriere | Risc | Notificat ANSPDCP | Persoane informate | Stare |
| --- | --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |  |

## 6. Contacte utile

- ANSPDCP: `+40 318 059 211`, `anspdcp@dataprotection.ro`, [https://www.dataprotection.ro](https://www.dataprotection.ro)
- Responsabil incidente: `[NUME / EMAIL / TELEFON]`
- Suport Cloudflare / Clerk / Botpress: conform contractelor și panourilor de administrare.

## 7. Testare și revizuire

Procedura se revizuiește cel puțin anual sau după orice incident semnificativ, cu includerea unui exercițiu de simulare și actualizarea registrului.
