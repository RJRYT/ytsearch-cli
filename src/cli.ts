#!/usr/bin/env node
import { Command } from "commander";
import figlet from "figlet";
import updateNotifier from "update-notifier";
import { Formatter } from "./utils/formatter";
import { searchCommand } from "./commands/search";
import { detailsCommand } from "./commands/details";
import { playlistCommand } from "./commands/playlist";
import { channelCommand } from "./commands/channel";
import { InteractiveCLI } from "./interactive";

const packageJson = require("../package.json");
const jsonOutput = process.argv.some(
  (argument) => argument === "--json" || argument === "-j"
);

// Keep JSON output machine-readable: no update notification or branding.
if (!jsonOutput) {
  updateNotifier({ pkg: packageJson }).notify();
}

const program = new Command();

// CLI header is only intended for human-readable output.
if (!jsonOutput) {
  console.log(figlet.textSync("YTSearch CLI", { horizontalLayout: "full" }));
  console.log(Formatter.createBrand());
}

program
  .name("ytsearch")
  .description("A beautiful command-line interface for YouTube search")
  .version(packageJson.version);

// Global options
program
  .option("-l, --limit <number>", "limit number of results (default: 10)", "10")
  .option(
    "-s, --sort <type>",
    "sort by: relevance, upload_date, view_count, rating",
    "relevance"
  )
  .option(
    "-m, --mode <type>",
    "display mode: default, compact, online, detailed",
    "default"
  )
  .option(
    "--language, --hl <code>",
    "language code for localized results (hl)"
  )
  .option(
    "--region, --gl <code>",
    "region code for region-specific results (gl)"
  )
  .option("-j, --json", "output raw JSON instead of formatted display", false)
  .option("--all", "fetch and display all available pages")
  .option("--pages <number>", "fetch up to this many pages", (value) =>
    parsePositiveInteger(value)
  )
  .option("--page <number>", "fetch and display only this page", (value) =>
    parsePositiveInteger(value)
  )
  .option("-w, --watch", "start interactive watch mode", false);

function parsePositiveInteger(value: string): number {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error("Expected a positive integer.");
  }
  return parsed;
}

// Video search command
program
  .command("video <query>")
  .description("search for YouTube videos")
  .action(async (query: string) => {
    await searchCommand(query, "video", program.opts());
  });

// Channel search command
program
  .command("channel <query>")
  .description("search for YouTube channels")
  .action(async (query: string) => {
    await searchCommand(query, "channel", program.opts());
  });

// Playlist search command
program
  .command("playlist <query>")
  .description("search for YouTube playlists")
  .action(async (query: string) => {
    await searchCommand(query, "playlist", program.opts());
  });

// Movie search command
program
  .command("movie <query>")
  .description("search for YouTube movies")
  .action(async (query: string) => {
    await searchCommand(query, "movie", program.opts());
  });

// Live search command
program
  .command("live <query>")
  .description("search for YouTube livestreams")
  .action(async (query: string) => {
    await searchCommand(query, "live", program.opts());
  });

// Video details command
program
  .command("details <videoId>")
  .description("get detailed information about a specific video")
  .action(async (videoId: string) => {
    await detailsCommand(videoId, program.opts());
  });

// Playlist videos command
program
  .command("playlist-videos <playlistId>")
  .description("get videos from a playlist with pagination")
  .action(async (playlistId: string) => {
    await playlistCommand(playlistId, program.opts());
  });

program
  .command("channel-details <channel>")
  .description("get metadata and statistics for a YouTube channel")
  .action(async (channel: string) => {
    await channelCommand(channel, "details", program.opts());
  });

program
  .command("channel-about <channel>")
  .description("get About page details for a YouTube channel")
  .action(async (channel: string) => {
    await channelCommand(channel, "about", program.opts());
  });

program
  .command("channel-videos <channel>")
  .description("list videos from a YouTube channel")
  .action(async (channel: string) => {
    await channelCommand(channel, "videos", program.opts());
  });

program
  .command("channel-playlists <channel>")
  .description("list playlists from a YouTube channel")
  .action(async (channel: string) => {
    await channelCommand(channel, "playlists", program.opts());
  });

// Default search command (search all types)
program
  .command("search <query>")
  .description("search across all YouTube content types")
  .action(async (query: string) => {
    await searchCommand(query, "any", program.opts());
  });

// Interactive mode
if (process.argv.includes("--watch") || process.argv.includes("-w")) {
  const interactive = new InteractiveCLI();
  interactive.start();
} else {
  // Error handling
  program.configureOutput({
    writeErr: (str) => process.stderr.write(Formatter.formatError(str)),
  });

  program.parse();
}
