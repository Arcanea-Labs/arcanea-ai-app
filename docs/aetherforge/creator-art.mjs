import { readFile, stat } from "node:fs/promises";
import {
  createArtReceipt,
  maxImageBytes,
  maxReceiptBytes,
  simulateArtCue,
  verifyArtReceipt,
} from "../../apps/web/public/showcase/aetherforge/creator-assets.mjs";

const usage = `Usage:
  node docs/aetherforge/creator-art.mjs create <realm.json> <image.png> <record-id> <open|closed> <creator> <alt> [source-ref] --owner-declared
  node docs/aetherforge/creator-art.mjs <verify|simulate|phaser> <realm.json> <image.png> <art-receipt.json>`;

async function boundedRead(path, limit) {
  const info = await stat(path);
  if (!info.isFile() || info.size > limit)
    throw Error("Input exceeds the file limit.");
  const bytes = await readFile(path);
  if (bytes.length > limit) throw Error("Input exceeds the file limit.");
  return bytes;
}

async function run([command, cartridge, image, ...args]) {
  const create = command === "create";
  if (
    !cartridge ||
    !image ||
    (create
      ? ![5, 6].includes(args.length) || args.at(-1) !== "--owner-declared"
      : !["verify", "simulate", "phaser"].includes(command) ||
        args.length !== 1)
  ) {
    throw Error(usage);
  }

  const pack = JSON.parse(await boundedRead(cartridge, 256_000));
  const imageBytes = await boundedRead(image, maxImageBytes);

  if (create) {
    const [record, phase, creator, alt, sourceRef = ""] = args.slice(0, -1);
    return createArtReceipt(
      pack,
      { record, phase, creator, alt, sourceRef },
      imageBytes,
    );
  }

  const input = JSON.parse(await boundedRead(args[0], maxReceiptBytes));
  const receipt = await verifyArtReceipt(pack, input, imageBytes);

  if (command === "phaser") {
    return {
      encounterArt: {
        files: [
          {
            type: "image",
            key: receipt.filename.slice(0, -4),
            url: receipt.filename,
          },
        ],
      },
    };
  }
  if (command === "simulate") return simulateArtCue(pack, receipt);
  return receipt;
}

try {
  const result = await run(process.argv.slice(2));
  process.stdout.write(JSON.stringify(result, null, 2) + "\n");
} catch (error) {
  process.stderr.write(error.message + "\n");
  process.exitCode = 1;
}
