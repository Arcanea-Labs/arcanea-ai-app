import type { Metadata } from 'next';
import Link from 'next/link';

const TITLE = 'Arcanea Agent — creative intelligence desktop';
const DESCRIPTION =
  'Download Hermes Agent Desktop, install the Arcanea profile, and start building worlds, characters, books, and research with workflow cards. Grok-first for image and video.';
const ACCENT = 'var(--arc-brand-atlantean-teal)';
const GOLD = 'var(--arc-brand-arcanean-gold)';

export const metadata: Metadata = {
  title: `${TITLE} | Arcanea`,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: 'website',
    url: 'https://arcanea.ai/agent',
  },
  alternates: { canonical: 'https://arcanea.ai/agent' },
};

const HERMES_WIN =
  'https://hermes-assets.nousresearch.com/Hermes-Setup.exe?build=81eaedd0f5c4';
const HERMES_MAC =
  'https://hermes-assets.nousresearch.com/Hermes-Setup.dmg?build=81eaedd0f5c4';

const SESSIONS = [
  {
    title: 'New World',
    body: 'Scaffold geography, factions, magic, and mythology echoes. Writes world.manifest.json and worldbuilding/.',
    skill: 'arcanea-new-world',
  },
  {
    title: 'New Character',
    body: '12-field character sheet — voice, arc, Sacred Gear. Links into your world graph.',
    skill: 'arcanea-new-character',
  },
  {
    title: 'New Book',
    body: 'Outline, chapters, author voice. Hand off to Publishing House when ready to ship.',
    skill: 'arcanea-new-book',
  },
  {
    title: 'New Research',
    body: 'Mythology, lore datasets, MCP sources — citation-backed synthesis docs.',
    skill: 'arcanea-new-research',
  },
  {
    title: 'Workflow Cards',
    body: 'Canon audit, world art, character portrait, chapter draft, publish pack.',
    skill: 'arcanea-workflow-cards',
  },
];

const CARDS = [
  'Canon Audit',
  'Mythology Echo',
  'Character Portrait',
  'World Art',
  'Chapter Draft',
  'Publish Pack',
  'Research Synthesis',
];

