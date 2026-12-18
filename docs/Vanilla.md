# Configure the widget from Vanilla JS

Choose **Installation and code → Vanilla JS** in Studio. Put both scripts in `<head>` on your approved domain. Replace both `YOUR_ASSISTANT_ID` values and keep the session attributes from Studio. Replace any existing simple installation.

~~~html
<script defer src="https://embed.cab-it.ro/v1/widget.js" data-assistant="YOUR_ASSISTANT_ID"></script>
<script defer id="cabai-config" data-assistant="YOUR_ASSISTANT_ID" src="/chat.js"></script>
~~~

The first script loads the widget. The second runs your code. Serve [chat.js](../examples/vanilla/chat.js) at the site root and add the [example button](../examples/vanilla/index.html) to the page. Once the button becomes active, click it and check that one chat opens.

Automatic publication needs no buttons. Button examples are optional for drafts. Adapt the routes and data to your site and connect visitor handlers on each load.

~~~js
function connect() {
  window.CABAI.getPermissions().then(({ allowed }) => console.log(allowed))
}
if (typeof window.CABAI?.getPermissions === 'function') connect()
else window.addEventListener("cabai:ready", connect, { once: true })
~~~

## Automatic publication from Vanilla JS

Place the JSON block in the head of the authorized HTTPS homepage before the widget. Use wp_head on WordPress or layout/theme.liquid on Shopify. Set the assistant ID, exact origin and current number from window.CABAI.getState().revision. CAB AI reads the original HTML at / without following redirects. With publish: true the widget publishes automatically without a click, login or API key. Use configureWidget for updates or initializeWidget for first setup. Include only public information. Check getPermissions() after publication and remove the block. Old versions are ignored. Resolve any Studio draft before publishing. Adapt setup using the examples below for other skills. Calls without publish: true open the separate account draft editor.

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

## Personalization color

Set `personalization` to `{ "color": "#7336dc" }` inside `setup` to change the assistant color. Quick replies and primary form actions automatically use the published color. Text switches between white and black for contrast.

## Optional account draft

For a draft only, call on click in the private area and save in your account.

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

## CRM bookings and WordPress

In WordPress, load JavaScript in the site plugin or wp_footer. Register the CRM handler on each page load. Replace the path with the existing route. The site validates identity, access, CSRF, availability and requestId uniqueness. Return slots with id, start and end as ISO timestamps with offsets. For writes check confirm and return state and reference. Enable reschedule and cancel only for verified bookings. With lookup enabled, return bookings. The first reply after saving uses the published assistant instructions and the policy for the current operation. With pending, the request has been saved and still needs confirmation. In booking.policies.book.instructions you can ask the assistant to thank the visitor and direct them to phone, WhatsApp or email for confirmation. CAB AI displays active public contact details as text. For an unconfigured channel, it checks that the value in the instructions matches a public link on the authorized HTTPS homepage. Keep private details out of page code.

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

Automatic replacement requires replaceCatalog: true and catalogRevision next to setup in the JSON block. Use 0 for the first import. A draft import replaces the catalog upon approval. Supply the entire list, up to 1,000 rows and 1 MiB. Prices are in minor units. Keep only allowed operations. For an external catalog omit catalog and change the source. Use variant IDs on Shopify. Native carts use the store session.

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

## Installation checks

Use configureWidget for existing installations. If calling the method directly with publish: true, pass the exact setup object from the page and reload after saving. The block before the widget already handles this automatically. Watch cabai:setup and cabai:error events. For site_setup_missing inspect the HTML source at /. For site_setup_mismatch check the origin, ID and content. For studio_draft preserve the Studio edits.

## Verification

Use a test environment first. Check a busy slot, a repeated click, an unavailable product and access revocation. The store or CRM must verify identity and record ownership for private data. Existing private sessions keep their configured endpoint.
