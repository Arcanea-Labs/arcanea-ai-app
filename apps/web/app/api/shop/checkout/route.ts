import { handleCheckoutRequest } from "@/lib/shop/checkout";
import { reserveEdition } from "@/lib/shop/entitlements";
import { createCheckout } from "@/lib/billing/polar";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  return handleCheckoutRequest(request, process.env, {
    async getUser() {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      return user ? { id: user.id, email: user.email } : null;
    },
    reserve: reserveEdition,
    createCheckout,
  });
}
