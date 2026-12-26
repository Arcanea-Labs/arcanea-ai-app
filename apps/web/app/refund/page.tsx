import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Refund Policy",
  description:
    "Refund policy for Arcanea: plans are not open for checkout today; paid plans carry a 30-day no-questions refund on the first paid period when checkout opens.",
};

export default function RefundPage() {
  return (
    <div className="relative min-h-screen bg-cosmic-deep">
      <div className="mx-auto max-w-3xl px-6 py-24 text-white">
        <p className="text-sm uppercase tracking-[0.2em] text-atlantean-teal-aqua/80">
          Refund policy
        </p>
        <h1 className="mt-4 text-4xl font-display font-bold">
          Nothing is charged today.
        </h1>
        <div className="mt-8 space-y-6 text-text-secondary leading-relaxed">
          <p>
            Arcanea plans and products show checkout as closed today, so no
            order can be placed and no payment is taken. The free Spark plan and
            free tools cost nothing.
          </p>
          <h2 className="text-2xl font-display font-bold text-white mt-10">
            Paid plans when they open
          </h2>
          <p>
            When a paid plan opens, the offer page will state the price, billing
            period, included features and refund terms before checkout. Paid
            plans will carry a 30-day no-questions refund on the first paid
            period through the merchant of record named at checkout. You can
            cancel at any time and the first payment is refunded on request when
            the plan did not fit your work.
          </p>
          <h2 className="text-2xl font-display font-bold text-white mt-10">
            How to ask for a refund
          </h2>
          <p>
            Once a paid plan is live, reply to your receipt or email{" "}
            <a
              href="mailto:frank@frankx.ai?subject=Arcanea%20refund%20request"
              className="underline"
            >
              frank@frankx.ai
            </a>{" "}
            within 30 days of the first payment with your order reference. The
            merchant of record returns the money to the original payment method.
          </p>
          <h2 className="text-2xl font-display font-bold text-white mt-10">
            Who sells to you
          </h2>
          <p>
            Arcanea is operated by Frank Riemer, proprietor of Starlight
            Intelligence, a Dutch eenmanszaak in Amsterdam (KVK 42186809). See
            the{" "}
            <a href="https://www.frankx.ai/legal/imprint" className="underline">
              business imprint
            </a>{" "}
            for contact details, the{" "}
            <Link href="/terms" className="underline">
              Terms of Service
            </Link>{" "}
            and the{" "}
            <Link href="/privacy" className="underline">
              Privacy Policy
            </Link>
            .
          </p>
          <h2 className="text-2xl font-display font-bold text-white mt-10">
            Statutory rights
          </h2>
          <p>
            This policy applies alongside any rights you have under mandatory
            consumer law. Nothing here limits those rights.
          </p>
        </div>
      </div>
    </div>
  );
}
