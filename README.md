<p align="center"><a href="https://ai.cab-it.ro/en"><img src="assets/symbol.png" width="86" alt="CAB AI"></a></p>

<h1 align="center">CAB AI · JavaScript SDK</h1>
<p align="center"><strong>Help a shopper find the right pair of headphones. Move a salon visit before the next call.</strong><br>
Bring your catalog, booking calendar and customer support into the conversation.</p>

<p align="center"><a href="https://github.com/CAB-IT-EXPERT/cabai-js/archive/refs/heads/main.zip"><strong>Download SDK (.zip)</strong></a> &nbsp; · &nbsp; <a href="https://raw.githubusercontent.com/CAB-IT-EXPERT/cabai-js/main/cab-ai-client.cjs">Node.js file</a> &nbsp; · &nbsp; <a href="#examples">Examples</a> &nbsp; · &nbsp; <a href="https://github.com/CAB-IT-EXPERT/cabai-js/wiki">Wiki</a> &nbsp; · &nbsp; <a href="README.ro.md">Română</a></p>

![From a budget to a basket, then a confirmed appointment change in the local demo](assets/tour.gif)

<p align="center"><sub>Two interactive examples · Local sample data · No sign-up, AI usage or payments in the demo</sub></p>

## Try it in a minute

Download the ZIP and open a terminal in the extracted folder. With **Node.js 24** installed, run the following command. No dependencies to install.

~~~sh
npm start
~~~

Open the address printed in the terminal. Choose **Shop** and ask for headphones under 100 RON. Only one pair is both available and within budget. Add it to the cart. Switch to **Appointments**, choose 10:00 and move the visit to 11:30. Open the time picker again to see the released slot.

[Static shopping preview](assets/cart.png) · [Static booking preview](assets/moved.png) · [How the demo works](https://github.com/CAB-IT-EXPERT/cabai-js/wiki/Quickstart)

## Pick your starting point

| Your goal | Download or open | What you need |
| --- | --- | --- |
| Add a conversation to a website | [Browser loader](browser/widget.js) · [Installation](https://ai.cab-it.ro/en/integrations) | A published assistant and an approved domain |
| Connect your application | [Node.js SDK](cab-ai-client.cjs) · [Server guide](https://github.com/CAB-IT-EXPERT/cabai-js/wiki/Node) | A scoped server credential |
| Explore the interface | [Browser and Node.js reference](docs/SDK.md) · [Harta SDK](docs/SDK.ro.md) | 49 browser methods and 116 server methods in this edition |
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

## From demo to your website

Publish your assistant in CAB AI Studio and authorize the domain. Under **Installation and code**, copy the complete snippet and insert it once on your page. Keep any revision and signed session attributes. The hosted loader follows the current release. The copy in this repository records the loader when this SDK was packaged.

~~~js
function ready() {
  document.querySelector('#help').onclick = () => window.CABAI.open()
}
if (window.CABAI) ready()
else window.addEventListener('cabai:ready', ready, { once: true })
~~~

Add a button with `id="help"` before this script. Only use public settings in the browser. Enable optional functions in Studio and publish the assistant. For private data, verify the visitor on your server first.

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

## Keep up with the SDK

Use [Releases](https://github.com/CAB-IT-EXPERT/cabai-js/releases) for versioned downloads and [the changelog](CHANGELOG.md) for what changed. Run `npm test` to verify the local examples. The [Wiki](https://github.com/CAB-IT-EXPERT/cabai-js/wiki) covers setup, access and upgrades.

**Need help?** [Visit CAB AI](https://ai.cab-it.ro/en) · [Read the documentation](https://ai.cab-it.ro/en/docs) · [Contact CAB IT Expert](https://ai.cab-it.ro/en/contact). Keep credentials, private customer data and production logs out of public issues.

<p align="center"><sub>Built by <a href="https://cab-it.ro">CAB IT Expert</a> · Romania</sub></p>
