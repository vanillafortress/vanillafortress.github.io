import type {
  LiveServerInfo,
  SdrServerDefinition,
  ServerInfo,
} from "../core/types";

type SdrServerInfo = Omit<ServerInfo, "ip"> & { ip?: string };

type ServerBrowserServer = {
  ip: string;
  name: string;
  keywords: string;
};

const server_browser_api =
  "https://serverbrowser.tf/api/servers/all?category=all&hasUsersPlaying=0";
let server_browser_servers: Promise<ServerBrowserServer[]> | undefined;

const is_record = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const is_server_address = (value: string) => {
  const match = value.match(/^(\[[0-9a-f:]+\]|[a-z0-9.-]+):(\d{1,5})$/i);
  if (!match) return false;

  const port = Number(match[2]);
  return port >= 1 && port <= 65_535;
};

const is_server_browser_server = (value: unknown): value is ServerBrowserServer =>
  is_record(value) &&
  typeof value.ip === "string" &&
  is_server_address(value.ip) &&
  typeof value.name === "string" &&
  typeof value.keywords === "string";

const get_server_browser_servers = (): Promise<ServerBrowserServer[]> => {
  if (!server_browser_servers) {
    server_browser_servers = (async () => {
      const response = await fetch(server_browser_api);
      if (!response.ok) {
        throw new Error(`serverbrowser.tf returned ${response.status}`);
      }

      const value: unknown = await response.json();
      if (!Array.isArray(value)) {
        throw new Error("serverbrowser.tf returned invalid server data");
      }

      return value.filter(is_server_browser_server);
    })().catch((error: unknown) => {
      server_browser_servers = undefined;
      throw error;
    });
  }

  return server_browser_servers;
};

const normalize_name = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const get_name_match_score = (expected_name: string, actual_name: string) => {
  const expected = normalize_name(expected_name);
  const actual = normalize_name(actual_name);
  if (expected === actual) return 3;
  if (actual.includes(expected)) return 2;

  const expected_words = expected.split(" ").filter(Boolean);
  const actual_words = new Set(actual.split(" ").filter(Boolean));
  if (expected_words.length === 0) return 0;

  return expected_words.filter((word) => actual_words.has(word)).length /
    expected_words.length;
};

const find_server = (
  servers: ServerBrowserServer[],
  name: string,
  sdr_tag: string,
) => {
  const matching_servers = servers.filter((server) =>
    server.keywords.split(",").some((keyword) =>
      keyword.trim().toLowerCase() === sdr_tag.toLowerCase(),
    ),
  );

  if (matching_servers.length === 0) {
    throw new Error(`serverbrowser.tf found no server with SDR tag "${sdr_tag}"`);
  }
  if (matching_servers.length === 1) return matching_servers[0];

  const scored_servers = matching_servers.map((server) => ({
    server,
    score: get_name_match_score(name, server.name),
  }));
  const best_score = Math.max(...scored_servers.map(({ score }) => score));
  const best_matches = scored_servers.filter(({ score }) => score === best_score);

  if (best_score === 0) {
    throw new Error(`serverbrowser.tf found no name match for SDR tag "${sdr_tag}"`);
  }
  if (best_matches.length > 1) {
    throw new Error(`serverbrowser.tf found multiple name matches for SDR tag "${sdr_tag}"`);
  }

  return best_matches[0].server;
};

export class SdrServer implements SdrServerDefinition {
  readonly name: string;
  readonly slug: string;
  readonly region: ServerInfo["region"];
  readonly ip: string;
  readonly country: string;

  #sdr_tag: string;

  constructor(info: SdrServerInfo, sdr_tag: string) {
    if (!sdr_tag.trim() || sdr_tag !== sdr_tag.trim() || sdr_tag.includes(",")) {
      throw new Error(`Invalid SDR tag "${sdr_tag}"`);
    }

    this.name = info.name;
    this.slug = info.slug;
    this.region = info.region;
    this.ip = info.ip ?? "";
    this.country = info.country;
    this.#sdr_tag = sdr_tag;
  }

  async live_info(): Promise<LiveServerInfo> {
    const server = find_server(
      await get_server_browser_servers(),
      this.name,
      this.#sdr_tag,
    );

    return {
      name: this.name,
      slug: this.slug,
      region: this.region,
      ip: server.ip,
      country: this.country,
      live_connect: `steam://connect/${server.ip}`,
    };
  }
}
