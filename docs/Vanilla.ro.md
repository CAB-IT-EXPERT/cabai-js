# Configurarea widgetului direct din Vanilla JS

În Studio, alege **Instalare și cod → Vanilla JS**. Pune ambele scripturi în `<head>` pe domeniul autorizat. Înlocuiește `YOUR_ASSISTANT_ID` în ambele locuri și păstrează atributele de sesiune din Studio. Înlocuiește instalarea simplă dacă există deja.

~~~html
<script defer src="https://embed.cab-it.ro/v1/widget.js" data-assistant="YOUR_ASSISTANT_ID"></script>
<script defer id="cabai-config" data-assistant="YOUR_ASSISTANT_ID" src="/chat.js"></script>
~~~

Primul script încarcă widgetul. Al doilea rulează codul tău. Salvează [chat.js](../examples/vanilla/chat.js) la rădăcina site-ului și adaugă [butonul din exemplu](../examples/vanilla/index.html) în pagină. Când butonul devine activ, apasă-l și verifică dacă se deschide o singură conversație.

Publicarea automată nu cere butoane. Exemplele cu butoane sunt opționale pentru ciorne. Adaptează datele și rutele la site și conectează funcțiile vizitatorilor la fiecare încărcare.

~~~js
function connect() {
  window.CABAI.getPermissions().then(({ allowed }) => console.log(allowed))
}
if (typeof window.CABAI?.getPermissions === 'function') connect()
else window.addEventListener("cabai:ready", connect, { once: true })
~~~

## Publicare automată din Vanilla JS

Pune blocul JSON în head, înaintea widgetului, pe pagina principală HTTPS a domeniului autorizat. În WordPress folosește wp_head, în Shopify tema layout/theme.liquid. Completează ID-ul asistentului, originea exactă și numărul curent din window.CABAI.getState().revision. La încărcare, CAB AI citește direct HTML-ul de la / fără redirecționări. Cu publish: true publică automat, fără clic, cont deschis sau cheie. Alege configureWidget pentru actualizări sau initializeWidget pentru prima instalare. Folosește doar informații publice. După publicare verifică getPermissions() și scoate blocul. O versiune veche este ignorată. Dacă există o ciornă în Studio, rezolvă diferențele înainte de publicare. Pentru alte skill-uri, adaptează obiectul setup după exemplele de mai jos. Apelurile fără publish: true deschid separat editorul de ciorne din cont.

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

## Culoarea din Personalizare

Adaugă `personalization` în obiectul `setup` cu valoarea `{ "color": "#7336dc" }` pentru a schimba culoarea asistentului. Butoanele rapide și acțiunile din formulare folosesc automat culoarea publicată. Textul devine alb sau negru, în funcție de contrast.

## Ciornă opțională în cont

Doar pentru o ciornă, pornește apelul la clic din zona privată și salvează în cont.

~~~js
document.querySelector("#setup").onclick = () => window.CABAI.initializeWidget({
  personalization: { name: "Atelier", greeting: "Bună ziua!", color: "#0761df" },
  instructions: "Prezintă serviciile disponibile înainte să propui o programare.",
  tone: "friendly",
  skills: { "calendar-link": true, slots: true, book: true },
  booking: { mode: "conversation", modes: { book: "form" }, timeZone: "Europe/Bucharest",
    policies: { book: { mode: "allow", instructions: "La pending, explică salvarea și mulțumește pentru încredere. Pentru confirmare îndrumă vizitatorul spre telefon, WhatsApp sau e-mail." } } }
})
~~~

## Programări în CRM și WordPress

În WordPress, încarcă JavaScript din modulul site-ului sau prin wp_footer. Conectează funcția CRM după fiecare încărcare. Înlocuiește calea cu ruta existentă. Site-ul verifică identitatea și drepturile, protecția CSRF, disponibilitatea și unicitatea requestId. Pentru citire întoarce slots cu id, start și end în format ISO cu fus orar. Pentru scriere verifică confirm și întoarce state și reference. Activează reschedule și cancel doar pentru programări verificate. Cu lookup activ, răspunsul conține bookings. Primul mesaj după salvare ține cont de instrucțiunile publicate ale asistentului și de politica operației. Cu pending, cererea s-a înregistrat și mai trebuie confirmată. În booking.policies.book.instructions poți cere să mulțumească și să îndrume vizitatorul către telefon, WhatsApp sau e-mail pentru confirmare. CAB AI afișează ca text datele publice active. Pentru un canal neconfigurat, verifică dacă valoarea din instrucțiuni coincide cu un link public din pagina principală HTTPS a domeniului autorizat. Nu include date private în codul paginii.

~~~js
window.CABAI.setBookingHandler(async (request, { signal }) => {
  const response = await fetch("/cabai/bookings", {
    method: "POST", credentials: "same-origin", signal,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request)
  })
  if (!response.ok) throw Error("booking_failed")
  return response.json()
})
~~~

