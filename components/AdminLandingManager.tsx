"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { API_BASE_URL, getApiError, getImageUrl } from "@/lib/api";
import { useSitePreferences } from "@/lib/preferences";

type Slide = {
  id: number;
  image_path: string;
  title_sw: string;
  title_en: string;
  caption_sw: string;
  caption_en: string;
  is_active: boolean;
  sort_order: number;
};

const EMPTY = {
  image_path: "",
  title_sw: "",
  title_en: "",
  caption_sw: "",
  caption_en: "",
  is_active: true,
  sort_order: 0
};

export default function AdminLandingManager() {
  const { language } = useSitePreferences();
  const isEnglish = language === "en";
  const [slides, setSlides] = useState<Slide[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadSlides() {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/landing-slides?include_inactive=true`, { credentials: "include" });
      const result = await response.json();
      if (!response.ok || !Array.isArray(result)) throw new Error(getApiError(result, "Imeshindikana kupakia picha."));
      setSlides(result as Slide[]);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Imeshindikana kupakia picha.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void loadSlides(); }, []);

  function reset() {
    setEditingId(null);
    setForm(EMPTY);
    setFile(null);
    setPreview("");
  }

  function chooseFile(selected: File | null) {
    setError("");
    setFile(selected);
    if (!selected) return;
    if (selected.size > 5 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(selected.type)) {
      setFile(null);
      setError(isEnglish ? "Choose a JPEG, PNG or WebP image up to 5 MB." : "Chagua picha ya JPEG, PNG au WebP isiyozidi MB 5.");
    } else {
      const reader = new FileReader();
      reader.onload = () => setPreview(String(reader.result ?? ""));
      reader.readAsDataURL(selected);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      let imagePath = form.image_path;
      if (file) {
        const body = new FormData();
        body.append("file", file);
        const upload = await fetch(`${API_BASE_URL}/admin/media/landing`, { method: "POST", credentials: "include", body });
        const uploadResult = await upload.json();
        if (!upload.ok || !uploadResult.path) throw new Error(getApiError(uploadResult, "Imeshindikana kupakia picha."));
        imagePath = uploadResult.path;
      }
      if (!imagePath) throw new Error(isEnglish ? "Choose a landing image." : "Chagua picha ya mwanzo.");
      const response = await fetch(`${API_BASE_URL}/landing-slides${editingId ? `/${editingId}` : ""}`, {
        method: editingId ? "PATCH" : "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, image_path: imagePath })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(getApiError(result, "Imeshindikana kuhifadhi picha."));
      reset();
      setNotice(isEnglish ? "Landing slide saved." : "Picha ya mwanzo imehifadhiwa.");
      await loadSlides();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Imeshindikana kuhifadhi picha.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleSlide(slide: Slide) {
    const response = await fetch(`${API_BASE_URL}/landing-slides/${slide.id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !slide.is_active })
    });
    if (response.ok) await loadSlides();
  }

  async function deleteSlide(slide: Slide) {
    if (!window.confirm(isEnglish ? "Remove this landing image?" : "Ondoa picha hii kutoka mwanzo?")) return;
    await fetch(`${API_BASE_URL}/landing-slides/${slide.id}`, { method: "DELETE", credentials: "include" });
    await loadSlides();
  }

  function editSlide(slide: Slide) {
    setEditingId(slide.id);
    setForm({
      image_path: slide.image_path,
      title_sw: slide.title_sw,
      title_en: slide.title_en,
      caption_sw: slide.caption_sw,
      caption_en: slide.caption_en,
      is_active: slide.is_active,
      sort_order: slide.sort_order
    });
    setPreview(slide.image_path);
  }

  const update = (field: keyof typeof form, value: string | number | boolean) =>
    setForm((current) => ({ ...current, [field]: value }));

  return (
    <div>
      <p className="section-eyebrow">{isEnglish ? "Storefront" : "Tovuti ya mbele"}</p>
      <h2 className="mt-1 font-display text-2xl font-semibold text-plum">
        {isEnglish ? "Manage home slideshow" : "Dhibiti picha za mwanzo"}
      </h2>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">{notice}</p>}

      <form onSubmit={handleSubmit} className="mt-6 grid gap-4 rounded-2xl border border-plum/10 p-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          {preview ? (
            <Image src={preview.startsWith("/uploads/") ? getImageUrl(preview) : preview} alt="Landing preview" width={640} height={360} unoptimized className="h-52 w-full rounded-2xl object-cover" />
          ) : (
            <div className="grid h-52 place-items-center rounded-2xl border border-dashed border-plum/20 text-sm text-charcoal/60">
              {isEnglish ? "Landing image preview" : "Muonekano wa picha ya mwanzo"}
            </div>
          )}
        </div>
        <label className="cursor-pointer rounded-xl border border-plum/20 px-4 py-3 text-sm font-semibold text-plum sm:col-span-2">
          {isEnglish ? "Choose photo" : "Chagua picha"}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => chooseFile(event.target.files?.[0] ?? null)} />
        </label>
        <label className="space-y-1 text-sm font-medium text-plum">
          <span>{isEnglish ? "Title (Swahili)" : "Kichwa (Kiswahili)"}</span>
          <input value={form.title_sw} onChange={(event) => update("title_sw", event.target.value)} maxLength={160} className="w-full rounded-xl border border-plum/20 px-3 py-2 font-normal text-charcoal" />
        </label>
        <label className="space-y-1 text-sm font-medium text-plum">
          <span>Title (English)</span>
          <input value={form.title_en} onChange={(event) => update("title_en", event.target.value)} maxLength={160} className="w-full rounded-xl border border-plum/20 px-3 py-2 font-normal text-charcoal" />
        </label>
        <label className="space-y-1 text-sm font-medium text-plum">
          <span>{isEnglish ? "Caption (Swahili)" : "Maelezo (Kiswahili)"}</span>
          <textarea value={form.caption_sw} onChange={(event) => update("caption_sw", event.target.value)} rows={3} maxLength={2000} className="w-full rounded-xl border border-plum/20 px-3 py-2 font-normal text-charcoal" />
        </label>
        <label className="space-y-1 text-sm font-medium text-plum">
          <span>Caption (English)</span>
          <textarea value={form.caption_en} onChange={(event) => update("caption_en", event.target.value)} rows={3} maxLength={2000} className="w-full rounded-xl border border-plum/20 px-3 py-2 font-normal text-charcoal" />
        </label>
        <label className="space-y-1 text-sm font-medium text-plum">
          <span>{isEnglish ? "Display order" : "Mpangilio"}</span>
          <input type="number" min={0} value={form.sort_order} onChange={(event) => update("sort_order", Number(event.target.value))} className="w-full rounded-xl border border-plum/20 px-3 py-2 font-normal text-charcoal" />
        </label>
        <label className="flex items-center gap-2 text-sm text-charcoal">
          <input type="checkbox" checked={form.is_active} onChange={(event) => update("is_active", event.target.checked)} />
          <span>{isEnglish ? "Show on landing page" : "Onyesha kwenye mwanzo"}</span>
        </label>
        <div className="flex gap-3 sm:col-span-2">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? (isEnglish ? "Saving..." : "Inahifadhi...") : (isEnglish ? "Save slide" : "Hifadhi picha")}
          </button>
          {editingId && <button type="button" onClick={reset} className="btn-secondary">{isEnglish ? "Cancel" : "Ghairi"}</button>}
        </div>
      </form>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {loading && <p className="text-sm text-charcoal/70">{isEnglish ? "Loading..." : "Inapakia..."}</p>}
        {slides.map((slide) => (
          <article key={slide.id} className="overflow-hidden rounded-2xl border border-plum/10">
            <Image src={getImageUrl(slide.image_path)} alt={isEnglish ? slide.title_en : slide.title_sw} width={500} height={280} unoptimized className="h-44 w-full object-cover" />
            <div className="p-4">
              <p className="font-semibold text-plum">{isEnglish ? slide.title_en || slide.title_sw : slide.title_sw || slide.title_en}</p>
              <p className="mt-1 text-xs text-charcoal/60">
                {slide.is_active ? (isEnglish ? "Visible" : "Inaonekana") : (isEnglish ? "Hidden" : "Imefichwa")}
              </p>
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => editSlide(slide)} className="btn-secondary px-4 py-2">{isEnglish ? "Edit" : "Hariri"}</button>
                <button type="button" onClick={() => void toggleSlide(slide)} className="btn-secondary px-4 py-2">{slide.is_active ? (isEnglish ? "Hide" : "Ficha") : (isEnglish ? "Show" : "Onyesha")}</button>
                <button type="button" onClick={() => void deleteSlide(slide)} className="rounded-full px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">{isEnglish ? "Delete" : "Futa"}</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
