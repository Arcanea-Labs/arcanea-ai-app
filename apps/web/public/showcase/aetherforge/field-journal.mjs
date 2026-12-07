const paths = ["observe", "gather"];
const fittings = ["pulseTool", "guardTool"];

export function journalKeys(namespace) {
  return paths.flatMap((path) =>
    fittings.map((fitting) => receiptKey(namespace, path, fitting)),
  );
}

function receiptKey(namespace, path, fitting) {
  return ["field", namespace, path, fitting].join(".");
}

export function fieldReceipt(pack, state, actions) {
  if (
    state.stage !== "complete" ||
    !paths.includes(state.route) ||
    !fittings.includes(state.tool)
  ) {
    return null;
  }

  return {
    format: "arcanea.field-receipt.v1",
    id: receiptKey(pack.namespace, state.route, state.tool),
    realm: pack.namespace,
    edition: pack.version,
    path: state.route,
    fitting: pack.rules[state.tool],
    fieldXP: state.route === "observe" ? 30 : 20,
    habitat: state.route === "observe" ? "intact" : "recovering",
    actions: [...actions],
  };
}

export function summarizeJournal(pack, readReceipt, replay) {
  const proofs = journalKeys(pack.namespace).flatMap((key) => {
    const saved = readReceipt(key);
    if (
      saved?.format !== "arcanea.field-receipt.v1" ||
      saved.edition !== pack.version ||
      !Array.isArray(saved.actions) ||
      saved.actions.length > 2000
    ) {
      return [];
    }
    try {
      const expected = fieldReceipt(pack, replay(saved.actions), saved.actions);
      return expected?.id === key ? [expected] : [];
    } catch {
      return [];
    }
  });

  return {
    fieldXP: proofs.reduce((total, proof) => total + proof.fieldXP, 0),
    mastery: new Set(proofs.map((proof) => proof.fitting)).size,
    crossings: proofs.length,
  };
}