export default function AgentPage() {
  return (
    <div className="relative min-h-screen text-white">
      <div className="fixed inset-0 -z-10 bg-[var(--arc-cosmic-void)]">
        <div className="absolute inset-0 opacity-25 bg-[radial-gradient(ellipse_at_top,rgba(0,188,212,0.18),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(255,215,0,0.06),transparent_50%)]" />
      </div>

      <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <header className="mb-12">
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <span
              className="text-xs font-mono px-3 py-1 rounded-full border"
              style={{ backgroundColor: `${ACCENT}20`, color: ACCENT, borderColor: `${ACCENT}40` }}
            >
              Desktop · v0.2.0
            </span>
            <span className="text-xs font-mono px-3 py-1 rounded-full border border-white/20 bg-white/5 text-white">
              Hermes + Arcanea profile
            </span>
            <span
              className="text-xs font-mono px-3 py-1 rounded-full border"
              style={{ borderColor: `${GOLD}40`, color: GOLD, backgroundColor: `${GOLD}15` }}
            >
              BYOK-first
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold mb-4 tracking-tight">
            Arcanea Agent
          </h1>
          <p className="text-xl sm:text-2xl font-mono mb-6 max-w-3xl" style={{ color: ACCENT }}>
            Hermes-quality desktop. Arcanea creative soul.
          </p>
          <p className="text-lg text-text-secondary mb-4 max-w-3xl leading-relaxed">
            Arcanea Agent is <strong className="text-white font-medium">three layers</strong>, not
            one binary. Today <code className="font-mono text-sm">arcanea-agent chat</code> is a
            Hermes profile alias — the fork desktop is a separate command. This page explains both
            honestly.
          </p>

          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 mb-8 text-sm leading-relaxed">
            <span className="font-mono text-amber-200">Important:</span>{' '}
            <code className="font-mono">arcanea-agent</code> runs{' '}
            <code className="font-mono">hermes -p arcanea-agent</code> under the hood. For the
            Arcanea-branded desktop shell (creation bar, library, studio), use{' '}
            <code className="font-mono">arcanea-desktop</code> after installing the fork.
          </div>

          <div className="flex gap-3 flex-wrap mb-8">
            <a
              href={HERMES_WIN}
              className="px-5 py-2.5 rounded-xl font-medium transition-colors"
              style={{ backgroundColor: ACCENT, color: 'var(--arc-cosmic-void)' }}
            >
              Hermes runtime (Windows)
            </a>
            <a
              href={HERMES_MAC}
              className="px-5 py-2.5 rounded-xl border border-white/20 hover:border-white/40 bg-white/5 hover:bg-white/10 transition-colors"
            >
              Download for macOS
            </a>
            <a
              href="https://hermes-agent.nousresearch.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl border border-white/20 hover:border-white/40 bg-white/5 hover:bg-white/10 transition-colors"
            >
              Linux install →
            </a>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-black/40 backdrop-blur-sm p-5 font-mono text-sm mb-4 overflow-x-auto">
            <div className="text-text-muted mb-2"># One-shot (Arcanea repo):</div>
            <div className="text-white">.\scripts\install-arcanea-agent.ps1 -ForkDesktop</div>
            <div className="text-text-muted mt-3 mb-2"># Layer 1 — profile chat:</div>
            <div className="text-white">arcanea-agent chat</div>
            <div className="text-text-muted mt-3 mb-2"># Layer 3 — Arcanea fork desktop:</div>
            <div className="text-white">arcanea-desktop</div>
            <div className="text-text-muted mt-3 mb-2"># Stock Nous desktop (no Arcanea UI):</div>
            <div className="text-white">hermes -p arcanea-agent desktop</div>
          </div>

          <div className="flex gap-3 flex-wrap text-sm">
            <a
              href="https://github.com/frankxai/arcanea-agent"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-lg border border-white/20 hover:border-white/40 bg-white/5 hover:bg-white/10 transition-colors"
            >
              Fork repo →
            </a>
            <Link
              href="/studio"
              className="px-4 py-2 rounded-lg border border-white/20 hover:border-white/40 bg-white/5 hover:bg-white/10 transition-colors"
            >
              Content Studio →
            </Link>
            <Link
              href="/worlds/create"
              className="px-4 py-2 rounded-lg border border-white/20 hover:border-white/40 bg-white/5 hover:bg-white/10 transition-colors"
            >
              Create a world →
            </Link>
            <a
              href="https://github.com/frankxai/arcanea-agent-profile"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-lg border border-white/20 hover:border-white/40 bg-white/5 hover:bg-white/10 transition-colors"
            >
              Profile repo →
            </a>
          </div>
        </header>

        <section className="mb-12">
          <h2 className="font-display text-3xl font-bold mb-6">Three layers — what is what</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-left">
                  <th className="py-3 pr-4 font-mono text-text-muted">Layer</th>
                  <th className="py-3 pr-4 font-mono text-text-muted">Repo</th>
                  <th className="py-3 pr-4 font-mono text-text-muted">Command</th>
                  <th className="py-3 font-mono text-text-muted">You get</th>
                </tr>
              </thead>
              <tbody className="text-text-secondary">
                <tr className="border-b border-white/[0.06]">
                  <td className="py-3 pr-4 font-medium text-white">1 Profile</td>
                  <td className="py-3 pr-4 font-mono text-xs">arcanea-agent-profile</td>
                  <td className="py-3 pr-4 font-mono text-xs" style={{ color: ACCENT }}>
                    arcanea-agent chat
                  </td>
                  <td className="py-3">SOUL, 6 skills, cards, grok-4.3 default. Still Hermes runtime.</td>
                </tr>
                <tr className="border-b border-white/[0.06]">
                  <td className="py-3 pr-4 font-medium text-white">2 Fork</td>
                  <td className="py-3 pr-4 font-mono text-xs">arcanea-agent</td>
                  <td className="py-3 pr-4 font-mono text-xs">hermes (from fork)</td>
                  <td className="py-3">Hermes codebase + Arcanea patches, docs, desktop source.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-white">3 Desktop UI</td>
                  <td className="py-3 pr-4 font-mono text-xs">arcanea-agent/apps/desktop</td>
                  <td className="py-3 pr-4 font-mono text-xs" style={{ color: GOLD }}>
                    arcanea-desktop
                  </td>
                  <td className="py-3">
                    Creation bar, library, Content Studio routes. Built from fork, not Nous EXE.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="font-display text-3xl font-bold mb-6">New session → New creation</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {SESSIONS.map((s) => (
              <div
                key={s.title}
                className="rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm p-5"
              >
                <h3 className="font-display text-lg font-semibold mb-2" style={{ color: ACCENT }}>
                  {s.title}
                </h3>
                <p className="text-text-secondary text-sm mb-3 leading-relaxed">{s.body}</p>
                <code className="text-xs font-mono text-text-muted">{s.skill}</code>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-12">
          <h2 className="font-display text-3xl font-bold mb-6">Workflow cards</h2>
          <p className="text-text-secondary mb-4 max-w-2xl">
            Content Studio pipelines as invocable cards inside the agent. Pick a card; the matching
            skill runs with the right model route.
          </p>
          <div className="flex flex-wrap gap-2">
            {CARDS.map((c) => (
              <span
                key={c}
                className="text-sm font-mono px-3 py-1.5 rounded-full border border-white/10 bg-white/[0.04]"
              >
                {c}
              </span>
            ))}
          </div>
        </section>

        <section className="mb-12">
          <h2 className="font-display text-3xl font-bold mb-6">Model routing</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {[
              { task: 'Image / video', model: 'Grok Build', why: 'Native gen + creative shell' },
              { task: 'Fast research', model: 'Grok 4.3', why: 'Speed + browse' },
              { task: 'Canon / character voice', model: 'Claude Opus', why: 'Instruction fidelity' },
              { task: 'Publish + distribute', model: 'Publishing House profile', why: 'Hermes swarm' },
            ].map((r) => (
              <div
                key={r.task}
                className="rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm p-5"
              >
                <div className="text-sm text-text-muted mb-1">{r.task}</div>
                <div className="font-mono font-semibold mb-1" style={{ color: GOLD }}>
                  {r.model}
                </div>
                <div className="text-sm text-text-secondary">{r.why}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm p-6">
          <h2 className="font-display text-xl font-bold mb-3">Plan C — standalone Arcanea binary</h2>
          <p className="text-text-secondary text-sm leading-relaxed">
            End state: a signed <code className="font-mono">Arcanea-Agent-Setup.exe</code> that does
            not say Hermes anywhere — same profile and fork code, Atlantean Teal shell from{' '}
            <code className="font-mono">@arcanea/design-system</code>. Layers 1–3 stay compatible;
            only the installer and outer branding change.
          </p>
        </section>
      </main>
    </div>
  );
}