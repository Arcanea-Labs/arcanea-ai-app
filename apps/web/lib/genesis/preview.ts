import { notFound } from "next/navigation";

export function genesisPreviewEnabled() {
  const enabled = process.env.ARCANEA_GENESIS_PREVIEW === "1";
  const vercelPreview = process.env.VERCEL_ENV === "preview";
  const local = process.env.NODE_ENV !== "production" && !process.env.VERCEL;
  return enabled && (vercelPreview || local);
}

export function requireGenesisPreview() {
  if (!genesisPreviewEnabled()) notFound();
}

export function localRehearsalEnabled() {
  return (
    process.env.ARCANEA_GENESIS_REHEARSAL === "local" &&
    process.env.NODE_ENV !== "production" &&
    !process.env.VERCEL
  );
}
