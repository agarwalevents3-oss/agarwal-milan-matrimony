"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ManualPaymentActions({
  paymentId,
}: {
  paymentId: string;
}) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");

  async function confirmPayment() {
    if (loading || confirmed) return;

    const accepted = window.confirm(
      "Have you verified the UTR and received the correct payment in your bank account?"
    );

    if (!accepted) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "/api/admin/confirm-payment",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            paymentId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || data.ok === false) {
        throw new Error(
          typeof data.error === "string"
            ? data.error
            : data.error?.message ||
              data.message ||
              "Unable to confirm payment."
        );
      }

      setConfirmed(true);
      router.refresh();

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={confirmPayment}
        disabled={loading || confirmed}
        className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {confirmed
          ? "Payment Confirmed"
          : loading
          ? "Confirming..."
          : "Confirm Payment"}
      </button>

      {error && (
        <p className="mt-2 text-xs text-red-600">
          {error}
        </p>
      )}

      {confirmed && (
        <p className="mt-2 text-xs text-green-700">
          Payment confirmed successfully.
        </p>
      )}
    </div>
  );
}
