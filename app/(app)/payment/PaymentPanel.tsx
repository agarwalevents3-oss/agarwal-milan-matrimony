
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, CheckCircle2 } from "lucide-react";
import { apiPost } from "@/lib/api/client";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

const MEMBERSHIP_PLANS = [
  {
    name: "Silver",
    price: 1999,
    validity: "3 Months",
    style: "border-slate-300 bg-slate-50",
    color: "text-slate-700",
  },
  {
    name: "Gold",
    price: 2999,
    validity: "6 Months",
    style: "border-amber-300 bg-amber-50",
    color: "text-amber-700",
  },
  {
    name: "Diamond",
    price: 3999,
    validity: "12 Months",
    style: "border-sky-300 bg-sky-50",
    color: "text-sky-700",
  },
];

const QR_IMAGE = "/upi-qr.webp.jpeg";

export function PaymentPanel({
  amountLabel,
  pendingReference = null,
}: {
  amountLabel: string | null;
  planName: string;
  pendingReference?: string | null;
}) {
  const router = useRouter();

  const [error, setError] = useState<string | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [utr, setUtr] = useState("");
  const [busy, setBusy] = useState(false);

  const [submittedReference, setSubmittedReference] =
    useState<string | null>(pendingReference);

  const reference = submittedReference || pendingReference;

  const validUtr = /^[A-Z0-9]{6,40}$/.test(
    utr.trim().toUpperCase()
  );

  const canSubmit =
    accepted && validUtr && !busy && !!amountLabel;

  async function submitPayment() {
    if (!canSubmit) return;

    setError(null);
    setBusy(true);

    try {
      const normalizedUtr = utr.trim().toUpperCase();

      await apiPost("/api/payment/manual", {
        utrReference: normalizedUtr,
        acceptedPolicies: true,
      });

      setSubmittedReference(normalizedUtr);
      router.refresh();

    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Unable to submit payment details. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  if (reference) {
    return (
      <div className="rounded-card border border-line bg-canvas p-6 text-center">

        <CheckCircle2
          className="mx-auto mb-4 h-12 w-12 text-success"
          aria-hidden
        />

        <h2 className="text-xl font-semibold text-ink">
          Payment Reference Submitted
        </h2>

        <p className="mt-3 text-sm text-body">
          Your payment details have been submitted successfully.
          Our team will verify your transaction.
        </p>

        <p className="mt-4 text-sm font-medium">
          Reference: {reference}
        </p>

        <p className="mt-3 text-sm text-muted">
          Please do not make another payment while verification
          is pending.
        </p>

        <div className="mt-5">
          <Button
            onClick={() => router.refresh()}
            variant="secondary"
          >
            Check Payment Status
          </Button>
        </div>

      </div>
    );
  }

  if (!amountLabel) {
    return (
      <Alert tone="warning" title="Payment unavailable">
        The membership price has not been configured.
        Please contact our team.
      </Alert>
    );
  }

  return (
    <div className="flex flex-col gap-5">

      {error && <Alert tone="danger">{error}</Alert>}

      {/* Membership Plans */}

      <div className="rounded-card border border-line bg-surface p-5 sm:p-6">

        <h2 className="text-center text-xl font-semibold text-ink">
          Membership Plans
        </h2>

        <p className="mt-2 text-center text-sm text-muted">
          Choose the membership that suits your requirements.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">

          {MEMBERSHIP_PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-xl border p-4 text-center ${plan.style}`}
            >

              <h3 className={`text-xl font-bold ${plan.color}`}>
                {plan.name}
              </h3>

              <p className="mt-2 text-sm font-medium text-muted">
                {plan.validity}
              </p>

              <p className="mt-4 text-2xl font-bold text-ink">
                ₹{plan.price.toLocaleString("en-IN")}
              </p>

              <p className="mt-1 text-xs text-muted">
                + 18% GST
              </p>

              <div className="mt-4 border-t border-black/10 pt-3">

                <p className="text-xs text-muted">
                  Total Payable
                </p>

                <p className={`mt-1 text-lg font-bold ${plan.color}`}>
                  ₹{(plan.price * 1.18).toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>

              </div>

            </div>
          ))}

        </div>

        <p className="mt-4 text-center text-xs text-muted">
          All membership prices are subject to 18% GST.
        </p>

      </div>

      {/* Payment Conditions */}

      <div className="rounded-card border border-line bg-canvas p-5 text-sm">

        <p className="font-medium text-ink">
          Payment conditions
        </p>

        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-body">

          <li>
            Please pay the total amount, including GST,
            for your preferred membership plan.
          </li>

          <li>
            Your profile will be sent for verification
            once our team confirms your payment.
          </li>

          <li>
            Membership benefits begin only after our team
            verifies your profile.
          </li>

          <li>
            Refunds and cancellations are handled under
            our Refund &amp; Cancellation Policy.
          </li>

        </ul>

        <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface p-4">

          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            disabled={busy}
            className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
          />

          <span className="text-body">

            I have read and agree to the{" "}

            <a
              href="/terms"
              target="_blank"
              rel="noopener"
              className="font-medium text-primary underline underline-offset-2"
            >
              Terms &amp; Conditions
            </a>{" "}

            and{" "}

            <a
              href="/refund-policy"
              target="_blank"
              rel="noopener"
              className="font-medium text-primary underline underline-offset-2"
            >
              Refund &amp; Cancellation Policy
            </a>.

          </span>

        </label>

      </div>

      {/* UPI Payment */}

      {accepted && (
        <>

          <div className="rounded-card border border-line bg-surface p-6 text-center">

            <h2 className="text-xl font-semibold text-ink">
              Pay using UPI
            </h2>

            <p className="mt-2 text-sm text-muted">
              Scan the QR code and pay the total amount
              for your preferred membership plan.
            </p>

            <img
              src={QR_IMAGE}
              alt="Agarwal Milan Matrimony UPI payment QR code"
              className="mx-auto mt-5 w-64 max-w-full rounded-xl"
            />

            <p className="mt-4 text-sm text-body">
              Scan using PhonePe, Google Pay, Paytm
              or any supported UPI application.
            </p>

            <p className="mt-2 text-xs text-muted">
              Please verify the beneficiary name and
              the exact payment amount before completing
              your transaction.
            </p>

            <a
              href={QR_IMAGE}
              download="agarwal-milan-upi-qr.jpeg"
              className="mt-4 inline-block rounded-lg border border-primary px-4 py-2 text-sm font-medium text-primary"
            >
              Save QR Code
            </a>

            <p className="mt-3 text-xs text-muted">
              Paying from your mobile? Save the QR code
              and open it in your UPI application.
            </p>

          </div>

          {/* UTR Reference */}

          <div className="rounded-card border border-line bg-surface p-5">

            <h3 className="mb-4 font-semibold text-ink">
              Submit Payment Details
            </h3>

            <label
              htmlFor="utr"
              className="mb-2 block text-sm font-medium text-ink"
            >
              UTR / Transaction Reference Number
            </label>

            <input
              id="utr"
              type="text"
              value={utr}
              onChange={(e) => setUtr(e.target.value)}
              placeholder="Enter your transaction reference"
              maxLength={40}
              disabled={busy}
              autoComplete="off"
              className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm"
            />

            <p className="mt-2 text-xs text-muted">
              Enter the reference number displayed in your
              UPI application after successful payment.
            </p>

          </div>

          <Button
            size="lg"
            onClick={submitPayment}
            disabled={!canSubmit}
          >
            {busy
              ? "Submitting..."
              : "Submit Payment Reference"}
          </Button>

        </>
      )}

      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted">

        <ShieldCheck
          className="h-3.5 w-3.5 shrink-0"
          aria-hidden
        />

        Your payment will be manually verified before
        your profile advances.

      </p>

    </div>
  );
}
