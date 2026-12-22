import type { Metadata } from "next";
import { Suspense } from "react";
import { CollectionView } from "@/components/shop/collection-view";

export const metadata: Metadata = {
  title: "Your collection",
  robots: { index: false, follow: false },
};

export default function CollectionPage() {
  return (
    <Suspense fallback={null}>
      <CollectionView />
    </Suspense>
  );
}
