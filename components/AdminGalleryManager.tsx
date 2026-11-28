"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { API_BASE_URL, getApiError, getImageUrl } from "@/lib/api";
import { useSitePreferences } from "@/lib/preferences";

type GalleryImage = {
  id: number;
  image_path: string;
  alt_sw: string;
  alt_en: string;
  is_active: boolean;
  sort_order: number;
};

const EMPTY_FORM = { image_path: "", alt_sw: "", alt_en: "", is_active: true, sort_order: 0 };

export default function AdminGalleryManager() {
  const { language } = useSitePreferences();
  const isEnglish = language === "en";
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadImages = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/gallery?include_inactive=true`, { credentials: "include" });
      const result = await response.json();
      if (!response.ok || !Array.isArray(result)) throw new Error(getApiError(result, "Imeshindikana kupakia picha za gallery."));
      setImages(result as GalleryImage[]);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Imeshindikana kupakia picha za gallery.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadImages(); }, [loadImages]);

  function reset() {
    setForm(EMPTY_FORM);
    setEditingId(null);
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
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPreview(String(reader.result ?? ""));
    reader.readAsDataURL(selected);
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
        const upload = await fetch(`${API_BASE_URL}/admin/media/gallery`, { method: "POST", credentials: "include", body });
        const uploadResult = await upload.json();
        if (!upload.ok || !uploadResult.path) throw new Error(getApiError(uploadResult, "Imeshindikana kupakia picha."));
        imagePath = uploadResult.path;
      }
      if (!imagePath) throw new Error(isEnglish ? "Choose an image first." : "Chagua picha kwanza.");
      const response = await fetch(`${API_BASE_URL}/gallery${editingId ? `/${editingId}` : ""}`, {
        method: editingId ? "PATCH" : "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, image_path: imagePath })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(getApiError(result, "Imeshindikana kuhifadhi picha."));
      reset();
      setNotice(isEnglish ? "Gallery image saved." : "Picha ya gallery imehifadhiwa.");
      await loadImages();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Imeshindikana kuhifadhi picha.");
    } finally {
      setSaving(false);
    }
  }

  function editImage(image: GalleryImage) {
    setEditingId(image.id);
    setForm({
      image_path: image.image_path,
      alt_sw: image.alt_sw,
      alt_en: image.alt_en,
      is_active: image.is_active,
      sort_order: image.sort_order
    });
    setPreview(image.image_path);
  }

  async function updateImage(image: GalleryImage, patch: Partial<GalleryImage>) {
    setBusyId(image.id);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/gallery/${image.id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(getApiError(result, "Imeshindikana kusasisha picha."));
      setImages((current) => current.map((item) => item.id === image.id ? result as GalleryImage : item));
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Imeshindikana kusasisha picha.");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteImage(image: GalleryImage) {
    if (!window.confirm(isEnglish ? "Delete this gallery image?" : "Futa picha hii ya gallery?")) return;
    setBusyId(image.id);
    try {
      const response = await fetch(`${API_BASE_URL}/gallery/${image.id}`, { method: "DELETE", credentials: "include" });
      if (!response.ok) throw new Error(getApiError(await response.json(), "Imeshindikana kufuta picha."));
      setImages((current) => current.filter((item) => item.id !== image.id));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Imeshindikana kufuta picha.");
    } finally {
      setBusyId(null);
    }
  }

  const updateForm = (field: keyof typeof form, value: string | number | boolean) =>
    setForm((current) => ({ ...current, [field]: value }));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="section-eyebrow">{isEnglish ? "Storefront content" : "Maudhui ya tovuti"}</p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-plum">{isEnglish ? "Manage gallery" : "Dhibiti gallery"}</h2>
        </div>
        <button type="button" onClick={() => void loadImages()} className="btn-secondary px-4 py-2">{isEnglish ? "Refresh" : "Onyesha upya"}</button>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">{notice}</p>}

      <form onSubmit={handleSubmit} className="mt-6 grid gap-4 rounded-2xl border border-plum/10 p-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          {preview ? (
            <Image src={preview.startsWith("/uploads/") ? getImageUrl(preview) : preview} alt="Gallery preview" width={640} height={360} unoptimized className="h-52 w-full rounded-2xl object-cover" />
          ) : (
            <div className="grid h-52 place-items-center rounded-2xl border border-dashed border-plum/20 text-sm text-charcoal/60">{isEnglish ? "Image preview" : "Muonekano wa picha"}</div>
          )}
        </div>
        <label className="cursor-pointer rounded-xl border border-plum/20 px-4 py-3 text-sm font-semibold text-plum sm:col-span-2">
          {isEnglish ? "Choose image" : "Chagua picha"}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => chooseFile(event.target.files?.[0] ?? null)} />
        </label>
        <label className="space-y-1 text-sm font-medium text-plum">
          <span>Maelezo ya picha (Kiswahili)</span>
          <input required value={form.alt_sw} onChange={(event) => updateForm("alt_sw", event.target.value)} maxLength={240} className="w-full rounded-xl border border-plum/20 px-3 py-2 font-normal text-charcoal" />
        </label>
        <label className="space-y-1 text-sm font-medium text-plum">
          <span>Image description (English)</span>
          <input value={form.alt_en} onChange={(event) => updateForm("alt_en", event.target.value)} maxLength={240} className="w-full rounded-xl border border-plum/20 px-3 py-2 font-normal text-charcoal" />
        </label>
        <label className="space-y-1 text-sm font-medium text-plum">
          <span>{isEnglish ? "Display order" : "Mpangilio"}</span>
          <input type="number" min={0} value={form.sort_order} onChange={(event) => updateForm("sort_order", Number(event.target.value))} className="w-full rounded-xl border border-plum/20 px-3 py-2 font-normal text-charcoal" />
        </label>
        <label className="flex items-center gap-2 text-sm text-charcoal">
          <input type="checkbox" checked={form.is_active} onChange={(event) => updateForm("is_active", event.target.checked)} />
          <span>{isEnglish ? "Show in gallery" : "Onyesha kwenye gallery"}</span>
        </label>
        <div className="flex gap-3 sm:col-span-2">
          <button type="submit" disabled={saving} className="btn-primary">{saving ? (isEnglish ? "Saving..." : "Inahifadhi...") : (isEnglish ? "Save image" : "Hifadhi picha")}</button>
          {editingId && <button type="button" onClick={reset} className="btn-secondary">{isEnglish ? "Cancel" : "Ghairi"}</button>}
        </div>
      </form>

      {loading ? (
        <p role="status" className="mt-6 text-sm text-charcoal/70">{isEnglish ? "Loading..." : "Inapakia..."}</p>
      ) : images.length === 0 ? (
        <p className="mt-6 rounded-xl bg-rose-light/20 p-5 text-sm text-charcoal/70">{isEnglish ? "No custom gallery images yet." : "Bado hakuna picha za gallery ulizopakia."}</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image) => (
            <article key={image.id} className="overflow-hidden rounded-2xl border border-plum/10">
              <Image src={getImageUrl(image.image_path)} alt={image.alt_sw} width={480} height={320} unoptimized className="h-44 w-full object-cover" />
              <div className="p-4">
                <p className="line-clamp-2 text-sm font-medium text-plum">{image.alt_sw}</p>
                <p className="mt-1 text-xs text-charcoal/60">{image.is_active ? (isEnglish ? "Visible" : "Inaonekana") : (isEnglish ? "Hidden" : "Imefichwa")}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" onClick={() => editImage(image)} className="btn-secondary px-3 py-2">{isEnglish ? "Edit" : "Hariri"}</button>
                  <button type="button" disabled={busyId === image.id} onClick={() => void updateImage(image, { is_active: !image.is_active })} className="btn-secondary px-3 py-2">{image.is_active ? (isEnglish ? "Hide" : "Ficha") : (isEnglish ? "Show" : "Onyesha")}</button>
                  <button type="button" disabled={busyId === image.id} onClick={() => void deleteImage(image)} className="rounded-full px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">{isEnglish ? "Delete" : "Futa"}</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
