import type { CommunityDefinition } from "../core/types";

export default {
  name: "BBQ Party",
  links: {
    steam: "https://steamcommunity.com/groups/BBQ_Partygoers",
    discord: "https://discord.gg/h3wker9tfF",
    website: "https://bbqparty.tf",
  },
  servers: [
    {
      name: "BBQ Party",
      slug: "bbqp",
      region: "eu",
      ip: "79.76.47.29:27015",
      country: "se",
    },
  ],
} satisfies CommunityDefinition;
