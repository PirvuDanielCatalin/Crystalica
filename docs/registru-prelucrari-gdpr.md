# Registrul activităților de prelucrare (art. 30 GDPR)

Operator: **`[DENUMIRE OPERATOR]`**  
Versiune: `[DATA ULTIMEI ACTUALIZARI]`  
Document intern – nu se publică pe site.

| Nr. | Activitatea de prelucrare | Scopul | Categorii de persoane vizate | Categorii de date | Temei juridic | Destinatari / împuterniciți | Transferuri internaționale | Perioada de retenție | Măsuri de securitate |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Creare cont și autentificare (Clerk) | Furnizarea contului, autentificare, securitate cont | Utilizatori înregistrați | E-mail, nume/avatar, ID Clerk, sesiune/token, IP, agent utilizator | Art. 6(1)(b) GDPR – executarea contractului | Clerk, Inc. (procesator); Cloudflare (găzduire) | SUA – SCC / DPF, după caz | Pe durata contului + `[PERIOADA]` după ștergere | HTTPS, autentificare Clerk, acces restricționat, minimizare |
| 2 | Colecții/favorite cristale | Permite utilizatorului să salveze și să consulte cristale favorite | Utilizatori autentificați | Lista de cristale salvată, metadate aferente (`unsafeMetadata` Clerk), ID cont | Art. 6(1)(b) sau (a) GDPR | Clerk, Inc.; Cloudflare | SUA – SCC / DPF, după caz | Pe durata contului + `[PERIOADA]` | Acces doar în contul propriu; stocare la furnizorul Clerk |
| 3 | Comunicare prin chat (Botpress) | Suport, îndrumare, răspuns la întrebări | Vizitatori/utilizatori care inițiază chatul | Conținut mesaje, IP, sesiune, dispozitiv, eventuale date furnizate voluntar | Art. 6(1)(a) consimțământ și/sau (b) contract | Botpress (furnizor), Cloudflare | SUA – SCC / DPF, după caz | `[PERIOADA]` (ex. 90 zile) | HTTPS, minimizarea datelor sensibile, acces limitat |
| 4 | Corespondență e-mail | Răspuns la solicitări, reclamații, cereri GDPR | Persoane care trimit e-mail | Adresă e-mail, nume, conținut mesaj, atașamente opționale | Art. 6(1)(b)/(f) GDPR; pentru cereri GDPR – art. 6(1)(c) | Furnizor e-mail `[FURNIZOR EMAIL]` | Conform furnizorului de e-mail | `[PERIOADA]` (ex. 2 ani) | Căsuță protejată, 2FA, acces restrâns |
| 5 | Găzduire, CDN și securitate (Cloudflare) | Funcționarea site-ului, securitate, prevenirea abuzurilor | Toți vizitatorii | IP, timestamp, URL, agent utilizator, identificatori tehnici, date securitate | Art. 6(1)(f) GDPR – interes legitim | Cloudflare, Inc. | SUA – SCC / DPF, după caz | Conform retenției Cloudflare `[PERIOADA]`; excepții pentru incidente | HTTPS, WAF/DDoS, jurnale cu acces restricționat |
| 6 | Livrare fonturi (Google Fonts) | Afișarea corectă a fonturilor site-ului | Toți vizitatorii | Adresă IP, date tehnice navegator | Art. 6(1)(f) GDPR – interes legitim | Google Ireland Ltd. / Google LLC | SUA/UE – SCC / DPF, după caz | Fără stocare proprie; conform Google | Conexiune HTTPS; opțiune de înlocuire cu fonturi locale |
| 7 | Gestionarea incidentelor și a cererilor GDPR | Conformitate legală, securitate, apărarea drepturilor | Persoane vizate, persoane implicate în incidente | Date din incident, corespondență, dovezi | Art. 6(1)(c) și (f) GDPR | Avocat, autorități (ANSPDCP), experți securitate | După caz | `[PERIOADA]` (ex. 5 ani) | Acces restricționat, confidențialitate |

## Note

- Temeiurile juridice și perioadele de retenție trebuie confirmate de avocat/DPO în funcție de realitatea operatorului și de configurația finală a serviciilor.
- Riscurile reziduale: scriptul Botpress se încarcă automat în implementarea curentă; trebuie evaluat și, dacă setează cookie-uri/stocare locală neesențială, condiționat de consimțământ.
- Dacă se adaugă analytics, newsletter, plăți sau alte servicii, registrul trebuie actualizat înainte de lansare.
- Responsabil: `[NUME / FUNCTIE RESPONSABIL GDPR]`.
- Data aprobării: `[DATA]`.
