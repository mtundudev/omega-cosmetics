"use client";

import { FormEvent, useState } from "react";
import { API_BASE_URL, getApiError } from "@/lib/api";

type AdminLoginFormProps = {
  onSuccess: () => void;
};

export default function AdminLoginForm({ onSuccess }: AdminLoginFormProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/admin/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });

      const result = (await response.json()) as { ok: boolean };

      if (!response.ok || !result.ok) {
        setError(getApiError(result, "Imeshindikana kuingia."));
        setLoading(false);
        return;
      }

      setSuccess(true);
      window.setTimeout(onSuccess, 650);
    } catch {
      setError("Hitilafu ya mtandao. Jaribu tena.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md animate-loginIn rounded-3xl border border-plum/10 bg-white p-5 shadow-2xl shadow-plum/10 sm:p-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-plum text-lg font-bold text-gold">Ω</div>
        <div className="min-w-0">
          <p className="section-eyebrow">Omega Cosmetics</p>
          <h1 className="mt-1 font-display text-xl font-semibold text-plum sm:text-2xl">Owner Dashboard</h1>
        </div>
      </div>
      <p className="text-sm leading-6 text-charcoal/70">
        Ingia kwa akaunti ya mmiliki ili kusimamia duka, maudhui na wateja.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-plum">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            className="min-h-12 w-full rounded-xl border border-plum/20 bg-cream px-4 py-3 text-base outline-none focus:border-plum sm:text-sm"
          />
        </div>

        <button type="submit" disabled={loading || success} className="btn-primary min-h-12 w-full">
          {success ? "✓ Karibu, Mmiliki" : loading ? "Inaingia..." : "Login"}
        </button>

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}
      </form>
    </div>
  );
}
