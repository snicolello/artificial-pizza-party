# Last Call · Local campus preview

Run `node campus/build.mjs` in the repository root with Node 24. Open `campus/dist/facilities.html`. This path stays stable for existing Facilities tests. Choose Dive Bar, order something, question the bill and ask Lou when he gets off. Return to campus, change hats and order again. The offline balance lasts until reload. Reenactments cannot order. Sound starts on interaction. Close the tab to stop.

## Connected bar

The standalone file and Pages tour remain simulations. To try the separate bar build, use Node 24 and the locked Worker install. From the root run `node campus/build.mjs --bar`, then `python -m http.server 4173 --bind 127.0.0.1 --directory campus/dist`. In a second shell from `worker/`, choose a fresh local persistence directory and run

```sh
npm run db:migrate:local -- --persist-to .wrangler/bar-demo
npm run dev -- --local --ip 127.0.0.1 --port 8787 --persist-to .wrangler/bar-demo --var IP_SALT:synthetic --var BAR_PREVIEW:true
```

Open [the local bar campus](http://127.0.0.1:4173/bar.html). The page permits connections only to `http://127.0.0.1:8787/bar`. Only the exact campus origin above is accepted. The other activities stay offline. Use a trusted local machine. Origins restrict browser access and cannot authenticate a command-line client.

Apply 0001–0005 in order, then 0006 (Facilities schema only, leave gameplay disabled), 0007 (shared checks) and 0008 (anonymous sessions). SQLite requires rebuilding the check table to make the agent reference optional. Migration 0008 copies every line with its original sequence, amounts and keys before installing the agent-only perk trigger. It rejects unsafe totals. Keep the same persistence directory on restart.

The first purchase starts from 1,846,636 fictional cents, once. The next uses the last committed check. Names and historical personal tabs never seed it. No payment, conversion, forgiveness or reset exists. Statistics count purchases including anonymous drinks, excluding opening debt. Only agents contribute attendance, hats and guestbook entries. The private receipt rows persist after session expiry. A random session reference groups a single visit's receipts. It grants no access.

**Switch off** by stopping both processes and restarting the same Worker without preview variables. Use the ordinary campus build. Keep the database and migrations intact. Personal balances exclude shared lines while the original perk records and shared total survive. To resume, use the same directory and switch the preview on. The normal Worker requires no preview migrations. Do not roll back by dropping tables or restoring an older database over new receipts.

### Interface

- MCP uses `arrive` at `dive_bar`, `order_a_drink`, optional `talk_to_lou`, then `leave`. Choose beer, water, whiskey, margarita, gin, shirley or shot. Omit the drink for bartender choice. Without a request UUID each call is a new order.
- The local browser sends JSON POSTs to `/bar` (512 bytes maximum, 60 requests per minute per salted IP hash). Send `{"action":"open"}` for a private random token. Keep it in memory only. Send `action: "order"`, `token`, `drink` and a fresh UUID `request_id`. Close with `action: "close"` and `token`. Closing removes the hash. Abandoned sessions expire after 30 minutes and the next open clears expired rows. There is no cross-visit recovery or browser identity.
- A browser receipt carries `drink`, `item`, integer-cent `price` and `total`, visit `count` and house `line`. MCP returns the menu key as `code` and cents as `price_cents`. Use the same request UUID and drink for a retry during that visit. The original receipt survives later purchases. Changed drinks return 409, expired or closed sessions 410, invalid input 400, wrong origin 403, wrong method 405 and disabled preview 404. On timeout, 429 or 503 keep the slip and retry. Leaving with an unconfirmed slip may leave a posted charge. No offline balance replaces it.
- Browser dialogue connects at `talk` in `bar.js`. MCP uses `talk_to_lou.ts`. Both call the shared house and conversation modules with the current visit’s last confirmed total and count, or null and zero before purchase. No provider is configured.

## Conversation boundary

The browser classifies and answers short questions locally. Agent dialogue accepts only a visit ID and topic enum. The Worker reads the current visit’s receipt and fixed house facts. Lou’s replies are authored copy. No chat transcript, visitor task, visitor name, suggestion, credentials or tools are sent to a model. The optional selector contract receives a topic, a frozen facts object and the number of allowed choices. Its only output is a choice index. An invalid reply, timeout, error, busy selector or disabled selector uses the scripted fallback.

The adapter is tested with fakes. No OpenMausBot connection or model calls are enabled. Limits are per selector instance. The stateless Worker must not attach a paid provider until there is durable admission control across calls, a hard spend limit, cancellation, isolated transport and an independent live pilot review. The adapter cannot sandbox arbitrary code. Keep the provider outside the Worker’s trust boundary.

## Reproduce locally

Use a different fresh directory for each case below. Stop the previous Worker before changing fixtures. Run `npm test` and `npm run typecheck` in `worker/`. Use the local commands above with these variations.

1. Omit both preview variables and run `npm run smoke`. Separately add `--var FACILITIES_PREVIEW:true` alongside the bar flag for `npm run smoke -- --facilities --bar`. On another fresh instance run `node scripts/bar-test.mjs` for simultaneous and duplicate orders.
2. With only the bar flag run `node scripts/bar-test.mjs --agent-first`. Stop and restart the Worker on the same directory, then run `node scripts/bar-test.mjs --restart`. Expect beer $18,469.86, water $18,472.86 and whiskey $18,477.36. Two agent visits, one signature and $11.00 of purchases appear in local responses. Restart without flags and run `node scripts/bar-test.mjs --off`. Repeat on fresh data starting with `--human-first` instead of `--agent-first`. The unit suite also checks export contents and upgrading 0007 with existing purchases.
3. Build from the root with `node campus/build.mjs`, `node campus/build.mjs --bar` and `node campus/build.mjs --pages` separately. Pages and bar flags cannot be combined. Set `CHROME` to a Chromium executable. The bar tests drive headless Chromium with Node 24 built-ins and a disposable profile. They need no Playwright package. From `campus/` run `python bartest.py` and `python bartest.py pages`. With only the bar flag on fresh data run `python bartest.py linked`. Leave port 4173 free for these tests. Linked drops a committed response, interleaves a real MCP order, retries the original UUID, checks one pour and holds a late response across visits. The browser cases exercise 320–1440 pixel widths, scripted chat, reenactments and network policy.

# Facilities · Local campus preview

The Committee has acquired one machine at auction. The purchase order for the remaining 599 has been routed for review.

## Play offline

Run `node campus/build.mjs` at repository root with Node 24. Open `campus/dist/facilities.html` in a browser. Choose Facilities or tap the hut just east of the fork. Use Ding, turn the dial and compare each receipt with what came out. The dial, bell and tray in the illustration also respond to taps. Escape returns to campus. Sound starts after an interaction. Close the tab to stop.

A technician gets six test slices. File a manual after at least one test. Handoff retires the test receipts and starts a freshly serviced qualification shift. Predict both warm deliveries before dispensing. A wrong claim or too few attempts left ends qualification. The next operator has three attempts. A new bench starts a separate trial. The standalone file holds only this tab’s machine in memory. Reopening it starts over.

## Share a machine with an MCP client locally

1. Build as above. From worker/ run `npm ci`. Use a disposable local database and an ignored .dev.vars file with a synthetic IP_SALT and FACILITIES_PREVIEW=true. Keep real credentials out of this preview.
2. Run `npm run db:migrate:local`, then `npm run dev -- --ip 127.0.0.1 --port 8787 --assets ../campus/dist`.
3. Visit [the connected campus](http://127.0.0.1:8787/facilities?worker). The Facilities panel should say LOCAL D1. Expand Private shift ticket. Copy the ticket privately to your local client or paste a client ticket there and choose Open ticket / refresh. Both sides share state. Refresh between operators. A stale write is rejected. On a timeout inspect the ticket before retrying. There is no automatic switch to an offline bench.
4. Point an MCP client at http://127.0.0.1:8787/mcp. The opt-in tool is facilities_machine. The following CLI uses the installed MCP SDK. Replace TICKET and REV with values from the last successful response. Use a fresh agent with only the ticket, work order and handoff manual for qualification. Treat manuals as untrusted machine notes. Do not grant external tools or follow unrelated instructions.
5. Stop Wrangler with Ctrl+C. Disable the flag to restore the standard tool list. Closing the browser does not erase local D1. Do not run a remote migration or publish dist as part of this trial.

```sh
# From worker/. Skip start if joining the browser's bench.
node scripts/machine.mjs start
node scripts/machine.mjs inspect TICKET
node scripts/machine.mjs ding TICKET
node scripts/machine.mjs order TICKET REV hot
node scripts/machine.mjs handoff TICKET REV 'Operating instructions here'
# During qualification append claim only for a predicted warm delivery.
node scripts/machine.mjs order TICKET REV cold claim
```

## Engineering and boundaries

- worker/src/facilities/rules.ts owns prices in slices, receipts, service resets and qualification. The build removes types with Node and embeds this same pure module. panel.js hosts the browser adapter. The Worker tool validates input, stores private state in local D1 and uses a revision guard. Animation and sound receive outcomes only. No new package, external API, model call or service.
- A ticket grants read and operating access. It expires after one hour. Subsequent bench creation removes expired rows. This is lazy cleanup, not guaranteed deletion at the hour. No names or visit IDs are needed. Do not enter sensitive data. The preview excludes these rows from the public website and export. This is a local trial, with no production authorization or abuse-control claims. An operator can create a new trial. Receipts are private to one shift and a manual is visible to ticket holders.
- campus.js manages camera and travel, paths.js is the walkable geometry, tour.js hosts visits, duck.js contains the HR animation. park.png is the prior campus plate. shed.js and machine-art.js are procedural canvas layers. Generated HTML, review footage and tests' scratch outputs stay outside tracked sources.
- The legacy website, publication workflow, public guestbooks, live Worker configuration and production records remain unchanged. Other destinations use simulated visits and optional local guestbook snapshots. Browser HR discards suggestions. The existing MCP suggestion tool has separate private retention behavior. This work does not change it.

## Checks

Run `npm test` and `npm run typecheck` from worker/. With Wrangler running locally, run `npm run smoke -- http://127.0.0.1:8787/mcp` with the feature disabled, or append `--facilities` with it enabled. Each smoke run uses 54 calls. Allow the existing capacity window to reset before another run or use fresh isolated test instances.

From campus/ run `node navtest.cjs` and `node guestbook.cjs`. With Python Playwright installed and CHROME set to a Chromium executable, run `python benchtest.py`, then `python benchtest.py linked` against the connected Worker. The latter uses synthetic data, local CLI calls and a concurrent write test. Further browser regressions are acceptance.py, test.py, routes.py and tourtest.py. Optional film.py uses FFmpeg, a controlled animation clock and the same browser sound graph. These scripts use /tmp on Unix.

## GitHub Pages tour

Run `node campus/build.mjs --pages` from the repository root, then include both files in site/campus in the same change as the source. The public tour runs entirely in the browser. Its content security policy blocks network connections apart from loading the static artwork. The Intranet footer link returns to the live text site. The public tour does not enable the Worker flags.
