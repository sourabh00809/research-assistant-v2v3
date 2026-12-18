"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, LogOut, Mail, ShieldAlert, User } from "lucide-react";
import { postApi } from "../../lib/api";
import { useUser } from "../../components/AuthProvider";
import { useAuthGuard } from "../../components/useAuthGuard";
import { createClient } from "../../lib/supabase/client";
import {
  Panel,
  LoadingSpinner,
  PageHeader,
  NoticeBanner,
  ErrorBanner,
} from "../../components/ui";
import SidebarLayout from "../../components/SidebarLayout";

const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL || "";

const SECTIONS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "password", label: "Password", icon: KeyRound },
  { id: "notifications", label: "Notifications", icon: Mail },
  { id: "api", label: "API keys", icon: KeyRound },
  { id: "danger", label: "Danger zone", icon: ShieldAlert },
];

function getRole(email: string | undefined): string {
  return email === ADMIN_EMAIL ? "admin" : "user";
}

export default function SettingsPage() {
  const router = useRouter();
  const { user } = useUser();
  const { isLoaded, isSignedIn } = useAuthGuard();
  const [teamName, setTeamName] = useState("Research Lab");
  const [saving, setSaving] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);

  function showMessage(msg: string, type: "success" | "error" = "success") {
    setMessage(msg);
    setMessageType(type);
  }

  async function saveTeamName() {
    if (!teamName.trim()) return;
    setSaving("team");
    setMessage("");
    try {
      await postApi("/api/v1/settings/team", { name: teamName.trim() });
      showMessage("Team name updated.");
    } catch {
      showMessage("Failed to update team name.", "error");
    }
    setSaving("");
  }

  async function saveNotifications(pref: string) {
    setSaving(pref);
    setMessage("");
    try {
      await postApi("/api/v1/settings/notifications", { email_notifications: pref });
      showMessage(`Notification preference saved: ${pref}`);
    } catch {
      showMessage("Failed to save notification preference.", "error");
    }
    setSaving("");
  }

  async function handlePasswordChange() {
    if (!currentPassword || !newPassword) {
      showMessage("Please fill in both fields.", "error");
      return;
    }
    if (newPassword.length < 8) {
      showMessage("New password must be at least 8 characters.", "error");
      return;
    }
    setChangingPassword(true);
    try {
      const supabase = createClient();
      if (!supabase) throw new Error("Auth not available.");
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      showMessage("Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      showMessage(err instanceof Error ? err.message : "Failed to change password.", "error");
    }
    setChangingPassword(false);
  }

  async function handleDeleteAccount() {
    if (deleteConfirm !== "DELETE") {
      showMessage('Type "DELETE" to confirm.', "error");
      return;
    }
    setDeleting(true);
    try {
      const supabase = createClient();
      if (!supabase) throw new Error("Auth not available.");
      const { error } = await supabase.rpc("delete_user_account");
      if (error) throw error;
      await supabase.auth.signOut();
      router.replace("/");
    } catch (err) {
      showMessage(err instanceof Error ? err.message : "Failed to delete account.", "error");
      setDeleting(false);
    }
  }

  if (!isLoaded) return <SidebarLayout><LoadingSpinner text="Loading..." /></SidebarLayout>;
  if (!isSignedIn) return null;

  const email = user?.primaryEmailAddress?.emailAddress ?? user?.email ?? "—";
  const role = getRole(user?.primaryEmailAddress?.emailAddress ?? undefined);

  return (
    <SidebarLayout>
      <div className="mx-auto max-w-[1120px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <PageHeader
          eyebrow="Account"
          title="Settings"
          description="Manage your profile, security, notification preferences and account lifecycle."
          actions={
            <Link href="/sign-out" className="btn btn-secondary">
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </Link>
          }
        />

        {message && (
          <div className="mt-6">
            {messageType === "success" ? (
              <NoticeBanner message={message} />
            ) : (
              <ErrorBanner message={message} />
            )}
          </div>
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-[220px_1fr]">
          <nav className="hidden self-start lg:sticky lg:top-6 lg:block" aria-label="Settings sections">
            <p className="kicker mb-2">Sections</p>
            <div className="grid gap-0.5">
              {SECTIONS.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12px] text-ink2 transition hover:bg-surface hover:text-ink"
                >
                  <section.icon className="h-3.5 w-3.5 text-ink3" />
                  {section.label}
                </a>
              ))}
            </div>
            <div className="mt-5 border-t border-hairline-soft pt-4">
              <p className="kicker">Account</p>
              <p className="mt-2 truncate text-[11px] text-ink2" title={email}>
                {email}
              </p>
              <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-ink3">
                {role}
              </p>
            </div>
          </nav>

          <div className="grid gap-6">
            <section id="profile" className="scroll-mt-24">
              <Panel title="Profile" meta="identity">
                <dl className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <dt className="kicker">Email</dt>
                    <dd className="mt-1.5 break-words text-[12px] text-ink2">{email}</dd>
                  </div>
                  <div>
                    <dt className="kicker">Role</dt>
                    <dd className="mt-1.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-canvas2 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-ink2">
                        <span className="h-1 w-1 rounded-full bg-accent" />
                        {role}
                      </span>
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 border-t border-hairline-soft pt-4">
                  <label className="grid gap-1.5">
                    <span className="kicker">Team name</span>
                    <div className="flex flex-wrap gap-2">
                      <input
                        value={teamName}
                        onChange={(e) => setTeamName(e.target.value)}
                        className="input flex-1"
                        aria-label="Team name"
                      />
                      <button
                        type="button"
                        disabled={saving === "team"}
                        onClick={saveTeamName}
                        className="btn btn-secondary"
                      >
                        {saving === "team" ? "Saving..." : "Save"}
                      </button>
                    </div>
                  </label>
                </div>
              </Panel>
            </section>

            <section id="password" className="scroll-mt-24">
              <Panel title="Password" meta="security">
                <p className="text-[12px] leading-relaxed text-ink2">
                  Update your account password. Use at least eight characters.
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1.5">
                    <span className="kicker">Current password</span>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="input"
                      autoComplete="current-password"
                    />
                  </label>
                  <label className="grid gap-1.5">
                    <span className="kicker">New password</span>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="input"
                      placeholder="Minimum 8 characters"
                      autoComplete="new-password"
                    />
                  </label>
                </div>
                <button
                  type="button"
                  disabled={changingPassword}
                  onClick={handlePasswordChange}
                  className="btn btn-primary mt-4"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  {changingPassword ? "Changing..." : "Change password"}
                </button>
              </Panel>
            </section>

            <section id="notifications" className="scroll-mt-24">
              <Panel title="Email notifications" meta="preferences">
                <p className="text-[12px] leading-relaxed text-ink2">
                  Choose which updates arrive by email. In-app notifications are always recorded.
                </p>
                <div className="mt-4 grid gap-2 sm:grid-cols-3">
                  {[
                    { key: "all", label: "All updates", detail: "Every research event" },
                    { key: "approvals", label: "Approvals only", detail: "Decisions needing review" },
                    { key: "none", label: "None", detail: "No email" },
                  ].map((pref) => (
                    <button
                      key={pref.key}
                      type="button"
                      disabled={saving === pref.key}
                      onClick={() => saveNotifications(pref.key)}
                      className="rounded-lg border border-hairline bg-canvas2 px-3 py-3 text-left transition hover:border-ink3 disabled:opacity-50"
                    >
                      <span className="block text-[12px] font-medium text-ink2">
                        {saving === pref.key ? "Saving..." : pref.label}
                      </span>
                      <span className="mt-0.5 block font-mono text-[8px] uppercase tracking-[0.1em] text-ink3">
                        {pref.detail}
                      </span>
                    </button>
                  ))}
                </div>
              </Panel>
            </section>

            <section id="api" className="scroll-mt-24">
              <Panel title="API keys" meta="developer access">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="max-w-[54ch] text-[12px] leading-relaxed text-ink2">
                    Programmatic access to your projects and research pipeline. Key management is not
                    enabled yet, so no keys are shown or generated here.
                  </p>
                  <span className="rounded-full border border-hairline bg-canvas2 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-ink3">
                    Coming soon
                  </span>
                </div>
              </Panel>
            </section>

            <section id="danger" className="scroll-mt-24">
              <Panel title="Danger zone" meta="irreversible">
                <p className="text-[12px] leading-relaxed text-danger">
                  Deleting your account is permanent and cannot be undone. Projects, briefs,
                  evidence and plans will be removed.
                </p>
                <div className="mt-4 grid gap-3 sm:max-w-[420px]">
                  <label className="grid gap-1.5">
                    <span className="kicker">Type DELETE to confirm</span>
                    <input
                      type="text"
                      value={deleteConfirm}
                      onChange={(e) => setDeleteConfirm(e.target.value)}
                      className="input"
                      placeholder="DELETE"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={deleting || deleteConfirm !== "DELETE"}
                    onClick={handleDeleteAccount}
                    className="btn w-full border border-danger bg-transparent text-danger hover:bg-danger hover:text-canvas sm:w-auto"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    {deleting ? "Deleting..." : "Delete account"}
                  </button>
                </div>
              </Panel>
            </section>
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}
