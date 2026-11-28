"use client";

import { useState, type FormEvent } from "react";
import { API_BASE_URL, getApiError } from "@/lib/api";
import { useSitePreferences } from "@/lib/preferences";

type AdminPasswordManagerProps = {
  onChanged: () => void;
};

export default function AdminPasswordManager({ onChanged }: AdminPasswordManagerProps) {
  const { language } = useSitePreferences();
  const isEnglish = language === "en";
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (newPassword !== confirmPassword) {
      setError(isEnglish ? "The new passwords do not match." : "Password mpya hazilingani.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/admin/change-password`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword
        })
      });
      const result = await response.json() as { ok?: boolean; detail?: unknown };
      if (!response.ok || !result.ok) {
        throw new Error(getApiError(result, isEnglish ? "Password could not be changed." : "Imeshindikana kubadili password."));
      }
      onChanged();
    } catch (saveError) {
      setError(saveError instanceof Error
        ? saveError.message
        : (isEnglish ? "Network error. Try again." : "Hitilafu ya mtandao. Jaribu tena."));
      setSaving(false);
    }
  }

  return (
    <section className="max-w-2xl">
      <p className="section-eyebrow">{isEnglish ? "Account security" : "Usalama wa akaunti"}</p>
      <h2 className="mt-1 font-display text-2xl font-semibold text-plum">
        {isEnglish ? "Change password" : "Badili password"}
      </h2>
      <p className="mt-2 text-sm text-charcoal/65">
        {isEnglish
          ? "Use at least 12 characters. You will need to sign in again after changing it."
          : "Tumia angalau herufi 12. Utatakiwa kuingia tena baada ya kuibadilisha."}
      </p>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <form onSubmit={handleSubmit} className="mt-6 grid gap-4 rounded-2xl border border-plum/10 p-5 sm:p-6">
        <label className="grid gap-1 text-sm font-medium text-plum">
          {isEnglish ? "Current password" : "Password ya sasa"}
          <input
            type="password"
            autoComplete="current-password"
            required
            maxLength={128}
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            className="min-h-11 rounded-xl border border-plum/20 bg-white px-3 py-2 font-normal text-charcoal"
          />
        </label>
        <label className="grid gap-1 text-sm font-medium text-plum">
          {isEnglish ? "New password" : "Password mpya"}
          <input
            type="password"
            autoComplete="new-password"
            required
            minLength={12}
            maxLength={128}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            className="min-h-11 rounded-xl border border-plum/20 bg-white px-3 py-2 font-normal text-charcoal"
          />
        </label>
        <label className="grid gap-1 text-sm font-medium text-plum">
          {isEnglish ? "Confirm new password" : "Thibitisha password mpya"}
          <input
            type="password"
            autoComplete="new-password"
            required
            minLength={12}
            maxLength={128}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="min-h-11 rounded-xl border border-plum/20 bg-white px-3 py-2 font-normal text-charcoal"
          />
        </label>
        <button type="submit" disabled={saving} className="btn-primary justify-self-start">
          {saving
            ? (isEnglish ? "Changing..." : "Inabadilisha...")
            : (isEnglish ? "Change password" : "Badili password")}
        </button>
      </form>
    </section>
  );
}
