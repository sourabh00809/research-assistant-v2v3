"use client";

import { useRouter } from "next/navigation";
import { useAuth, SignIn } from "@clerk/nextjs";
import { LoadingSpinner } from "../../components/ui";

export default function LoginPage() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();

  if (isLoaded && isSignedIn) {
    router.replace("/projects");
    return null;
  }

  if (!isLoaded) return <LoadingSpinner text="Loading..." />;

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream dark:bg-slate-900">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            Research Assistant
          </p>
          <h1 className="mt-2 text-2xl font-bold text-[#18211f] dark:text-slate-100">
            Sign in to continue
          </h1>
        </div>
        <SignIn
          afterSignInUrl="/projects"
          appearance={{
            elements: {
              rootBox: "w-full",
              card: "rounded-md border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800 shadow-none",
              header: "hidden",
              socialButtonsBlockButton:
                "border border-slate-300 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700 w-full",
              dividerLine: "bg-slate-300 dark:bg-slate-600",
              dividerText: "text-slate-500 text-sm",
              formFieldLabel:
                "text-sm font-medium text-slate-700 dark:text-slate-300",
              formFieldInput:
                "rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#18211f] placeholder:text-slate-400 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 dark:placeholder:text-slate-500",
              formButtonPrimary:
                "rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 shadow-none w-full",
              footerActionText:
                "text-sm text-slate-600 dark:text-slate-400",
              footerActionLink:
                "text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:underline",
              formFieldError:
                "text-sm text-red-600 dark:text-red-400",
              identityPreviewText:
                "text-sm text-slate-700 dark:text-slate-300",
              identityPreviewEditButton:
                "text-emerald-700 dark:text-emerald-400",
            },
            variables: {
              colorPrimary: "#047857",
              colorText: "#18211f",
              colorBackground: "#ffffff",
              colorInputBackground: "#ffffff",
              colorInputText: "#18211f",
              borderRadius: "0.375rem",
              fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
            },
          }}
        />
      </div>
    </div>
  );
}
