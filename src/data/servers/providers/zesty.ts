import type {
  LiveServerInfo,
  ServerInfo,
  ZestyServerDefinition,
} from "../core/types";

type ZestyStatusEntry = {
  addr?: unknown;
  connect?: unknown;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export class ZestyServer implements ZestyServerDefinition {
  readonly name: string;
  readonly slug: string;
  readonly region: ServerInfo["region"];
  readonly ip: string;
  readonly country: string;

  #source = "https://vftf-zesty-status.spark-spoon.workers.dev/zesty-status";
  #index: number;

  constructor(info: ServerInfo, index: number) {
    this.name = info.name;
    this.slug = info.slug;
    this.region = info.region;
    this.ip = info.ip;
    this.country = info.country;
    this.#index = index;
  }

  async live_info(): Promise<LiveServerInfo> {
    const response = await fetch(this.#source);
    if (!response.ok) {
      throw new Error(`Zesty status page returned ${response.status}`);
    }

    const value: unknown = await response.json();
    if (!isRecord(value) || !Array.isArray(value.servers)) {
      throw new Error("Zesty status page returned invalid server data");
    }

    const entry = value.servers[this.#index] as ZestyStatusEntry | undefined;
    if (typeof entry?.addr !== "string" || typeof entry.connect !== "string") {
      throw new Error(`Zesty status page has invalid server data at index ${this.#index}`);
    }

    return {
      name: this.name,
      slug: this.slug,
      region: this.region,
      ip: entry.addr,
      country: this.country,
      live_connect: entry.connect,
    };
  }
}
