"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, CheckCircle2 } from "lucide-react";
import { apiPost } from "@/lib/api/client";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export function PaymentPanel({
  amountLabel,
  planName,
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

      <div className="rounded-card border border-line bg-canvas p-5 text-sm">
        <p className="font-medium text-ink">
          Payment conditions
        </p>

        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-body">
          <li>
            The price, validity, benefits and contact rules
            above apply to this membership.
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

      {accepted && (
        <>
          <div className="rounded-card border border-line bg-surface p-6 text-center">

            <h2 className="text-xl font-semibold text-ink">
              Pay using UPI
            </h2>

            <p className="mt-2 text-sm text-muted">
              {planName}
            </p>

            <p className="mt-3 text-3xl font-bold text-primary">
              {amountLabel}
            </p>

            <img
              src="/upi-qr.webp.jpeg"
              alt="Agarwal Milan Matrimony UPI payment QR code"
              className="mx-auto mt-5 w-64 max-w-full rounded-xl"
            />

            <p className="mt-4 text-sm text-body">
              Scan the QR code using PhonePe, Google Pay,
              Paytm or any supported UPI application.
            </p>

            <p className="mt-2 text-xs text-muted">
              Please verify the beneficiary name and pay
              the exact membership amount shown above.
            </p>

            <a
              href="/upi-qr.webp.jpeg"
              download="agarwal-milan-upi-qr.webp.jpeg"
              className="mt-3 inline-block text-sm font-medium text-primary underline"
            >
              Save QR Code
            </a>

          </div>

          <div>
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
            {busy ? "Submitting..." : "Submit Payment Reference"}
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
