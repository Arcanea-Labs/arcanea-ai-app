export interface StoryGuardian {
  name: string;
  line: string;
  src: string;
  alt: string;
  position: string;
}

const art = (name: string) => `/guardians/v4/${name}-hero-v4.webp`;

/** Seven of the ten Guardians; the rest are on /lore/guardians. */
export const STORY_GUARDIANS: readonly StoryGuardian[] = [
  {
    name: "Lyssandria",
    line: "Guardian of Foundation. Start with her when your world needs ground to stand on.",
    src: art("lyssandria"),
    alt: "Lyssandria, a figure in translucent green-veined crystal armour holding a crystal hammer, her legs turning into golden roots over black stone.",
    position: "50% 30%",
  },
  {
    name: "Leyla",
    line: "Guardian of Flow. Go to her when an idea needs feeling before it needs rules.",
    src: art("leyla"),
    alt: "Close-up of Leyla, a glass face that is pale blue ice on one side and orange flame on the other, with a glowing fish beneath the skin of her cheek.",
    position: "52% 45%",
  },
  {
    name: "Draconia",
    line: "Guardian of Fire. She asks what your characters want, and what they would risk for it.",
    src: art("draconia"),
    alt: "Draconia, a figure in dark glass armour split by veins of molten gold, flame-like hair, a burning blade in one hand and a smoke dragon rising behind her.",
    position: "54% 20%",
  },
  {
    name: "Maylinn",
    line: "Guardian of Heart. She finds what your characters love, and what still hurts.",
    src: art("maylinn"),
    alt: "Maylinn, a pale green glass figure with crystal antlers, ferns and small flowers inside her body, cupping a dark bird with a bandaged wing in glowing hands.",
    position: "27% 40%",
  },
  {
    name: "Alera",
    line: "Guardian of Voice. She listens for the line only this character would say.",
    src: art("alera"),
    alt: "Alera, a golden glass figure with long braids, singing into a crystal microphone mid-leap, surrounded by concentric rings of iridescent light.",
    position: "52% 20%",
  },
  {
    name: "Lyria",
    line: "Guardian of Sight. She sees what your story is hiding.",
    src: art("lyria"),
    alt: "Lyria, a violet glass figure seated cross-legged, constellations traced across her body, floating cards circling her and a teal beam of light shining from her forehead.",
    position: "50% 30%",
  },
  {
    name: "Shinkami",
    line: "Guardian of the Source. For the question underneath the whole world.",
    src: art("shinkami"),
    alt: "Shinkami, a translucent iridescent glass bust with closed eyes, a swirling galaxy of stars visible inside the chest and fine cracks of white light across the shoulder.",
    position: "60% 0%",
  },
];

export const DISPLAY =
  "font-serif font-light tracking-[-0.025em] leading-[1.02] text-white text-balance";
export const BODY = "text-[17px] leading-relaxed text-white/75 text-pretty";
export const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--arc-brand-atlantean-teal)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--arc-cosmic-void)]";
export const PRIMARY_ACTION = `inline-flex min-h-14 items-center justify-center rounded-xl bg-[var(--arc-brand-atlantean-teal)] px-7 text-[17px] font-semibold text-[var(--arc-cosmic-void)] transition-colors hover:bg-white ${FOCUS_RING}`;
export const QUIET_LINK = `inline-flex min-h-11 items-center rounded text-[17px] text-white/80 underline decoration-[var(--arc-brand-arcanean-gold)] underline-offset-4 transition-colors hover:text-white ${FOCUS_RING}`;
