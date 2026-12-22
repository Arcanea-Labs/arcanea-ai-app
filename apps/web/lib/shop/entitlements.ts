/**
 * Server-only access to the shop entitlement functions. Every call goes
 * through a security-definer function with the service-role client, so the
 * application never computes edition numbers or ownership itself.
 */

import { createAdminClient } from "@/lib/supabase/server";

type RpcClient = {
  rpc: (
    fn: string,
    args: Record<string, unknown>,
  ) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
};

export class ShopLedgerError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ShopLedgerError";
  }
}

async function call<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const client = createAdminClient() as unknown as RpcClient;
  const { data, error } = await client.rpc(fn, args);
  if (error) throw new ShopLedgerError(`${fn} failed: ${error.message}`);
  return data as T;
}

export type ReserveResult =
  | {
      ok: true;
      reservationId: string;
      editionNo: number;
      expiresAt: string;
      resumed: boolean;
    }
  | { ok: false; reason: "sold_out" | "already_owned" | "sealed" };

export function reserveEdition(input: {
  sku: string;
  workId: string;
  cap: number | null;
  userId: string;
}): Promise<ReserveResult> {
  return call<ReserveResult>("shop_reserve_edition", {
    p_sku: input.sku,
    p_work: input.workId,
    p_cap: input.cap,
    p_user: input.userId,
  });
}

export interface EditionAvailability {
  issued: number;
  held: number;
  cap: number | null;
  sealed: boolean;
  remaining: number | null;
}

export function editionAvailability(
  sku: string,
  workId: string,
  cap: number | null,
): Promise<EditionAvailability> {
  return call<EditionAvailability>("shop_edition_availability", {
    p_sku: sku,
    p_work: workId,
    p_cap: cap,
  });
}

export interface CertificateRecord {
  found: boolean;
  certificateId?: string;
  sku?: string;
  workId?: string;
  tier?: string;
  editionNo?: number | null;
  status?: "active" | "pending_refund" | "revoked";
  licenseRefs?: string[];
  issuedAt?: string;
  registerHash?: string | null;
  registerPrevHash?: string | null;
  registerSeq?: number | null;
}

export const CERTIFICATE_ID = /^cert_[0-9a-f]{24}$/;

export function verifyCertificate(id: string): Promise<CertificateRecord> {
  if (!CERTIFICATE_ID.test(id)) return Promise.resolve({ found: false });
  return call<CertificateRecord>("shop_verify_certificate", {
    p_certificate: id,
  });
}
