
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { formatPrice } from "@/utils/formatPrice";

import {
  ArrowRight,
  Star,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from "lucide-react";

const TRENDING_API = "/api/properties/trending";
const AUTOPLAY_DELAY = 3500;
const MAX_TRENDING = 12;

// ============================================================
// CLOUDINARY IMAGE OPTIMIZATION
// ============================================================

function optimizeCloudinaryImage(url, width = 800) {
  if (!url || typeof url !== "string") return "";

  if (!url.includes("res.cloudinary.com")) return url;

  const uploadIndex = url.indexOf("/image/upload/");

  if (uploadIndex === -1) return url;

  const beforeUpload = url.slice(0, uploadIndex + 14);
  const afterUpload = url.slice(uploadIndex + 14);

  if (
    /(^|\/)(f_auto|q_auto|w_\d+|c_limit)(,|\/)/.test(afterUpload)
  ) {
    return url;
  }

  return `${beforeUpload}f_auto,q_auto:good,w_${width},c_limit/${afterUpload}`;
}

// ============================================================
// HELPERS
// ============================================================

function shuffleArray(array) {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

function getLocationName(item) {
  const location = item?.locationData?.locationRef;

  if (!location) {
    return (
      item?.locationData?.customLocation ||
      item?.locationData?.locationName ||
      "Prime Location"
    );
  }

  return [
    location.name,
    location.parent?.name,
    location.parent?.parent?.name,
  ]
    .filter(Boolean)
    .join(", ") || "Prime Location";
}

function getPrice(item) {
  const details = item?.coreDetails;
  const configuration = item?.unitConfigurations?.[0];

  if (details?.priceOnRequest) {
    return "On Request";
  }

  const price = details?.startingPrice ?? configuration?.price;

  if (price === null || price === undefined || price === "") {
    return "Price Unavailable";
  }

  return `₹${formatPrice(price)}`;
}

// ============================================================
// DEVELOPER BRANDING
// Uses the same logo resolution order as PropertyPreview.
// ============================================================

function getDeveloperInfo(item) {
  const coreDetails = item?.coreDetails || {};
  const developerData = item?.developerData || {};
  const developerRef = coreDetails?.developerRef;

  const populatedDeveloper =
    developerRef && typeof developerRef === "object"
      ? developerRef
      : null;

  const name =
    coreDetails?.developerName ||
    developerData?.developer?.name ||
    populatedDeveloper?.name ||
    "";

  const rawLogo =
    coreDetails?.developerLogo ||
    developerData?.developer?.logo ||
    populatedDeveloper?.logo ||
    "";

  const logo =
    typeof rawLogo === "string"
      ? rawLogo.trim()
      : rawLogo?.url ||
        rawLogo?.secure_url ||
        rawLogo?.src ||
        rawLogo?.Location ||
        "";

  return {
    name: typeof name === "string" ? name.trim() : "",
    logo: typeof logo === "string" ? logo.trim() : "",
  };
}

// ============================================================
// PROPERTY IMAGE
// ============================================================

function TrendingPropertyImage({ src, alt }) {
  const [imageFailed, setImageFailed] = useState(false);

  const optimizedSrc = useMemo(
    () => optimizeCloudinaryImage(src, 800),
    [src]
  );

  useEffect(() => {
    setImageFailed(false);
  }, [optimizedSrc]);

  if (!optimizedSrc || imageFailed) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-black/45">
        Property image coming soon
      </div>
    );
  }

  return (
    <img
      src={optimizedSrc}
      alt={alt}
      width="800"
      height="520"
      loading="lazy"
      decoding="async"
      fetchPriority="low"
      onError={() => setImageFailed(true)}
      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
    />
  );
}

// ============================================================
// SKELETON
// ============================================================

function TrendingSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="min-w-0 flex-[0_0_100%] pl-2 md:flex-[0_0_50%] xl:flex-[0_0_33.3333%]"
    >
      <div className="h-full overflow-hidden rounded-[22px] border border-white/10 bg-white">
        <div className="h-[155px] animate-pulse bg-[#eae5dc]" />

        <div className="h-[2px] bg-[#d4af68]" />

        <div className="space-y-3 p-4">
          <div className="h-5 w-4/5 animate-pulse rounded bg-[#eeeae3]" />
          <div className="h-4 w-3/5 animate-pulse rounded bg-[#f0ede7]" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-[#f0ede7]" />

          <div className="mt-5 border-t border-[#ece7df] pt-4">
            <div className="mb-3 h-3 w-1/3 animate-pulse rounded bg-[#f0ede7]" />
            <div className="h-6 w-1/2 animate-pulse rounded bg-[#eeeae3]" />
          </div>

          <div className="border-t border-[#ece7df] pt-4">
            <div className="h-4 w-2/5 animate-pulse rounded bg-[#f0ede7]" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// TRENDING PROPERTY CARD
// ============================================================

function TrendingPropertyCard({ item }) {
  const title = item?.coreDetails?.title || "Trending Property";
  const image = item?.media?.heroImageUrl;
  const developer = getDeveloperInfo(item);
  const configuration = item?.unitConfigurations?.[0];

  return (
    <Link
      href={`/${item.slug}`}
      prefetch={false}
      aria-label={`Explore ${title}`}
      className="block min-w-0 flex-[0_0_100%] pl-2 md:flex-[0_0_50%] xl:flex-[0_0_33.3333%]"
    >
      <article className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-[#e8e1d5] bg-white shadow-[0_8px_28px_rgba(25,35,27,0.055)] transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-[#d8c69f] hover:shadow-[0_20px_46px_rgba(25,35,27,0.12)]">

        {/* IMAGE */}
        <div className="relative h-[155px] shrink-0 overflow-hidden bg-[#eee9df]">
          <TrendingPropertyImage src={image} alt={title} />

          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

          {/* DEVELOPER LOGO — same treatment as Featured cards */}
          {developer.logo && (
            <div
              className="absolute left-3 top-3 z-10 flex h-[42px] min-w-[68px] max-w-[min(160px,calc(100%-24px))] items-center justify-center rounded-[10px] border border-[#E8E2D7] bg-white/95 px-2.5 py-2 shadow-[0_5px_16px_rgba(0,0,0,0.14)] backdrop-blur-md transition-transform duration-300 group-hover:-translate-y-0.5"
              aria-label={developer.name ? `Developer: ${developer.name}` : "Developer logo"}
              title={developer.name || "Developer"}
              data-developer-logo-badge
            >
              <img
                src={developer.logo}
                alt={developer.name ? `${developer.name} logo` : "Developer logo"}
                loading="lazy"
                decoding="async"
                draggable="false"
                onLoad={(event) => {
                  const img = event.currentTarget;
                  const ratio = img.naturalWidth / img.naturalHeight;
                  if (ratio < 1.5) img.style.transform = "scale(1.12)";
                  if (ratio > 4) img.style.transform = "scale(0.92)";
                }}
                onError={(event) => {
                  event.currentTarget.closest("[data-developer-logo-badge]")?.remove();
                }}
                className="max-h-[26px] max-w-[120px] object-contain"
              />
            </div>
          )}
        </div>

        {/* GOLD LINE */}
        <div className="h-[2px] bg-gradient-to-r from-[#c9a64b] via-[#e3c97d] to-[#c9a64b]" />

        {/* CONTENT */}
        <div className="flex flex-1 flex-col p-4">
          <h3 className="line-clamp-2 font-heading text-[19px] leading-[1.2] tracking-[-0.3px] text-[#171717] xl:text-[20px]">
            {title}
          </h3>

          {/* LOCATION */}
          <div className="mt-2 flex items-start gap-2 text-black/60">
            <MapPin size={15} className="mt-[2px] shrink-0" />

            <span className="line-clamp-2 text-[12px] leading-snug">
              {getLocationName(item)}
            </span>
          </div>

          {/* TRENDING LABEL */}
          <div className="mt-2 flex items-center gap-1.5 text-[#bf8b37]">
            <Star size={12} fill="currentColor" />

            <span className="text-[11px] font-medium">
              Trending Investment Opportunity
            </span>
          </div>

          {/* DETAILS */}
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-black/65">
            <span className="text-[12px]">
              {configuration?.bedrooms
                ? `${configuration.bedrooms} Beds`
                : "Luxury"}
            </span>

            <span className="text-[12px]">
              {configuration?.bathrooms
                ? `${configuration.bathrooms} Baths`
                : "Residence"}
            </span>

            <span className="text-[12px]">
              {configuration?.area
                ? `${configuration.area} Sq.Ft.`
                : "Premium"}
            </span>
          </div>

          {/* DIVIDER */}
          <div className="mt-3 border-t border-[#ece7df]" />

          {/* PRICE */}
          <div className="mt-2">
            <p className="mb-1.5 text-[10px] uppercase tracking-[1px] text-black/45">
              {item?.coreDetails?.priceOnRequest ? "Price" : "Starting Price"}
            </p>

            <p className="text-[21px] font-bold leading-tight tracking-[-0.4px] text-[#111]">
              {getPrice(item)}
            </p>
          </div>

          {/* CTA */}
          <div className="mt-3 flex items-center justify-between border-t border-[#ece7df] pt-3">
            <span className="text-[11px] font-semibold uppercase tracking-[1.4px] text-[#bf8b37]">
              Explore Investment
            </span>

            <ArrowRight
              size={16}
              className="text-[#bf8b37] transition-transform duration-300 group-hover:translate-x-1"
            />
          </div>
        </div>
      </article>
    </Link>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function TrendingProjects() {
  const [trendingProperties, setTrendingProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchFailed, setFetchFailed] = useState(false);

  // Keep autoplay stable between renders.
  const autoplay = useMemo(
    () =>
      Autoplay({
        delay: AUTOPLAY_DELAY,
        stopOnInteraction: false,
        stopOnMouseEnter: false,
      }),
    []
  );

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
      align: "start",
      slidesToScroll: 1,
      containScroll: "trimSnaps",
    },
    [autoplay]
  );

  const handlePrev = useCallback(() => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const handleNext = useCallback(() => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  // ==========================================================
  // FETCH TRENDING PROPERTIES
  // ==========================================================

  useEffect(() => {
    const controller = new AbortController();

    async function loadTrendingProperties() {
      try {
        const response = await fetch(TRENDING_API, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            `Trending properties request failed: ${response.status}`
          );
        }

        const result = await response.json();

        const records = Array.isArray(result)
          ? result
          : Array.isArray(result?.data)
            ? result.data
            : Array.isArray(result?.properties)
              ? result.properties
              : [];

        // IMPORTANT:
        // The dedicated backend endpoint already filters for:
        // published + active + non-deleted + Trending properties.
        //
        // Its lightweight response intentionally does not include
        // status, isDeleted, isActive or propertyTag.
        //
        // Therefore, only validate the fields required by the card.

        const validProperties = records.filter(
          (property) =>
            property?.slug &&
            property?.coreDetails?.title
        );

        const shuffled = shuffleArray(validProperties).slice(
          0,
          MAX_TRENDING
        );

        if (!controller.signal.aborted) {
          setTrendingProperties(shuffled);
          setFetchFailed(false);
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Failed to load trending properties:", error);

          if (!controller.signal.aborted) {
            setFetchFailed(true);
          }
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadTrendingProperties();

    return () => controller.abort();
  }, []);

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <section
      className="relative overflow-hidden bg-[#071312] py-10 md:py-12"
      aria-labelledby="trending-projects-heading"
    >
      {/* LIGHTWEIGHT GOLD TEXTURE */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_#c89d58,_transparent_30%),radial-gradient(circle_at_bottom_right,_#c89d58,_transparent_25%)] opacity-[0.07]"
      />

      <div className="relative mx-auto max-w-[1450px] px-5 xl:px-8">
        <div className="grid items-start gap-8 lg:grid-cols-[300px_1fr] xl:grid-cols-[320px_1fr] xl:gap-10">

          {/* LEFT */}
          <div className="pt-2 lg:pt-4">
            <p className="mb-4 font-body text-[10px] font-semibold uppercase tracking-[2.5px] text-white/55">
              Trending Investments
            </p>

            <h2
              id="trending-projects-heading"
              className="font-heading text-[32px] leading-[1.12] text-white md:text-[38px]"
            >
              High Demand.
              <br />
              Strong Momentum.
            </h2>

            <Link
              href="/properties"
              prefetch={false}
              className="group mt-6 inline-flex items-center gap-2.5 font-body text-[12px] font-semibold tracking-[1px] text-[#d6a454]"
            >
              VIEW ALL INVESTMENTS

              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>

          {/* RIGHT */}
          <div className="min-w-0">

            {/* ARROWS */}
            <div className="mb-4 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous trending investments"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black transition-colors hover:bg-[#c89948] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c89948] md:h-10 md:w-10"
              >
                <ChevronLeft size={16} />
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next trending investments"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black transition-colors hover:bg-[#c89948] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c89948] md:h-10 md:w-10"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* CAROUSEL */}
            <div
              className="min-w-0 max-w-[900px] overflow-hidden"
              ref={emblaRef}
            >
              <div className="-ml-2 flex">
                {loading &&
                  Array.from({ length: 3 }, (_, index) => (
                    <TrendingSkeleton key={`skeleton-${index}`} />
                  ))}

                {!loading &&
                  trendingProperties.map((item) => (
                    <TrendingPropertyCard
                      key={item._id || item.slug}
                      item={item}
                    />
                  ))}

                {!loading && trendingProperties.length === 0 && (
                  <div className="w-full rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-10 text-center">
                    <p className="text-sm text-white/70">
                      {fetchFailed
                        ? "Trending investments are temporarily unavailable."
                        : "New trending investments will appear here soon."}
                    </p>

                    <Link
                      href="/properties"
                      prefetch={false}
                      className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#d6a454]"
                    >
                      Explore all properties <ArrowRight size={15} />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
