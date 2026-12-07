// Names, frequencies, bonds and the two literary site names come from canon.json.
// The local AVIF editions derive from apps/web/public/guardians/v4.
export function renderGuardian(main, gates, selected, esc) {
  const current =
    selected ?? gates.find((gate) => gate.gate === "Fire") ?? gates[0];
  const slug = current.guardian.toLowerCase();
  const portrait = "./portraits/" + encodeURIComponent(slug) + ".avif";
  const index = gates.indexOf(current) + 1;
  const link = (name) => "#guardians/" + encodeURIComponent(name.toLowerCase());
  main.innerHTML = `
    <article class="guardian-spread">
      <figure class="guardian-portrait">
        <img src="${esc(portrait)}" width="992" height="541" alt="Arcanea portrait of ${esc(current.guardian)}" fetchpriority="high">
        <figcaption>Portrait ${String(index).padStart(2, "0")} / ${gates.length}</figcaption>
      </figure>
      <section class="guardian-dossier" aria-labelledby="guardian-name">
        <h1 id="guardian-name">${esc(current.guardian)}</h1>
        <p class="lead">Guardian of the ${esc(current.gate)} Gate.</p>
        <dl class="guardian-details">
          <div><dt>Domain</dt><dd>${esc(current.domain)}</dd></div>
          <div><dt>Bonded Godbeast</dt><dd>${esc(current.godbeast)}</dd></div>
          <div><dt>Gate frequency</dt><dd>${esc(current.hz)} Hz</dd></div>
        </dl>
        <a class="button" href="#codex/${esc(slug)}">Read the ${esc(current.gate)} Gate entry</a>
      </section>
    </article>
    <section class="guardian-index" aria-labelledby="guardian-index-title">
      <h2 id="guardian-index-title">The ten Guardians</h2>
      <ol>${gates
        .map(
          (gate) =>
            `<li><a href="${link(gate.guardian)}"${gate.id === current.id ? ' aria-current="true"' : ""}><span>${esc(gate.guardian)}</span><small>${esc(gate.gate)}</small></a></li>`,
        )
        .join("")}</ol>
    </section>`;
}
