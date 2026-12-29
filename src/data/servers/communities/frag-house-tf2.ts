import type { CommunityDefinition } from "../core/types";
import { SdrServer } from "../providers/sdr";

export default {
  name: "Frag House TF2",
  links: {
    steam: "https://steamcommunity.com/groups/wardogstf",
  },
  servers: [
    new SdrServer({
      name: "Frag House TF2",
      slug: "frag-house-tf2",
      region: "eu",
      country: "de",
    }, "frag-house-vftf"),
  ],
} satisfies CommunityDefinition;
