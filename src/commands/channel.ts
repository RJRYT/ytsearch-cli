import ora from "ora";
import Table from "cli-table3";
import chalk from "chalk";
import {
  ChannelAboutResult,
  ChannelDetailsOptions,
  ChannelDetailsResult,
  ChannelPlaylist,
  ChannelVideo,
  getChannelAbout,
  getChannelDetails,
  getChannelPlaylists,
  getChannelVideos,
  YtSearchError,
} from "ytsearch.js";
import { GlobalOptions } from "../types";
import { Formatter } from "../utils/formatter";

export type ChannelAction = "details" | "about" | "videos" | "playlists";
type ChannelData =
  | ChannelDetailsResult
  | ChannelAboutResult
  | ChannelVideo[]
  | ChannelPlaylist[];

const tableChars = {
  top: "─",
  "top-mid": "┬",
  "top-left": "┌",
  "top-right": "┐",
  bottom: "─",
  "bottom-mid": "┴",
  "bottom-left": "└",
  "bottom-right": "┘",
  left: "│",
  "left-mid": "├",
  mid: "─",
  "mid-mid": "┼",
  right: "│",
  "right-mid": "┤",
  middle: "│",
};

export async function fetchChannelData(
  channel: string,
  action: ChannelAction,
  options: ChannelDetailsOptions = {}
): Promise<ChannelData> {
  switch (action) {
    case "details":
      return getChannelDetails(channel, options);
    case "about":
      return getChannelAbout(channel, options);
    case "videos":
      return getChannelVideos(channel, options);
    case "playlists":
      return getChannelPlaylists(channel, options);
  }
}

export function formatChannelData(
  action: ChannelAction,
  data: ChannelData
): string {
  if (action === "videos") {
    const table = new Table({
      head: ["#", "Title", "Duration", "Views", "Published"],
      chars: tableChars,
      style: { head: [], border: [] },
      colWidths: [5, 42, 12, 14, 18],
      wordWrap: true,
    });
    (data as ChannelVideo[]).forEach((video, index) => {
      table.push([
        chalk.yellow(index + 1),
        chalk.white(video.title),
        chalk.green(video.duration || "LIVE"),
        chalk.magenta(video.views || "N/A"),
        chalk.gray(video.publishedTime || "N/A"),
      ]);
    });
    return table.toString();
  }

  if (action === "playlists") {
    const table = new Table({
      head: ["#", "Title", "Videos", "URL"],
      chars: tableChars,
      style: { head: [], border: [] },
      colWidths: [5, 40, 12, 35],
      wordWrap: true,
    });
    (data as ChannelPlaylist[]).forEach((playlist, index) => {
      table.push([
        chalk.yellow(index + 1),
        chalk.white(playlist.title),
        chalk.green(playlist.videoCount || "N/A"),
        chalk.underline.blue(playlist.url),
      ]);
    });
    return table.toString();
  }

  const table = new Table({
    chars: tableChars,
    style: { head: [], border: [] },
    colWidths: [22, 58],
    wordWrap: true,
  });

  if (action === "details") {
    const details = data as ChannelDetailsResult;
    const fields: Array<[string, string]> = [
      ["Channel ID", details.id],
      ["Title", details.title],
      ["Custom URL", details.customUrl],
      ["Subscribers", details.subscriberCount],
      ["Videos", details.videoCount],
      ["Views", details.viewCount],
      ["Joined", details.joinedDate],
      ["Country", details.country],
      ["Verified", details.verified ? "Yes" : "No"],
      ["Artist", details.isArtist ? "Yes" : "No"],
      ["Description", details.description],
      ["Channel URL", details.url],
      ["Avatar", details.avatar],
      ["Banner", details.banner],
      ["Thumbnails", details.thumbnails.map((thumbnail) => thumbnail.url).join("\n")],
      ["Keywords", details.keywords.join(", ")],
    ];
    fields.forEach(([label, value]) => {
      if (value) table.push([chalk.bold.yellow(label), chalk.white(value)]);
    });
  } else {
    const about = data as ChannelAboutResult;
    const fields: Array<[string, string]> = [
      ["Channel ID", about.id],
      ["Subscribers", about.subscriberCount],
      ["Videos", about.videoCount],
      ["Views", about.viewCount],
      ["Joined", about.joinedDate],
      ["Country", about.country],
      ["Description", about.description],
      ["Channel URL", about.url],
    ];
    fields.forEach(([label, value]) => {
      if (value) table.push([chalk.bold.yellow(label), chalk.white(value)]);
    });
    if (about.links.length > 0) {
      table.push([
        chalk.bold.yellow("Links"),
        about.links.map((link) => `${link.title}: ${link.url}`).join("\n"),
      ]);
    }
  }

  return table.toString();
}

export async function channelCommand(
  channel: string,
  action: ChannelAction,
  options: GlobalOptions = {}
): Promise<void> {
  const actionLabels: Record<ChannelAction, string> = {
    details: "channel details",
    about: "channel About page",
    videos: "channel videos",
    playlists: "channel playlists",
  };
  const spinner = ora(`Fetching ${actionLabels[action]}...`).start();

  try {
    const data = await fetchChannelData(channel, action, {
      language: options.language,
      region: options.region,
    });
    spinner.stop();

    if (options.json) {
      console.log(JSON.stringify(data, null, 2));
      return;
    }

    console.log(Formatter.createHeader(`${actionLabels[action]}: ${channel}`));
    if (Array.isArray(data) && data.length === 0) {
      console.log(Formatter.formatWarning("No results found."));
      return;
    }
    console.log(formatChannelData(action, data));
  } catch (error: unknown) {
    spinner.stop();

    if (error instanceof YtSearchError) {
      console.log(Formatter.formatError(`${error.code}: ${error.message}`));
    } else if (error instanceof Error) {
      console.log(Formatter.formatError(`Unexpected error: ${error.message}`));
    } else {
      console.log(
        Formatter.formatError(
          "Unexpected error while fetching channel data."
        )
      );
    }
    process.exitCode = 1;
  }
}
