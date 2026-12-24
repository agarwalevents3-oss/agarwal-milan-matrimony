import { z } from "zod";
import { route, audit } from "@/lib/api/handler";
import { createAdminClient } from "@/lib/supabase/admin";
import { badRequest, fromPostgres } from "@/lib/utils/errors";

export const runtime = "nodejs";

export const POST = route(
  {
    access: "admin",
    schema: z.object({
      paymentId: z.string().uuid(),
    }),
  },
  async ({ body, user }) => {
    const db = createAdminClient();

    const { data: payment, error: paymentError } = await db
      .from("payments")
      .select("id, user_id, registration_id, gateway, status, utr_reference")
      .eq("id", body.paymentId)
      .maybeSingle();

    if (paymentError) {
      throw fromPostgres(paymentError);
    }

    if (!payment) {
      throw badRequest("Payment not found.");
    }

    if (payment.gateway !== "manual_upi") {
      throw badRequest("This is not a manual UPI payment.");
    }

    if (!payment.utr_reference) {
      throw badRequest("UTR reference is missing.");
    }

    if (payment.status === "SUCCESS") {
      return {
        ok: true,
        already: true,
        message: "Payment is already confirmed.",
      };
    }

    if (payment.status !== "INITIATED") {
      throw badRequest("Payment is not awaiting confirmation.");
    }

    const { data, error } = await db.rpc(
      "confirm_manual_payment",
      {
        p_payment_id: payment.id,
      }
    );

    if (error) {
      throw fromPostgres(error);
    }

    await audit(user!.id, "CONFIRM_MANUAL_PAYMENT", {
      type: "payment",
      id: payment.id,
    });

    return {
      ok: true,
      message: "Payment confirmed successfully.",
      result: data,
    };
  }
);
