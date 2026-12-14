# Campbell Roofing — website design concept

**This is a design concept, not the official Campbell Roofing website.** It was prepared with AI assistance as a redesign idea. Nothing on it is connected to Campbell Roofing's systems: the booking, callback and quote forms do not send anything.

To reach Campbell Roofing, call **719-573-9395** or visit their official website.

## What's here

- A multi-page site focused on homeowners after a storm: big text, a text-size control, Storm Mode, and a three-step booking demo.
- Roofing, shingle options, gutters, insurance help, storm help, FAQ, reviews, financing, contact, and a service-area map.
- Built to Campbell Roofing's brand guidelines (colors and type; Montserrat stands in for Gotham and for the RTCO Preizton headline face).

## Quote email workflow (proposal)

`quote-workflow.html` shows how the free satellite inspection could turn into a quote email faster:

1. The homeowner's request arrives through a small private server (for example a Cloudflare Worker) that holds every key. An automatic "we have your request" email goes out.
2. A team member measures the roof in their satellite tool and enters the size and price options on one review screen.
3. Claude (Claude Opus 5.5, `claude-opus-5-5`, through Anthropic's API) drafts the email from the request, the numbers and an optional personal note, and saves it to that team member's Gmail Drafts through the Gmail API.
4. The team member reads it, edits if needed, and sends it. Nothing is sent automatically, and prices only ever come from what the team enters.

The visit link in the email points to a Google Calendar appointment schedule. The demo page fills in a fixed template; it does not call Claude.

## Next version

- **Drone videos:** they play through the marketing agency's player for now. A finished site should host the original video files with a custom Campbell-branded player: silent looping previews on the cards, captions, and no third-party player.

## Sources

- Wording, photos and logos come from Campbell Roofing's public website.
- The Google rating and review count were read from Google Maps on December 14, 2026.
- Map data © OpenStreetMap contributors.

## Editing

Page bodies live in `_src/pages/`. Shared header, footer and menus are in `_src/build.py`. Run `python3 _src/build.py` to regenerate the pages.
