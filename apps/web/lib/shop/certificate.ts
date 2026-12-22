/**
 * Certificate signing. A certificate is the register record for one numbered
 * edition. When SHOP_CERT_SIGNING_KEY (PKCS8 PEM, Ed25519) is configured the
 * server signs the canonical JSON so a third party can verify it offline with
 * the published public key. Unconfigured, the record is served unsigned and
 * says so; the register hash chain still lets anyone check ordering.
 */

import {
  createPrivateKey,
  createPublicKey,
  sign as edSign,
  verify as edVerify,
} from "node:crypto";
import type { CertificateRecord } from "./entitlements";

export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (value && typeof value === "object") {
    const o = value as Record<string, unknown>;
    return `{${Object.keys(o)
      .filter((k) => o[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canonicalJson(o[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

function normalizePem(raw: string): string {
  return raw.includes("BEGIN") ? raw.replace(/\\n/g, "\n") : raw;
}

export function signCertificate(
  record: CertificateRecord,
  env: Record<string, string | undefined> = process.env,
): { signature: string | null; algorithm: "ed25519" | null; publicKey: string | null } {
  const raw = env.SHOP_CERT_SIGNING_KEY?.trim();
  if (!raw) return { signature: null, algorithm: null, publicKey: null };
  const key = createPrivateKey(normalizePem(raw));
  const signature = edSign(null, Buffer.from(canonicalJson(record)), key);
  const publicKey = createPublicKey(key)
    .export({ type: "spki", format: "pem" })
    .toString();
  return { signature: signature.toString("base64"), algorithm: "ed25519", publicKey };
}

export function verifyCertificateSignature(
  record: CertificateRecord,
  signature: string,
  publicKeyPem: string,
): boolean {
  try {
    return edVerify(
      null,
      Buffer.from(canonicalJson(record)),
      createPublicKey(publicKeyPem),
      Buffer.from(signature, "base64"),
    );
  } catch {
    return false;
  }
}
