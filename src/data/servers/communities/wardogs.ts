import type { CommunityDefinition } from "../core/types";
import { SdrServer } from "../providers/sdr";

export default {
  name: "War Dogs TF2",
  links: {
    steam: "https://steamcommunity.com/groups/wardogstf",
  },
  servers: [
    new SdrServer({
      name: "War Dogs TF2",
      slug: "wardogs",
      region: "eu",
      country: "de",
    }, "wardogs-vftf"),
  ],
} satisfies CommunityDefinition;