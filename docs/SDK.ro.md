# CAB AI · Harta SDK pentru producție

Publică asistentul în Studio și autorizează domeniul magazinului. În Dashboard, deschide instalarea asistentului și copiază fragmentul generat. Păstrează atributele pentru revizie și sesiune dacă apar în fragment.

| CAB AI | HTTPS |
| --- | --- |
| API | https://ai.cab-it.ro/api/v1/ |
| Widget | https://embed.cab-it.ro/v1/widget.js |
| CDN | https://cdn.cab-it.ro |

## Server · Node.js

În Contul meu sau în Dashboard, creează o cheie API cu permisiunile necesare. Pentru prima verificare alege workspace.read. Salvează cheia ca variabilă de mediu CAB_CLIENT_API_TOKEN pe server. Exemplul citește permisiunile, fără să modifice date.

[Descarcă SDK-ul Node.js](https://ai.cab-it.ro/sdk/cab-ai-client.cjs)

~~~sh
CAB_CLIENT_API_ORIGIN=https://ai.cab-it.ro
~~~

~~~js
const { client } = require('./cab-ai-client.cjs')
const cab = client({
  origin: process.env.CAB_CLIENT_API_ORIGIN,
  credential: process.env.CAB_CLIENT_API_TOKEN
})
cab.permissions().then(({ scopes }) => console.log(scopes))
~~~

## Browser · Instalare pe site

În browser, încarcă scriptul o singură dată. Acesta descarcă automat versiunea corectă de pe CDN. Cheile private rămân pe server. Dacă integrarea folosește sesiuni semnate, generează sesiunea pe server pentru domeniul autorizat.

Vanilla JS funcționează fără cheie API și fără Node.js la client. getPermissions() verifică automat funcțiile permise. Pune blocul JSON în head, înaintea widgetului, pe pagina principală HTTPS a domeniului autorizat. În WordPress folosește wp_head, în Shopify tema layout/theme.liquid. Completează ID-ul asistentului, originea exactă și numărul curent din window.CABAI.getState().revision. La încărcare, CAB AI citește direct HTML-ul de la / fără redirecționări. Cu publish: true publică automat, fără clic, cont deschis sau cheie. Alege configureWidget pentru actualizări sau initializeWidget pentru prima instalare. Folosește doar informații publice. După publicare verifică getPermissions() și scoate blocul. O versiune veche este ignorată. Dacă există o ciornă în Studio, rezolvă diferențele înainte de publicare. Pentru alte skill-uri, adaptează obiectul setup după exemplele de mai jos. Apelurile fără publish: true deschid separat editorul de ciorne din cont. setBookingHandler conectează CRM-ul, iar setCartHandler conectează coșul.

~~~html
<script src="https://embed.cab-it.ro/v1/widget.js" data-assistant="YOUR_ASSISTANT_ID" async></script>
~~~

~~~html
<script type="application/json" id="cabai-setup">
{
  "assistant": "YOUR_ASSISTANT_ID",
  "origin": "https://shop.example.com",
  "publication": 123,
  "action": "configureWidget",
  "setup": {
    "publish": true,
    "skills": { "calendar-link": true, "slots": true, "book": true },
    "booking": {
      "mode": "conversation", "modes": { "book": "form" },
      "timeZone": "Europe/Bucharest"
    }
  }
}
</script>
~~~

## Exemple complete

- [Instalează CAB AI](https://ai.cab-it.ro/ro/documentatie/instalare)
- [WordPress & Shopify](https://ai.cab-it.ro/ro/documentatie/platforme)
- [Vanilla JS în browser](https://ai.cab-it.ro/ro/documentatie/vanilla-js)
- [SDK pentru browser](https://ai.cab-it.ro/ro/documentatie/sdk-widget)
- [SDK pentru server](https://ai.cab-it.ro/ro/documentatie/sdk-node-js)
- [Magazin și coș](https://ai.cab-it.ro/ro/documentatie/sdk-magazin)
- [Programări în CRM](https://ai.cab-it.ro/ro/documentatie/sdk-programari)
- [Verifică o comandă](https://ai.cab-it.ro/ro/documentatie/sdk-starea-comenzii)
- [Întrebări frecvente](https://ai.cab-it.ro/ro/documentatie/depanare)

Exemplele de mai jos sunt independente. Înlocuiește identificatorii și variabilele cu valori din spațiul tău. Verifică drepturile și revizia curentă înainte de modificări. Plățile, publicarea și operațiile de scriere pot avea efecte reale.

## Server · Cont și permisiuni (14)

### [`permissions()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-permissions)

Validează ce poate face cheia, ce permisiuni are membrul și ce operații sunt disponibile pentru asistent.

~~~js
await cab.permissions()
~~~

### [`workspace()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-workspace)

Identifică spațiul curent prin ID și nume.

~~~js
await cab.workspace()
~~~

### [`summary(query?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-summary)

Citește rezumatul de activitate, utilizare și abonament permis de cheie.

~~~js
await cab.summary({days: 30})
~~~

### [`dashboard(query?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-dashboard)

Obține într-o singură citire secțiunile de dashboard autorizate.

~~~js
await cab.dashboard({days: 30})
~~~

### [`profile()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-profile)

Citește numele, telefonul și adresa de e-mail din cont.

~~~js
await cab.profile()
~~~

### [`security()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-security)

Verifică asocierea cu Google și prezența parolei. Include calea către pagina de securitate.

~~~js
await cab.security()
~~~

### [`updateProfile(field, value)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-updateProfile)

Modifică givenName, familyName sau phone. Întoarce câmpul actualizat.

~~~js
await cab.updateProfile("givenName", "Ana")
~~~

### [`activity(query?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-activity)

Listează activitatea vizibilă, cu pagina p și, opțional, asistentul.

~~~js
await cab.activity({assistant: id, p: 1})
~~~

### [`notifications(query?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-notifications)

Citește notificările din spațiu pe pagina p.

~~~js
await cab.notifications({p: 1})
~~~

### [`notificationFeed(query?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-notificationFeed)

Primește lista de notificări cu informațiile de paginare și de citire.

~~~js
await cab.notificationFeed({p: 1})
~~~

### [`markNotification(id, mode)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-markNotification)

Actualizează o notificare cu read, unread, remove sau all.

~~~js
await cab.markNotification(notificare.id, "read")
~~~

### [`tickets(query?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-tickets)

Caută în tichetele clientului după text și stare.

~~~js
await cab.tickets({q: "instalare", status: "open"})
~~~

### [`support(ticket?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-support)

Deschide conversația unui tichet sau lista tichetelor.

~~~js
await cab.support(tichet.id)
~~~

### [`sendSupport(body)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-sendSupport)

Creează un tichet cu subject, body, department sau răspunde cu ticket și body.

~~~js
await cab.sendSupport({ticket: tichet.id, body: "Am verificat instalarea."})
~~~

## Server · Asistenți și domenii (20)

### [`assistants()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-assistants)

Listează asistenții permiși, starea, domeniile și poziția față de limită.

~~~js
await cab.assistants()
~~~

### [`createAssistant(input)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-createAssistant)

Creează un asistent în limita planului. Folosește bot, greeting și opțional icon. Întoarce ID-ul și revizia.

~~~js
await cab.createAssistant({bot: "Recepție", greeting: "Bună ziua!"})
~~~

### [`configuration(id)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-configuration)

Citește ciorna efectivă, revizia și publicarea. Secțiunile suplimentare depind de drepturi.

~~~js
await cab.configuration(id)
~~~

### [`initializeAssistant(id, setup)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-initializeAssistant)

Aplică prima configurare o singură dată. state poate fi initialized, alreadyInitialized sau unchanged la citirea cu manifest gol.

~~~js
await cab.initializeAssistant(id, manifest)
~~~

### [`configureAssistant(id, setup?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-configureAssistant)

Aplică explicit modificări, verifică reviziile și recitește configurația și documentele încărcate.

~~~js
await cab.configureAssistant(id, {actions: [{operation: "temperament", settings: {tone: "concise"}}]})
~~~

### [`changeAssistant(id, operation, body)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-changeAssistant)

Editează o secțiune sau publică folosind revizia citită. Vezi matricea de operații de mai jos.

~~~js
await cab.changeAssistant(id, "publish", {revision: rev, confirm: true})
~~~

### [`selectAssistant(id, revision)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-selectAssistant)

Alege ce asistent folosește un loc în plan după diminuarea limitei.

~~~js
await cab.selectAssistant(id, rev)
~~~

### [`deleteAssistant(id, revision, confirm?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-deleteAssistant)

Șterge asistentul selectat și conținutul lui după confirmarea clientului.

~~~js
await cab.deleteAssistant(id, rev, true)
~~~

### [`domains(query?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-domains)

Caută în registrul spațiului. Poți filtra după detectarea widgetului.

~~~js
await cab.domains({widget: "detected"})
~~~

### [`addDomain(origin)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-addDomain)

Înregistrează originea și întoarce ID-ul și versiunea domeniului.

~~~js
await cab.addDomain("https://atelier.example.test")
~~~

### [`editDomain(website, version, origin, confirm?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-editDomain)

Corectează originea domeniului selectat folosind versiunea din listă.

~~~js
await cab.editDomain(site.id, site.version, "https://nou.example.test", true)
~~~

### [`deleteDomain(website, version, confirm?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-deleteDomain)

Elimină un domeniu cu confirmare explicită.

~~~js
await cab.deleteDomain(site.id, site.version, true)
~~~

### [`bindDomain(id, revision, website, confirm?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-bindDomain)

Asociază asistentul cu un domeniu autorizat disponibil.

~~~js
await cab.bindDomain(id, rev, site.id, true)
~~~

### [`unbindDomain(id, revision, website, confirm?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-unbindDomain)

Desface asocierea la schimbarea instalării.

~~~js
await cab.unbindDomain(id, rev, site.id, true)
~~~

### [`assets()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-assets)

Listează identificatorii imaginilor accesibile membrului.

~~~js
await cab.assets()
~~~

### [`uploadAsset(binary, fit?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-uploadAsset)

Importă o imagine și întoarce ID-ul folosit în Studio. fit acceptă contain sau cover.

~~~js
await cab.uploadAsset(imagine, "contain")
~~~

### [`downloadAsset(id)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-downloadAsset)

Întoarce un obiect Response cu imaginea normalizată WebP.

~~~js
await (await cab.downloadAsset(imagineId)).arrayBuffer()
~~~

### [`deleteAsset(id, confirm?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-deleteAsset)

Șterge o imagine liberă. O referință activă produce asset_in_use.

~~~js
await cab.deleteAsset(imagineId, true)
~~~

### [`setOrderStatus(assistant, revision, options)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-setOrderStatus)

Salvează ruta, identificatorii și instrucțiunile. Acceptă și ruta ca șir pentru identificarea după număr. Valoarea null deconectează ruta la următoarea publicare.

~~~js
await cab.setOrderStatus(id, draft.revision, {path, fields, instructions})
~~~

### [`orderStatusLookup(assistant, handler, options)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-orderStatusLookup)

Creează funcția de verificare pentru backendul magazinului. Primește originea exactă și ruta publicată.

~~~js
const lookup = cab.orderStatusLookup(id, findOrder, {origin, path})
~~~

## Server · Antrenare și instalare (30)

### [`setInstructions(id, revision, instructions)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-setInstructions)

Înregistrează instrucțiunile private în ciornă.

~~~js
await cab.setInstructions(id, rev, "Citează ghidul de instalare.")
~~~

### [`setContact(id, revision, channel, value)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-setContact)

Configurează individual phone, whatsapp sau email pentru un skill activ.

~~~js
await cab.setContact(id, rev, "email", "contact@example.test")
~~~

### [`serviceSuggestions(id, language?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-serviceSuggestions)

Citește propuneri din domeniul indexat pentru revizuire și import manual. Întoarce {services} cu nume, descriere, URL sursă și, când este disponibil, tarif.

~~~js
const {services} = await cab.serviceSuggestions(id, "ro")
~~~

### [`setServices(id, revision, options)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-setServices)

Salvează modul, lista și instrucțiunile în ciornă. Întoarce revizia nouă, necesară la publicare. Vezi [Prezentarea serviciilor](#prezentarea-serviciilor).

~~~js
await cab.setServices(id, rev, {mode: "website", context: "Răspunde pe scurt."})
~~~

### [`setEstimate(id, revision, options?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-setEstimate)

Salvează sursa tarifelor, lista aleasă și regula pentru preț la cerere. Necesită drepturile skill.estimate și skill.services-list, plus assistant.write.

~~~js
await cab.setEstimate(id, rev, {source: "website", fallback: "contact"})
~~~

### [`previewEstimate(id, query?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-previewEstimate)

Arată serviciile calculabile din ciornă. Cu serviceId și quantity întoarce calculul exact. Necesită aceleași drepturi comerciale și assistants.read.

~~~js
await cab.previewEstimate(id, {serviceId, quantity: "3", lang: "ro"})
~~~

### [`setWebSearch(id, revision, options?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-setWebSearch)

Salvează în ciornă sursele permise pentru căutarea pe internet. Necesită skill.web-search și assistant.write.

~~~js
await cab.setWebSearch(id, rev, {domains: ["bnr.ro", "ecb.europa.eu"]})
~~~

### [`setLanguageSkill(id, revision, settings)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-setLanguageSkill)

Salvează în ciornă limbile permise ca listă de coduri sau "all", limba implicită, detectarea automată și vizibilitatea globului. Necesită acces individual sau skill.language prin plan și assistant.write.

~~~js
await cab.setLanguageSkill(id, rev, {languages: "all", defaultLanguage: "ro", autoDetect: true, showSelector: true})
~~~

### [`setCommerce(id, revision, settings)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-setCommerce)

Configurează sursa produselor în ciorna asistentului. Necesită drept la Catalog, cel puțin un skill Magazin acordat și assistant.write.

~~~js
await cab.setCommerce(id, rev, {provider: "shopify", endpoint: "https://magazin.myshopify.com", cart: "off"})
~~~

### [`shopSettings(id, options?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-shopSettings)

Citește configurația Magazin a asistentului, cu setările permise și reviziile folosite pentru editare. Necesită assistants.read.

~~~js
const shop = await cab.shopSettings(id)
~~~

### [`configureShop(id, patch, options?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-configureShop)

Aplică o modificare parțială sursei și operațiunilor. publish: true include publicarea în tranzacție. Necesită assistants.read și assistant.write.

~~~js
await cab.configureShop(id, {operations: {products: {enabled: true, settings: {limit: 3, onlyInStock: true}}}})
~~~

### [`checkCommerce(id)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-checkCommerce)

Pentru o sursă conectată întoarce source, products, currencies, stock, lookup și cart. lookup arată dacă prima variantă a putut fi regăsită după ID. Pentru un catalog importat întoarce {source: 'catalog'}. Produsele se citesc cu cab.catalog(id). Verificarea este de citire și cere assistants.read și acces la Catalog și Skill-uri.

~~~js
await cab.checkCommerce(id)
~~~

### [`commerceCart(id, handler, options)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-commerceCart)

Creează handlerul pentru coșul propriu, cu reverificarea accesului publicat înainte de apelul către magazin. Necesită assistant.write.

~~~js
const handle = cab.commerceCart(id, addVerifiedItem, {origin: "https://magazin.example"})
~~~

### [`setCallback(id, revision, options)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-setCallback)

Salvează în ciornă formularul, condiția privată de afișare și destinatarul notificării.

~~~js
await cab.setCallback(id, rev, {recipientMode:"custom",email:"echipa@example.test"})
~~~

### [`callbackRequests(id, query)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-callbackRequests)

Citește câte cinci solicitări, cu un token pentru asistent și dreptul callbacks.read. Data primirii este UTC.

~~~js
await cab.callbackRequests(id, {page:1,sort:"newest",q:"ofertă"})
~~~

### [`setMap(id, revision, options)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-setMap)

Primește label, embedUrl, thumbnail?, destination?. Configurează destinația butonului de hartă.

~~~js
await cab.setMap(id, rev, {label: "Vezi harta", embedUrl: "https://www.google.com/maps?q=Cluj&output=embed", destination: "Cluj"})
~~~

### [`setQuickReplies(id, revision, buttons)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-setQuickReplies)

Salvează lista butoanelor și mesajele lor, inclusiv afișarea după salut sau în context.

~~~js
await cab.setQuickReplies(id, rev, [{id: "orar", type: "reply", label: "Program", messages: [{text: "La ora 9."}]}])
~~~

### [`setWebsiteFaq(id, revision, source)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-setWebsiteFaq)

Importă FAQ-ul folosind {enabled, site} sau {enabled, site: "manual", url}. Întoarce rezultatul importului.

~~~js
await cab.setWebsiteFaq(id, rev, {enabled: true, site: site.id})
~~~

### [`updateKnowledge(id, source, key, body)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-updateKnowledge)

Importă sau actualizează întrebarea cu nume stabil de sursă. body cuprinde revision, question, answer și opțional origin.

~~~js
await cab.updateKnowledge(id, "program", cerere, {revision: rev, question: "Când?", answer: "La ora 9."})
~~~

### [`deleteKnowledge(id, source, key, revision)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-deleteKnowledge)

Retrage o sursă importată, utilizând o cheie unică pentru operație.

~~~js
await cab.deleteKnowledge(id, "program", cerere, rev)
~~~

### [`documents(assistant)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-documents)

Listează documentele, reviziile, vizibilitatea și instrucțiunile.

~~~js
await cab.documents(id)
~~~

### [`uploadDocument(assistant, name, binary, options?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-uploadDocument)

Încarcă fișierul și întoarce metadatele. training, cite și instructions controlează utilizarea.

~~~js
await cab.uploadDocument(id, "Orar.txt", Buffer.from("Deschidem la 9."), {training: true, cite: true})
~~~

### [`searchDocuments(assistant, q)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-searchDocuments)

Găsește fragmente indexate pentru verificarea surselor.

~~~js
await cab.searchDocuments(id, "deschidem")
~~~

### [`configureDocument(assistant, id, revision, options, confirm)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-configureDocument)

Actualizează participarea la antrenare, citarea și instrucțiunile documentului.

~~~js
await cab.configureDocument(id, doc.id, doc.revision, {training: true, cite: true, instructions: "Indică orarul."}, true)
~~~

### [`changeDocument(assistant, id, revision, action, confirm)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-changeDocument)

Aplică publish, unpublish sau remove documentului.

~~~js
await cab.changeDocument(id, doc.id, doc.revision, "unpublish", true)
~~~

### [`installation(assistant, query?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-installation)

Întoarce fragmentul oficial, ID-ul publicării, ultimele detecții și evenimente.

~~~js
await cab.installation(id)
~~~

### [`checkInstallation(assistant, website, check)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-checkInstallation)

Cu installation.read, confirmă pornirea widgetului publicat pentru o vizită automată pe website-ul autorizat. website este ID-ul din registrul de domenii.

~~~js
await cab.checkInstallation(id, site.id, checkId)
~~~

### [`code(query?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-code)

Cu code.read, listează fragmentele partajate și citește sursa curentă selectată.

~~~js
await cab.code({script: fragmentId})
~~~

### [`saveCode(id, body)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-saveCode)

Cu code.write, partajează, compară amprenta sau retrage sursa. La creare trimite version: 0, title, origin, source.

~~~js
await cab.saveCode(id, {version: 0, title: "Lansator", origin: site.origin, source: "window.CABAI.open()"})
~~~

### [`widgetSession(assistant, origin)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-widgetSession)

Cu widget.session, emite tokenul scurt pentru vizitator pe originea autorizată. Ruta serverului integratorului fixează origin.

~~~js
await cab.widgetSession(id, "https://atelier.example.test")
~~~

## Server · Conversații și integrări (27)

### [`conversations(query?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-conversations)

Listează conversațiile accesibile, eventual pentru un singur asistent.

~~~js
await cab.conversations({assistant: id})
~~~

### [`conversation(id, query?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-conversation)

Deschide conversația și mesajele. Primul parametru este ID-ul conversației.

~~~js
await cab.conversation(fir.id, {assistant: id})
~~~

### [`replyConversation(id, body, requestId, assistant)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-replyConversation)

Trimite răspunsul operatorului, identificat unic de un UUID.

~~~js
await cab.replyConversation(fir.id, "Am verificat solicitarea.", cerere, id)
~~~

### [`changeConversation(id, action, assistant)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-changeConversation)

Închide (close) sau redeschide (reopen) conversația.

~~~js
await cab.changeConversation(fir.id, "close", id)
~~~

### [`liveMessaging(assistant)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-liveMessaging)

Citește starea opțiunii de mesagerie pentru asistent.

~~~js
await cab.liveMessaging(id)
~~~

### [`setLiveMessaging(assistant, enabled, confirm)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-setLiveMessaging)

Activează sau dezactivează preluarea cu operator, în limita dreptului Conversații live.

~~~js
await cab.setLiveMessaging(id, true, true)
~~~

### [`connections(assistant)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-connections)

Inspectează conectarea și drepturile acordate asistentului pentru furnizorii disponibili.

~~~js
await cab.connections(id)
~~~

### [`manageConnection(assistant, body)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-manageConnection)

Acordă nivelul unui furnizor conectat cu action: "grant" sau deconectează cu disconnect, revizia legăturii și confirmare.

~~~js
await cab.manageConnection(id, {provider: "hubspot", action: "grant", mode: "read", confirm: true})
~~~

### [`connectHubSpot(assistant, body)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-connectHubSpot)

Verifică și înregistrează credențiala furnizorului. La prima conectare revision este 0.

~~~js
await cab.connectHubSpot(id, {credential: process.env.HUBSPOT_ACCESS_TOKEN, revision: 0, confirm: true})
~~~

### [`leads(assistant)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-leads)

Listează contactele CRM vizibile pentru asistent.

~~~js
await cab.leads(id)
~~~

### [`createLead(assistant, body)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-createLead)

Înregistrează name, email, request și opțional thread. Întoarce ID-ul contactului.

~~~js
await cab.createLead(id, {name: "Ana", email: "ana@example.test", request: cerere})
~~~

### [`syncLead(assistant, id, confirm)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-syncLead)

Sincronizează contactul identificat către HubSpot după confirmare.

~~~js
await cab.syncLead(id, contact.id, true)
~~~

### [`catalog(assistant, query?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-catalog)

Caută produsele și obține version.revision. Filtrele includ q, currency, max, available și offset. pageSize acceptă 1–30 și adaugă pagination cu total, offset și pageSize. Dimensiunea implicită este de 30.

~~~js
await cab.catalog(id, {q: "gravură", currency: "RON", pageSize: 5})
~~~

### [`syncCatalog(assistant, items, revision, confirm)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-syncCatalog)

Înlocuiește lista de produse cu obiecte având sku, name, price_minor, currency, available și opțional description, url.

~~~js
await cab.syncCatalog(id, produse, catalog.version.revision, true)
~~~

### [`importCatalog(assistant, binary, format, revision, confirm)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-importCatalog)

Înlocuiește lista din fișier și întoarce numărul de produse și revizia. Acceptă csv, json, xlsx și xml.

~~~js
await cab.importCatalog(id, fisier, "xlsx", catalog.version.revision, true)
~~~

### [`calendarAvailability(assistant, start, end)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-calendarAvailability)

Citește disponibilitatea Google pentru un interval de maximum șapte zile.

~~~js
await cab.calendarAvailability(id, inceputISO, sfarsitISO)
~~~

### [`bookings(assistant)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-bookings)

Arată programările înregistrate pentru asistent.

~~~js
await cab.bookings(id)
~~~

### [`bookCalendar(assistant, body)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-bookCalendar)

Creează o rezervare cu title, start, end, request și confirm.

~~~js
await cab.bookCalendar(id, {title: "Consultare", start: inceputISO, end: sfarsitISO, request: cerere, confirm: true})
~~~

### [`cancelBooking(assistant, id, confirm)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-cancelBooking)

Anulează în calendar rezervarea selectată.

~~~js
await cab.cancelBooking(id, rezervare.id, true)
~~~

### [`bookingCapabilities(assistant)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-bookingCapabilities)

Citește starea grupei și drepturile cheii curente. Widgetul aplică și politica publicată pe domeniul site-ului.

~~~js
await cab.bookingCapabilities(id)
~~~

### [`setBookingFlow(assistant, revision, settings)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-setBookingFlow)

Salvează în ciornă ruta, câmpurile și politicile allow sau contact pentru fiecare operație.

~~~js
await cab.setBookingFlow(id, rev, {path: "/cabai/bookings", policies: {cancel: {mode: "allow"}}})
~~~

### [`bookingAdapter(assistant, handlers, options?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-bookingAdapter)

Leagă cele patru operații de funcțiile backendului tău și verifică dreptul înainte de fiecare apel.

~~~js
const crm = cab.bookingAdapter(id, handlers)
~~~

### [`bookingWidget(assistant, handlers, options)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-bookingWidget)

Creează handlerul pentru cererile widgetului și verifică publicarea pe originea site-ului.

~~~js
const handleBooking = cab.bookingWidget(id, handlers, {origin: site})
~~~

### [`bookingBrowserSession(assistant, options)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-bookingBrowserSession)

Restabilește sesiunea semnată a browserului sau pregătește antetul pentru o sesiune nouă.

~~~js
const {browser, setCookie} = cab.bookingBrowserSession(id, {origin: site, cookie, path: "/cabai/bookings"})
~~~

### [`calendarStatus(id)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-calendarStatus)

Citește legătura calendarului simulat atunci când mediul local o permite.

~~~js
await cab.calendarStatus(id)
~~~

### [`manageCalendar(id, body)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-manageCalendar)

Administrează în simulator authorize, revoke sau sync, cu revizie și confirmare.

~~~js
await cab.manageCalendar(id, {action: "authorize", revision: 0, confirm: true})
~~~

### [`calendar(id, body?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-calendar)

Listează intervalele simulatorului sau rezervă unul prin slot, request și confirm.

~~~js
await cab.calendar(id, {slot, request: cerere, confirm: true})
~~~

## Server · Abonamente și facturare (25)

### [`usage(query?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-usage)

Întoarce consumul, intervalul și cota vizibilă. Poți filtra un singur asistent.

~~~js
await cab.usage({assistant: id, days: 30})
~~~

### [`downloadUsage(query?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-downloadUsage)

Întoarce Response CSV pentru perioada selectată.

~~~js
await (await cab.downloadUsage({days: 30})).text()
~~~

### [`downloadUsageExcel(query?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-downloadUsageExcel)

Întoarce Response cu un fișier Excel CAB AI. Cere usage.read, aplică filtrele din usage() și acceptă lang: 'ro' sau 'en' pentru antet.

~~~js
await (await cab.downloadUsageExcel({days: 30, group: 'week', lang: 'ro'})).arrayBuffer()
~~~

### [`setUsageThresholds(thresholds)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-setUsageThresholds)

Salvează pragurile de notificare procentuale și întoarce lista normalizată.

~~~js
await cab.setUsageThresholds([80, 95, 100])
~~~

### [`subscription()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-subscription)

Citește contractul curent, planul, limitele și scadența. Pentru o probă cu o cotă proprie, quota.interval este "trial". În modul nelimitat, limits.unlimitedResponses și quota.unlimited sunt true, iar câmpurile numerice nelimitate sunt null în JSON. Cota este disponibilă printr-o cheie de spațiu cu acces la abonament.

~~~js
await cab.subscription()
~~~

### [`limits()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-limits)

Întoarce direct limitele vizibile ale abonamentului.

~~~js
await cab.limits()
~~~

### [`nextPayment()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-nextPayment)

Întoarce plata următoare sau null dacă nu există.

~~~js
await cab.nextPayment()
~~~

### [`packages()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-packages)

Listează pachetele suplimentare publicate și disponibile spațiului.

~~~js
await cab.packages()
~~~

### [`offers()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-offers)

Citește ofertele eligibile pentru spațiul curent. Pentru planuri, baseMinor este prețul standard în bani, iar price este prețul ofertat. offerId, newOnly și offerEnd descriu campania. O dată nulă indică lipsa termenului. discountMonths indică numărul de luni, 0 pentru nelimitat și null fără o durată definită. În subscription(), proprietarul vede suma următoarei reînnoiri în renewal.amount și tariful de bază în contract.amount.

~~~js
await cab.offers()
~~~

### [`purchase(quote)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-purchase)

Creează comanda confirmată dintr-o ofertă și întoarce ID-ul și calea către pasul următor. La un pachet, datele de facturare incomplete întorc billingDetails înainte de crearea comenzii.

~~~js
await cab.purchase({...oferta, confirm: true})
~~~

### [`manageSubscription(input)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-manageSubscription)

Gestionează stop, resume, prepay, disable, changePlan sau setup. Preia contractul, suma și data finală curente. setup întoarce calea pentru autorizare în browser.

~~~js
await cab.manageSubscription({...contract, contract: contract.id, action: "prepay", confirm: true})
~~~

### [`payments(query?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-payments)

Citește registrul, comenzile, totalurile și opțiunile de achitare.

~~~js
await cab.payments({p: 1})
~~~

### [`paymentMethods()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-paymentMethods)

Listează metadatele cardurilor mascate și detaliile permise pentru transfer.

~~~js
await cab.paymentMethods()
~~~

### [`changePaymentMethod(input)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-changePaymentMethod)

Schimbă metoda comenzii curente sau a reînnoirii către plata în platformă. Transmite target, item, valoarea anterioară și choice.

~~~js
await cab.changePaymentMethod({target: "current", item: comanda.id, previous: "bank", choice: "platform"})
~~~

### [`checkout(order)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-checkout)

Întoarce requiresBrowser și path pentru confirmarea unei plăți. Deschide calea în sesiunea titularului.

~~~js
await cab.checkout(comanda.id)
~~~

### [`groupCheckout()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-groupCheckout)

Întoarce calea pentru plata comună a comenzilor eligibile.

~~~js
await cab.groupCheckout()
~~~

### [`billing()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-billing)

Citește datele de facturare ale titularului și revizia lor.

~~~js
await cab.billing()
~~~

### [`billingLocations(query)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-billingLocations)

Caută o țară, o regiune sau un oraș pentru formularul de facturare.

~~~js
await cab.billingLocations({type: "city", cc: "RO", region: "10", q: "Sector 2"})
~~~

### [`updateBilling(details)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-updateBilling)

Trimite profilul de facturare complet cu revizia citită, adresa și identificatorii fiscali aplicabili.

~~~js
await cab.updateBilling({...profilFacturare, address: "Strada Exemplu 2"})
~~~

### [`invoices()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-invoices)

Listează documentele cu suma și formatele disponibile, inclusiv documentele mai vechi.

~~~js
await cab.invoices()
~~~

### [`invoice(id)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-invoice)

Citește detaliile unui document emis în registrul curent.

~~~js
await cab.invoice(factura.id)
~~~

### [`downloadInvoice(id, format?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-downloadInvoice)

Primește Response pentru pdf, xlsx, xml sau zip dintre formatele documentului. PDF este implicit.

~~~js
await (await cab.downloadInvoice(factura.id, "pdf")).arrayBuffer()
~~~

### [`wallet(query?)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-wallet)

Arată soldurile și operațiile portofelului experimental din mediul local.

~~~js
await cab.wallet()
~~~

### [`startWallet(input)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-startWallet)

Începe o alimentare sau o plată simulată. Folosește cererea din vizualizarea portofelului.

~~~js
await cab.startWallet({kind: "topup", currency: "RON", amount: "20.00", request: cerere, confirm: true})
~~~

### [`simulateWallet(operation, outcome, confirm)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-simulateWallet)

Aplică rezultatul unei operații în simulatorul local, de exemplu confirmed, declined sau cancelled.

~~~js
await cab.simulateWallet(operatie.id, "confirmed", true)
~~~

## Browser · Widget (52)

### [`open()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-open)

Deschide conversația.

~~~js
window.CABAI.open()
~~~

### [`close()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-close)

Minimizează conversația. Focusul revine la elementul care a deschis chatul sau la lansator.

~~~js
window.CABAI.close()
~~~

### [`toggle()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-toggle)

Comută între fereastra deschisă și cea minimizată.

~~~js
window.CABAI.toggle()
~~~

### [`hide()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-hide)

Ascunde widgetul și lansatorul.

~~~js
window.CABAI.hide()
~~~

### [`show()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-show)

Afișează din nou lansatorul.

~~~js
window.CABAI.show()
~~~

### [`setLayout(options)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-setLayout)

Poziționează butonul și fereastra, reglează dimensiunile și animația pe pagina curentă. Întoarce o copie a opțiunilor JS.

~~~js
window.CABAI.setLayout({ position: "bottom-left", width: 420, height: "70dvh", animation: "fade" })
~~~

### [`setLanguage(locale)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-setLanguage)

Alege o limbă permisă pentru interfața paginii. Promisiunea întoarce codul afișat. Cu null sau "auto" interfața urmărește din nou conversația.

~~~js
await window.CABAI.setLanguage("en")
~~~

### [`getLanguage()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-getLanguage)

Citește imediat codul limbii afișate în widget.

~~~js
const locale = window.CABAI.getLanguage()
~~~

### [`setTranslations(locale, labels)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-setTranslations)

Înlocuiește etichetele unei limbi permise. Folosește textul publicat pentru salut și cheia în engleză pentru interfața standard. Trimite null în loc de etichete pentru resetare.

~~~js
window.CABAI.setTranslations("en", { "Write a message…": "Ask a question…" })
~~~

### [`sendMessage(text)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-sendMessage)

Trimite mesajul vizitatorului, de la 1 la 2.000 de caractere. Întoarce o promisiune cu rezultatul. Un mesaj real poate consuma un răspuns din cotă.

~~~js
await window.CABAI.sendMessage("Ce program aveți?")
~~~

### [`setContext(value)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-setContext)

Înlocuiește contextul local și întoarce câmpurile acceptate. Folosește texte de cel mult 120 de caractere pentru page, productId și category.

~~~js
window.CABAI.setContext({ page: "product", productId: "SKU-42", category: "books" })
~~~

### [`initializeWidget(setup)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-initializeWidget)

Aplică o singură dată setările prin cabai-setup și publish: true, fără confirmare manuală. Repetarea păstrează editările ulterioare.

~~~js
window.CABAI.initializeWidget({ publish: true, skills: { "calendar-link": true, slots: true, book: true }, booking: { mode: "conversation" } })
~~~

### [`configureWidget(setup)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-configureWidget)

Cu publish: true publică automat configurația identică din cabai-setup. Fără publicare, propune o ciornă în cont.

~~~js
window.CABAI.configureWidget({ publish: true, instructions: "Prezintă serviciile disponibile.", tone: "friendly" })
~~~

### [`setBookingHandler(handler)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-setBookingHandler)

Conectează funcțiile CRM ale site-ului la cererile de programare. Întoarce o funcție de deconectare.

~~~js
window.CABAI.setBookingHandler((request, options) => crm.handleBooking(request, options))
~~~

### [`setCartHandler(handler)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-setCartHandler)

Leagă coșul site-ului de widget. Funcția magazinului primește varianta, codul SKU, cantitatea, prețul așteptat, identificatorul cererii și datele publice ale variantei. Ea confirmă succesul cu {added: true}. Înregistrarea întoarce o funcție de deconectare.

~~~js
const disconnect = window.CABAI.setCartHandler(item => shop.addToCart(item))
~~~

### [`on(event, handler)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-on)

Ascultă message.response sau lead.created. Apelează funcția returnată pentru a opri ascultarea.

~~~js
const stop = window.CABAI.on("message.response", () => console.log("OK"))
~~~

### [`getPermissions()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-getPermissions)

Întoarce allowed cu funcțiile disponibile acum, revision și signed. Verifică din nou la fiecare acțiune.

~~~js
await window.CABAI.getPermissions()
~~~

### [`getAvailability()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-getAvailability)

Citește de pe server dacă asistentul mai poate răspunde. Rezultatul este true sau false.

~~~js
await window.CABAI.getAvailability()
~~~

### [`getState()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-getState)

Citește local starea ferestrei, limba, versiunea și indicatorul de cerere în curs. Nu returnează conversația.

~~~js
window.CABAI.getState()
~~~

### [`getContext()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-getContext)

Citește o copie a contextului pus de site prin setContext. Nu include mesaje sau date de cont.

~~~js
window.CABAI.getContext()
~~~

### [`clearContext()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-clearContext)

Elimină contextul paginii la schimbarea produsului sau la ieșirea din magazin.

~~~js
window.CABAI.clearContext()
~~~

### [`focus()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-focus)

Deschide chatul și mută cursorul în câmpul de mesaj dacă acesta există.

~~~js
window.CABAI.focus()
~~~

### [`getAssistant()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-getAssistant)

Citește doar numele, salutul, culoarea și versiunea publicată a asistentului.

~~~js
await window.CABAI.getAssistant()
~~~

### [`getLanguages()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-getLanguages)

Listează limbile permise în skill-ul publicat, inclusiv codul pentru setLanguage.

~~~js
await window.CABAI.getLanguages()
~~~

### [`prefillMessage(text)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-prefillMessage)

Propune un mesaj de cel mult 2.000 de caractere, fără trimitere. Păstrează textul deja scris de vizitator.

~~~js
await window.CABAI.prefillMessage('Ce opțiuni am?')
~~~

### [`getQuickReplies()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-getQuickReplies)

Citește identificatorii și etichetele opțiunilor publice de întâmpinare.

~~~js
await window.CABAI.getQuickReplies()
~~~

### [`showQuickReplies()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-showQuickReplies)

Readuce butoanele de întâmpinare în chat, păstrând istoricul conversației.

~~~js
await window.CABAI.showQuickReplies()
~~~

### [`searchFaq(query)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-searchFaq)

Găsește până la cinci întrebări și răspunsuri publicate. Căutarea ignoră diacriticele și nu consumă răspunsuri AI.

~~~js
await window.CABAI.searchFaq('livrare')
~~~

### [`showFaq(query)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-showFaq)

Afișează în chat întrebările găsite. Vizitatorul alege ce răspuns deschide.

~~~js
await window.CABAI.showFaq('livrare')
~~~

### [`getContacts()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-getContacts)

Citește doar canalele publicate și active pentru telefon, e-mail și WhatsApp.

~~~js
await window.CABAI.getContacts()
~~~

### [`showContact(channel)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-showContact)

Afișează în chat butonul pentru phone, whatsapp sau email. Vizitatorul decide dacă îl folosește.

~~~js
await window.CABAI.showContact('phone')
~~~

### [`getMap()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-getMap)

Citește eticheta și adresa publică a hărții configurate în Studio.

~~~js
await window.CABAI.getMap()
~~~

### [`showMap()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-showMap)

Prezintă harta sau legătura către traseu în conversație.

~~~js
await window.CABAI.showMap()
~~~

### [`requestCallback()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-requestCallback)

Deschide formularul de apel în chat. Datele se trimit doar după confirmarea vizitatorului.

~~~js
await window.CABAI.requestCallback()
~~~

### [`getServices()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-getServices)

Întoarce serviciile vizibile din versiunea publicată, fără instrucțiuni interne.

~~~js
await window.CABAI.getServices()
~~~

### [`showServices()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-showServices)

Deschide chatul cu lista de servicii și detaliile pe care le poate extinde vizitatorul.

~~~js
await window.CABAI.showServices()
~~~

### [`getEstimateServices()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-getEstimateServices)

Obține id, nume și unitate pentru serviciile eligibile. Folosește id în estimateService.

~~~js
await window.CABAI.getEstimateServices()
~~~

### [`estimateService(serviceId, quantity)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-estimateService)

Calculează tariful publicat. Totalul se citește ca totalMinor împărțit la 10 la puterea fractionDigits. minimum indică prețul de pornire.

~~~js
await window.CABAI.estimateService('ID_SERVICIU', 2)
~~~

### [`searchProducts(query)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-searchProducts)

Citește products din catalogul activ. Fără argument listează produsele conform limitei și filtrului de stoc din Studio.

~~~js
await window.CABAI.searchProducts('USB-C')
~~~

### [`showProducts(query)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-showProducts)

Afișează cardurile în chat. Fără argument pornește prezentarea generală, cu linkul de catalog dacă există.

~~~js
await window.CABAI.showProducts('USB-C')
~~~

### [`recommendProducts(budget, currency, query)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-recommendProducts)

Caută produse disponibile sub bugetul inclusiv, în moneda aleasă. Textul căutării este opțional.

~~~js
await window.CABAI.recommendProducts(150, 'RON', 'cablu')
~~~

### [`showRecommendations(budget, currency, query)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-showRecommendations)

Arată cardurile recomandate în chat. Trimite bugetul în unități monetare principale, de exemplu 150 RON.

~~~js
await window.CABAI.showRecommendations(150, 'RON')
~~~

### [`compareProducts(first, second)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-compareProducts)

Întoarce perechea sau grupurile de variante posibile. Respectă setarea pentru preț și descriere. Nu inserează carduri în conversație.

~~~js
await window.CABAI.compareProducts('SKU-1', 'SKU-2')
~~~

### [`checkStock(query)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-checkStock)

Caută după SKU sau denumire. Verifică available pe fiecare rezultat. O listă goală nu confirmă lipsa stocului.

~~~js
await window.CABAI.checkStock('SKU-42')
~~~

### [`showStock(query)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-showStock)

Afișează în chat variantele potrivite și disponibilitatea raportată de magazin.

~~~js
await window.CABAI.showStock('SKU-42')
~~~

### [`startCart(query, quantity)`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-startCart)

Pornește selecția pentru coș. Vizitatorul confirmă varianta în chat sau continuă prin linkul magazinului. Cantitatea implicită este 1.

~~~js
await window.CABAI.startCart('SKU-42', 1)
~~~

### [`getBookingOptions()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-getBookingOptions)

Citește operațiunile de programare active și etichetele lor publice, fără date despre rezervări.

~~~js
await window.CABAI.getBookingOptions()
~~~

### [`showAvailability()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-showAvailability)

Pornește în chat căutarea intervalelor prin integrarea de programări a site-ului.

~~~js
await window.CABAI.showAvailability()
~~~

### [`startBooking()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-startBooking)

Deschide fluxul pentru o rezervare. Vizitatorul alege și confirmă detaliile.

~~~js
await window.CABAI.startBooking()
~~~

### [`startReschedule()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-startReschedule)

Începe identificarea unei programări prin CRM. Păstrează verificările de identitate și confirmarea.

~~~js
await window.CABAI.startReschedule()
~~~

### [`startCancellation()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-startCancellation)

Deschide pașii pentru anularea unei programări. Apelul singur nu anulează o rezervare.

~~~js
await window.CABAI.startCancellation()
~~~

### [`startOrderStatus()`](https://ai.cab-it.ro/ro/documentatie/harta-sdk#fn-startOrderStatus)

Pregătește întrebarea despre comandă în chatul semnat. Clientul apasă Trimite și se identifică în conversație.

~~~js
await window.CABAI.startOrderStatus()
~~~
