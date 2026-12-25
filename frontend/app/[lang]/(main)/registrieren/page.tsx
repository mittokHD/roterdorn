"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "@/components/i18n/Link";
import { useAuth } from "@/contexts/AuthContext";
import { useFormSubmit } from "@/hooks/useFormSubmit";
import { LOCALE_HEADER, localizeHref } from "@/lib/i18n";
import { useDictionary, useLocale } from "@/components/i18n/LocaleProvider";

interface RegisterData {
  username: string;
  email: string;
  password: string;
  passwordConfirm: string;
}

export default function RegisterPage() {
  const router = useRouter();
  const locale = useLocale();
  const d = useDictionary();
  const { login } = useAuth();
  const [formData, setFormData] = useState<RegisterData>({
    username: "",
    email: "",
    password: "",
    passwordConfirm: "",
  });

  const { submit, error, isLoading } = useFormSubmit(async (data: RegisterData) => {
    if (data.password !== data.passwordConfirm) {
      throw new Error(d.auth.passwordMismatch);
    }
    if (data.password.length < 6) {
      throw new Error(d.auth.passwordTooShort);
    }

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", [LOCALE_HEADER]: locale },
      body: JSON.stringify({
        username: data.username,
        email: data.email,
        password: data.password,
      }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || d.auth.registerFailed);
    login(json.user);
    router.push(localizeHref("/", locale));
    router.refresh();
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submit(formData);
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="rounded-2xl p-8 bg-surface-tertiary border border-border-subtle">
          <h1 className="text-2xl font-bold mb-2 text-text-primary">{d.common.register}</h1>
          <p className="text-sm text-text-muted mb-8">
            {d.auth.hasAccount}{" "}
            <Link href="/login" className="text-brand-500 hover:underline">
              {d.auth.loginNow}
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="username" className="block text-sm font-medium mb-1.5 text-text-secondary">
                {d.auth.username}
              </label>
              <input
                id="username"
                name="username"
                type="text"
                value={formData.username}
                onChange={handleChange}
                required
                autoComplete="username"
                className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-all duration-300 focus:ring-2 focus:ring-[color:var(--brand-500)] bg-[color:var(--bg-tertiary)] text-text-primary border border-border-default"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-1.5 text-text-secondary">
                {d.auth.email}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
                autoComplete="email"
                className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-all duration-300 focus:ring-2 focus:ring-[color:var(--brand-500)] bg-[color:var(--bg-tertiary)] text-text-primary border border-border-default"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-1.5 text-text-secondary">
                {d.auth.password}
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                required
                autoComplete="new-password"
                className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-all duration-300 focus:ring-2 focus:ring-[color:var(--brand-500)] bg-[color:var(--bg-tertiary)] text-text-primary border border-border-default"
              />
            </div>

            <div>
              <label htmlFor="passwordConfirm" className="block text-sm font-medium mb-1.5 text-text-secondary">
                {d.auth.passwordConfirm}
              </label>
              <input
                id="passwordConfirm"
                name="passwordConfirm"
                type="password"
                value={formData.passwordConfirm}
                onChange={handleChange}
                required
                autoComplete="new-password"
                className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-all duration-300 focus:ring-2 focus:ring-[color:var(--brand-500)] bg-[color:var(--bg-tertiary)] text-text-primary border border-border-default"
              />
            </div>

            {error && (
              <div className="rounded-lg p-3 text-sm bg-red-500/10 border border-red-500/30 text-red-400">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100 bg-[color:var(--brand-500)] text-white shadow-[0_0_15px_var(--brand-500)]"
            >
              {isLoading ? d.auth.registering : d.auth.createAccount}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
