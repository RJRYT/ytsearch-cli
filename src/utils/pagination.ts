import { GlobalOptions } from "../types";

export type PaginationMode =
  | { type: "single" }
  | { type: "all" }
  | { type: "pages"; count: number }
  | { type: "page"; number: number };

interface PageResult {
  metadata: { hasNextPage: boolean };
  nextPage: () => Promise<PageResult | null>;
}

export function getPaginationMode(options: GlobalOptions): PaginationMode {
  const selectedModes = [
    options.all === true,
    options.pages !== undefined,
    options.page !== undefined,
  ].filter(Boolean).length;

  if (selectedModes > 1) {
    throw new Error("Use only one of --all, --pages, or --page.");
  }
  if (
    options.pages !== undefined &&
    (!Number.isInteger(options.pages) || options.pages < 1)
  ) {
    throw new Error("--pages must be a positive integer.");
  }
  if (
    options.page !== undefined &&
    (!Number.isInteger(options.page) || options.page < 1)
  ) {
    throw new Error("--page must be a positive integer.");
  }

  if (options.all) return { type: "all" };
  if (options.pages !== undefined) return { type: "pages", count: options.pages };
  if (options.page !== undefined) return { type: "page", number: options.page };
  return { type: "single" };
}

export async function fetchPages<T extends PageResult>(
  firstPage: T,
  mode: PaginationMode
): Promise<T[]> {
  if (mode.type === "single") return [firstPage];

  const targetCount =
    mode.type === "pages"
      ? mode.count
      : mode.type === "page"
        ? mode.number
        : Number.POSITIVE_INFINITY;
  let currentPage: T | null = firstPage;
  const pages: T[] = [];

  while (currentPage && pages.length < targetCount) {
    pages.push(currentPage);
    if (pages.length === targetCount || !currentPage.metadata.hasNextPage) break;
    currentPage = (await currentPage.nextPage()) as T | null;
  }

  if (mode.type === "page") {
    return pages.length === targetCount ? pages.slice(-1) : [];
  }
  return pages;
}
