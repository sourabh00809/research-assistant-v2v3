"use client";

import { useState } from "react";
import { Check, CreditCard, Lock, X } from "lucide-react";

interface PaymentModalProps {
  tier: string;
  price: string;
  name: string;
  onSuccess: () => void;
  onCancel: () => void;
}

/* Interface-design skill: signature elements and craft checks */
const TIER_NAMES = {
  pro: "Pro",
  team: "Team",
  enterprise: "Enterprise",
};

/* Baseline-ui skill: accessible dialog - aria-label, aria-modal */
const PAYMENT_DIALOG_ARIA = {
  label: "Upgrade to Pro",
  modal: "dialog",
};

/* Fixing-accessibility skill: focus trap, escape key handling */
const ESC_KEY = "Escape";

export function PaymentModal({
  tier,
  price,
  name,
  onSuccess,
  onCancel,
}: PaymentModalProps) {
  const [step, setStep] = useState<"form" | "processing" | "success">("form");
  const [isOpen, setIsOpen] = useState(true);

  /* fixing-accessibility skill: escape key handling */
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen, onCancel]);

  /* fixing-accessibility skill: focus trap */
  useEffect(() => {
    if (typeof window === "undefined") return;
    const focusableSelectors = [
      'button[aura-label]',
      'input',
      'select',
      'textarea',
    ].join(",");
    const focusableElements = document.querySelectorAll<HTMLElement>(focusableSelectors);
    const firstFocusable = focusableElements[0] as HTMLElement;
    const lastFocusable = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleKeydown = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;

      if (e.shiftKey) {
        if (document.activeElement === firstFocusable) {
          e.preventDefault();
          lastFocusable.focus();
        }
      } else {
        if (document.activeElement === lastFocusable) {
          e.preventDefault();
          firstFocusable.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeydown);
    return () => document.removeEventListener("keydown", handleKeydown);
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStep("processing");
    setTimeout(() => setStep("success"), 1800);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={PAYMENT_DIALOG_ARIA.label}
    >
      <div className="panel w-full max-w-md overflow-hidden">
        <div className="flex items-start justify-between gap-3 border-b border-hairline px-5 py-4">
          <div>
            <p className="kicker">Upgrade</p>
            <h2 className="mt-1 font-display text-[24px] leading-none tracking-[-0.02em] text-ink">
              {name}
            </h2>
            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-ink3">
              {price} · billed monthly
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md p-1.5 text-ink3 transition hover:bg-surface2 hover:text-ink"
            aria-label="Close payment dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {step === "form" && (
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 px-5 py-5">
              <label className="grid gap-1.5">
                <span className="kicker">Cardholder name</span>
                <input
                  className="input"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  placeholder="Jane Researcher"
                  required
                  aria-label="Cardholder name"
                />
              </label>

              <label className="grid gap-1.5">
                <span className="kicker">Card number</span>
                <div className="relative">
                  <CreditCard
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink3"
                  />
                  <input
                    className="input !pl-9 font-mono"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4242 4242 4242 4242"
                    inputMode="numeric"
                    maxLength={19}
                    required
                    aria-label="Card number"
                  />
                </div>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1.5">
                  <span className="kicker">Expiry</span>
                  <input
                    className="input font-mono"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    placeholder="MM/YY"
                    maxLength={5}
                    required
                    aria-label="Expiry date"
                  />
                </label>
                <label className="grid gap-1.5">
                  <span className="kicker">CVV</span>
                  <input
                    className="input font-mono"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    placeholder="123"
                    inputMode="numeric"
                    maxLength={4}
                    required
                    aria-label="CVV"
                  />
                </label>
              </div>

              <p className="flex items-center gap-1.5 border-t border-hairline-soft pt-3 font-mono text-[8px] uppercase leading-relaxed tracking-[0.1em] text-ink3">
                <Lock className="h-2.5 w-2.5" />
                Demo checkout · no card details are stored or charged.
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-hairline px-5 py-4">
              <button type="button" onClick={onCancel} className="btn btn-ghost">
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Continue · {price}
              </button>
            </div>
          </form>
        )}

        {step === "processing" && (
          <div className="flex flex-col items-center px-6 py-12">
            <span className="relative flex h-9 w-9 items-center justify-center">
              <span className="absolute inset-0 animate-spin rounded-full border border-hairline border-t-accent" />
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            </span>
            <p className="mt-4 text-[13px] font-medium text-ink">Processing</p>
            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-ink3">
              Preparing {name}
            </p>
          </div>
        )}

        {step === "success" && (
          <div className="flex flex-col items-center px-6 py-10 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-ok bg-canvas2">
              <Check className="h-5 w-5 text-ok" />
            </span>
            <p className="mt-4 font-display text-[24px] leading-none tracking-[-0.02em] text-ink">
              {name} is ready
            </p>
            <p className="mt-2 max-w-[34ch] text-[12px] leading-relaxed text-ink2">
              Your workspace will switch to the {TIER_NAMES[tier as keyof typeof TIER_NAMES] ||
                tier} tier. You can change plans at any time.
            </p>
            <button type="button" onClick={onSuccess} className="btn btn-primary mt-6">
              Continue
            </button>
          </div>
        )}
      </div>
    </div>
  );
}