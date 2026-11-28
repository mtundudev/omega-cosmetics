"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import AdminLoginForm from "@/components/AdminLoginForm";
import dynamic from "next/dynamic";
import { API_BASE_URL, getApiError, type AdminOverview, type SalesMetrics } from "@/lib/api";
import { useSitePreferences } from "@/lib/preferences";

const AdminOperations = dynamic(() => import("@/components/AdminOperations"));
const AdminProductManager = dynamic(() => import("@/components/AdminProductManager"));
const AdminProfileManager = dynamic(() => import("@/components/AdminProfileManager"));
const AdminServiceManager = dynamic(() => import("@/components/AdminServiceManager"));
const AdminAboutManager = dynamic(() => import("@/components/AdminAboutManager"));
const AdminLandingManager = dynamic(() => import("@/components/AdminLandingManager"));
const AdminGalleryManager = dynamic(() => import("@/components/AdminGalleryManager"));
const AdminOfferManager = dynamic(() => import("@/components/AdminOfferManager"));
const AdminPasswordManager = dynamic(() => import("@/components/AdminPasswordManager"));
const SalesDashboard = dynamic(() => import("@/components/SalesDashboard"));

type AdminProfile = {
  display_name: string;
  avatar_path: string | null;
  role: string;
  bio: string;
  phone: string;
  email: string;
};
type AdminTab = "overview" | "orders" | "products" | "offers" | "services" | "landing" | "gallery" | "about" | "messages" | "reviews" | "profile" | "security";

