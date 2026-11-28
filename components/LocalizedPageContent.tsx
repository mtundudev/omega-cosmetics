"use client";

import Image from "next/image";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import ContactForm from "@/components/ContactForm";
import ReviewForm from "@/components/ReviewForm";
import ApprovedReviews from "@/components/ApprovedReviews";
import { useStoreServices } from "@/lib/use-store-services";
import { GALLERY_IMAGES } from "@/lib/gallery";
import { BRAND } from "@/lib/nav";
import { useSitePreferences } from "@/lib/preferences";
import { useEffect, useState } from "react";
import { API_BASE_URL, getImageUrl } from "@/lib/api";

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

type OwnerProfile = {
  display_name: string;
  avatar_path: string | null;
  role: string;
  bio: string;
  phone: string;
  email: string;
};

export function AboutPageContent() {
  const { t, language } = useSitePreferences();
  const [content, setContent] = useState<AboutContent | null>(null);
  const [owner, setOwner] = useState<OwnerProfile | null>(null);

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE_URL}/about`),
      fetch(`${API_BASE_URL}/admin/public-profile`)
    ])
      .then(async ([aboutResponse, ownerResponse]) => {
        setContent(aboutResponse.ok ? await aboutResponse.json() as AboutContent : null);
        setOwner(ownerResponse.ok ? await ownerResponse.json() as OwnerProfile : null);
      })
      .catch(() => {
        setContent(null);
        setOwner(null);
      });
  }, []);

  const isEnglish = language === "en";
  const eyebrow = content ? (isEnglish ? content.eyebrow_en : content.eyebrow_sw) : t("nav.about");
  const title = content ? (isEnglish ? content.title_en : content.title_sw) : t("page.aboutTitle");
  const description = content ? (isEnglish ? content.description_en : content.description_sw) : t("page.aboutDescription");
  const story1 = content ? (isEnglish ? content.story_en : content.story_sw) : t("page.aboutStory1");
  const story2 = content ? (isEnglish ? content.story2_en : content.story2_sw) : t("page.aboutStory2");
  const valuesHeading = content ? (isEnglish ? content.values_heading_en : content.values_heading_sw) : t("page.values");
  const values = content ? [
    { title: isEnglish ? content.value1_title_en : content.value1_title_sw, text: isEnglish ? content.value1_text_en : content.value1_text_sw },
    { title: isEnglish ? content.value2_title_en : content.value2_title_sw, text: isEnglish ? content.value2_text_en : content.value2_text_sw },
    { title: isEnglish ? content.value3_title_en : content.value3_title_sw, text: isEnglish ? content.value3_text_en : content.value3_text_sw }
  ] : [
    { title: t("page.valueQuality"), text: t("page.valueQualityText") },
    { title: t("page.valueTrust"), text: t("page.valueTrustText") },
    { title: t("page.valueCommunity"), text: t("page.valueCommunityText") }
  ];
  const imageSrc = content?.image_path ? getImageUrl(content.image_path) : "/products/Aesthetic_Makeup_Collection_Flatlay.jpg";

  return (
    <div className="container-page py-16 md:py-24">
      <SectionHeading eyebrow={eyebrow} title={title} description={description} />
      <div className="mt-12 grid gap-12 md:grid-cols-2 md:items-center">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
          <Image
            src={imageSrc}
            alt={`Duka la vipodozi la ${BRAND.name}`}
            fill
            sizes="(min-width: 768px) 500px, 100vw"
            className="object-cover"
            unoptimized={Boolean(content?.image_path)}
          />
        </div>
        <div className="space-y-4 text-charcoal/80">
          <p>{story1}</p>
          <p>{story2}</p>
        </div>
      </div>
      <div className="mt-20">
        <SectionHeading eyebrow={valuesHeading} title={valuesHeading} />
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {values.map((value) => (
            <div key={value.title} className="rounded-2xl border border-plum/10 p-6">
              <h3 className="font-display text-lg font-semibold text-plum">{value.title}</h3>
              <p className="mt-2 text-sm text-charcoal/70">{value.text}</p>
            </div>
          ))}
        </div>
      </div>
      {owner && (
        <div className="mt-20">
          <SectionHeading eyebrow={isEnglish ? "System owner" : "Mwenye mfumo"} title={isEnglish ? "Meet the owner" : "Mmiliki wa Omega Cosmetics"} />
          <div className="mt-8 flex flex-col items-center gap-6 rounded-3xl border border-plum/10 p-6 text-center sm:flex-row sm:text-left">
            {owner.avatar_path ? (
              <Image
                src={getImageUrl(owner.avatar_path)}
                alt={owner.display_name}
                width={160}
                height={160}
                unoptimized
                className="h-40 w-40 shrink-0 rounded-full border-4 border-rose-light object-cover"
              />
            ) : (
              <div className="grid h-40 w-40 shrink-0 place-items-center rounded-full bg-rose-light/30 font-display text-5xl font-semibold text-plum">
                {owner.display_name.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div>
              <h3 className="font-display text-2xl font-semibold text-plum">{owner.display_name}</h3>
              {owner.role && <p className="mt-1 text-sm font-medium text-rose-dark">{owner.role}</p>}
              {owner.bio && <p className="mt-3 text-sm text-charcoal/70">{owner.bio}</p>}
              <div className="mt-4 flex flex-wrap gap-3 text-sm text-charcoal/70 sm:justify-start">
                {owner.phone && <a href={`tel:${owner.phone.replace(/\s/g, "")}`} className="hover:text-rose-dark">{owner.phone}</a>}
                {owner.email && <a href={`mailto:${owner.email}`} className="break-all hover:text-rose-dark">{owner.email}</a>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ServicesPageContent() {
  const { t, language } = useSitePreferences();
  const { services, loading, error } = useStoreServices();

  return (
    <div className="container-page py-16 md:py-24">
      <SectionHeading eyebrow={t("page.servicesEyebrow")} title={t("page.servicesTitle")} description={t("page.servicesDescription")} />
      {error && <p role="status" className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">{language === "sw" ? "Orodha ya huduma haikupatikana kikamilifu." : "The service list could not be fully loaded."}</p>}
      {loading && <p role="status" className="mt-6 text-sm text-charcoal/65">{language === "sw" ? "Inapakia huduma..." : "Loading services..."}</p>}
      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {services.map((service, index) => (
          <div key={service.title} className="flex gap-5 rounded-2xl border border-plum/10 p-6">
            <span className="font-display text-3xl font-semibold text-rose-light">{String(index + 1).padStart(2, "0")}</span>
            <div>
              <h3 className="font-display text-lg font-semibold text-plum">
                {language === "sw" ? service.title : service.title_en || service.title}
              </h3>
              <p className="mt-2 text-sm text-charcoal/70">
                {language === "sw" ? service.description : service.description_en || service.description}
              </p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-16 rounded-3xl bg-rose-light/30 p-6 text-center sm:p-10">
        <h2 className="text-2xl font-semibold text-plum sm:text-3xl">{t("page.servicesCtaTitle")}</h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-charcoal/70">{t("page.servicesCtaText")}</p>
        <Link href="/wasiliana" className="btn-primary mt-6 inline-flex">{t("action.contact")}</Link>
      </div>
    </div>
  );
}

export function GalleryPageContent() {
  const { t, language } = useSitePreferences();
  const [galleryImages, setGalleryImages] = useState<typeof GALLERY_IMAGES | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/gallery`)
      .then(async (response) => {
        if (!response.ok) return null;
        const result = await response.json();
        return Array.isArray(result) ? result as { image_path: string; alt_sw: string; alt_en: string }[] : null;
      })
      .then((result) => {
        if (!active || !result) return;
        setGalleryImages(result.map((image) => ({
          src: getImageUrl(image.image_path),
          alt: language === "en" ? image.alt_en || image.alt_sw : image.alt_sw
        })));
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [language]);
  const visibleImages = galleryImages ?? GALLERY_IMAGES;

  return (
    <div className="container-page py-16 md:py-24">
      <SectionHeading eyebrow={t("page.galleryEyebrow")} title={t("page.galleryTitle")} description={t("page.galleryDescription")} />
      <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3">
        {visibleImages.map((image, index) => (
          <div
            key={image.src}
            className={`relative overflow-hidden rounded-2xl ${
              index === 0 ? "col-span-2 aspect-[16/9] md:col-span-1 md:aspect-square" : "aspect-square"
            }`}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              priority={index === 0}
              sizes="(min-width: 768px) 33vw, 50vw"
              unoptimized={image.src.startsWith("http://") || image.src.startsWith("https://")}
              className="object-cover transition-transform duration-500 hover:scale-105"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactPageContent() {
  const { t, language } = useSitePreferences();

  return (
    <div className="container-page py-16 md:py-24">
      <SectionHeading eyebrow={t("page.storeEyebrow")} title={t("page.contactTitle")} description={t("page.contactDescription")} />
      <div className="mt-12 grid gap-12 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="rounded-3xl border border-plum/10 p-6 sm:p-8"><ContactForm /></div>
        </div>
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl bg-rose-light/25 p-6">
            <h3 className="font-display text-lg font-semibold text-plum">{t("contact.store")}</h3>
            <p className="mt-2 text-sm text-charcoal/70">{BRAND.address}</p>
          </div>
          <div className="rounded-2xl bg-rose-light/25 p-6">
            <h3 className="font-display text-lg font-semibold text-plum">{t("contact.phone")}</h3>
            <a href={`tel:${BRAND.phone.replace(/\s/g, "")}`} className="mt-2 block text-sm text-charcoal/70 hover:text-rose-dark">{BRAND.phone}</a>
            <a
              href={`https://wa.me/${BRAND.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(language === "sw" ? "Habari, naomba maelezo kuhusu bidhaa zenu." : "Hello, I would like to know more about your products.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block text-sm text-charcoal/70 hover:text-rose-dark"
            >
              {t("contact.whatsapp")}
            </a>
          </div>
          <div className="rounded-2xl bg-rose-light/25 p-6">
            <h3 className="font-display text-lg font-semibold text-plum">{t("contact.email")}</h3>
            <a href={`mailto:${BRAND.email}`} className="mt-2 block break-all text-sm text-charcoal/70 hover:text-rose-dark">{BRAND.email}</a>
          </div>
          <div className="rounded-2xl bg-rose-light/25 p-6">
            <h3 className="font-display text-lg font-semibold text-plum">{t("contact.hours")}</h3>
            <p className="mt-2 text-sm text-charcoal/70">{t("contact.monday")}</p>
            <p className="text-sm text-charcoal/70">{t("contact.sunday")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ReviewsPageContent() {
  const { t } = useSitePreferences();

  return (
    <div className="container-page py-16 md:py-24">
      <SectionHeading eyebrow={t("page.customerVoices")} title={t("page.reviewsTitle")} description={t("page.reviewDescription")} />
      <div className="mt-12 grid gap-12 lg:grid-cols-5">
        <ApprovedReviews />
        <div className="lg:col-span-2">
          <div className="rounded-3xl border border-plum/10 p-6 sm:p-8">
            <h3 className="font-display text-lg font-semibold text-plum">{t("page.leaveReview")}</h3>
            <p className="mt-1 text-sm text-charcoal/60">{t("page.reviewModeration")}</p>
            <div className="mt-6"><ReviewForm /></div>
          </div>
        </div>
      </div>
    </div>
  );
}
