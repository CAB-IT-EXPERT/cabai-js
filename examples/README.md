# Examples

Start with the [local demo](demo). Run `npm start` at the repository root and use the address in the terminal. Both tabs use the real SDK's in-memory adapters and scripted prompts. No customer data or model calls are involved. Reset clears both examples. Open one tab at a time because they share a local process.

| Local examples | Run from the repository root |
| --- | --- |
| [Interactive shop and salon](demo) | `npm start` |
| [Budget and stock](shop/index.cjs) | `node examples/shop/index.cjs` |
| [Book and reschedule](bookings/index.cjs) | `node examples/bookings/index.cjs` |
| [Automated checks](../tests) | `npm test` |

## Connected examples

You need your own CAB AI installation to use these on a site.

- **[Vanilla JS](vanilla)** · Copy both files into an authorized test domain. Replace both ID placeholders, preserve Studio session attributes and serve chat.js at /chat.js. After the widget signals readiness, use **Open chat**.
- **[Node.js](node/check.cjs)** · Provide `CAB_CLIENT_API_TOKEN` to the server process. Run `node examples/node/check.cjs`. This reads the scopes of the credential.
- **[WordPress](wordpress/cabai.php)** · Copy the PHP file into `wp-content/plugins/cabai/cabai.php` and define `CABAI_PUBLIC_ASSISTANT` in `wp-config.php` with the public assistant ID. Activate the plugin in a test site. Your theme must call `wp_footer()`.
- **[Shopify Beta](shopify/widget.liquid)** · In a theme copy, substitute your public assistant ID and paste the block before the closing body tag in `theme.liquid`. Preview a product page. Map its ID to your catalog.

The WordPress and Shopify snippets target simple public assistants. Use the complete Studio snippet for a signed session, multiple assistants or pinned revisions. Never embed a private API token. [Detailed guide](https://github.com/CAB-IT-EXPERT/cabai-js/wiki/Storefronts).
