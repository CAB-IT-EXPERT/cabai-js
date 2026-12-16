# Configure the widget from Vanilla JS

Install the Studio snippet once on the authorized domain. No API key or Node.js installation is needed on the website.

The button IDs are examples. Create only the setup buttons you need in the authenticated area. Adapt the data and routes to your website. Register visitor handlers on each page that hosts the widget.

~~~js
function connect() {
  window.CABAI.getPermissions().then(({ allowed }) => console.log(allowed))
}
if (window.CABAI) connect()
else window.addEventListener("cabai:ready", connect, { once: true })
~~~

## Keyless setup

After cabai:ready on the authorized site, provide an installer button only to the operator. Run setup on click and approve in CAB AI. initializeWidget runs once. configureWidget updates the submitted sections. It saves a draft by default. Add publish: true to publish the entire draft, then reload. Keep private instructions out of public code.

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

## CRM bookings and WordPress

In WordPress, load JavaScript in the site plugin or wp_footer. Register the CRM handler on each page load. Replace the path with the existing route. The site validates identity, access, CSRF, availability and requestId uniqueness. Return slots with id, start and end as ISO timestamps with offsets. For writes check confirm and return state and reference. Enable reschedule and cancel only for verified bookings. With lookup enabled, return bookings.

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

## Catalog, recommendations, comparison, stock and cart

An approved import immediately replaces the catalog. Supply the entire list, up to 1,000 rows and 1 MiB. Prices are in minor units. Keep only allowed operations. For an external catalog omit catalog and change the source. Use variant IDs on Shopify. Native carts use the store session.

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

## Custom carts, Shopify and WooCommerce

For a custom cart replace magazin.adauga with the store function. The store verifies variant, quantity, price and duplicates. For Shopify or WooCommerce use the native source instead, with your own domains and the products and cart skills active.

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

## Other skills and assistant instructions

Include only necessary, allowed fields. skills enables or disables features. settings configures them. For maps use a Google Maps iframe source validated in Studio. Use public business contact details. Order status requires server-side ownership verification and a private session. Global instructions remain restricted to platform administrators.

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

## Verification

Use a test environment first. Check a busy slot, a repeated click, an unavailable product and access revocation. The store or CRM must verify identity and record ownership for private data. Existing private sessions keep their configured endpoint.
