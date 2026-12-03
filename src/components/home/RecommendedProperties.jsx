"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";

import { formatPrice } from "@/utils/formatPrice";

import {
  ArrowRight,
  BedDouble,
  Bath,
  MapPin,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

// ============================================================
// CONFIGURATION
// ============================================================

const RECOMMENDED_API = "/api/properties/recommended";
const AUTOPLAY_DELAY = 3500;
const MAX_RECOMMENDED = 12;
const LAZY_LOAD_ROOT_MARGIN = "450px 0px";

// ============================================================
// CLOUDINARY IMAGE OPTIMIZATION
// ============================================================

function optimizeCloudinaryImage(url, width = 800) {
  if (!url || typeof url !== "string") return "";

  const imageUrl = url.trim();

  if (
    !imageUrl.includes("res.cloudinary.com") ||
    !imageUrl.includes("/image/upload/")
  ) {
    return imageUrl;
  }

  const uploadMarker = "/image/upload/";
  const uploadIndex = imageUrl.indexOf(uploadMarker);

  const beforeUpload = imageUrl.slice(
    0,
    uploadIndex + uploadMarker.length
  );

  const afterUpload = imageUrl.slice(
    uploadIndex + uploadMarker.length
  );

  const firstSegment = afterUpload.split("/")[0];

  // Do not add Cloudinary transformations twice.
  if (
    /(^|,)f_auto(,|$)/.test(firstSegment) ||
    /(^|,)q_auto(:[^,]*)?(,|$)/.test(firstSegment)
  ) {
    return imageUrl;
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

  if (!location || typeof location !== "object") {
    return (
      item?.locationData?.customLocation ||
      item?.locationData?.locationName ||
      "Prime Location"
    );
  }

  return (
    [
      location.name,
      location.parent?.name,
      location.parent?.parent?.name,
    ]
      .filter(Boolean)
      .join(", ") || "Prime Location"
  );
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
// Same resolution order used by PropertyPreview:
// 1. Direct developer logo saved on the property.
// 2. Server-fetched developer payload.
// 3. Populated developerRef object.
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
    populatedDeveloper?.developerName ||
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
// LOADING SKELETON
// Same card proportions as FeaturedProjects.
// ============================================================

function RecommendedSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="min-w-0 flex-[0_0_100%] pl-2 md:flex-[0_0_50%] xl:flex-[0_0_33.3333%]"
    >
      <div className="h-full overflow-hidden rounded-[22px] border border-[#e8e1d5] bg-white">
        <div className="h-[155px] animate-pulse bg-[#eae5dc]" />
        <div className="h-[2px] bg-[#d4af68]" />

        <div className="space-y-3 p-4">
          <div className="h-5 w-4/5 animate-pulse rounded bg-[#eeeae3]" />
          <div className="h-4 w-3/5 animate-pulse rounded bg-[#f0ede7]" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-[#f0ede7]" />

          <div className="mt-4 border-t border-[#ece7df] pt-3">
            <div className="mb-2 h-3 w-1/3 animate-pulse rounded bg-[#f0ede7]" />
            <div className="h-7 w-1/2 animate-pulse rounded bg-[#eeeae3]" />
          </div>

          <div className="border-t border-[#ece7df] pt-3">
            <div className="h-4 w-2/5 animate-pulse rounded bg-[#f0ede7]" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PROPERTY IMAGE
// ============================================================

function RecommendedPropertyImage({ image, title }) {
  const [imageFailed, setImageFailed] = useState(false);

  const optimizedImage = useMemo(
    () => optimizeCloudinaryImage(image, 800),
    [image]
  );

  useEffect(() => {
    setImageFailed(false);
  }, [optimizedImage]);

  if (!optimizedImage || imageFailed) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-black/45">
        Property image coming soon
      </div>
    );
  }

  return (
    <img
      src={optimizedImage}
      alt={title}
      width="800"
      height="520"
      loading="lazy"
      decoding="async"
      fetchPriority="low"
      draggable="false"
      onError={() => setImageFailed(true)}
      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
    />
  );
}

// ============================================================
// RECOMMENDED PROPERTY CARD
// Card dimensions and visual treatment match FeaturedProjects.
// ============================================================

function RecommendedPropertyCard({ item }) {
  const title = item?.coreDetails?.title || "Recommended Property";
  const developer = getDeveloperInfo(item);
  const image = item?.media?.heroImageUrl;
  const configuration = item?.unitConfigurations?.[0];

  return (
    <Link
      href={item?.slug ? `/${item.slug}` : "/properties"}
      prefetch={false}
      aria-label={`View ${title}`}
      className="block min-w-0 flex-[0_0_100%] pl-2 md:flex-[0_0_50%] xl:flex-[0_0_33.3333%]"
    >
      <article className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-[#e8e1d5] bg-white shadow-[0_8px_28px_rgba(25,35,27,0.055)] transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-[#d8c69f] hover:shadow-[0_20px_46px_rgba(25,35,27,0.12)]">
        {/* IMAGE */}
        <div className="relative h-[155px] shrink-0 overflow-hidden bg-[#eee9df]">
          <RecommendedPropertyImage image={image} title={title} />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

          {/* DEVELOPER LOGO — same badge treatment as Featured */}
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
                  event.currentTarget
                    .closest("[data-developer-logo-badge]")
                    ?.remove();
                }}
                className="max-h-[26px] max-w-[120px] object-contain"
              />
            </div>
          )}
        </div>

        {/* GOLD LINE */}
        <div className="h-[2px] shrink-0 bg-gradient-to-r from-[#c9a64b] via-[#e3c97d] to-[#c9a64b]" />

        {/* CONTENT */}
        <div className="flex flex-1 flex-col p-4">
          <h3 className="line-clamp-2 font-heading text-[19px] leading-[1.2] tracking-[-0.3px] text-[#172019] xl:text-[20px]">
            {title}
          </h3>

          {/* LOCATION */}
          <div className="mt-2 flex items-start gap-2 text-black/60">
            <MapPin size={14} className="mt-[2px] shrink-0" />
            <span className="line-clamp-2 text-[12px] leading-snug">
              {getLocationName(item)}
            </span>
          </div>

          {/* PROPERTY DETAILS */}
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-black/65">
            <div className="flex items-center gap-2">
              <BedDouble size={14} />
              <span className="text-[12px]">
                {configuration?.bedrooms
                  ? `${configuration.bedrooms} Beds`
                  : "Luxury"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Bath size={14} />
              <span className="text-[12px]">
                {configuration?.bathrooms
                  ? `${configuration.bathrooms} Baths`
                  : "Residence"}
              </span>
            </div>

            <span className="text-[12px]">
              {configuration?.area
                ? `${configuration.area} Sq.Ft.`
                : "Premium"}
            </span>
          </div>

          <div className="mt-3 border-t border-[#ece7df]" />

          {/* PRICE */}
          <div className="mt-3">
            <p className="mb-1.5 text-[10px] uppercase tracking-[1px] text-black/45">
              {item?.coreDetails?.priceOnRequest ? "Price" : "Starting Price"}
            </p>
            <p className="text-[21px] font-bold leading-tight tracking-[-0.4px] text-[#172019]">
              {getPrice(item)}
            </p>
          </div>

          {/* CTA */}
          <div className="mt-3 flex items-center justify-between border-t border-[#ece7df] pt-3">
            <span className="text-[11px] font-semibold uppercase tracking-[1.3px] text-[#bf8b37]">
              View Property
            </span>
            <ArrowRight
              size={17}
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

export default function RecommendedProjects() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchFailed, setFetchFailed] = useState(false);
  const [shouldLoad, setShouldLoad] = useState(false);

  const sectionRef = useRef(null);

  // ==========================================================
  // AUTOPLAY AND CAROUSEL
  // ==========================================================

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
  // LAZY LOAD WHEN SECTION APPROACHES VIEWPORT
  // ==========================================================

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    if (!("IntersectionObserver" in window)) {
      setShouldLoad(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      {
        root: null,
        rootMargin: LAZY_LOAD_ROOT_MARGIN,
        threshold: 0,
      }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // ==========================================================
  // FETCH RECOMMENDED PROPERTIES
  // ==========================================================

  useEffect(() => {
    if (!shouldLoad) return undefined;

    const controller = new AbortController();

    async function loadRecommended() {
      try {
        const response = await fetch(RECOMMENDED_API, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            `Recommended properties request failed: ${response.status}`
          );
        }

        const result = await response.json();

        if (result?.success === false) {
          throw new Error(
            result?.message || "Recommended properties API returned an error"
          );
        }

        const records = Array.isArray(result?.data)
          ? result.data
          : Array.isArray(result?.properties)
            ? result.properties
            : Array.isArray(result)
              ? result
              : [];

        const validProperties = records.filter(
          (property) =>
            property?.slug &&
            property?.coreDetails?.title
        );

        const shuffled = shuffleArray(validProperties).slice(
          0,
          MAX_RECOMMENDED
        );

        if (!controller.signal.aborted) {
          setProperties(shuffled);
          setFetchFailed(false);
        }
      } catch (error) {
        if (error?.name !== "AbortError" && !controller.signal.aborted) {
          console.error(
            "Failed to load recommended properties:",
            error
          );
          setFetchFailed(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadRecommended();
    return () => controller.abort();
  }, [shouldLoad]);

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <section
      ref={sectionRef}
      className="overflow-hidden bg-[#f6f3ee] py-9 md:py-11 lg:py-12"
      aria-labelledby="recommended-projects-heading"
    >
      <div className="mx-auto max-w-[1320px] px-5 md:px-6 xl:px-8">
        {/* CENTERED SECTION HEADING */}
        <div className="mx-auto mb-6 max-w-[900px] text-center md:mb-7">
          <div className="mb-3 flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-[#c9a24d]" />
            <span className="text-[10px] font-semibold uppercase tracking-[2.5px] text-[#a77c36]">
              Curated Recommendations
            </span>
            <span className="h-px w-10 bg-[#c9a24d]" />
          </div>

          <h2
            id="recommended-projects-heading"
            className="font-heading text-[29px] leading-[1.12] tracking-[-0.45px] text-[#171717] sm:text-[34px] md:text-[40px]"
          >
            Handpicked For Discerning Buyers
          </h2>

          <p className="mx-auto mt-3 max-w-[560px] text-[12px] leading-[1.65] text-black/55 sm:text-[13px] md:text-[14px]">
            A considered collection of residences selected for their exceptional
            locations, thoughtful design, lifestyle appeal and long-term value.
          </p>
        </div>

        {/* MOBILE CAROUSEL CONTROLS */}
        <div className="mb-4 flex justify-end gap-2 md:hidden">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous recommended properties"
            disabled={!loading && properties.length <= 1}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e8e1d5] bg-white text-[#172019] shadow-sm transition-colors hover:bg-[#c89948] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c89948]"
          >
            <ChevronLeft size={17} />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next recommended properties"
            disabled={!loading && properties.length <= 1}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e8e1d5] bg-white text-[#172019] shadow-sm transition-colors hover:bg-[#c89948] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c89948]"
          >
            <ChevronRight size={17} />
          </button>
        </div>

        {/* CAROUSEL WITH CONTROLS ON BOTH SIDES (DESKTOP) */}
        <div className="relative mx-auto max-w-[1120px]">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous recommended properties"
            disabled={!loading && properties.length <= 1}
            className="absolute left-0 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#e8e1d5] bg-white text-[#172019] shadow-sm transition-all hover:border-[#c89948] hover:bg-[#c89948] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c89948] md:flex"
          >
            <ChevronLeft size={19} />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next recommended properties"
            disabled={!loading && properties.length <= 1}
            className="absolute right-0 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#e8e1d5] bg-white text-[#172019] shadow-sm transition-all hover:border-[#c89948] hover:bg-[#c89948] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c89948] md:flex"
          >
            <ChevronRight size={19} />
          </button>

          {/* EMBLA VIEWPORT */}
          <div
            className="mx-auto w-full min-w-0 overflow-hidden md:w-[calc(100%-88px)] md:max-w-[1020px]"
            ref={emblaRef}
          >
            <div className="-ml-2 flex">
              {loading &&
                Array.from({ length: 3 }, (_, index) => (
                  <RecommendedSkeleton key={`skeleton-${index}`} />
                ))}

              {!loading &&
                properties.map((item) => (
                  <RecommendedPropertyCard
                    key={item._id || item.slug}
                    item={item}
                  />
                ))}

              {!loading && properties.length === 0 && (
                <div className="w-full rounded-2xl border border-[#e8e1d6] bg-white px-5 py-10 text-center">
                  <p className="text-sm text-black/65">
                    {fetchFailed
                      ? "Recommended properties are temporarily unavailable."
                      : "New recommendations will appear here soon."}
                  </p>

                  <Link
                    href="/properties"
                    prefetch={false}
                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#bf8b37]"
                  >
                    Explore properties
                    <ArrowRight size={15} />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
