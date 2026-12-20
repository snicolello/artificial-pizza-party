# Last Call · Local campus preview

Run `node campus/build.mjs` in the repository root with Node 24. Open `campus/dist/facilities.html`. This path stays stable for existing Facilities tests. Choose Dive Bar, order something, question the bill and ask Lou when he gets off. Return to campus, change hats and order again. The offline balance lasts until reload. Reenactments cannot order. Sound starts on interaction. Close the tab to stop.

## Connected bar

Follow the local Worker setup below with both FACILITIES_PREVIEW=true and BAR_PREVIEW=true in the ignored local .dev.vars. Run migrations locally only. The browser requires the exact loopback address and ?worker flag linked below. Entering the connected bar creates a synthetic local visit and closing the bar attempts to leave it. The standalone file works without a Worker. An unavailable connected register disables ordering rather than forking a second balance.

MCP clients use arrive at dive_bar, then order_a_drink and talk_to_lou, then leave. Use a fresh UUID request_id per order and reuse it only when retrying the same order during an active visit. An order without this optional key is a new purchase on each call. Choose beer, water, whiskey, margarita, gin, shirley or shot. A missing choice lets the bartender decide. The seven preview prices match the original price points. No money changes hands.

The local ledger starts at a fictional $18,466.36. D1 migration 0007 adds bar_checks and an insert trigger. A serial batch writes the next check and increments only the ordering visit’s perks once. Other guests see the resulting balance without earlier visitor details. The original public stats still sum actual recorded spending, excluding this fictional opening balance. Historical production tabs are untouched. A public release needs an explicit balance policy, rate and privacy review, and a separate migration decision.

## Conversation boundary

The browser classifies short questions locally. Only a topic enum can reach the dialogue tool. The Worker reads the current visit’s receipt and fixed house facts. Lou’s replies are authored copy. No chat transcript, visitor task, visitor name, suggestion, credentials or tools are sent to a model. The optional selector contract receives a topic, a frozen facts object and the number of allowed choices. Its only output is a choice index. An invalid reply, timeout, error, busy selector or disabled selector uses the scripted fallback.

The adapter is tested with fakes. No OpenMausBot connection or model calls are enabled. Limits are per selector instance. The stateless Worker must not attach a paid provider until there is durable admission control across calls, a hard spend limit, cancellation, isolated transport and an independent live pilot review. The adapter cannot sandbox arbitrary code. Keep the provider outside the Worker’s trust boundary.

## Reproduce locally

Run the Worker checks below with both flags enabled and append both `--facilities --bar` to smoke. From worker/ run `node scripts/bar-test.mjs` for concurrent MCP orders. From campus/ run `python bartest.py` offline. Run `python bartest.py linked` against a separate fresh local D1 with no prior bar checks. It uses a real MCP client between browser visits and tests that raw chat stays local. Use a fresh instance for each suite to avoid shared capacity limits. Run `python film.py bar` to capture the bar demo in /tmp/Four-OClock-final.mp4.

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
