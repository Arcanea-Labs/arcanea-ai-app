import Link from "next/link";
import { FirstlightFeature } from "../gallery/firstlight-02/feature";

export function HeroShowcase() {
  return (
    <FirstlightFeature>
      <nav aria-label="More from Arcanea">
        <Link href="/shop/sample">Read the free World Starter</Link>
        <a href="https://suno.com/playlist/898c6c67-1b25-495f-82ce-53d9139d9a25">
          Hear Arcanean Choir on Suno
        </a>
      </nav>
    </FirstlightFeature>
  );
}
