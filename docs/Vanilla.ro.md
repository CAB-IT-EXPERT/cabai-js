# Configurarea widgetului direct din Vanilla JS

Adaugă o singură dată fragmentul generat din Studio pe domeniul autorizat. Nu este necesară o cheie API în pagină sau instalarea Node.js.

Identificatorii de butoane sunt exemple. Creează doar butoanele de administrare necesare în zona autentificată. Adaptează datele și rutele la site. Conectează funcțiile de vizitator pe fiecare pagină unde apare widgetul.

~~~js
function connect() {
  window.CABAI.getPermissions().then(({ allowed }) => console.log(allowed))
}
if (window.CABAI) connect()
else window.addEventListener("cabai:ready", connect, { once: true })
~~~

## Configurare fără cheie

Pe domeniul autorizat, după cabai:ready, folosește un buton de instalare vizibil doar titularului. Apelul trebuie să pornească la clic. Confirmă în contul CAB AI. initializeWidget se aplică o dată, configureWidget modifică doar secțiunile trimise. Implicit salvezi ciorna. Adaugă publish: true doar pentru a publica întreaga ciornă, apoi reîncarcă pagina. Nu lăsa instrucțiuni private în codul public.

~~~js
document.querySelector("#setup").onclick = () => window.CABAI.initializeWidget({
  personalization: { name: "Atelier", greeting: "Bună ziua!", color: "#0761df" },
  instructions: "Prezintă serviciile disponibile înainte să propui o programare.",
  tone: "friendly",
  skills: { "calendar-link": true, slots: true, book: true },
  booking: { mode: "conversation", timeZone: "Europe/Bucharest",
    policies: { book: { mode: "allow", instructions: "Confirmă ziua și ora." } } }
})
~~~

## Programări în CRM și WordPress

În WordPress, încarcă JavaScript din modulul site-ului sau prin wp_footer. Conectează funcția CRM după fiecare încărcare. Înlocuiește calea cu ruta existentă. Site-ul verifică identitatea și drepturile, protecția CSRF, disponibilitatea și unicitatea requestId. Pentru citire întoarce slots cu id, start și end în format ISO cu fus orar. Pentru scriere verifică confirm și întoarce state și reference. Activează reschedule și cancel doar pentru programări verificate. Cu lookup activ, răspunsul conține bookings.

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

Importul înlocuiește imediat catalogul după confirmare. Folosește lista completă, maximum 1.000 de rânduri și 1 MiB. Prețurile sunt în unități minore. Selectează doar operațiile permise. Pentru un catalog extern, omite catalog și schimbă sursa. Pe Shopify folosește identificatorul variantei. Coșul nativ folosește sesiunea magazinului.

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

## Verificare

Verifică întâi într-un mediu de test. Testează un interval ocupat, o apăsare repetată, un produs indisponibil și retragerea accesului. Pentru date private, CRM-ul sau magazinul validează identitatea și dreptul asupra înregistrării. O instalare cu sesiune privată păstrează ruta existentă.
