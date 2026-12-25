import { SortType, SearchType} from "ytsearch.js";

export type DisplayMode = "default" | "compact" | "online" | "detailed";

export interface GlobalOptions {
  limit?: number;
  sort?: SortType;
  language?: string;
  region?: string;
  json?: boolean;
  mode?: DisplayMode;
  watch?: boolean;
  all?: boolean;
  pages?: number;
  page?: number;
}

export interface SearchCommandOptions extends GlobalOptions {
  type?: SearchType;
}
