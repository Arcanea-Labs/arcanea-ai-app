/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
"use client";

import Link from "next/link";
import {
  Crown,
  BracketsSquare,
  Code,
  Bug,
  Palette,
  MusicNotes,
  Lightning,
  Book,
  Quotes,
  Feather,
  MagnifyingGlass,
  Compass,
  Link as LinkIcon,
} from "@/lib/phosphor-icons";
import type { PhosphorIcon } from "@/lib/phosphor-icons";
import { roleAccents } from "@arcanea/design-system";

// ---------------------------------------------------------------------------
// LuminorTeamPreview — every configured specialist, named, one tap from its chat.
// ---------------------------------------------------------------------------

interface Luminor {
  id: string;
  name: string;
  role: string;
  Icon: PhosphorIcon;
  color: string;
}

const LUMINORS: Luminor[] = [
  // Orchestrator
  {
    id: "lumina",
    name: "Lumina",
    role: "Orchestrator",
    Icon: Crown,
    color: roleAccents.lumina,
  },

  // Development
  {
    id: "systems-architect",
    name: "Systems Architect",
    role: "Architecture",
    Icon: BracketsSquare,
    color: roleAccents.systemsArchitect,
  },
  {
    id: "code-crafter",
    name: "Code Crafter",
    role: "Implementation",
    Icon: Code,
    color: roleAccents.codeCrafter,
  },
  {
    id: "debugger",
    name: "Debugger",
    role: "Root-cause",
    Icon: Bug,
    color: roleAccents.debugger,
  },

  // Creative
  {
    id: "visual-designer",
    name: "Visual Designer",
    role: "Color & UI",
    Icon: Palette,
    color: roleAccents.visualDesigner,
  },
  {
    id: "composer",
    name: "Composer",
    role: "Music & audio",
    Icon: MusicNotes,
    color: roleAccents.composer,
  },
  {
    id: "motion-designer",
    name: "Motion Designer",
    role: "Animation",
    Icon: Lightning,
    color: roleAccents.motionDesigner,
  },

  // Writing
  {
    id: "storyteller",
    name: "Storyteller",
    role: "Narrative arcs",
    Icon: Book,
    color: roleAccents.storyteller,
  },
  {
    id: "voice",
    name: "Voice",
    role: "Copy & naming",
    Icon: Quotes,
    color: roleAccents.voice,
  },
  {
    id: "poet",
    name: "Poet",
    role: "Verse & rhythm",
    Icon: Feather,
    color: roleAccents.poet,
  },

  // Research
  {
    id: "deep-researcher",
    name: "Deep Researcher",
    role: "Synthesis",
    Icon: MagnifyingGlass,
    color: roleAccents.deepResearcher,
  },
  {
    id: "strategist",
    name: "Strategist",
    role: "Direction",
    Icon: Compass,
    color: roleAccents.strategist,
  },
  {
    id: "integrator",
    name: "Integrator",
    role: "Connection",
    Icon: LinkIcon,
    color: roleAccents.integrator,
  },
];

export function LuminorTeamPreview() {
  return (
    <ul className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
      {LUMINORS.map((l) => {
        const Icon = l.Icon;
        return (
          <li key={l.id} className="border-b border-white/[0.07]">
            <Link
              href={`/chat/${l.id}`}
              className="group flex min-h-[60px] items-center gap-4 rounded-lg px-2 py-3 transition-colors hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--arc-brand-atlantean-teal)]"
            >
              <Icon
                size={22}
                weight="duotone"
                color={l.color}
                aria-hidden="true"
                className="shrink-0"
              />
              <span className="text-[15px] font-medium text-white/90">
                {l.name}
              </span>
              <span className="ml-auto text-right text-sm text-white/55 transition-colors group-hover:text-white/80">
                {l.role}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
