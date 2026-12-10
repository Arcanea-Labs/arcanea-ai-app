import { Metadata } from "next";
import {
  getCanonicalRealms,
  getLinguisticFamilies,
  getCanonicalEpochs,
  getCanonicalGuardians,
  getMonomythStages,
  projectAtlasStaging,
} from "@arcanea/world-engine";
import { AtlasClient } from "./atlas-client";
import atlasFixture from "../../../../packages/world-engine/fixtures/atlas-staging.json";

export const metadata: Metadata = {
  title: "Multiverse Atlas: Realms, Corridors and Dialects | Arcanea",
  description:
    "Explore the realms of the Kingdom of Light: the corridors between them, the languages spoken in each, and the stages of the hero's journey.",
  openGraph: {
    title: "Multiverse Atlas: Realms, Corridors and Dialects | Arcanea",
    description:
      "Explore the realms of the Kingdom of Light: the corridors between them, the languages spoken in each, and the stages of the hero's journey.",
  },
  alternates: { canonical: "/atlas" },
};

export default function AtlasPage() {
  const realms = getCanonicalRealms();
  const linguisticFamilies = getLinguisticFamilies();
  const epochs = getCanonicalEpochs();
  const guardians = getCanonicalGuardians();
  const monomythStages = getMonomythStages();

  return (
    <AtlasClient
      initialRealms={realms}
      linguisticFamilies={linguisticFamilies}
      epochs={epochs}
      guardians={guardians}
      monomythStages={monomythStages}
      geographicAtlas={projectAtlasStaging(atlasFixture)}
    />
  );
}
