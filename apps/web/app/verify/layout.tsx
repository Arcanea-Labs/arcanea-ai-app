import type { ReactNode } from "react";
import "../shop/shop.css";
import "../shop/shop-gallery.css";

export default function VerifyLayout({ children }: { children: ReactNode }) {
  return <div className="arc-shop">{children}</div>;
}
