"use client";

import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { ArrowUpRight, Check, CreditCard, Sparkles } from "lucide-react";
import { useUser } from "../../components/AuthProvider";
import { useAuthGuard } from "../../components/useAuthGuard";
import { api, postApi } from "../../lib/api";
import {
  Panel,
  LoadingSpinner,
  PageHeader,
  ErrorBanner,
  NoticeBanner,
  StatusBadge,
} from "../../components/ui";
import { PaymentModal } from "../../components/PaymentModal";
import SidebarLayout from "../../components/SidebarLayout";

interface Plan {
  tier: string;
  name: string;
  desc: string;
  price: string;
}

export default function BillingPage() {
  const { user } = useUser();
  const { isLoaded, isSignedIn } = useAuthGuard();
  const { data: plans, isLoading } = useSWR<Plan[]>(
    isSignedIn ? "/api/v1/billing/plans" : null,
    api
  );
  const [selected, setSelected] = useState<Plan | null>(null);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [currentTier, setCurrentTier] = useState("free");

  if (!isLoaded) return <SidebarLayout><LoadingSpinner text="Loading..." /></SidebarLayout>;
  if (!isSignedIn) return null;

  async function handleUpgrade() {
    if (!selected) return;
    setErrorMessage("");
    try {
      await postApi("/api/v1/billing/upgrade", { tier: selected.tier });
      setMessage(`Successfully upgraded to ${selected.name}.`);
      setCurrentTier(selected.tier);
    } catch {
      setErrorMessage("Upgrade failed. Please try again.");
    }
    setSelected(null);
  }

  return (
    <SidebarLayout>
      <div className="mx-auto max-w-[1120px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <PageHeader
          eyebrow="Account"
          title="Billing & usage"
          description="Choose the tier that matches your research cadence. Plan limits apply to investigations, uploads and agent runs."
          actions={
            <Link href="/settings" className="btn btn-secondary">
              Account settings
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          }
        >
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[8px] uppercase tracking-[0.14em] text-ink3">
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-ok" />
              {user?.primaryEmailAddress?.emailAddress ?? "Researcher"}
            </span>
            <span className="flex items-center gap-1.5">
              <CreditCard className="h-3 w-3" />
              current tier · {currentTier}
            </span>
          </div>
        </PageHeader>

        {(message || errorMessage) && (
          <div className="mt-6 grid gap-3">
            {errorMessage && <ErrorBanner message={errorMessage} />}
            {message && <NoticeBanner message={message} />}
          </div>
        )}

        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {isLoading ? (
            <div className="lg:col-span-3">
              <LoadingSpinner text="Loading plans..." />
            </div>
          ) : plans?.length ? (
            plans.map((plan) => {
              const active = currentTier === plan.tier;
              const featured = plan.tier === "pro";
              return (
                <article
                  key={plan.tier}
                  className={`panel relative flex flex-col p-5 ${
                    featured ? "ring-1 ring-[color:var(--accent)]" : ""
                  }`}
                >
                  {featured && (
                    <span className="absolute -top-2.5 left-5 inline-flex items-center gap-1 rounded-full border border-accent bg-canvas px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-accent">
                      <Sparkles className="h-2.5 w-2.5" />
                      recommended
                    </span>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-[28px] leading-none tracking-[-0.03em] text-ink">
                      {plan.name}
                    </h2>
                    {active ? <StatusBadge value="current" /> : null}
                  </div>
                  <p className="mt-3 font-display text-[30px] leading-none tracking-tightest text-ink">
                    {plan.price}
                  </p>
                  <p className="mt-3 min-h-[54px] text-[12px] leading-relaxed text-ink2">{plan.desc}</p>

                  <ul className="mt-4 grid gap-2 border-t border-hairline-soft pt-4">
                    {[
                      plan.tier === "free" ? "Core briefs" : "Expanded runs",
                      plan.tier === "team" ? "Shared workspace" : "Project memory",
                      plan.tier === "free" ? "Community sources" : "PDF ingestion",
                    ].map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-[11px] text-ink2">
                        <Check className="h-3 w-3 shrink-0 text-ok" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    className={`mt-5 w-full ${featured ? "btn btn-primary" : "btn btn-secondary"}`}
                    disabled={active}
                    onClick={() => setSelected(plan)}
                  >
                    {active ? "Current plan" : `Choose ${plan.name}`}
                  </button>
                </article>
              );
            })
          ) : (
            <div className="lg:col-span-3">
              <Panel title="Plans unavailable" meta="offline">
                <p className="text-[12px] text-ink2">
                  Billing plans could not be loaded. Check the backend connection and try again.
                </p>
              </Panel>
            </div>
          )}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <Panel title="What uses quota" meta="usage">
            <dl className="grid gap-3">
              {[
                ["Investigations", "Each research question run, including source search and extraction."],
                ["Paper uploads", "PDF ingestion, parsing and embedding into the project library."],
                ["Agent runs", "Supervised workflow steps and sandbox execution."],
                ["Exports", "Generated briefs, plans and scripts."],
              ].map(([term, definition]) => (
                <div key={term} className="border-t border-hairline-soft pt-2.5 first:border-t-0 first:pt-0">
                  <dt className="text-[11px] font-medium text-ink">{term}</dt>
                  <dd className="mt-0.5 text-[10px] leading-relaxed text-ink3">{definition}</dd>
                </div>
              ))}
            </dl>
          </Panel>

          <Panel title="Billing notes" meta="transparent">
            <div className="grid gap-3">
              <p className="text-[12px] leading-relaxed text-ink2">
                Tier changes apply immediately in this workspace. Payment details are not stored by
                Synora in this build.
              </p>
              <div className="rounded-lg border border-hairline bg-canvas2 p-3">
                <p className="kicker">Current tier</p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-ink2">
                  {currentTier}
                </p>
              </div>
              <p className="border-t border-hairline-soft pt-3 text-[10px] leading-relaxed text-ink3">
                If a plan does not appear, the billing service may be unavailable. Existing research
                data is never affected by a plan change.
              </p>
            </div>
          </Panel>
        </div>

        {selected && (
          <PaymentModal
            tier={selected.tier}
            price={selected.price}
            name={selected.name}
            onSuccess={handleUpgrade}
            onCancel={() => setSelected(null)}
          />
        )}
      </div>
    </SidebarLayout>
  );
}
