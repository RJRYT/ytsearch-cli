# YTSearch CLI — YouTube Search from the Terminal

> A command-line interface for YouTube search powered by [ytsearch.js](https://www.npmjs.com/package/ytsearch.js).

YTSearch CLI ([`ytsearch-cli`](https://www.npmjs.com/package/ytsearch-cli)) is the official command-line interface for [ytsearch.js](https://www.npmjs.com/package/ytsearch.js), a TypeScript and Node.js library for searching YouTube videos, channels, playlists, and retrieving video and playlist data.

Search YouTube directly from your terminal with formatted output, JSON support, detailed metadata, and an interactive search mode.

## Install YTSearch CLI

Install the YouTube search CLI globally with npm:

```bash
npm install -g ytsearch-cli
```

Run help:

```bash
ytsearch --help
```

---

## Features

- Search YouTube videos, channels, and playlists from the command line
- Retrieve YouTube video details, playlist videos, and channel data by ID or handle
- Localize supported search, playlist, and channel requests by language and region
- Choose rich table, compact, detailed, or link-friendly output
- Export search results as JSON for scripts and automation
- Use interactive watch mode for repeated searches
- Works with Node.js 14 and later

---

## YouTube Search CLI Usage

### Search YouTube Videos

```bash
ytsearch video "never gonna give you up"
```

### Search YouTube Channels

```bash
ytsearch channel "RickAstleyVEVO"
```

### Search YouTube Playlists

```bash
ytsearch playlist "Top Hits 2026"
```

### Get YouTube Video Details

```bash
ytsearch details <videoId>
```

### Get Videos from a YouTube Playlist

```bash
ytsearch playlist-videos <playlistId>
```

### Get YouTube Channel Data

The channel APIs accept a channel ID, `@handle`, custom URL, or full YouTube
channel URL:

```bash
ytsearch channel-details "@GoogleDevelopers"
ytsearch channel-about "@GoogleDevelopers"
ytsearch channel-videos "@GoogleDevelopers"
ytsearch channel-playlists "@GoogleDevelopers"
```

Quote `@handle` values in shells such as PowerShell, where an unquoted `@`
may be interpreted by the shell. Add `--json` to output the raw API result.

### Search All Types

```bash
ytsearch search "lofi hip hop"
```

---

## CLI Options

* `-l, --limit <n>` → Number of results (default: `10`)
* `-s, --sort <type>` → `relevance`, `upload_date`, `view_count`, `rating`
* `-m, --mode <type>` → `default`, `compact`, `online`, `detailed`
* `--language, --hl <code>` → Language for localized results
* `--region, --gl <code>` → Region for region-specific results
* `-j, --json` → Output raw JSON
* `--all` → Fetch and display every available search or playlist page
* `--pages <n>` → Fetch and display up to `n` pages, starting at page 1
* `--page <n>` → Fetch and display only page `n`
* `-w, --watch` → Interactive mode

`--all`, `--pages`, and `--page` are mutually exclusive. Search and playlist
commands display only the first page by default and do not prompt for more
input, so they can be used non-interactively. Pagination options also work
with `--json`; `--all` and `--pages` return an array of page results.

Examples:

```bash
ytsearch video "javascript tutorial" --pages 3
ytsearch playlist-videos PL4QNnZJr8sRPEJPqe7jZnsLPTBu1E3nIY --page 2
ytsearch search "lofi hip hop" --all --json
```

Example:

```bash
ytsearch video "javascript tutorial" -l 5 -m compact --hl en --gl US
```

Language and region options are used for search, playlist, and channel
requests supported by `ytsearch.js`. Video details do not currently accept
locale options in that library API.

---

## Display Modes

* **default** → Rich tables with info
* **compact** → Minimal quick view
* **online** → Clickable links
* **detailed** → Full metadata

---

## Interactive YouTube Search Mode

Run:

```bash
ytsearch --watch
```

Features:

* Arrow key navigation
* Continuous search
* Channel metadata, About details, videos, and playlists
* Live settings for result preferences, language, and region

---

## Tech Used

* [ytsearch.js](https://www.npmjs.com/package/ytsearch.js) – Core YouTube search and data library
* [commander](https://www.npmjs.com/package/commander) – CLI framework
* [inquirer](https://www.npmjs.com/package/inquirer) – Interactive prompts
* [chalk](https://www.npmjs.com/package/chalk) – Colors and styling
* [figlet](https://www.npmjs.com/package/figlet) – ASCII art banner
* [cli-table3](https://www.npmjs.com/package/cli-table3) – Pretty terminal tables
* [ora](https://www.npmjs.com/package/ora) – Loading spinners
* [update-notifier](https://www.npmjs.com/package/update-notifier) – Update notifications

---

## Related

**[ytsearch.js](https://www.npmjs.com/package/ytsearch.js)** is the core library powering YTSearch CLI. Use it directly in your Node.js or TypeScript projects when you need programmatic YouTube search and playlist data.

---

## License

MIT License © 2027
