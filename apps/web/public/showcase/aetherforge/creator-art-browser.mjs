import {
  artSlot,
  createArtReceipt,
  maxImageBytes,
  maxReceiptBytes,
  verifyArtReceipt,
} from "./creator-assets.mjs";

const storeName = "encounter-art";
let openDatabase;

function database() {
  openDatabase ??= new Promise((resolve, reject) => {
    const request = indexedDB.open("aetherforge.creator-art", 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onsuccess = () => {
      request.result.onversionchange = () => {
        request.result.close();
        openDatabase = undefined;
      };
      resolve(request.result);
    };
    request.onerror = () =>
      reject(Error("This browser could not open the art library."));
  });
  return openDatabase;
}

async function transaction(mode, action) {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const request = action(tx.objectStore(storeName));
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () =>
      reject(Error("This browser could not update the art library."));
  });
}

function read(slot) {
  return transaction("readonly", (store) => store.get(slot));
}

function save(slot, value) {
  return transaction("readwrite", (store) => store.put(value, slot));
}

function download(name, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

async function readFile(file) {
  if (!file || file.size > maxImageBytes) {
    throw Error("Choose a PNG under 1 MB.");
  }
  return new Uint8Array(await file.arrayBuffer());
}

async function imageBitmap(blob, receipt) {
  const bitmap = await createImageBitmap(blob);
  if (bitmap.width !== receipt.width || bitmap.height !== receipt.height) {
    bitmap.close();
    throw Error("The browser could not verify the declared image dimensions.");
  }
  return bitmap;
}

export async function paintCreatorArt(canvas, pack, record, phase) {
  if (pack.namespace === "bellwater" || pack.namespace === "reedglass") return;
  try {
    const entry = await read(artSlot(pack, record, phase));
    if (!entry || !canvas.isConnected) return;
    const receipt = await verifyArtReceipt(
      pack,
      entry.receipt,
      await readFile(entry.image),
    );
    if (receipt.record !== record || receipt.phase !== phase) return;
    const bitmap = await imageBitmap(entry.image, receipt);
    try {
      if (!canvas.isConnected) return;
      const ctx = canvas.getContext("2d");
      const css = getComputedStyle(canvas);
      ctx.fillStyle = css.getPropertyValue("--arc-story-night").trim();
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const scale = Math.min(
        canvas.width / bitmap.width,
        canvas.height / bitmap.height,
      );
      const width = bitmap.width * scale;
      const height = bitmap.height * scale;
      ctx.drawImage(
        bitmap,
        (canvas.width - width) / 2,
        (canvas.height - height) / 2,
        width,
        height,
      );
      canvas.setAttribute("aria-label", receipt.alt);
      canvas.dataset.assetSha256 = receipt.sha256;
    } finally {
      bitmap.close();
    }
  } catch {
    // The original field diagram remains available when local art cannot be read.
  }
}

export function mountCreatorArt(main, realmSelect, getRealm) {
  const panel = document.createElement("details");
  panel.className = "section";
  panel.innerHTML = `
    <summary>Encounter art</summary>
    <p class="sub">Attach an original PNG to a movement in an installed creator realm. Files stay in this browser unless you download them.</p>
    <p id="art-unavailable" class="sub">Create and install a realm to bind artwork.</p>
    <form hidden>
      <div class="cols">
        <div>
          <label>Creature<select name="record"></select></label>
          <label>Movement<select name="phase"><option value="open">Open</option><option value="closed">Folded</option></select></label>
          <label>Original PNG<input name="image" type="file" accept="image/png,.png"></label>
          <label>Existing receipt (optional)<input name="receipt" type="file" accept="application/json,.json"></label>
        </div>
        <div data-new-art>
          <label>Creator name<input name="creator" maxlength="100" autocomplete="off"></label>
          <label>Image description<input name="alt" maxlength="180"></label>
          <label>DAM source reference (optional)<input name="sourceRef" maxlength="300" autocomplete="off"></label>
          <label class="art-consent"><input name="owns" type="checkbox"> I own this artwork or am its authorized creator.</label>
        </div>
      </div>
      <div class="actions">
        <button type="submit">Save encounter art</button>
        <button type="button" class="secondary" data-export="receipt" disabled>Download receipt</button>
        <button type="button" class="secondary" data-export="image" disabled>Download PNG</button>
      </div>
    </form>
    <p class="msg" role="status"></p>`;
  main.append(panel);

  const form = panel.querySelector("form");
  const field = (name) => form.elements.namedItem(name);
  const unavailable = panel.querySelector("#art-unavailable");
  const newArt = panel.querySelector("[data-new-art]");
  const status = panel.querySelector("[role=status]");
  const exportReceipt = panel.querySelector('[data-export="receipt"]');
  const exportPng = panel.querySelector('[data-export="image"]');
  const saveButton = form.querySelector('[type="submit"]');
  let selection = 0;
  let current;

  function context() {
    const pack = getRealm(realmSelect.value);
    const slot = artSlot(pack, field("record").value, field("phase").value);
    return { pack, slot };
  }

  async function refresh(successMessage) {
    const request = ++selection;
    current = undefined;
    exportReceipt.disabled = exportPng.disabled = true;
    if (form.hidden) {
      status.textContent = "";
      return;
    }
    try {
      const { pack, slot } = context();
      const entry = await read(slot);
      if (request !== selection) return;
      if (entry) {
        const receipt = await verifyArtReceipt(
          pack,
          entry.receipt,
          await readFile(entry.image),
        );
        if (request !== selection) return;
        current = { ...entry, receipt };
        exportReceipt.disabled = exportPng.disabled = false;
      }
      saveButton.textContent = current
        ? "Replace encounter art"
        : "Save encounter art";
      status.textContent =
        successMessage ?? (current ? "This movement has saved artwork." : "");
    } catch (error) {
      if (request === selection) status.textContent = error.message;
    }
  }

  function selectRealm() {
    const pack = getRealm(realmSelect.value);
    form.reset();
    newArt.hidden = false;
    form.hidden = ["bellwater", "reedglass"].includes(pack.namespace);
    unavailable.hidden = !form.hidden;
    field("record").replaceChildren(
      ...[pack.rules.first, pack.rules.last].map(
        (id) =>
          new Option(pack.records.find((record) => record.id === id).name, id),
      ),
    );
    if (panel.open) void refresh();
  }

  panel.addEventListener("toggle", () => {
    if (panel.open) void refresh();
  });
  realmSelect.addEventListener("change", selectRealm);
  field("record").addEventListener("change", () => void refresh());
  field("phase").addEventListener("change", () => void refresh());
  field("receipt").addEventListener("change", () => {
    newArt.hidden = field("receipt").files.length > 0;
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const activeSelection = selection;
    saveButton.disabled = true;
    try {
      const { pack, slot } = context();
      const file = field("image").files[0];
      const receiptFile = field("receipt").files[0];
      const bytes = await readFile(file);
      let receipt;
      if (receiptFile) {
        if (receiptFile.size > maxReceiptBytes)
          throw Error("Use a receipt under 4 KB.");
        receipt = await verifyArtReceipt(
          pack,
          JSON.parse(await receiptFile.text()),
          bytes,
        );
        if (artSlot(pack, receipt.record, receipt.phase) !== slot) {
          throw Error("Choose the creature and movement named in the receipt.");
        }
      } else {
        if (!field("owns").checked)
          throw Error("Confirm you are authorized to attach this artwork.");
        receipt = await createArtReceipt(
          pack,
          {
            record: field("record").value,
            phase: field("phase").value,
            creator: field("creator").value,
            alt: field("alt").value,
            sourceRef: field("sourceRef").value,
          },
          bytes,
        );
      }
      const image = new Blob([bytes], { type: receipt.mime });
      const bitmap = await imageBitmap(image, receipt);
      bitmap.close();
      if (selection !== activeSelection || !form.isConnected) return;
      await save(slot, { image, receipt });
      if (selection === activeSelection) await refresh("Encounter art saved.");
    } catch (error) {
      if (selection === activeSelection) status.textContent = error.message;
    } finally {
      saveButton.disabled = false;
    }
  });

  exportReceipt.onclick = () => {
    if (!current) return;
    const blob = new Blob([JSON.stringify(current.receipt, null, 2) + "\n"], {
      type: "application/json",
    });
    download(current.receipt.filename.replace(/\.png$/, ".art.json"), blob);
  };
  exportPng.onclick = () => {
    if (current) download(current.receipt.filename, current.image);
  };
  selectRealm();
}
