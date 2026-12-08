"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { signupSchema } from "@/lib/validators";

type FieldErrors = Partial<
  Record<"name" | "email" | "phone" | "password" | "description" | "logo", string>
>;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function SignupPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [description, setDescription] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>("");

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Release object URL when the selected preview changes or the component unmounts.
  useEffect(() => {
    return () => {
      if (logoPreview) {
        URL.revokeObjectURL(logoPreview);
      }
    };
  }, [logoPreview]);

  function handleLogoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setFieldErrors((prev) => ({
        ...prev,
        logo: "Please select a JPEG, PNG, WebP, or GIF image.",
      }));
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setFieldErrors((prev) => ({
        ...prev,
        logo: "Logo image must be 5 MB or smaller.",
      }));
      return;
    }

    if (logoPreview) {
      URL.revokeObjectURL(logoPreview);
    }

    setFieldErrors((prev) => ({ ...prev, logo: undefined }));
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  }

  function clearLogo() {
    if (logoPreview) {
      URL.revokeObjectURL(logoPreview);
    }
    setLogoFile(null);
    setLogoPreview("");
    setFieldErrors((prev) => ({ ...prev, logo: undefined }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError("");

    const parsed = signupSchema.safeParse({
      name,
      email,
      phone,
      password,
      description,
    });

    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        name: flat.name?.[0],
        email: flat.email?.[0],
        phone: flat.phone?.[0],
        password: flat.password?.[0],
        description: flat.description?.[0],
      });
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("name", parsed.data.name);
      formData.append("email", parsed.data.email);
      formData.append("phone", parsed.data.phone);
      formData.append("password", parsed.data.password);
      formData.append("description", parsed.data.description);
      if (logoFile) {
        formData.append("logo", logoFile);
      }

      const response = await fetch("/api/auth/signup", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setServerError(data.error || "Could not create organization account.");
        setSubmitting(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setServerError("Network error while creating account. Please try again.");
      setSubmitting(false);
    }
  }

  const inputBase =
    "mt-1.5 w-full rounded-xl border border-[#dbe4e8] bg-white px-3.5 py-2.5 text-sm text-[#0f172a] placeholder:text-[#94a3b8] transition-colors focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none";

  return (
    <div className="min-h-screen bg-[#f3f7f8] text-[#0f172a]">
      <header className="border-b border-[#dbe4e8] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <BrandMark href="/" />
          <Link
            href="/login"
            className="text-sm font-medium text-[#475569] transition-colors hover:text-[#0f172a]"
          >
            Already registered?{" "}
            <span className="font-semibold text-[#0d9488]">Sign in</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="grid overflow-hidden rounded-2xl border border-[#dbe4e8] bg-white shadow-sm lg:grid-cols-12">
          {/* Left context panel */}
          <aside className="flex flex-col justify-between bg-gradient-to-br from-[#0f172a] via-[#112432] to-[#134e4a] p-7 text-white sm:p-9 lg:col-span-5">
            <div>
              <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#99f6e4]">
                For event organizers
              </span>
              <h1 className="mt-4 text-2xl font-bold leading-snug text-white sm:text-3xl">
                Set up your organization workspace
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Create one account for your team to design event pages, build
                custom forms, and manage participant tickets.
              </p>

              <ul className="mt-7 space-y-3.5 text-sm text-slate-200">
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0d9488] text-white">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </span>
                  <span>
                    Dedicated dashboard isolated to your organization&apos;s
                    events
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0d9488] text-white">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </span>
                  <span>
                    Shareable event URLs like{" "}
                    <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-white">
                      /event/techfest-2027
                    </code>
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0d9488] text-white">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </span>
                  <span>
                    Searchable attendee lists with one-click CSV export
                  </span>
                </li>
              </ul>
            </div>

            <div className="mt-8 rounded-xl border border-white/10 bg-white/5 p-4 text-xs text-slate-300">
              <p className="font-semibold text-white">Free registrations</p>
              <p className="mt-1 leading-relaxed">
                All events use free ticket categories with built-in capacity
                limits—no payment gateway setup required.
              </p>
            </div>
          </aside>

          {/* Right signup form */}
          <div className="p-6 sm:p-9 lg:col-span-7">
            <h2 className="text-xl font-bold text-[#0f172a]">
              Organization details
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Fields marked with <span className="text-red-600">*</span> are
              required.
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
                    htmlFor="org-name"
                    className="block text-sm font-medium text-[#0f172a]"
                  >
                    Organization name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="org-name"
                    type="text"
                    required
                    autoComplete="organization"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Apex Tech Society"
                    aria-invalid={Boolean(fieldErrors.name)}
                    className={inputBase}
                  />
                  {fieldErrors.name && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="org-email"
                      className="block text-sm font-medium text-[#0f172a]"
                    >
                      Work email <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="org-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="team@apextech.org"
                      aria-invalid={Boolean(fieldErrors.email)}
                      className={inputBase}
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs text-red-600">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="org-phone"
                      className="block text-sm font-medium text-[#0f172a]"
                    >
                      Phone number <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="org-phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      aria-invalid={Boolean(fieldErrors.phone)}
                      className={inputBase}
                    />
                    {fieldErrors.phone && (
                      <p className="mt-1 text-xs text-red-600">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="org-password"
                    className="block text-sm font-medium text-[#0f172a]"
                  >
                    Password <span className="text-red-600">*</span>
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="org-password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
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

                <div>
                  <span className="block text-sm font-medium text-[#0f172a]">
                    Organization logo{" "}
                    <span className="font-normal text-[#64748b]">
                      (optional)
                    </span>
                  </span>

                  <div className="mt-1.5 flex items-center gap-4 rounded-xl border border-dashed border-[#cbd5e1] bg-[#f8fbfb] p-3.5">
                    {logoPreview ? (
                      <img
                        src={logoPreview}
                        alt="Selected organization logo preview"
                        className="h-14 w-14 shrink-0 rounded-xl border border-[#dbe4e8] bg-white object-cover"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#dbe4e8] bg-white text-[#64748b]"
                      >
                        <svg
                          width="22"
                          height="22"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect x="3" y="3" width="18" height="18" rx="3" />
                          <circle cx="8.5" cy="8.5" r="1.5" />
                          <path d="m21 15-5-5L5 21" />
                        </svg>
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <label
                          htmlFor="org-logo"
                          className="cursor-pointer rounded-lg border border-[#dbe4e8] bg-white px-3 py-1.5 text-xs font-semibold text-[#0f172a] transition-colors hover:bg-[#f0fdfa]"
                        >
                          {logoFile ? "Change logo" : "Upload logo"}
                        </label>
                        <input
                          id="org-logo"
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          onChange={handleLogoChange}
                          className="sr-only"
                        />
                        {logoPreview && (
                          <button
                            type="button"
                            onClick={clearLogo}
                            className="text-xs font-medium text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <p className="mt-1.5 truncate text-xs text-[#64748b]">
                        {logoFile
                          ? logoFile.name
                          : "PNG, JPG, WebP, or GIF up to 5 MB"}
                      </p>
                    </div>
                  </div>
                  {fieldErrors.logo && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.logo}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="org-description"
                    className="block text-sm font-medium text-[#0f172a]"
                  >
                    Short description{" "}
                    <span className="font-normal text-[#64748b]">
                      (optional)
                    </span>
                  </label>
                  <textarea
                    id="org-description"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Student-run engineering collective hosting annual hackathons, workshops, and speaker summits."
                    aria-invalid={Boolean(fieldErrors.description)}
                    className={inputBase}
                  />
                  {fieldErrors.description && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.description}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full rounded-xl bg-[#0d9488] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0f766e] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting
                  ? "Creating organization account..."
                  : "Create organization account"}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
