<p align="center"><a href="https://ai.cab-it.ro/en"><img width="154" src="assets/symbol.png" alt="CAB AI"></a></p>

<h1 align="center">CAB AI · JavaScript SDK</h1>

<p align="center">Add an assistant to your site. Let visitors compare products, select an available variant or reschedule an appointment in the chat.</p>

<p align="center">
<a href="https://www.npmjs.com/package/@cab-it-expert/cabai-js"><img src="assets/npm.svg" alt="npm"></a> &nbsp;
<a href="https://ai.cab-it.ro/en/docs"><img src="assets/docs.svg" alt="Documentation"></a> &nbsp;
<a href="examples/README.md"><img src="assets/examples.svg" alt="Examples"></a>
</p>

<p align="center"><a href="https://github.com/CAB-IT-EXPERT/cabai-js/archive/refs/heads/main.zip"><strong>Download SDK (.zip)</strong></a> &nbsp; · &nbsp; <a href="https://raw.githubusercontent.com/CAB-IT-EXPERT/cabai-js/main/cab-ai-client.cjs">Node.js file</a> &nbsp; · &nbsp; <a href="#examples">Examples</a> &nbsp; · &nbsp; <a href="https://github.com/CAB-IT-EXPERT/cabai-js/wiki">Wiki</a> &nbsp; · &nbsp; <a href="README.ro.md">Română</a></p>

