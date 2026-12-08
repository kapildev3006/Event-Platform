"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { apiFetch } from "@/lib/api";
import { OrganizationDTO } from "@/lib/types";
import { loginSchema } from "@/lib/validators";

type FieldErrors = Partial<Record<"email" | "password", string>>;

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError("");

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        email: flat.email?.[0],
        password: flat.password?.[0],
      });
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      await apiFetch<{ organization: OrganizationDTO }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Could not sign in. Please try again."
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f3f7f8] text-[#0f172a]">
      <header className="border-b border-[#dbe4e8] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <BrandMark href="/" />
          <Link
            href="/signup"
            className="text-sm font-medium text-[#475569] transition-colors hover:text-[#0f172a]"
          >
            New here?{" "}
            <span className="font-semibold text-[#0d9488]">
              Create organization account
            </span>
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 items-center px-4 py-10 sm:px-6">
        <div className="grid w-full overflow-hidden rounded-2xl border border-[#dbe4e8] bg-white shadow-sm lg:grid-cols-12">
          <aside className="flex flex-col justify-between bg-gradient-to-br from-[#0f172a] via-[#112432] to-[#134e4a] p-7 text-white sm:p-9 lg:col-span-5">
            <div>
              <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#99f6e4]">
                Organizer portal
              </span>
              <h1 className="mt-4 text-2xl font-bold leading-snug text-white sm:text-3xl">
                Welcome back
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Sign in to manage your published event pages, edit registration
                forms, and download participant lists.
              </p>
            </div>

            <div className="mt-8 rounded-xl border border-white/10 bg-white/5 p-4 text-xs text-slate-300">
              <p className="font-semibold text-white">Protected access</p>
              <p className="mt-1 leading-relaxed">
                Sessions are stored in an HTTP-only cookie and every event query
                is scoped to your organization on the server.
              </p>
            </div>
          </aside>

          <div className="p-6 sm:p-9 lg:col-span-7">
            <h2 className="text-xl font-bold text-[#0f172a]">
              Sign in to your dashboard
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Enter the email and password for your organization account.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6">
              {serverError && (
                <div
                  role="alert"
                  className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {serverError}
                </div>
              )}

              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-sm font-medium text-[#0f172a]"
                  >
                    Work email <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="team@apextech.org"
                    aria-invalid={Boolean(fieldErrors.email)}
                    className="mt-1.5 w-full rounded-xl border border-[#dbe4e8] bg-white px-3.5 py-2.5 text-sm text-[#0f172a] placeholder:text-[#94a3b8] transition-colors focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none"
                  />
                  {fieldErrors.email && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-medium text-[#0f172a]"
                  >
                    Password <span className="text-red-600">*</span>
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      aria-invalid={Boolean(fieldErrors.password)}
                      className="w-full rounded-xl border border-[#dbe4e8] bg-white py-2.5 pl-3.5 pr-16 text-sm text-[#0f172a] placeholder:text-[#94a3b8] transition-colors focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-medium text-[#475569] hover:bg-[#f0fdfa] hover:text-[#0f172a]"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full rounded-xl bg-[#0d9488] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0f766e] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Signing in..." : "Sign in"}
              </button>

              <p className="mt-5 text-center text-sm text-[#475569]">
                Need an organization account?{" "}
                <Link
                  href="/signup"
                  className="font-medium text-[#0d9488] hover:underline"
                >
                  Create organization account
                </Link>
              </p>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
