import ora from "ora";
import { searchYouTube, SearchType, SearchResult } from "ytsearch.js";
import { Formatter } from "../utils/formatter";
import { GlobalOptions } from "../types";
import { fetchPages, getPaginationMode } from "../utils/pagination";

export async function searchCommand(
  query: string,
  type?: SearchType,
  options: GlobalOptions = {}
): Promise<void> {
  const spinner = ora("Searching YouTube...").start();

  try {
    const paginationMode = getPaginationMode(options);
    const searchOptions = {
      type: type,
      limit: parseInt(options.limit?.toString() || "10"),
      sort: options.sort || "relevance",
      language: options.language,
      region: options.region,
    };

    const results = await searchYouTube(query, searchOptions);
    spinner.stop();

    const pages = await fetchPages(results, paginationMode);

    if (options.json) {
      const multiPageRequest =
        paginationMode.type === "all" || paginationMode.type === "pages";
      console.log(
        JSON.stringify(
          multiPageRequest ? pages : pages[0] ?? null,
          null,
          2
        )
      );
      return;
    }

    console.log(Formatter.createHeader(`Search Results for "${query}"`));
    if (pages.length === 0) {
      console.log(Formatter.formatWarning("No results found on that page."));
      return;
    }

    pages.forEach((currentPage: SearchResult, index) => {
      const totalResults =
        currentPage.channels.length +
        currentPage.playlists.length +
        currentPage.videos.length +
        currentPage.movies.length +
        currentPage.lives.length;

      if(totalResults === 0) {
        console.log(Formatter.formatWarning("No results found."));
        return;
      }

      const displayedPage =
        paginationMode.type === "page" ? paginationMode.number : index + 1;
      console.log(Formatter.createHeader(`Page ${displayedPage}`));

      if (type && type !== "any") {
        console.log(
          Formatter.formatSuccess(`Found ${totalResults} ${type}(s)`)
        );
      } else {
        console.log(Formatter.formatSuccess(`Found ${totalResults} result(s)`));
      }

      console.log(Formatter.formatResults(currentPage, options.mode));
    });
  } catch (error: any) {
    spinner.stop();

    if (error.name === "YtSearchError") {
      console.log(Formatter.formatError(`${error.code}: ${error.message}`));
    } else {
      console.log(Formatter.formatError(`Unexpected error: ${error.message}`));
    }

    process.exit(1);
  }
}