export default function AdminPageClient() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [metrics, setMetrics] = useState<SalesMetrics | null>(null);
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [failedAvatarPath, setFailedAvatarPath] = useState<string | null>(null);
  const [tab, setTab] = useState<AdminTab>("overview");
  const [error, setError] = useState("");
  const [loginNotice, setLoginNotice] = useState("");
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const { language } = useSitePreferences();
  const isEnglish = language === "en";

  const loadDashboard = useCallback(async () => {
    setDashboardLoading(true);
    try {
      const [overviewResponse, metricsResponse, profileResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/admin/overview`, { credentials: "include" }),
        fetch(`${API_BASE_URL}/orders/metrics`, { credentials: "include" }),
        fetch(`${API_BASE_URL}/admin/profile`, { credentials: "include" })
      ]);
      if ([overviewResponse, metricsResponse, profileResponse].some((response) => response.status === 401)) {
        setAuthenticated(false);
        return;
      }

      const [overviewData, metricsData, profileData] = await Promise.all([
        overviewResponse.json(),
        metricsResponse.json(),
        profileResponse.json()
      ]);
      if (!overviewResponse.ok) throw new Error(getApiError(overviewData, "Imeshindikana kupakia takwimu."));
      if (!metricsResponse.ok) throw new Error(getApiError(metricsData, "Imeshindikana kupakia chati."));
      if (!profileResponse.ok) throw new Error(getApiError(profileData, "Imeshindikana kupakia wasifu."));
      if (!Array.isArray((metricsData as SalesMetrics).recent_orders)) {
        throw new Error("Orodha ya oda haiko katika muundo unaotarajiwa.");
      }

      setOverview(overviewData as AdminOverview);
      setMetrics(metricsData as SalesMetrics);
      setProfile(profileData as AdminProfile);
      setAuthenticated(true);
      setError("");
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Imeshindikana kuwasiliana na FastAPI."
      );
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const response = await fetch(`${API_BASE_URL}/admin/me`, {
          credentials: "include"
        });
        const result = (await response.json()) as { authenticated?: boolean; detail?: unknown };
        if (!response.ok) {
          throw new Error(getApiError(result, "Imeshindikana kuthibitisha akaunti ya admin."));
        }

        if (!active) return;
        if (result.authenticated === true) {
          setAuthenticated(true);
          await loadDashboard();
        } else {
          setAuthenticated(false);
        }
      } catch (sessionError) {
        if (!active) return;
        setError(
          sessionError instanceof Error
            ? sessionError.message
            : "Imeshindikana kuwasiliana na FastAPI."
        );
        setAuthenticated(false);
      }
    }

    void checkSession();
    return () => {
      active = false;
    };
  }, [loadDashboard]);

  async function handleLoginSuccess() {
    setLoginNotice("");
    setAuthenticated(true);
    await loadDashboard();
  }

  function handlePasswordChanged() {
    setLoginNotice(isEnglish
      ? "Password changed. Sign in again with your new password."
      : "Password imebadilishwa. Ingia tena kwa kutumia password mpya.");
    setAuthenticated(false);
    setOverview(null);
    setMetrics(null);
    setProfile(null);
    setError("");
  }

  async function handleLogout() {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/logout`, {
        method: "POST",
        credentials: "include"
      });
      const result = await response.json();
      if (!response.ok) throw new Error(getApiError(result, "Imeshindikana kutoka."));
      setAuthenticated(false);
      setOverview(null);
      setMetrics(null);
      setProfile(null);
      setError("");
    } catch (logoutError) {
      setError(logoutError instanceof Error ? logoutError.message : "Imeshindikana kutoka.");
    }
  }

  if (authenticated === null) {
    return <p role="status" className="text-center text-sm text-charcoal/70">{isEnglish ? "Checking session..." : "Inakagua akaunti..."}</p>;
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center py-4">
        <div className="w-full space-y-5">
          {loginNotice && <p role="status" className="mx-auto max-w-md rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">{loginNotice}</p>}
          {error && <p role="alert" className="mx-auto max-w-md rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          <AdminLoginForm onSuccess={handleLoginSuccess} />
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; sw: string; en: string }[] = [
    { id: "overview", sw: "Muhtasari", en: "Overview" },
    { id: "orders", sw: "Oda", en: "Orders" },
    { id: "products", sw: "Dhibiti Bidhaa", en: "Manage Products" },
    { id: "offers", sw: "Ofa", en: "Offers" },
    { id: "services", sw: "Huduma", en: "Services" },
    { id: "landing", sw: "Picha za Mwanzo", en: "Home Slideshow" },
    { id: "gallery", sw: "Gallery", en: "Gallery" },
    { id: "about", sw: "Kuhusu Sisi", en: "About Us" },
    { id: "messages", sw: "Ujumbe", en: "Messages" },
    { id: "reviews", sw: "Maoni", en: "Reviews" },
    { id: "profile", sw: "Wasifu", en: "Profile" },
    { id: "security", sw: "Badili Password", en: "Change Password" }
  ];
  const avatarPath = profile?.avatar_path ?? null;
  const avatarSrc = avatarPath
    ? avatarPath.startsWith("/uploads/")
      ? `${API_BASE_URL.replace(/\/api\/v1$/, "")}${avatarPath}`
      : avatarPath
    : null;

  return (
    <div className="animate-dashboardIn space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-plum px-5 py-5 text-cream sm:px-7">
        <div className="flex min-w-0 items-center gap-4">
          {avatarSrc && avatarPath !== failedAvatarPath ? (
            <Image
              src={avatarSrc}
              alt={profile?.display_name ?? "Admin"}
              width={56}
              height={56}
              unoptimized
              className="h-14 w-14 rounded-full border-2 border-gold object-cover"
              onError={() => setFailedAvatarPath(avatarPath)}
            />
          ) : (
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gold/20 font-display text-xl font-bold text-gold">
              {(profile?.display_name ?? "A").slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.2em] text-gold">{isEnglish ? "Administrator" : "Msimamizi"}</p>
            <p className="truncate font-display text-xl font-semibold">{profile?.display_name ?? "Admin"}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            className="rounded-full border border-cream/30 px-4 py-2 text-sm font-medium transition hover:bg-cream/10"
          >
            {isEnglish ? "View website" : "Tazama tovuti"}
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="rounded-full border border-cream/30 px-4 py-2 text-sm font-medium hover:bg-cream/10"
          >
            {isEnglish ? "Log out" : "Toka"}
          </button>
        </div>
      </header>

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <nav aria-label={isEnglish ? "Admin sections" : "Sehemu za admin"} className="scroll-mt-28 flex gap-2 overflow-x-auto rounded-2xl border border-plum/10 bg-white p-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            aria-current={tab === item.id ? "page" : undefined}
            className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
              tab === item.id ? "bg-plum text-cream shadow-sm" : "text-plum/75 hover:bg-rose-light/25"
            }`}
          >
            {isEnglish ? item.en : item.sw}
          </button>
        ))}
      </nav>

      <section className="min-h-72 rounded-3xl border border-plum/10 bg-white p-5 shadow-sm sm:p-7">
        {tab === "overview" && overview && metrics && <SalesDashboard overview={overview} metrics={metrics} />}
        {tab === "overview" && dashboardLoading && (
          <p role="status" className="text-sm text-charcoal/70">
            {isEnglish ? "Loading dashboard data..." : "Inapakia takwimu za dashibodi..."}
          </p>
        )}
        {tab === "orders" && <AdminOperations view="orders" />}
        {tab === "products" && <AdminProductManager />}
        {tab === "offers" && <AdminOfferManager />}
        {tab === "services" && <AdminServiceManager />}
        {tab === "landing" && <AdminLandingManager />}
        {tab === "gallery" && <AdminGalleryManager />}
        {tab === "about" && <AdminAboutManager />}
        {tab === "messages" && <AdminOperations view="messages" />}
        {tab === "reviews" && <AdminOperations view="reviews" />}
        {tab === "profile" && <AdminProfileManager onSaved={(nextProfile) => setProfile(nextProfile)} />}
        {tab === "security" && <AdminPasswordManager onChanged={handlePasswordChanged} />}
      </section>
    </div>
  );
}