## Catalog, recomandări, comparații, stoc și coș

Înlocuirea automată cere replaceCatalog: true și catalogRevision lângă setup în blocul JSON. Pentru primul import folosește 0. La o ciornă, importul rămâne imediat după confirmare. Folosește lista completă, maximum 1.000 de rânduri și 1 MiB. Prețurile sunt în unități minore. Selectează doar operațiile permise. Pentru un catalog extern, omite catalog și schimbă sursa. Pe Shopify folosește identificatorul variantei. Coșul nativ folosește sesiunea magazinului.

~~~js
document.querySelector("#shop").onclick = () => window.CABAI.configureWidget({
  catalog: [
    { sku: "A", name: "Set mic", price_minor: 2500, currency: "RON", available: true },
    { sku: "B", name: "Set mare", price_minor: 4900, currency: "RON", available: true }
  ],
  shop: { source: { provider: "catalog" }, operations: {
    products: { enabled: true, settings: { limit: 4, onlyInStock: true } },
    recommend: { enabled: true, settings: { currency: "RON", limit: 3 } },
    compare: { enabled: true, settings: { detail: "both" } },
    stock: { enabled: true, settings: { inStock: "Disponibil", outOfStock: "Epuizat" } },
    cart: { enabled: true, settings: { cartMethod: "javascript", label: "Adaugă" } }
  } }
})
~~~

## Coșul propriu, Shopify și WooCommerce

Pentru coșul propriu, înlocuiește magazin.adauga cu funcția site-ului. Magazinul verifică varianta, cantitatea, prețul și dublurile. Pentru Shopify sau WooCommerce, folosește în schimb sursa nativă, cu domeniile proprii și skill-urile products și cart active.

~~~js
window.CABAI.setCartHandler(async item => {
  const result = await magazin.adauga(item)
  return { added: result.added === true }
})
// Shopify
document.querySelector("#shopify").onclick = () => window.CABAI.configureWidget({
  shop: { source: { provider: "shopify", endpoint: "https://magazin.myshopify.com",
    cart: "native", shopOrigin: location.origin } }
})
// WooCommerce
document.querySelector("#woo").onclick = () => window.CABAI.configureWidget({
  shop: { source: { provider: "woocommerce", endpoint: location.origin,
    cart: "native", shopOrigin: location.origin } }
})
~~~

## Celelalte skill-uri și instrucțiunile asistentului

Păstrează numai câmpurile necesare și permise. skills activează sau dezactivează. settings configurează. Pentru hartă folosește sursa iframe Google Maps validată în Studio. Pentru telefon, WhatsApp și e-mail, folosește datele publice ale firmei. Starea comenzii necesită verificarea proprietarului pe server și sesiune privată. Instrucțiunile globale ale platformei rămân rezervate administratorului.

~~~js
document.querySelector("#details").onclick = () => window.CABAI.configureWidget({
  instructions: "Folosește tarifele publicate.",
  skills: { call: true, whatsapp: true, email: true, map: true, callback: true,
    "quick-replies": true, "web-search": true, language: true,
    "services-list": true, estimate: true, order: true },
  contacts: { phone: firma.telefon, whatsapp: firma.whatsapp, email: firma.email },
  quickReplies: [{ id: "orar", type: "reply", label: "Program", messages: [{ text: "Luni–vineri" }] }],
  faq: [{ question: "Cum fac o programare?", answer: "Alege o oră disponibilă." }],
  settings: {
    map: { label: "Hartă", mapSource: firma.harta },
    callback: { label: "Sună-mă", recipientMode: "account" },
    language: { languages: ["ro", "en"], defaultLanguage: "ro", autoDetect: true },
    "web-search": { label: "Caută", domains: [] },
    "services-list": { label: "Servicii", mode: "website" },
    estimate: { label: "Estimare", source: "website", fallback: "contact" },
    order: { path: "/cabai/order" }
  }
})
~~~

## Verificarea instalării

Pentru o instalare existentă folosește configureWidget. Dacă apelezi explicit metoda cu publish: true, transmite exact obiectul setup din pagină și reîncarcă pagina după salvare. Blocul instalat înaintea widgetului face deja acest lucru automat. Verifică evenimentele cabai:setup și cabai:error. La site_setup_missing verifică sursa HTML de la /. La site_setup_mismatch verifică originea, ID-ul și conținutul. La studio_draft păstrează modificările din Studio.

## Verificare

Verifică întâi într-un mediu de test. Testează un interval ocupat, o apăsare repetată, un produs indisponibil și retragerea accesului. Pentru date private, CRM-ul sau magazinul validează identitatea și dreptul asupra înregistrării. O instalare cu sesiune privată păstrează ruta existentă.
