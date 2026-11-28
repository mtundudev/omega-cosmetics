"use client";

import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL, getApiError, type ApiProduct, toCatalogProduct } from "@/lib/api";
import { formatTZS } from "@/lib/cart-config";
import { getDiscountedPrice } from "@/lib/pricing";
import { useSitePreferences } from "@/lib/preferences";
import type { Product } from "@/lib/data";

type AdminProduct = Product & { id: number; is_active: boolean };

export default function AdminOfferManager() {
  const { language } = useSitePreferences();
  const isEnglish = language === "en";
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [discounts, setDiscounts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/products?include_inactive=true`, {
        credentials: "include"
      });
      const result = await response.json();
      if (!response.ok || !Array.isArray(result)) {
        throw new Error(getApiError(result, "Imeshindikana kupakia bidhaa kwa ajili ya ofa."));
      }
      const nextProducts = (result as (ApiProduct & { id: number; is_active: boolean })[]).map((product) => ({
        ...toCatalogProduct(product),
        id: product.id,
        is_active: product.is_active
      }));
      setProducts(nextProducts);
      setDiscounts(Object.fromEntries(
        nextProducts.map((product) => [product.slug, String(product.discountPercent ?? 0)])
      ));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Imeshindikana kupakia bidhaa.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadProducts(); }, [loadProducts]);

  async function saveOffer(product: AdminProduct) {
    const discountPercent = Number(discounts[product.slug]);
    if (!Number.isInteger(discountPercent) || discountPercent < 0 || discountPercent > 100) {
      setError(isEnglish ? "Discount must be a whole number from 0 to 100." : "Punguzo liwe namba kamili kati ya 0 na 100.");
      return;
    }
    setBusySlug(product.slug);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`${API_BASE_URL}/products/${encodeURIComponent(product.slug)}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ discount_percent: discountPercent })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(getApiError(result, "Imeshindikana kuhifadhi ofa."));
      const updatedProduct = result as ApiProduct & { id: number; is_active: boolean };
      setProducts((current) => current.map((item) => item.slug === product.slug
        ? { ...toCatalogProduct(updatedProduct), id: updatedProduct.id, is_active: updatedProduct.is_active }
        : item
      ));
      setDiscounts((current) => ({ ...current, [product.slug]: String(discountPercent) }));
      setNotice(isEnglish ? "Offer saved." : "Ofa imehifadhiwa.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Imeshindikana kuhifadhi ofa.");
    } finally {
      setBusySlug(null);
    }
  }

  const offersCount = products.filter((product) => product.is_active && (product.discountPercent ?? 0) > 0).length;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="section-eyebrow">{isEnglish ? "Store promotions" : "Matangazo ya duka"}</p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-plum">
            {isEnglish ? "Manage special offers" : "Dhibiti Ofa Maalum"}
          </h2>
          <p className="mt-2 text-sm text-charcoal/65">
            {isEnglish
              ? `${offersCount} active product offer${offersCount === 1 ? "" : "s"}`
              : `Ofa ${offersCount} ${offersCount === 1 ? "inaonekana" : "zinaonekana"} kwa bidhaa zinazopatikana`}
          </p>
        </div>
        <button type="button" onClick={() => void loadProducts()} className="btn-secondary px-4 py-2">
          {isEnglish ? "Refresh" : "Onyesha upya"}
        </button>
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">{notice}</p>}

      {loading ? (
        <p role="status" className="mt-6 text-sm text-charcoal/70">{isEnglish ? "Loading products..." : "Inapakia bidhaa..."}</p>
      ) : products.length === 0 ? (
        <p className="mt-6 rounded-xl bg-rose-light/20 p-5 text-sm text-charcoal/70">
          {isEnglish ? "Add products before creating offers." : "Ongeza bidhaa kwanza kabla ya kuweka ofa."}
        </p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => {
            const draft = discounts[product.slug] ?? "0";
            const percentage = Number(draft);
            const validPercentage = Number.isInteger(percentage) && percentage >= 0 && percentage <= 100;
            const currentDiscount = product.discountPercent ?? 0;
            const hasOffer = currentDiscount > 0;
            const changed = draft !== String(currentDiscount);

            return (
              <article key={product.slug} className="rounded-2xl border border-plum/10 p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-plum">{product.name}</h3>
                    <p className="mt-1 text-xs text-charcoal/60">{product.category}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                    !product.is_active
                      ? "bg-charcoal/10 text-charcoal/60"
                      : hasOffer
                        ? "bg-rose-light/40 text-rose-dark"
                        : "bg-green-50 text-green-800"
                  }`}>
                    {!product.is_active
                      ? (isEnglish ? "Product hidden" : "Bidhaa imefichwa")
                      : hasOffer
                        ? (isEnglish ? "Offer active" : "Ofa iko hewani")
                        : (isEnglish ? "No offer" : "Hakuna ofa")}
                  </span>
                </div>

                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-semibold text-plum">{formatTZS(getDiscountedPrice(product.originalPriceValue ?? 0, validPercentage ? percentage : 0))}</span>
                  {validPercentage && percentage > 0 && (
                    <span className="text-sm text-charcoal/50 line-through">{formatTZS(product.originalPriceValue ?? 0)}</span>
                  )}
                </div>

                <label className="mt-4 block space-y-1 text-sm font-medium text-plum">
                  {isEnglish ? "Discount percentage" : "Punguzo la bei (%)"}
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={1}
                      inputMode="numeric"
                      value={draft}
                      onChange={(event) => setDiscounts((current) => ({ ...current, [product.slug]: event.target.value }))}
                      aria-label={`${isEnglish ? "Discount for" : "Punguzo la"} ${product.name}`}
                      className="min-h-11 w-full rounded-xl border border-plum/20 bg-white px-3 py-2 font-normal text-charcoal"
                    />
                    <span className="text-charcoal/60">%</span>
                  </div>
                </label>
                {product.is_active === false && (
                  <p className="mt-2 text-xs text-amber-800">
                    {isEnglish ? "Activate the product in product management to show this offer." : "Washa bidhaa kwenye usimamizi wa bidhaa ili ofa ionekane."}
                  </p>
                )}
                <button
                  type="button"
                  disabled={busySlug === product.slug || !changed}
                  onClick={() => void saveOffer(product)}
                  className="btn-primary mt-4 w-full px-4 py-2.5 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {busySlug === product.slug
                    ? (isEnglish ? "Saving..." : "Inahifadhi...")
                    : percentage === 0 && hasOffer
                      ? (isEnglish ? "Remove offer" : "Ondoa ofa")
                      : (isEnglish ? "Save offer" : "Hifadhi ofa")}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
