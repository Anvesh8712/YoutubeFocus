# YouTube Focus

A lightweight Chrome extension that removes all YouTube Shorts content from every surface on YouTube.

## What it removes

- Shorts shelf on the home page, subscriptions feed, and trending
- Individual Short cards in search results
- The "Shorts" entry in the left sidebar and mini sidebar
- The "Shorts" filter chip in search
- The Shorts tab on channel pages
- The full-screen `/shorts/` player (redirects to home)

## How it works

Two layers run together:

1. **CSS** — injected at `document_start`, so Shorts elements are hidden before the page renders. No flash of content.
2. **MutationObserver** — watches for YouTube's dynamic content loads and physically removes Shorts nodes from the DOM the moment they appear, so there's no leftover whitespace or layout gaps.

## Installation

1. Download or clone this repo
2. Open Chrome and go to `chrome://extensions`
3. Enable **Developer mode** (toggle in the top right)
4. Click **Load unpacked**
5. Select the `YoutubeFocus` folder

That's it. No account, no permissions, no tracking.

## Compatibility

Built against Manifest V3. Tested on YouTube as of May 2026.
YouTube occasionally renames internal components — if Shorts reappear after a YouTube update, the selectors in `content.css` and `content.js` may need updating to match the new element names.
