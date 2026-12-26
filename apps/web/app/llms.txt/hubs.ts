/**
 * Real hubs and entry points of the arcanea.ai URL tree (see app/sitemap.ts
 * for every published URL). Child routes are named as patterns ({slug},
 * {id}, {name}) so /llms.txt stays a map, not a second sitemap. Do not invent
 * counts or list a path here that is not routed under apps/web/app.
 */
export type LlmsEntry = { title: string; path: string; description: string };
export type LlmsSection = { name: string; entries: LlmsEntry[] };

export const HUB_SECTIONS: LlmsSection[] = [
  {
    name: "Start here",
    entries: [
      {
        title: "Home",
        path: "/",
        description: "Arcanea — Creative Intelligence Platform",
      },
      {
        title: "About",
        path: "/about",
        description: "Where creators and AI build worlds together",
      },
      {
        title: "Imagination Charter",
        path: "/imagination-charter",
        description:
          "Commitments for human authorship, provenance, and participatory worldbuilding",
      },
      {
        title: "Pricing",
        path: "/pricing",
        description: "Sovereign by default, SaaS by choice",
      },
      {
        title: "FAQ",
        path: "/faq",
        description: "Common questions answered in plain text",
      },
      {
        title: "Docs",
        path: "/docs",
        description: "Documentation hub",
      },
      {
        title: "Developers",
        path: "/developers",
        description: "Build on Arcanea",
      },
      {
        title: "Contact",
        path: "/contact",
        description: "Get in touch",
      },
    ],
  },
  {
    name: "Core product",
    entries: [
      {
        title: "Chat",
        path: "/chat",
        description: "Talk with Arcanea creative partners",
      },
      {
        title: "Worlds",
        path: "/worlds",
        description:
          "Build living worlds with AI agents. Public world pages live at /worlds/{slug}; /worlds/create starts a new world",
      },
      {
        title: "Imagine",
        path: "/imagine",
        description: "Image generation studio",
      },
      {
        title: "Voice",
        path: "/voice",
        description: "Voice studio",
      },
      {
        title: "Quiz",
        path: "/quiz",
        description: "Interactive Arcanea quiz",
      },
      {
        title: "Showcase",
        path: "/showcase",
        description: "Connected-world demos from a single prompt",
      },
      {
        title: "Gallery",
        path: "/gallery",
        description:
          "Visual encyclopedia of inspectable worlds. The curated Ascent series starts at /gallery/the-ascent, with one page per work at /gallery/the-ascent/{slug}",
      },
      {
        title: "Music",
        path: "/music",
        description: "Music created in and for Arcanea",
      },
      {
        title: "Records",
        path: "/records",
        description: "Arcanea Records",
      },
      {
        title: "Forge",
        path: "/forge",
        description: "Creation forge",
      },
      {
        title: "Claw",
        path: "/claw",
        description: "Arcanea Claw",
      },
      {
        title: "Skills",
        path: "/skills",
        description: "Arcanea skill pack",
      },
      {
        title: "Challenges",
        path: "/challenges",
        description: "Creative challenges",
      },
    ],
  },
  {
    name: "Luminors and agents",
    entries: [
      {
        title: "Luminors",
        path: "/luminors",
        description: "Specialist creative AI partners",
      },
      {
        title: "Agents",
        path: "/agents",
        description:
          "HTML product hub for Luminors; machine-readable orientation is /agents.md",
      },
      {
        title: "Companions",
        path: "/companions",
        description: "Arcanea companions",
      },
      {
        title: "Living Constellation",
        path: "/constellation",
        description:
          "Public-safe agent blueprints, identity dossiers, and visual campaign contracts. Child families: /constellation/{agent-id}, /constellation/characters/{id}, /constellation/guardians/{id}, /constellation/godbeasts/{id}, /constellation/worlds/{id}, /constellation/prompts/{jobId}",
      },
    ],
  },
  {
    name: "Library, lore, and world",
    entries: [
      {
        title: "Library",
        path: "/library",
        description:
          "Philosophy and craft for creators. Collection hubs at /library/{collection}; texts at /library/{collection}/{text}",
      },
      {
        title: "Library Codex",
        path: "/library/codex",
        description: "Codex view of the Library",
      },
      {
        title: "Library Graph",
        path: "/library/graph",
        description: "Graph view of Library texts",
      },
      {
        title: "Book of Arcanea",
        path: "/library/book-of-arcanea",
        description: "The Book of Arcanea",
      },
      {
        title: "Prompt Books",
        path: "/prompt-books",
        description: "Public worldbuilding prompt books",
      },
      {
        title: "Lore",
        path: "/lore",
        description: "The Arcanea universe, guardians, and living mythology",
      },
      {
        title: "Guardians",
        path: "/lore/guardians",
        description:
          "Guardian index; individual Guardians at /lore/guardians/{name}",
      },
      {
        title: "Gates",
        path: "/lore/gates",
        description: "The Gates of Arcanea",
      },
      {
        title: "Elements",
        path: "/lore/elements",
        description: "The elements of Arcanea",
      },
      {
        title: "Godbeasts",
        path: "/lore/godbeasts",
        description: "The Godbeasts",
      },
      {
        title: "Wisdoms",
        path: "/lore/wisdoms",
        description: "The Wisdoms",
      },
      {
        title: "Malachar",
        path: "/lore/malachar",
        description: "Malachar lore",
      },
      {
        title: "Lore Library",
        path: "/lore/library",
        description: "Lore texts",
      },
      {
        title: "Grimoire",
        path: "/lore/grimoire",
        description:
          "Disciplines at /lore/grimoire/{discipline}; spells at /lore/grimoire/spell/{id}",
      },
      {
        title: "Factions",
        path: "/factions",
        description: "Factions of the Arcanea universe",
      },
    ],
  },
  {
    name: "Academy",
    entries: [
      {
        title: "Academy",
        path: "/academy",
        description: "Creative progression for builders",
      },
      {
        title: "Courses",
        path: "/academy/courses",
        description:
          "Course catalog; individual courses at /academy/courses/{slug}",
      },
      {
        title: "Academy Gates",
        path: "/academy/gates",
        description: "Gate curriculum; each Gate at /academy/gates/{id}",
      },
      {
        title: "Certification",
        path: "/academy/certification",
        description: "Academy certification",
      },
      {
        title: "Gate Quiz",
        path: "/academy/gate-quiz",
        description: "Gate assessment quiz",
      },
      {
        title: "Assessment",
        path: "/academy/assessment",
        description: "Academy assessment",
      },
      {
        title: "Houses",
        path: "/academy/houses",
        description: "Academy houses",
      },
      {
        title: "Ranks",
        path: "/academy/ranks",
        description: "Academy ranks",
      },
      {
        title: "Director's Study",
        path: "/academy/directors-study",
        description: "The Director's Study",
      },
      {
        title: "Academy Music",
        path: "/academy/music",
        description: "Music for the Academy",
      },
    ],
  },
  {
    name: "Living lore, books, and community",
    entries: [
      {
        title: "Living Lore",
        path: "/living-lore",
        description:
          "Living Lore hub; child pages /living-lore/crew, /living-lore/chronicle, /living-lore/journal, /living-lore/gallery, /living-lore/book, /living-lore/encounter, /living-lore/meet",
      },
      {
        title: "Books",
        path: "/books",
        description: "Living books that grow with their readers",
      },
      {
        title: "Story",
        path: "/story",
        description:
          "The First Light — Lumina and Nero, origin of the Arcanea universe",
      },
      {
        title: "Blog",
        path: "/blog",
        description: "Insights and stories from Arcanea; posts at /blog/{slug}",
      },
      {
        title: "Community",
        path: "/community",
        description: "Arcanea community",
      },
      {
        title: "Discover",
        path: "/discover",
        description: "Discover public creations",
      },
      {
        title: "Roadmap",
        path: "/roadmap",
        description: "What is shipping and when",
      },
      {
        title: "Changelog",
        path: "/changelog",
        description: "What changed",
      },
      {
        title: "Research",
        path: "/research",
        description: "Arcanea research",
      },
      {
        title: "Contribute",
        path: "/contribute",
        description: "How to contribute",
      },
      {
        title: "Welcome",
        path: "/welcome",
        description: "Newcomer orientation",
      },
    ],
  },
  {
    name: "Shop",
    entries: [
      {
        title: "Shop",
        path: "/shop",
        description: "Editions at /shop/{slug}; guides at /shop/guides/{slug}",
      },
      {
        title: "Creator collection",
        path: "/shop/collections/creators",
        description: "Shop collection for creators",
      },
      {
        title: "Collector collection",
        path: "/shop/collections/collectors",
        description: "Shop collection for collectors",
      },
      {
        title: "Sample",
        path: "/shop/sample",
        description: "Free sample",
      },
      {
        title: "Delivery",
        path: "/shop/delivery",
        description: "Delivery details",
      },
    ],
  },
  {
    name: "Ecosystem and developer surfaces",
    entries: [
      {
        title: "Ecosystem",
        path: "/ecosystem",
        description: "The Arcanea ecosystem",
      },
      {
        title: "Integrations",
        path: "/integrations",
        description: "Integrations",
      },
      {
        title: "Registry",
        path: "/registry",
        description: "Public registry",
      },
      {
        title: "Developer API",
        path: "/developers/api",
        description: "API overview for developers",
      },
      {
        title: "Docs API",
        path: "/docs/api",
        description: "API documentation",
      },
      {
        title: "Docs MCP",
        path: "/docs/mcp",
        description:
          "MCP documentation; also /docs/mcp/install and /docs/mcp/tools",
      },
      {
        title: "MCP",
        path: "/mcp",
        description: "Model Context Protocol surface for agents",
      },
      {
        title: "Arcanea Code",
        path: "/arcanea-code",
        description: "Arcanea Code",
      },
      {
        title: "Install",
        path: "/install",
        description: "Set up Arcanea",
      },
      {
        title: "Models",
        path: "/models",
        description: "Model catalog; image models at /models/image",
      },
    ],
  },
];

