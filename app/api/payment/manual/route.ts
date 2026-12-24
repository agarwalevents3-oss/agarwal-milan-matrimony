
import { z } from "zod";
import { route } from "@/lib/api/handler";
import { createAdminClient } from "@/lib/supabase/admin";
import { getMembershipPlan } from "@/lib/services/membership";
import {
  badRequest,
  fromPostgres,
} from "@/lib/utils/errors";

export const runtime = "nodejs";

const schema = z.object({
  utrReference: z.string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{6,40}$/, {
      message: "Please enter a valid transaction reference.",
    }),

  acceptedPolicies: z.literal(true, {
    message: "Please accept the Terms and Refund Policy.",
  }),
});

export const POST = route(
  {
    access: "user",
    schema,
    rateLimit: {
      limit: 10,
      windowSeconds: 3600,
    },
  },

  async ({ body, user }) => {
    const db = createAdminClient();

    const { data: registration, error: regError } = await db
      .from("registrations")
      .select("id, status, payment_status")
      .eq("user_id", user!.id)
      .maybeSingle();

    if (regError) throw fromPostgres(regError);

    if (!registration) {
      throw badRequest("Registration not found.");
    }

    if (
      !["PAYMENT_PENDING", "PAYMENT_FAILED"]
        .includes(registration.status) ||
      registration.payment_status === "SUCCESS"
    ) {
      throw badRequest(
        "There is no payment outstanding on your registration."
      );
    }

    const { data: existing, error: existingError } = await db
      .from("payments")
      .select("id, utr_reference")
      .eq("registration_id", registration.id)
      .eq("gateway", "manual_upi")
      .eq("status", "INITIATED")
      .maybeSingle();

    if (existingError) throw fromPostgres(existingError);

    if (existing) {
      if (existing.utr_reference === body.utrReference) {
        return {
          ok: true,
          paymentId: existing.id,
          status: "INITIATED",
        };
      }

      throw badRequest(
        "A payment reference is already awaiting verification."
      );
    }

    const plan = await getMembershipPlan();

    if (
      !plan.price ||
      Number(plan.price.amount) <= 0 ||
      plan.price.currency !== "INR"
    ) {
      throw badRequest(
        "Membership payment is currently unavailable."
      );
    }

    if (registration.status === "PAYMENT_FAILED") {
      const { error } = await db.rpc(
        "begin_payment_retry",
        { p_user_id: user!.id }
      );

      if (error) throw fromPostgres(error);
    }

    const { data: payment, error } = await db
      .from("payments")
      .insert({
        user_id: user!.id,
        registration_id: registration.id,
        amount: plan.price.amount,
        currency: plan.price.currency,
        status: "INITIATED",
        gateway: "manual_upi",
        utr_reference: body.utrReference,
        signature_verified: false,
        raw_response: {
          method: "manual_upi",
          acceptedPolicies: true,
          submittedAt: new Date().toISOString(),
        },
      })
      .select("id")
      .single();

    if (error) {
      if (error.code === "23505") {
        throw badRequest(
          "This reference is already in use or a payment is awaiting verification."
        );
      }

      throw fromPostgres(error);
    }

    if (!payment) {
      throw badRequest("Unable to submit payment.");
    }

    return {
      ok: true,
      paymentId: payment.id,
      status: "INITIATED",
    };
  }
);
