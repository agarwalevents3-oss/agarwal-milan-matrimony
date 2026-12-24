
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/guards";
import { getMembershipPlan } from "@/lib/services/membership";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatPrice } from "@/lib/membership";
import { MembershipSummary } from "./MembershipSummary";
import { PaymentPanel } from "./PaymentPanel";
import { Alert } from "@/components/ui/Alert";

export const metadata: Metadata = {
  title: "Payment",
  robots: { index: false },
};

export default async function PaymentPage() {
  const user = await requireUser();

  // Preserve existing registration routing.
  if (user.registrationStatus === "DRAFT") {
    redirect("/register");
  }

  if (
    !["SUBMITTED", "PAYMENT_PENDING", "PAYMENT_FAILED"]
      .includes(user.registrationStatus)
  ) {
    redirect("/status");
  }

  // Preserve existing membership plan and pricing.
  const plan = await getMembershipPlan();

  // Check whether the user already submitted a UPI reference.
  const db = createAdminClient();

  const { data: pendingPayment, error } = await db
    .from("payments")
    .select("utr_reference")
    .eq("user_id", user.id)
    .eq("gateway", "manual_upi")
    .eq("status", "INITIATED")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("[payment] Unable to retrieve payment:", error);
    throw new Error("Unable to retrieve payment status.");
  }

  return (
    <div className="container-page flex justify-center py-10 sm:py-16">
      <div className="w-full max-w-2xl">
        <div className="rounded-card border border-line bg-surface p-6 shadow-soft sm:p-9">

          <h1 className="text-2xl sm:text-3xl">
            Complete your registration
          </h1>

          <p className="mt-2 text-sm text-muted">
            Registration{" "}
            <span className="font-mono text-ink">
              {user.registrationId}
            </span>
          </p>

          {user.registrationStatus === "PAYMENT_FAILED" && (
            <div className="mt-5">
              <Alert
                tone="danger"
                title="Your last payment could not be verified"
              >
                Please contact our team if money was debited
                before making another payment.
              </Alert>
            </div>
          )}

          <div className="mt-7">
            <MembershipSummary plan={plan} />
          </div>

          <div className="mt-7">
            <PaymentPanel
              key={pendingPayment?.utr_reference ?? "new-payment"}
              amountLabel={
                plan.price &&
                Number(plan.price.amount) > 0 &&
                plan.price.currency === "INR"
                  ? formatPrice(plan.price)
                  : null
              }
              planName={plan.name}
              pendingReference={
                pendingPayment?.utr_reference ?? null
              }
            />
          </div>

        </div>
      </div>
    </div>
  );
}
