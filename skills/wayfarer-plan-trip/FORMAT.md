# Note format read by Wayfarer

The following is the default flat format. An optional parent route is available
only when **Trip overview heading level** is enabled. For example, use `##`
stages with their own pins and `###` daily plans, with the day setting at `###`.
Parent pins belong only to the overview, and are not automatically repeated in
days. Existing date, range, stop, time and transport formats apply at both
levels. Overview connections cross stages without assuming a departure date;
normal daily connections remain within each day. See the complete example and
scope rules in [Trip overview](../../docs/trip-overview.md).

```markdown
# Japan, autumn 2026

Before the trip: from Haneda take the Keikyu line straight to Asakusa.

## To do

- [ ] Ryokan at Yumoto, 9/17. The only night with no bed
- [ ] Sumo September tournament tickets, if you want to go
- [ ] Switch 9/22 to Karuizawa? Decide on the 9/14 forecast

## 2026-09-16 Wed Nikko town

Limited Express Revaty Kegon 47 at 19:19.

- [Tobu-Nikko Station](geo:36.7476,139.6189)
- 🏨 [Nikko Station Hotel Classic](geo:36.7469,139.6215)

## 2026-09-17 Thu Up to Senjogahara, sleep at Yumoto

1. 07:53 🚌 [Yudaki Falls](geo:36.7959,139.4285)
2. 🚶 [Akanuma](geo:36.7710,139.4558) boardwalk across the marsh
    Boardwalk sometimes closed after rain, check the park site
3. 12:52 🚌 [Chuzenji Lake](geo:36.7368,139.4769)
4. [Kegon Falls](geo:36.7380,139.5020) last elevator 17:00
5. back to ♨️ [Yumoto Onsen](geo:36.8068,139.4231)

## 2026-09-19 ~ 2026-09-26 Tokyo

Not planned day by day yet. Staying in the city over the long weekend.

- [Nezu Shrine](geo:35.7203,139.7610) festival from 9/26

## 2026-09-27 Sun Fukuoka

- [Nezu Shrine](geo:35.7203,139.7610) morning procession
- afternoon [Haneda](geo:35.5494,139.7798) flight to [Fukuoka Airport](geo:33.5859,130.4507)
- 🍢 [Nakasu food stalls](geo:33.5930,130.4062) lively only after ten ![[nakasu.jpg]]
- Coordinates not looked up yet, so the full link: https://www.google.com/maps/place/Senkoji+Temple/@34.4090,133.2050,17z
```

| Element | How the plugin reads it |
|---|---|
| `## 2026-09-17 Thu Theme` | A day. One heading per day, the full `YYYY-MM-DD` first, then anything. Only a full date counts as a date; a heading without one is a day with no weekday or hours checks. Level is a setting (default `##`). |
| `## To do` or any heading without a date | Once the note has dated headings, an undated section is not a day: its links stay in the text and do not appear on the map, wherever it sits in the note. Text before the first heading is treated the same way. The to-do checklist goes at the top, above the days, because that is what gets read first. |
| `## 2026-09-19 ~ 2026-09-26 Tokyo` | A range: several days kept as one block, for a stretch not yet planned day by day. Two full dates joined by `~`, `～`, `-`, `to` or `到`. One chip (`9/19~9/26`), no weekday checks. Split it into day headings once the days are decided. |
| `[Name](geo:lat,lng)` | A coordinate-only stop. Same format as the Map View plugin. |
| `[Name](geo:lat,lng) [🗺️](URL)` | One stop with its original Google source. The helper immediately follows the geo link on the same line (optional `%%wf` facts go before it). **Google Maps link label** controls new imports; preserve an existing note's labels. Legacy `([Google Maps](URL))` and one-sided outer parentheses remain readable. Prose, newlines and intervening links separate independent links; a Google stop with its own saved coordinate metadata remains independent without an explicit outer wrapper. Produced by **Convert Google links to geo links**, off by default; recognized regardless of that setting. |
| `[Name](Google Maps URL)` with saved coordinate metadata | An imported stop whose name still opens the original Google Maps place. The plugin writes the coordinate metadata during conversion. |
| `07:53` at line start | The stop's time, local time at that place. |
| Transport emoji before the link | How you get there: 🚶 walk, 🚲 bike, 🚗 car, 🚕 taxi, 🚌 bus, 🚆 🚄 🚃 train, 🚇 metro, 🚊 tram, ⛴️ boat, ✈️ flight. Words are not read. Picking a transport on a desktop timeline arrow or via **Change transport** in a stop’s details writes this emoji before the link (replacing the one there). It is the only place the transport lives. A leg runs from the previous stop of the same day, so the first stop of a day has none and nothing is drawn between days. |
| Indented lines under a stop | The stop's notes, shown verbatim on its card and popup. No format inside them is interpreted: a `geo:` link there is text, not another stop. |
| `- [ ] 07:53 [Name](geo:…)` | A task line is a stop like any other; the box is not shown in the note text. |
| `%% … %%` | An Obsidian comment. Links inside it are not stops. |
| Category emoji before the link | The pin's icon, written before or after the transport emoji. Otherwise from the Google type or the name. Airports are 🛬 and ports ⚓ so they never read as a flight or boat leg. |
| Rest of the line | Shown as the remark in the stop's card. |
| `![[img.jpg]]` or image URL on the line or the next | Photo in the card. |
| `%%wf:{…}%%` after a link | Plugin metadata: Google details (rating, hours, address, photo, UTC offset) and the last routed leg. Includes coordinates for imported Google Maps links. Written by the plugin, never by hand. Leave it as is. |
| Full Google Maps URL | Converted to a stop when pasted or via the convert command; the original URL stays clickable. Short `maps.app.goo.gl` links can be expanded on desktop and mobile; use the full place URL when expansion is unavailable. |

## Choosing links for import

When the user wants Google links for later conversion, retain verified copied Share links or full URLs from the actual place listing. Do not synthesize short links, place IDs or CID URLs. A generic name search is not proof of a specific place. If no link can be verified, leave a plain-text item to confirm; use `Insert Google link` only as an explicit draft/template placeholder.

A coordinate-bearing URL can convert without a Google key. A supported place ID or a place-name lookup without coordinates may require a Places API key. Short links are expanded first. A standalone `maps?cid=...` link with only a numeric CID is currently unresolved even when a key is available. A CID URL can still serve as the original companion beside an already verified `geo:` pin. Successful browser opening is not proof of successful import.

Preserve existing geo/source pairs. Never claim that every copied Google URL converts without a key or that a whole imported Markdown file is automatically converted on opening; use the conversion command when needed. For a plain AI chat, provide SKILL.md with this format reference; local relative references are not automatically attached.

**Store metadata in notes** defaults to on. When off, new imports use geo/source pairs;
Google details and routes are kept only for the plugin session. The note remains the
source for coordinates, names, times, transport and prose. Existing `%%wf` comments
are still read and are not rewritten or removed automatically. Session-only facts
appear on the map, not as new inline metadata chips. Restarting loses those facts;
request details again when online. Do not add substitute YAML or cache files.

Session-only does not mean continuously live. The details command can request
place facts again (subject to error backoff); routes and photos reuse session
caches. Redraws and reopening a note do not automatically refresh everything.
Existing saved comments may still contain older facts, and a new Google response
does not guarantee that venue information is current.
