"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { API_BASE_URL, getApiError, getImageUrl } from "@/lib/api";
import { useSitePreferences } from "@/lib/preferences";

type AboutContent = {
  eyebrow_sw: string;
  eyebrow_en: string;
  title_sw: string;
  title_en: string;
  description_sw: string;
  description_en: string;
  story_sw: string;
  story_en: string;
  story2_sw: string;
  story2_en: string;
  image_path: string | null;
  values_heading_sw: string;
  values_heading_en: string;
  value1_title_sw: string;
  value1_title_en: string;
  value1_text_sw: string;
  value1_text_en: string;
  value2_title_sw: string;
  value2_title_en: string;
  value2_text_sw: string;
  value2_text_en: string;
  value3_title_sw: string;
  value3_title_en: string;
  value3_text_sw: string;
  value3_text_en: string;
};

export default function AdminAboutManager() {
  const { language } = useSitePreferences();
  const isEnglish = language === "en";
  const [form, setForm] = useState<AboutContent | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/about`)
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(getApiError(result, "Imeshindikana kupakia maudhui ya Kuhusu Sisi."));
        if (!active) return;
        setForm(result as AboutContent);
        setPreview(result.image_path ?? "");
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Imeshindikana kupakia maudhui.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  function updateField(field: keyof AboutContent, value: string) {
    setForm((current) => current ? { ...current, [field]: value } : current);
  }

  function chooseFile(selected: File | null) {
    setFile(selected);
    setError("");
    if (!selected) return;
    if (selected.size > 5 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(selected.type)) {
      setFile(null);
      setError(isEnglish ? "Choose a JPEG, PNG or WebP image up to 5 MB." : "Chagua picha ya JPEG, PNG au WebP isiyozidi MB 5.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPreview(String(reader.result ?? ""));
    reader.readAsDataURL(selected);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      let imagePath = form.image_path;
      if (file) {
        const body = new FormData();
        body.append("file", file);
        const uploadResponse = await fetch(`${API_BASE_URL}/admin/media/about`, {
          method: "POST",
          credentials: "include",
          body
        });
        const uploadResult = await uploadResponse.json();
        if (!uploadResponse.ok || !uploadResult.path) {
          throw new Error(getApiError(uploadResult, "Imeshindikana kupakia picha."));
        }
        imagePath = uploadResult.path;
      }
      const response = await fetch(`${API_BASE_URL}/about`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, image_path: imagePath })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(getApiError(result, "Imeshindikana kuhifadhi maudhui ya Kuhusu Sisi."));
      setForm(result as AboutContent);
      setFile(null);
      setPreview(result.image_path ?? "");
      setNotice(isEnglish ? "About Us page saved." : "Ukurasa wa Kuhusu Sisi umehifadhiwa.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Imeshindikana kuhifadhi maudhui.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p role="status" className="text-sm text-charcoal/70">{isEnglish ? "Loading..." : "Inapakia..."}</p>;
  if (!form) return <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>;

  const field = (fieldName: keyof AboutContent, label: string, rows = 3) => (
    <label className="space-y-1 text-sm font-medium text-plum">
      {label}
      <textarea required={fieldName !== "image_path"} value={String(form[fieldName] ?? "")} onChange={(event) => updateField(fieldName, event.target.value)} rows={rows} className="w-full rounded-xl border border-plum/20 bg-white px-3 py-2 font-normal text-charcoal" />
    </label>
  );

  return (
    <div>
      <p className="section-eyebrow">{isEnglish ? "Public page" : "Ukurasa wa umma"}</p>
      <h2 className="mt-1 font-display text-2xl font-semibold text-plum">{isEnglish ? "Manage About Us" : "Dhibiti Kuhusu Sisi"}</h2>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">{notice}</p>}
      <form onSubmit={handleSubmit} className="mt-6 grid gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {field("eyebrow_sw", isEnglish ? "Eyebrow (Swahili)" : "Nukuu ya kichwa")}
          {field("eyebrow_en", "Eyebrow (English)", 1)}
          {field("title_sw", isEnglish ? "Title (Swahili)" : "Kichwa kikuu")}
          {field("title_en", "Title (English)", 1)}
          {field("description_sw", isEnglish ? "Introduction (Swahili)" : "Utangulizi")}
          {field("description_en", "Introduction (English)")}
          {field("story_sw", isEnglish ? "Story 1 (Swahili)" : "Hadithi ya kwanza")}
          {field("story_en", "Story 1 (English)")}
          {field("story2_sw", isEnglish ? "Story 2 (Swahili)" : "Hadithi ya pili")}
          {field("story2_en", "Story 2 (English)")}
        </div>

        <div className="grid gap-4 rounded-2xl border border-plum/10 p-5 sm:grid-cols-2">
          <h3 className="font-semibold text-plum sm:col-span-2">{isEnglish ? "About image" : "Picha ya Kuhusu Sisi"}</h3>
          {preview && <Image src={preview.startsWith("/uploads/") ? getImageUrl(preview) : preview} alt="About preview" width={320} height={240} unoptimized className="h-48 w-full rounded-2xl object-cover" />}
          <label className="cursor-pointer self-end rounded-xl border border-plum/20 px-4 py-3 text-sm font-semibold text-plum">
            {isEnglish ? "Choose image" : "Chagua picha"}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => chooseFile(event.target.files?.[0] ?? null)} />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {field("values_heading_sw", isEnglish ? "Values heading (Swahili)" : "Kichwa cha misingi")}
          {field("values_heading_en", "Values heading (English)", 1)}
          {field("value1_title_sw", "Ubora — Swahili", 1)}
          {field("value1_title_en", "Quality — English", 1)}
          {field("value1_text_sw", "Maelezo ya Ubora — Swahili")}
          {field("value1_text_en", "Quality description — English")}
          {field("value2_title_sw", "Uaminifu — Swahili", 1)}
          {field("value2_title_en", "Trust — English", 1)}
          {field("value2_text_sw", "Maelezo ya Uaminifu — Swahili")}
          {field("value2_text_en", "Trust description — English")}
          {field("value3_title_sw", "Jumuiya — Swahili", 1)}
          {field("value3_title_en", "Community — English", 1)}
          {field("value3_text_sw", "Maelezo ya Jumuiya — Swahili")}
          {field("value3_text_en", "Community description — English")}
        </div>
        <button type="submit" disabled={saving} className="btn-primary justify-self-start">
          {saving ? (isEnglish ? "Saving..." : "Inahifadhi...") : (isEnglish ? "Save About Us" : "Hifadhi Kuhusu Sisi")}
        </button>
      </form>
    </div>
  );
}