> [🚀 Install](#install) · [🎧 Shop & 📅 Bookings](#walkthrough) · [🧩 Examples](#examples) · [🌐 Browser](#browser) · [🟢 Node.js](#server) · [🛍️ Storefronts](#stores) · [🔐 Access](#access) · [🗺️ SDK map](#sdk-map) · [📚 Wiki](https://github.com/CAB-IT-EXPERT/cabai-js/wiki)

![From a budget to a basket, then a confirmed appointment change in the local demo](assets/tour.gif)

<p align="center"><sub>Two interactive examples · Local sample data · No sign-up, AI usage or payments in the demo</sub></p>

<a id="install"></a>

## Vanilla JS · two scripts on your page

Choose **Installation and code → Vanilla JS** in Studio. Put both scripts in `<head>` on your approved domain. Replace both `YOUR_ASSISTANT_ID` values and keep the session attributes from Studio. Replace any existing simple installation.

~~~html
<script defer src="https://embed.cab-it.ro/v1/widget.js" data-assistant="YOUR_ASSISTANT_ID"></script>
<script defer id="cabai-config" data-assistant="YOUR_ASSISTANT_ID" src="/chat.js"></script>
~~~

The first script loads the widget. The second runs your code. Serve [chat.js](examples/vanilla/chat.js) at the site root and add the [example button](examples/vanilla/index.html) to the page. Once the button becomes active, click it and check that one chat opens.

[Browser setup and operations](docs/Vanilla.md)

## Node.js · npm

Run this in your server project with Node.js 24.

~~~sh
npm install @cab-it-expert/cabai-js
~~~

~~~js
const { client } = require("@cab-it-expert/cabai-js")
~~~

Keep private credentials on the server. For examples below that use the downloaded file, replace the local require path with the package name.

| Compare products | Choose an available slot |
| --- | --- |
| ![Shop](assets/shop.png) | ![Calendar](assets/slots.png) |

## Try it in a minute

Download the ZIP and open a terminal in the extracted folder. With **Node.js 24** installed, run the following command. No dependencies to install.

~~~sh
npm start
~~~

Open the address printed in the terminal. Choose **Shop** and ask for headphones under 100 RON. Only one pair is both available and within budget. Add it to the cart. Switch to **Appointments**, choose 10:00 and move the visit to 11:30. Open the time picker again to see the released slot.

[Static shopping preview](assets/cart.png) · [Static booking preview](assets/moved.png) · [How the demo works](https://github.com/CAB-IT-EXPERT/cabai-js/wiki/Quickstart)

### Prefer Git?

~~~sh
git clone https://github.com/CAB-IT-EXPERT/cabai-js.git
cd cabai-js
node --version
node verify.cjs
npm test
npm start
~~~

Use the [Releases page](https://github.com/CAB-IT-EXPERT/cabai-js/releases) if you need to repeat the setup with a specific version later. The download at the top follows the main branch. Both contain the client, the browser loader, the SDK maps and runnable examples. Install from these files. You do not need a package registry or a build step.

**What should happen?** Verification prints four file names. Tests run without a CAB AI credential. The last command prints a local address. Open that address in your browser and leave this terminal running. Use **Reset** to start over or Ctrl+C to stop the demo. The sample data is in memory. Loading the demo in another tab resets the same local process.

<a id="walkthrough"></a>

## Two conversations you can try today

### 🎧 A customer has a budget, your store has stock

Three pairs of headphones are in the catalog. Air Mini costs 69 RON but is out of stock. Air Pro is available but costs 159 RON. The shopper sees Air Studio at 89.90 RON and can confirm the Cloud blue variant before adding it. Check the basket confirmation for the quantity.

![A shopper confirms the available Cloud blue headphones](assets/cart.png)

[Run this example](examples/shop/index.cjs) with `node examples/shop/index.cjs`. The sample uses the SDK’s in-memory catalog and cart. It passes the product, variant, expected price, quantity and a request ID. In a real store, validate the price and quantity on your backend. Use the same ID to retry one request, and a new ID for a second deliberate addition.

### 📅 A salon client needs a later time

A customer already has the 10:00 appointment. The change to 11:30 should keep the original booking ID. Check the calendar again. The old time is free for someone else, and the newly reserved time disappears from the choices.

![Moving the same booking from 10:00 to 11:30](assets/moved.png)

[Inspect the calendar](examples/bookings/index.cjs) with `node examples/bookings/index.cjs`. The example uses a fixed date in Bucharest so you can repeat it tomorrow. A connected calendar must check availability, customer identity and booking version at the time of the change. If another customer takes the requested slot first, keep the current visit and ask for another time.

The two conversations use scripted questions with working SDK simulators. A live assistant also needs a CAB AI workspace, an active plan with the required skills and a published configuration. The demo never calls a model, charges a card or changes a real shop.

## Pick your starting point

| Your goal | Download or open | What you need |
| --- | --- | --- |
| Add a conversation to a website | [Browser loader](browser/widget.js) · [Installation](https://ai.cab-it.ro/en/integrations) | A published assistant and an approved domain |
| Connect your application | [Node.js SDK](cab-ai-client.cjs) · [Server guide](https://github.com/CAB-IT-EXPERT/cabai-js/wiki/Node) | A scoped server credential |
| Explore the interface | [Browser and Node.js reference](docs/SDK.md) · [Harta SDK](docs/SDK.ro.md) | 52 browser methods and 116 server methods in this edition |
| Test a store or a calendar | [Interactive demo](examples/demo) | Local Node.js only |

## Examples

| Example | What to try |
| --- | --- |
| [Shop](examples/shop) | Filter by budget and availability. Add the right variant with a confirmed price. |
| [Bookings](examples/bookings) | Check Tuesday's slots, book a visit and reschedule it. |
| [Vanilla JavaScript](examples/vanilla) | Open the widget from your own button once it is ready. |
| [Node.js](examples/node) | Read the scopes granted to a server integration. |
| [WordPress](examples/wordpress) | Install a tiny footer plugin using a public assistant ID. |
| [Shopify · Beta](examples/shopify) | Pass a product ID from a Liquid storefront to the widget. |

[Browse all examples and setup notes →](examples/README.md)

## How the pieces fit together

~~~mermaid
flowchart LR
  Studio[Studio settings] --> Published[Published assistant]
  Page[Your website] --> Loader[Browser loader]
  Loader --> Published
  Page --> Server[Your backend]
  Server --> SDK[Node.js client]
  Server --> Merchant[Store or CRM]
  SDK --> Platform[CAB AI API]
~~~

| File | Purpose | Where it runs |
| --- | --- | --- |
| [cab-ai-client.cjs](cab-ai-client.cjs) | Standalone client plus helpers for testing a store or a calendar | Your backend |
| [browser/widget.js](browser/widget.js) | Snapshot of the loader that fetches the hosted widget | A page with your assistant’s installation attributes |
| [examples](examples) | Local demos and minimal integration templates | Local machine or your authorized staging site |
| [docs](docs) | Downloadable English and Romanian method references | Read offline or follow links to detailed examples |
| [SHA256SUMS](SHA256SUMS) | Checksums compared by `node verify.cjs` | Your computer |

### Start in Studio

1. Choose the assistant for the intended website. Give it a specific goal, such as answering delivery questions. Add a short verified answer and check it in the preview.
2. Connect the catalog or booking provider only if you need it. Start with one product or one service you can easily verify.
3. Enable the required skills and authorize the domain where visitors will open chat. Confirm that your preview and public domains match the installation you are testing.
4. Save the draft, review the assistant and publish. Copy the full generated snippet.

<a id="browser"></a>

## From demo to your website

Publish your assistant in CAB AI Studio and authorize the domain. Under **Installation and code**, copy the complete snippet and insert it once on your page. Keep any revision and signed session attributes. The hosted loader follows the current release. The copy in this repository records the loader when this SDK was packaged.

~~~js
function ready() {
  document.querySelector('#help').onclick = () => window.CABAI.open()
}
if (window.CABAI) ready()
else window.addEventListener('cabai:ready', ready, { once: true })
~~~

Add a button with `id="help"` before this script. Only use public settings in the browser. Use getPermissions() to discover published features. For private data, verify the visitor on your server first.

Use [the Vanilla JS files](examples/vanilla) to keep the custom button disabled until chat is ready. Test once with an empty browser cache and once with the widget already available. When your site changes pages without a full reload, keep a single widget instance and update its context to reflect the new page.

<a id="server"></a>

### Server-side access

Download `cab-ai-client.cjs` beside your script. Provide `CAB_CLIENT_API_TOKEN` through your server's secret manager. Start with a read-only scope.

~~~js
const { client } = require('./cab-ai-client.cjs')
const cab = client({
  origin: 'https://ai.cab-it.ro',
  credential: process.env.CAB_CLIENT_API_TOKEN
})
cab.permissions().then(({ scopes }) => console.log(scopes))
~~~

If you downloaded the whole repository, `node examples/node/check.cjs` runs the permissions example directly once your environment is set. The production origin is the host. The client adds the API path. Begin with `workspace.read`, check the returned scopes and add only what the integration needs.

For a draft update, read the current configuration first. Use the returned revision and change only fields that your integration owns. If someone saved changes in Studio first, read the new draft and reconcile it before trying again. A published assistant keeps using its published settings until you deliberately publish an update.

<a id="stores"></a>

## Connect your store

| | WordPress & WooCommerce | Shopify · Beta |
| --- | --- | --- |
| Prepare | Use a staging site. Choose one footer manager or the [PHP example](examples/wordpress/cabai.php). | Duplicate the theme. Open [the Liquid example](examples/shopify/widget.liquid). |
| Install | Place the example in `wp-content/plugins/cabai/cabai.php` and define `CABAI_PUBLIC_ASSISTANT` in `wp-config.php` before activating the plugin. | Replace the public ID in the first assignment only. Insert the block once before the closing body tag of `layout/theme.liquid`. |
| Verify | Check that your theme calls `wp_footer()`. Open a logged-out product page and look for a single launcher. | Preview two products. Compare the ID sent by the theme with the corresponding catalog item. |
| Continue | [WordPress guide](https://github.com/CAB-IT-EXPERT/cabai-js/wiki/WordPress) | [Shopify guide](https://github.com/CAB-IT-EXPERT/cabai-js/wiki/Shopify) |

Both templates show a basic public installation. Use the complete Studio snippet for a signed session or a pinned revision. Configure catalog access, the cart destination and private order lookup separately. A shop should show a successful addition only when it can confirm the item in the customer's actual basket.

<a id="access"></a>

## Permissions and private data

[Configure skills with Vanilla JS](docs/Vanilla.md) on an authorized website. Public actions follow current account access and published skills automatically. Use `initializeWidget` once or `configureWidget` for updates. Install the cabai-setup block with publish: true in the HTTPS homepage head to publish automatically. CAB AI verifies the site and current permissions. Use `setBookingHandler` for the CRM and `setCartHandler` for the cart. No client API key is needed in page JavaScript.

For a stock button, call this function after the widget is ready. Supply a real SKU from your catalog. Display your usual contact option if the call returns false.

~~~js
async function askAboutStock(sku) {
  const chat = window.CABAI
  if (!chat) return false
  try {
    const { allowed } = await chat.getPermissions()
    if (!allowed.includes('showStock')) return false
    await chat.showStock(sku)
    return true
  } catch {
    return false
  }
}
~~~

**Where is my order?** A signed widget session is required for order status. Your backend independently identifies the customer and checks that the requested order belongs to them. Return only approved details like a delivery window. [Build an order lookup](https://github.com/CAB-IT-EXPERT/cabai-js/wiki/Order-status) · [Test a permission withdrawal](https://github.com/CAB-IT-EXPERT/cabai-js/wiki/Permissions).

## Launch checklist

- [ ] One assistant appears on desktop and phone, in the intended language.
- [ ] An authorized page can open chat. Controls handle unavailable skills gracefully.
- [ ] A product lookup matches the current price, variant, currency and availability.
- [ ] A cart action requires confirmation and is safe to retry.
- [ ] A booking change releases the original slot only when the replacement succeeds.
- [ ] Two visitors cannot see each other's orders, appointments or baskets.
- [ ] The customer has a useful next step if an integration is unavailable.

If something looks wrong, isolate the smallest failing step with the [diagnostic guide](https://github.com/CAB-IT-EXPERT/cabai-js/wiki/Troubleshooting). Start with a read-only request before testing writes in your own staging environment.

<!-- SDK:START -->

<a id="sdk-map"></a>

## 🗺️ Complete SDK map

**168 methods · 116 Node.js · 52 Vanilla JS**

Pick a chapter and expand it. Each signature links to the corresponding online documentation. Each snippet is a separate example. Supply the variables and IDs for your own integration. Run await inside an async function. Review write, publishing and payment operations before execution. They can change live data.

| Chapter | Guide |
| --- | --- |
| [🔑 Server · Account and permissions (14)](#sdk-accounts) | [Wiki ↗](https://github.com/CAB-IT-EXPERT/cabai-js/wiki/Accounts) |
| [🤖 Server · Assistants and domains (20)](#sdk-assistants) | [Wiki ↗](https://github.com/CAB-IT-EXPERT/cabai-js/wiki/Assistants) |
| [📚 Server · Training and installation (30)](#sdk-training) | [Wiki ↗](https://github.com/CAB-IT-EXPERT/cabai-js/wiki/Training) |
| [💬 Server · Conversations and integrations (27)](#sdk-connections) | [Wiki ↗](https://github.com/CAB-IT-EXPERT/cabai-js/wiki/Connections) |
| [🧾 Server · Subscriptions and billing (25)](#sdk-billing) | [Wiki ↗](https://github.com/CAB-IT-EXPERT/cabai-js/wiki/Billing) |
| [🌐 Browser · Widget (52)](#sdk-widget) | [Wiki ↗](https://github.com/CAB-IT-EXPERT/cabai-js/wiki/Widget) |

<a id="sdk-accounts"></a>

<details>
<summary><strong>🔑 Server · Account and permissions (14)</strong></summary>

### [`permissions()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-permissions)

Check the key scopes and the rights your account currently has.

~~~js
await cab.permissions()
~~~

### [`workspace()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-workspace)

Get the ID and name of the current workspace.

~~~js
await cab.workspace()
~~~

### [`summary(query?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-summary)

Read an overview of usage, activity and subscription.

~~~js
await cab.summary({days: 30})
~~~

### [`dashboard(query?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-dashboard)

Fetch the dashboard sections available to the current account.

~~~js
await cab.dashboard({days: 30})
~~~

### [`profile()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-profile)

Read your name, phone and email.

~~~js
await cab.profile()
~~~

### [`security()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-security)

Check password and linked Google account status.

~~~js
await cab.security()
~~~

### [`updateProfile(field, value)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-updateProfile)

Change one profile field at a time.

~~~js
await cab.updateProfile("givenName", "Ana")
~~~

### [`activity(query?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-activity)

List visible activity by page.

~~~js
await cab.activity({assistant: id, p: 1})
~~~

### [`notifications(query?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-notifications)

Get one page of workspace notifications.

~~~js
await cab.notifications({p: 1})
~~~

### [`notificationFeed(query?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-notificationFeed)

Read notification feed and status information.

~~~js
await cab.notificationFeed({p: 1})
~~~

### [`markNotification(id, mode)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-markNotification)

Change the state of a single notification.

~~~js
await cab.markNotification(notificare.id, "read")
~~~

### [`tickets(query?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-tickets)

Search support tickets by text and status.

~~~js
await cab.tickets({q: "instalare", status: "open"})
~~~

### [`support(ticket?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-support)

Read a ticket thread or the list of tickets.

~~~js
await cab.support(tichet.id)
~~~

### [`sendSupport(body)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-sendSupport)

Open a ticket or reply to one.

~~~js
await cab.sendSupport({ticket: tichet.id, body: "Am verificat instalarea."})
~~~

[↑ Back to the map](#sdk-map)

</details>

<a id="sdk-assistants"></a>

<details>
<summary><strong>🤖 Server · Assistants and domains (20)</strong></summary>

### [`assistants()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-assistants)

List available assistants and their domains and status.

~~~js
await cab.assistants()
~~~

### [`createAssistant(input)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-createAssistant)

Create an assistant within the plan limits.

~~~js
await cab.createAssistant({bot: "Recepție", greeting: "Bună ziua!"})
~~~

### [`configuration(id)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-configuration)

Read the current draft, revision and publication details.

~~~js
await cab.configuration(id)
~~~

### [`initializeAssistant(id, setup)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-initializeAssistant)

Apply the initial setup once. Repeating it preserves subsequent Studio edits.

~~~js
await cab.initializeAssistant(id, manifest)
~~~

### [`configureAssistant(id, setup?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-configureAssistant)

Apply deliberate changes after installation.

~~~js
await cab.configureAssistant(id, {actions: [{operation: "temperament", settings: {tone: "concise"}}]})
~~~

### [`changeAssistant(id, operation, body)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-changeAssistant)

Edit a draft section or publish a revision.

~~~js
await cab.changeAssistant(id, "publish", {revision: rev, confirm: true})
~~~

### [`selectAssistant(id, revision)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-selectAssistant)

Select the assistant for an available plan slot.

~~~js
await cab.selectAssistant(id, rev)
~~~

### [`deleteAssistant(id, revision, confirm?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-deleteAssistant)

Remove a specific assistant after confirming the revision.

~~~js
await cab.deleteAssistant(id, rev, true)
~~~

### [`domains(query?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-domains)

Search the workspace domain registry.

~~~js
await cab.domains({widget: "detected"})
~~~

### [`addDomain(origin)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-addDomain)

Register a site origin and get its ID and version.

~~~js
await cab.addDomain("https://atelier.example.test")
~~~

### [`editDomain(website, version, origin, confirm?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-editDomain)

Update an existing origin using the current version.

~~~js
await cab.editDomain(site.id, site.version, "https://nou.example.test", true)
~~~

### [`deleteDomain(website, version, confirm?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-deleteDomain)

Remove a registered domain after confirmation.

~~~js
await cab.deleteDomain(site.id, site.version, true)
~~~

### [`bindDomain(id, revision, website, confirm?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-bindDomain)

Connect an existing website to an assistant.

~~~js
await cab.bindDomain(id, rev, site.id, true)
~~~

### [`unbindDomain(id, revision, website, confirm?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-unbindDomain)

Disconnect the website from this assistant.

~~~js
await cab.unbindDomain(id, rev, site.id, true)
~~~

### [`assets()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-assets)

List image IDs available to this member.

~~~js
await cab.assets()
~~~

### [`uploadAsset(binary, fit?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-uploadAsset)

Upload an image and get its asset ID.

~~~js
await cab.uploadAsset(imagine, "contain")
~~~

### [`downloadAsset(id)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-downloadAsset)

Get the stored image as a Response.

~~~js
await (await cab.downloadAsset(imagineId)).arrayBuffer()
~~~

### [`deleteAsset(id, confirm?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-deleteAsset)

Delete an unused image after confirmation.

~~~js
await cab.deleteAsset(imagineId, true)
~~~

### [`setOrderStatus(assistant, revision, options)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-setOrderStatus)

Save the lookup path, customer questions and instructions in the draft.

~~~js
await cab.setOrderStatus(id, draft.revision, {path, fields, instructions})
~~~

### [`orderStatusLookup(assistant, handler, options)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-orderStatusLookup)

Build the server handler that checks an order with your store.

~~~js
const lookup = cab.orderStatusLookup(id, findOrder, {origin, path})
~~~

[↑ Back to the map](#sdk-map)

</details>

<a id="sdk-training"></a>

<details>
<summary><strong>📚 Server · Training and installation (30)</strong></summary>

### [`setInstructions(id, revision, instructions)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-setInstructions)

Save private instructions in the draft.

~~~js
await cab.setInstructions(id, rev, "Citează ghidul de instalare.")
~~~

### [`setContact(id, revision, channel, value)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-setContact)

Set phone, WhatsApp or email for an active skill.

~~~js
await cab.setContact(id, rev, "email", "contact@example.test")
~~~

### [`serviceSuggestions(id, language?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-serviceSuggestions)

Review suggested services extracted from indexed pages.

~~~js
const {services} = await cab.serviceSuggestions(id, "ro")
~~~

### [`setServices(id, revision, options)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-setServices)

Save the service list, source mode and instructions in the draft.

~~~js
await cab.setServices(id, rev, {mode: "website", context: "Răspunde pe scurt."})
~~~

### [`setEstimate(id, revision, options?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-setEstimate)

Set how the assistant estimates prices.

~~~js
await cab.setEstimate(id, rev, {source: "website", fallback: "contact"})
~~~

### [`previewEstimate(id, query?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-previewEstimate)

Preview an estimate using the configured rates.

~~~js
await cab.previewEstimate(id, {serviceId, quantity: "3", lang: "ro"})
~~~

### [`setWebSearch(id, revision, options?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-setWebSearch)

Set web search access and permitted websites.

~~~js
await cab.setWebSearch(id, rev, {domains: ["bnr.ro", "ecb.europa.eu"]})
~~~

### [`setLanguageSkill(id, revision, settings)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-setLanguageSkill)

Choose permitted reply languages and detection settings.

~~~js
await cab.setLanguageSkill(id, rev, {languages: "all", defaultLanguage: "ro", autoDetect: true, showSelector: true})
~~~

### [`setCommerce(id, revision, settings)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-setCommerce)

Configure the store integration for a draft revision.

~~~js
await cab.setCommerce(id, rev, {provider: "shopify", endpoint: "https://magazin.myshopify.com", cart: "off"})
~~~

### [`shopSettings(id, options?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-shopSettings)

Read the current store settings.

~~~js
const shop = await cab.shopSettings(id)
~~~

### [`configureShop(id, patch, options?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-configureShop)

Apply store changes and selected capabilities.

~~~js
await cab.configureShop(id, {operations: {products: {enabled: true, settings: {limit: 3, onlyInStock: true}}}})
~~~

### [`checkCommerce(id)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-checkCommerce)

Check the saved product source and availability.

~~~js
await cab.checkCommerce(id)
~~~

### [`commerceCart(id, handler, options)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-commerceCart)

Prepare the adapter for your own shopping cart.

~~~js
const handle = cab.commerceCart(id, addVerifiedItem, {origin: "https://magazin.example"})
~~~

### [`setCallback(id, revision, options)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-setCallback)

Configure how the assistant accepts callback requests.

~~~js
await cab.setCallback(id, rev, {recipientMode:"custom",email:"echipa@example.test"})
~~~

### [`callbackRequests(id, query)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-callbackRequests)

List submitted callback requests.

~~~js
await cab.callbackRequests(id, {page:1,sort:"newest",q:"ofertă"})
~~~

### [`setMap(id, revision, options)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-setMap)

Save the location used by the map action.

~~~js
await cab.setMap(id, rev, {label: "Vezi harta", embedUrl: "https://www.google.com/maps?q=Cluj&output=embed", destination: "Cluj"})
~~~

### [`setQuickReplies(id, revision, buttons)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-setQuickReplies)

Save the quick reply buttons in the draft.

~~~js
await cab.setQuickReplies(id, rev, [{id: "orar", type: "reply", label: "Program", messages: [{text: "La ora 9."}]}])
~~~

### [`setWebsiteFaq(id, revision, source)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-setWebsiteFaq)

Configure answers from website content.

~~~js
await cab.setWebsiteFaq(id, rev, {enabled: true, site: site.id})
~~~

### [`updateKnowledge(id, source, key, body)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-updateKnowledge)

Update an existing knowledge entry.

~~~js
await cab.updateKnowledge(id, "program", cerere, {revision: rev, question: "Când?", answer: "La ora 9."})
~~~

### [`deleteKnowledge(id, source, key, revision)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-deleteKnowledge)

Remove a knowledge entry.

~~~js
await cab.deleteKnowledge(id, "program", cerere, rev)
~~~

### [`documents(assistant)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-documents)

List the documents available to the assistant.

~~~js
await cab.documents(id)
~~~

### [`uploadDocument(assistant, name, binary, options?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-uploadDocument)

Upload a document within the workspace limits.

~~~js
await cab.uploadDocument(id, "Orar.txt", Buffer.from("Deschidem la 9."), {training: true, cite: true})
~~~

### [`searchDocuments(assistant, q)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-searchDocuments)

Find relevant text in the assistant’s documents.

~~~js
await cab.searchDocuments(id, "deschidem")
~~~

### [`configureDocument(assistant, id, revision, options, confirm)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-configureDocument)

Change how a document can be used or cited.

~~~js
await cab.configureDocument(id, doc.id, doc.revision, {training: true, cite: true, instructions: "Indică orarul."}, true)
~~~

### [`changeDocument(assistant, id, revision, action, confirm)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-changeDocument)

Apply a document action to an existing file.

~~~js
await cab.changeDocument(id, doc.id, doc.revision, "unpublish", true)
~~~

### [`installation(assistant, query?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-installation)

Read installation details for your assistant.

~~~js
await cab.installation(id)
~~~

### [`checkInstallation(assistant, website, check)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-checkInstallation)

Verify a published widget visit using its check ID and website ID.

~~~js
await cab.checkInstallation(id, site.id, checkId)
~~~

### [`code(query?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-code)

List shared snippets and read the selected source.

~~~js
await cab.code({script: fragmentId})
~~~

### [`saveCode(id, body)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-saveCode)

Share code, compare its fingerprint or remove it.

~~~js
await cab.saveCode(id, {version: 0, title: "Lansator", origin: site.origin, source: "window.CABAI.open()"})
~~~

### [`widgetSession(assistant, origin)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-widgetSession)

Create a signed session for a verified website origin.

~~~js
await cab.widgetSession(id, "https://atelier.example.test")
~~~

[↑ Back to the map](#sdk-map)

</details>

<a id="sdk-connections"></a>

<details>
<summary><strong>💬 Server · Conversations and integrations (27)</strong></summary>

### [`conversations(query?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-conversations)

List accessible conversations.

~~~js
await cab.conversations({assistant: id})
~~~

### [`conversation(id, query?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-conversation)

Read the messages of a conversation.

~~~js
await cab.conversation(fir.id, {assistant: id})
~~~

### [`replyConversation(id, body, requestId, assistant)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-replyConversation)

Send a human response to a conversation.

~~~js
await cab.replyConversation(fir.id, "Am verificat solicitarea.", cerere, id)
~~~

### [`changeConversation(id, action, assistant)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-changeConversation)

Update the state of a conversation.

~~~js
await cab.changeConversation(fir.id, "close", id)
~~~

### [`liveMessaging(assistant)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-liveMessaging)

Check if live messaging is enabled.

~~~js
await cab.liveMessaging(id)
~~~

### [`setLiveMessaging(assistant, enabled, confirm)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-setLiveMessaging)

Update live messaging for the assistant.

~~~js
await cab.setLiveMessaging(id, true, true)
~~~

### [`connections(assistant)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-connections)

List available integrations and their status.

~~~js
await cab.connections(id)
~~~

### [`manageConnection(assistant, body)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-manageConnection)

Update a connection using an allowed action.

~~~js
await cab.manageConnection(id, {provider: "hubspot", action: "grant", mode: "read", confirm: true})
~~~

### [`connectHubSpot(assistant, body)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-connectHubSpot)

Connect a HubSpot account on the server.

~~~js
await cab.connectHubSpot(id, {credential: process.env.HUBSPOT_ACCESS_TOKEN, revision: 0, confirm: true})
~~~

### [`leads(assistant)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-leads)

List customer enquiries.

~~~js
await cab.leads(id)
~~~

### [`createLead(assistant, body)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-createLead)

Save a new customer enquiry.

~~~js
await cab.createLead(id, {name: "Ana", email: "ana@example.test", request: cerere})
~~~

### [`syncLead(assistant, id, confirm)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-syncLead)

Synchronise an enquiry with the connected CRM.

~~~js
await cab.syncLead(id, contact.id, true)
~~~

### [`catalog(assistant, query?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-catalog)

Search catalog products using the supplied filters.

~~~js
await cab.catalog(id, {q: "gravură", currency: "RON", pageSize: 5})
~~~

### [`syncCatalog(assistant, items, revision, confirm)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-syncCatalog)

Replace the product list with the supplied items.

~~~js
await cab.syncCatalog(id, produse, catalog.version.revision, true)
~~~

### [`importCatalog(assistant, binary, format, revision, confirm)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-importCatalog)

Import a catalog file for the assistant.

~~~js
await cab.importCatalog(id, fisier, "xlsx", catalog.version.revision, true)
~~~

### [`calendarAvailability(assistant, start, end)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-calendarAvailability)

Read available calendar slots.

~~~js
await cab.calendarAvailability(id, inceputISO, sfarsitISO)
~~~

### [`bookings(assistant)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-bookings)

List bookings for the assistant.

~~~js
await cab.bookings(id)
~~~

### [`bookCalendar(assistant, body)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-bookCalendar)

Create a confirmed calendar booking.

~~~js
await cab.bookCalendar(id, {title: "Consultare", start: inceputISO, end: sfarsitISO, request: cerere, confirm: true})
~~~

### [`cancelBooking(assistant, id, confirm)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-cancelBooking)

Request cancellation of a booking.

~~~js
await cab.cancelBooking(id, rezervare.id, true)
~~~

### [`bookingCapabilities(assistant)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-bookingCapabilities)

Check which booking operations are currently permitted.

~~~js
await cab.bookingCapabilities(id)
~~~

### [`setBookingFlow(assistant, revision, settings)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-setBookingFlow)

Save the route, fields and allow or contact policy for each operation.

~~~js
await cab.setBookingFlow(id, rev, {path: "/cabai/bookings", policies: {cancel: {mode: "allow"}}})
~~~

### [`bookingAdapter(assistant, handlers, options?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-bookingAdapter)

Connect your own server functions to booking requests.

~~~js
const crm = cab.bookingAdapter(id, handlers)
~~~

### [`bookingWidget(assistant, handlers, options)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-bookingWidget)

Prepare the widget integration with your booking adapter.

~~~js
const handleBooking = cab.bookingWidget(id, handlers, {origin: site})
~~~

### [`bookingBrowserSession(assistant, options)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-bookingBrowserSession)

Identify a returning browser for booking requests.

~~~js
const {browser, setCookie} = cab.bookingBrowserSession(id, {origin: site, cookie, path: "/cabai/bookings"})
~~~

### [`calendarStatus(id)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-calendarStatus)

Read the calendar connection status.

~~~js
await cab.calendarStatus(id)
~~~

### [`manageCalendar(id, body)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-manageCalendar)

Manage a calendar integration.

~~~js
await cab.manageCalendar(id, {action: "authorize", revision: 0, confirm: true})
~~~

### [`calendar(id, body?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-calendar)

List simulated slots or confirm a simulated booking.

~~~js
await cab.calendar(id, {slot, request: cerere, confirm: true})
~~~

[↑ Back to the map](#sdk-map)

</details>

<a id="sdk-billing"></a>

<details>
<summary><strong>🧾 Server · Subscriptions and billing (25)</strong></summary>

### [`usage(query?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-usage)

Read usage for the selected period.

~~~js
await cab.usage({assistant: id, days: 30})
~~~

### [`downloadUsage(query?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-downloadUsage)

Download usage data as CSV.

~~~js
await (await cab.downloadUsage({days: 30})).text()
~~~

### [`downloadUsageExcel(query?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-downloadUsageExcel)

Download usage data as an Excel workbook.

~~~js
await (await cab.downloadUsageExcel({days: 30, group: 'week', lang: 'ro'})).arrayBuffer()
~~~

### [`setUsageThresholds(thresholds)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-setUsageThresholds)

Set thresholds for usage alerts.

~~~js
await cab.setUsageThresholds([80, 95, 100])
~~~

### [`subscription()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-subscription)

Check the current subscription.

~~~js
await cab.subscription()
~~~

### [`limits()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-limits)

Read the account limits.

~~~js
await cab.limits()
~~~

### [`nextPayment()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-nextPayment)

Read the next payment details.

~~~js
await cab.nextPayment()
~~~

### [`packages()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-packages)

List available packages.

~~~js
await cab.packages()
~~~

### [`offers()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-offers)

Find offers available to the customer.

~~~js
await cab.offers()
~~~

### [`purchase(quote)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-purchase)

Start a purchase for a selected product.

~~~js
await cab.purchase({...oferta, confirm: true})
~~~

### [`manageSubscription(input)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-manageSubscription)

Apply a subscription action.

~~~js
await cab.manageSubscription({...contract, contract: contract.id, action: "prepay", confirm: true})
~~~

### [`payments(query?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-payments)

List payment records.

~~~js
await cab.payments({p: 1})
~~~

### [`paymentMethods()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-paymentMethods)

List available payment methods.

~~~js
await cab.paymentMethods()
~~~

### [`changePaymentMethod(input)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-changePaymentMethod)

Change the selected method for a payment.

~~~js
await cab.changePaymentMethod({target: "current", item: comanda.id, previous: "bank", choice: "platform"})
~~~

### [`checkout(order)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-checkout)

Start checkout for a payment.

~~~js
await cab.checkout(comanda.id)
~~~

### [`groupCheckout()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-groupCheckout)

Start checkout for a group of payments.

~~~js
await cab.groupCheckout()
~~~

### [`billing()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-billing)

Read billing details.

~~~js
await cab.billing()
~~~

### [`billingLocations(query)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-billingLocations)

Find locations for a billing address.

~~~js
await cab.billingLocations({type: "city", cc: "RO", region: "10", q: "Sector 2"})
~~~

### [`updateBilling(details)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-updateBilling)

Update customer billing information.

~~~js
await cab.updateBilling({...profilFacturare, address: "Strada Exemplu 2"})
~~~

### [`invoices()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-invoices)

List invoices and pro forma documents.

~~~js
await cab.invoices()
~~~

### [`invoice(id)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-invoice)

Read a specific billing document.

~~~js
await cab.invoice(factura.id)
~~~

### [`downloadInvoice(id, format?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-downloadInvoice)

Download an available PDF, XLSX, XML or ZIP as a Response.

~~~js
await (await cab.downloadInvoice(factura.id, "pdf")).arrayBuffer()
~~~

### [`wallet(query?)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-wallet)

Read balances and transactions for the local experimental wallet.

~~~js
await cab.wallet()
~~~

### [`startWallet(input)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-startWallet)

Start a wallet operation.

~~~js
await cab.startWallet({kind: "topup", currency: "RON", amount: "20.00", request: cerere, confirm: true})
~~~

### [`simulateWallet(operation, outcome, confirm)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-simulateWallet)

Apply a test outcome in the local simulator only.

~~~js
await cab.simulateWallet(operatie.id, "confirmed", true)
~~~

[↑ Back to the map](#sdk-map)

</details>

<a id="sdk-widget"></a>

<details>
<summary><strong>🌐 Browser · Widget (52)</strong></summary>

### [`open()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-open)

Open the chat panel.

~~~js
window.CABAI.open()
~~~

### [`close()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-close)

Minimise the chat. Focus returns to the element that opened it or to the launcher.

~~~js
window.CABAI.close()
~~~

### [`toggle()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-toggle)

Switch between open and minimised.

~~~js
window.CABAI.toggle()
~~~

### [`hide()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-hide)

Hide the panel and launcher.

~~~js
window.CABAI.hide()
~~~

### [`show()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-show)

Show the launcher again.

~~~js
window.CABAI.show()
~~~

### [`setLayout(options)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-setLayout)

Set placement, dimensions, spacing and animation for this page. Returns a copy of the JavaScript settings.

~~~js
window.CABAI.setLayout({ position: "bottom-left", width: 420, height: "70dvh", animation: "fade" })
~~~

### [`setLanguage(locale)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-setLanguage)

Choose an allowed interface language. The promise resolves to the displayed code. Use null or "auto" to follow the conversation again.

~~~js
await window.CABAI.setLanguage("en")
~~~

### [`getLanguage()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-getLanguage)

Read the current interface language code.

~~~js
const locale = window.CABAI.getLanguage()
~~~

### [`setTranslations(locale, labels)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-setTranslations)

Replace labels for an allowed language. Use the published greeting and English interface keys. Pass null to reset the labels.

~~~js
window.CABAI.setTranslations("en", { "Write a message…": "Ask a question…" })
~~~

### [`sendMessage(text)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-sendMessage)

Send a visitor message of up to 2,000 characters. Returns a promise with the result. A real request can consume a reply.

~~~js
await window.CABAI.sendMessage("Ce program aveți?")
~~~

### [`setContext(value)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-setContext)

Replace the local page context and return the accepted fields. Supply page, productId and category as strings of up to 120 characters each.

~~~js
window.CABAI.setContext({ page: "product", productId: "SKU-42", category: "books" })
~~~

### [`initializeWidget(setup)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-initializeWidget)

Apply the cabai-setup settings once with publish: true without manual confirmation. Later Studio changes are preserved.

~~~js
window.CABAI.initializeWidget({ publish: true, skills: { "calendar-link": true, slots: true, book: true }, booking: { mode: "conversation" } })
~~~

### [`configureWidget(setup)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-configureWidget)

With publish: true, automatically publish the matching cabai-setup configuration. Otherwise open an account draft.

~~~js
window.CABAI.configureWidget({ publish: true, instructions: "Prezintă serviciile disponibile.", tone: "friendly" })
~~~

### [`setBookingHandler(handler)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-setBookingHandler)

Connect the website booking handler. Returns a function to disconnect.

~~~js
window.CABAI.setBookingHandler((request, options) => crm.handleBooking(request, options))
~~~

### [`setCartHandler(handler)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-setCartHandler)

Connect the widget to the store cart. The handler receives the variant, SKU, quantity, expected price, request ID and public variant data. It confirms success with {added: true}. Registration returns a function to disconnect.

~~~js
const disconnect = window.CABAI.setCartHandler(item => shop.addToCart(item))
~~~

### [`on(event, handler)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-on)

Listen for message.response or lead.created events. Call the returned function to unsubscribe.

~~~js
const stop = window.CABAI.on("message.response", () => console.log("OK"))
~~~

### [`getPermissions()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-getPermissions)

Returns allowed with currently available methods, revision and signed. Access is checked on every call.

~~~js
await window.CABAI.getPermissions()
~~~

### [`getAvailability()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-getAvailability)

Checks whether the assistant can reply right now. Returns true or false.

~~~js
await window.CABAI.getAvailability()
~~~

### [`getState()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-getState)

Reads window status, language, version and busy state locally. Does not expose conversation history.

~~~js
window.CABAI.getState()
~~~

### [`getContext()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-getContext)

Returns a copy of the page context supplied by setContext, without messages or account data.

~~~js
window.CABAI.getContext()
~~~

### [`clearContext()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-clearContext)

Clears the page context on product navigation or when leaving the store.

~~~js
window.CABAI.clearContext()
~~~

### [`focus()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-focus)

Opens chat and focuses the message field if present.

~~~js
window.CABAI.focus()
~~~

### [`getAssistant()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-getAssistant)

Reads the published name, greeting, color and revision only.

~~~js
await window.CABAI.getAssistant()
~~~

### [`getLanguages()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-getLanguages)

Lists languages allowed by the published language skill, including codes for setLanguage.

~~~js
await window.CABAI.getLanguages()
~~~

### [`prefillMessage(text)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-prefillMessage)

Suggests up to 2,000 characters without sending. Preserves an existing visitor draft.

~~~js
await window.CABAI.prefillMessage('Ce opțiuni am?')
~~~

### [`getQuickReplies()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-getQuickReplies)

Reads identifiers and labels of the public greeting options.

~~~js
await window.CABAI.getQuickReplies()
~~~

### [`showQuickReplies()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-showQuickReplies)

Shows the greeting buttons again while preserving conversation history.

~~~js
await window.CABAI.showQuickReplies()
~~~

### [`searchFaq(query)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-searchFaq)

Returns up to five published FAQ matches. Search ignores accents and uses no AI replies.

~~~js
await window.CABAI.searchFaq('livrare')
~~~

### [`showFaq(query)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-showFaq)

Shows matching questions inside chat. The visitor chooses an answer.

~~~js
await window.CABAI.showFaq('livrare')
~~~

### [`getContacts()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-getContacts)

Returns only active, published phone, email and WhatsApp channels.

~~~js
await window.CABAI.getContacts()
~~~

### [`showContact(channel)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-showContact)

Shows the phone, whatsapp or email button in chat. The visitor chooses whether to proceed.

~~~js
await window.CABAI.showContact('phone')
~~~

### [`getMap()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-getMap)

Reads the label and public map URL configured in Studio.

~~~js
await window.CABAI.getMap()
~~~

### [`showMap()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-showMap)

Shows the map or directions link in the conversation.

~~~js
await window.CABAI.showMap()
~~~

### [`requestCallback()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-requestCallback)

Opens the callback form in chat. The visitor must submit it.

~~~js
await window.CABAI.requestCallback()
~~~

### [`getServices()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-getServices)

Returns the visible published services without internal instructions.

~~~js
await window.CABAI.getServices()
~~~

### [`showServices()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-showServices)

Opens chat with the published, expandable service list.

~~~js
await window.CABAI.showServices()
~~~

### [`getEstimateServices()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-getEstimateServices)

Returns IDs, names and units for eligible services. Pass an ID to estimateService.

~~~js
await window.CABAI.getEstimateServices()
~~~

### [`estimateService(serviceId, quantity)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-estimateService)

Calculates the published rate. Divide totalMinor by 10 raised to fractionDigits. minimum indicates a starting price.

~~~js
await window.CABAI.estimateService('ID_SERVICIU', 2)
~~~

### [`searchProducts(query)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-searchProducts)

Reads products from the active catalog. Omit the query to list products within Studio stock and count limits.

~~~js
await window.CABAI.searchProducts('USB-C')
~~~

### [`showProducts(query)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-showProducts)

Shows product cards in chat. Omit the query for an overview including the catalog link when configured.

~~~js
await window.CABAI.showProducts('USB-C')
~~~

### [`recommendProducts(budget, currency, query)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-recommendProducts)

Looks up in-stock items at or below the budget in the specified currency. Search text is optional.

~~~js
await window.CABAI.recommendProducts(150, 'RON', 'cablu')
~~~

### [`showRecommendations(budget, currency, query)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-showRecommendations)

Displays recommendations in chat. Supply the budget in major currency units such as 150 RON.

~~~js
await window.CABAI.showRecommendations(150, 'RON')
~~~

### [`compareProducts(first, second)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-compareProducts)

Returns the pair or possible variant groups. Respects price and description settings without inserting cards in chat.

~~~js
await window.CABAI.compareProducts('SKU-1', 'SKU-2')
~~~

### [`checkStock(query)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-checkStock)

Searches by SKU or name. Check available on each result. An empty list does not prove that an item is sold out.

~~~js
await window.CABAI.checkStock('SKU-42')
~~~

### [`showStock(query)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-showStock)

Shows matching variants and their reported availability in chat.

~~~js
await window.CABAI.showStock('SKU-42')
~~~

### [`startCart(query, quantity)`](https://ai.cab-it.ro/en/docs/sdk-map#fn-startCart)

Starts a cart selection. Visitors confirm the variant in chat or follow the store link. Default quantity is 1.

~~~js
await window.CABAI.startCart('SKU-42', 1)
~~~

### [`getBookingOptions()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-getBookingOptions)

Reads active booking operations and their public labels without booking records.

~~~js
await window.CABAI.getBookingOptions()
~~~

### [`showAvailability()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-showAvailability)

Starts the availability flow in chat through the site booking integration.

~~~js
await window.CABAI.showAvailability()
~~~

### [`startBooking()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-startBooking)

Starts a booking. The visitor chooses and confirms the details.

~~~js
await window.CABAI.startBooking()
~~~

### [`startReschedule()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-startReschedule)

Starts CRM booking identification, preserving identity checks and confirmation.

~~~js
await window.CABAI.startReschedule()
~~~

### [`startCancellation()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-startCancellation)

Starts the cancellation steps. Calling it alone does not cancel a booking.

~~~js
await window.CABAI.startCancellation()
~~~

### [`startOrderStatus()`](https://ai.cab-it.ro/en/docs/sdk-map#fn-startOrderStatus)

Prefills an order question in signed chat. The customer sends it and identifies themselves in the conversation.

~~~js
await window.CABAI.startOrderStatus()
~~~

[↑ Back to the map](#sdk-map)

</details>

<!-- SDK:END -->

## Keep up with the SDK

Use [Releases](https://github.com/CAB-IT-EXPERT/cabai-js/releases) for versioned downloads and [the changelog](CHANGELOG.md) for what changed. Run `npm test` to verify the local examples. The [Wiki](https://github.com/CAB-IT-EXPERT/cabai-js/wiki) covers setup, access and upgrades.

**Need help?** [Visit CAB AI](https://ai.cab-it.ro/en) · [Read the documentation](https://ai.cab-it.ro/en/docs) · [Contact CAB IT Expert](https://ai.cab-it.ro/en/contact). Keep credentials, private customer data and production logs out of public issues.

<p align="center"><sub>Built by <a href="https://cab-it.ro">CAB IT Expert</a> · Romania</sub></p>
