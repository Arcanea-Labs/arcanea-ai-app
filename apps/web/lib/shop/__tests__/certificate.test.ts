import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import test from "node:test";
import { canonicalJson, signCertificate, verifyCertificateSignature } from "../certificate";

const record = { found: true, certificateId: "cert_0123456789abcdef01234567", sku: "ARC-HOPE-FOLIO", workId: "goh-02", tier: "folio", editionNo: 7, status: "active" as const };

test("canonical JSON ignores key order and undefined", () => {
  assert.equal(canonicalJson({ b: 1, a: [2, { d: undefined, c: 3 }] }), '{"a":[2,{"c":3}],"b":1}');
});

test("signed certificates verify and tampering is detected", () => {
  const { privateKey } = generateKeyPairSync("ed25519");
  const pem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
  const s = signCertificate(record, { SHOP_CERT_SIGNING_KEY: pem });
  assert.equal(s.algorithm, "ed25519");
  assert.ok(s.signature && s.publicKey);
  assert.equal(verifyCertificateSignature(record, s.signature!, s.publicKey!), true);
  assert.equal(verifyCertificateSignature({ ...record, editionNo: 1 }, s.signature!, s.publicKey!), false);
  assert.equal(verifyCertificateSignature(record, "AAAA", s.publicKey!), false);
});

test("without a key the record is served unsigned and says so", () => {
  assert.deepEqual(signCertificate(record, {}), { signature: null, algorithm: null, publicKey: null });
});
