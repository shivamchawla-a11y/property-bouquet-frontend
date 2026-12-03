
"use client";

import { useCallback, useMemo } from "react";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";

import {
  ArrowRight,
  BedDouble,
  Bath,
  MapPin,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { formatPrice } from "@/utils/formatPrice";

// ============================================================
// CONFIGURATION
// ============================================================

const AUTOPLAY_DELAY = 3500;

const FALLBACK_IMAGE =
  "https://placehold.co/600x400/f3f4f6/999999?text=Property";

// ============================================================
// IMAGE OPTIMIZATION
// ============================================================

function optimizeCloudinaryImage(url, width = 800) {
  if (!url || typeof url !== "string") {
    return FALLBACK_IMAGE;
  }

  const imageUrl = url.trim();

  if (
    !imageUrl.includes("res.cloudinary.com") ||
    !imageUrl.includes("/image/upload/")
  ) {
    return imageUrl;
  }

  const uploadPath =
    imageUrl.split("/image/upload/")[1] || "";

  // Avoid adding transformations more than once.
  if (
    /^(?:[^/]*,)*(?:f_auto|q_auto|w_\d+|c_limit)(?:,|\/)/i.test(
      uploadPath
    )
  ) {
    return imageUrl;
  }

  return imageUrl.replace(
    "/image/upload/",
    `/image/upload/f_auto,q_auto:good,w_${width},c_limit/`
  );
}

// ============================================================
// PROPERTY HELPERS
// ============================================================

function getLocationName(item) {
  const location = item?.locationData?.locationRef;

  if (!location) {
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

  const price =
    details?.startingPrice ?? configuration?.price;

  if (
    price === null ||
    price === undefined ||
    price === ""
  ) {
    return "Price Unavailable";
  }

  return `₹${formatPrice(price)}`;
}

function getBedroomLabel(item) {
  const value =
    item?.unitConfigurations?.[0]?.bedrooms;

  return value ? `${value} Beds` : "Luxury";
}

function getBathroomLabel(item) {
  const value =
    item?.unitConfigurations?.[0]?.bathrooms;

  return value ? `${value} Baths` : "Residence";
}

function getAreaLabel(item) {
  const value =
    item?.unitConfigurations?.[0]?.area;

  return value ? `${value} Sq.Ft.` : "Premium";
}

// ============================================================
// DEVELOPER BRANDING
// Uses the same property schema as the project detail page/navbar.
// ============================================================

function getDeveloperInfo(item, developers = []) {
  const coreDetails = item?.coreDetails || {};
  const developerData = item?.developerData || {};
  const developerRef = coreDetails?.developerRef;

  // PropertyPreview priority:
  // 1. Logo saved directly on the property.
  // 2. Server-fetched developer data.
  // 3. Populated developerRef object.
  // 4. Developer matched by developerRef ID.
  let developerFromList = null;

  const developerId =
    developerRef && typeof developerRef === "object"
      ? developerRef?._id || developerRef?.id
      : developerRef;

  if (developerId && Array.isArray(developers)) {
    developerFromList = developers.find((developer) => {
      const candidateId = developer?._id || developer?.id;
      return (
        candidateId &&
        String(candidateId) === String(developerId)
      );
    });
  }

  const populatedDeveloper =
    developerRef && typeof developerRef === "object"
      ? developerRef
      : null;

  const name =
    coreDetails?.developerName ||
    developerData?.developer?.name ||
    populatedDeveloper?.name ||
    developerFromList?.name ||
    "";

  const rawLogo =
    coreDetails?.developerLogo ||
    developerData?.developer?.logo ||
    populatedDeveloper?.logo ||
    developerFromList?.logo ||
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
// SKELETON
// ============================================================

function PropertySkeleton() {
  return (
    <div
      aria-hidden="true"
      className="min-w-0 flex-[0_0_100%] pl-2 md:flex-[0_0_50%] xl:flex-[0_0_33.3333%]"
    >
      <div className="h-full overflow-hidden rounded-[22px] border border-[#ebe5da] bg-white">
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
// PROPERTY CARD
// ============================================================

function FeaturedPropertyCard({ item, developers = [] }) {
  const title =
    item?.coreDetails?.title || "Featured Property";

  const developer = getDeveloperInfo(item, developers);
  const originalImage = item?.media?.heroImageUrl;

  const image = optimizeCloudinaryImage(
    originalImage,
    800
  );

  return (
    <Link
      href={item?.slug ? `/${item.slug}` : "/properties"}
      prefetch={false}
      className="block min-w-0 flex-[0_0_100%] pl-2 md:flex-[0_0_50%] xl:flex-[0_0_33.3333%]"
      aria-label={`View ${title}`}
    >
      <article className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-[#e8e1d5] bg-white shadow-[0_8px_28px_rgba(25,35,27,0.055)] transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-[#d8c69f] hover:shadow-[0_20px_46px_rgba(25,35,27,0.12)]">

        {/* IMAGE */}

        <div className="relative h-[155px] shrink-0 overflow-hidden bg-[#eee9df]">
          {originalImage ? (
            <img
              src={image}
              alt={title}
              width="800"
              height="520"
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              draggable="false"
              onError={(event) => {
                const img = event.currentTarget;

                if (img.src !== FALLBACK_IMAGE) {
                  img.onerror = null;
                  img.src = FALLBACK_IMAGE;
                }
              }}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-black/45">
              Property image coming soon
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

          {/* DEVELOPER LOGO — same left-aligned treatment as project navbar */}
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
                  // Hide the badge if the supplied logo URL is invalid.
                  event.currentTarget.closest("[data-developer-logo-badge]")?.remove();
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

          <div className="mt-2 flex items-start gap-2 text-black/60">
            <MapPin
              size={15}
              className="mt-[2px] shrink-0"
            />

            <span className="line-clamp-2 text-[12px] leading-snug">
              {getLocationName(item)}
            </span>
          </div>

          {/* PROPERTY DETAILS */}

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-black/65">
            <div className="flex items-center gap-2">
              <BedDouble size={15} />

              <span className="text-[12px]">
                {getBedroomLabel(item)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Bath size={15} />

              <span className="text-[12px]">
                {getBathroomLabel(item)}
              </span>
            </div>

            <span className="text-[12px]">
              {getAreaLabel(item)}
            </span>
          </div>

          <div className="mt-3 border-t border-[#ece7df]" />

          {/* PRICE */}

          <div className="mt-2">
            <p className="mb-1.5 text-[10px] uppercase tracking-[1px] text-black/45">
              {item?.coreDetails?.priceOnRequest
                ? "Price"
                : "Starting Price"}
            </p>

            <p className="text-[21px] font-bold leading-tight tracking-[-0.4px] text-[#172019]">
              {getPrice(item)}
            </p>
          </div>

          {/* VIEW PROPERTY */}

          <div className="mt-3 flex items-center justify-between border-t border-[#ece7df] pt-3">
            <span className="text-[11px] font-semibold uppercase tracking-[1.4px] text-[#bf8b37]">
              View Property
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

export default function FeaturedProjects({
  initialProperties = [],
  developers = [],
  isLoading = false,
  fetchFailed = false,
}) {
  // ----------------------------------------------------------
  // SHARED PROPERTY DATA
  // ----------------------------------------------------------
  // No API request is made in this component.
  // The homepage passes the same server-loaded properties
  // that are used by the hero carousel.

  const featuredProperties = useMemo(() => {
    if (!Array.isArray(initialProperties)) {
      return [];
    }

    return initialProperties
      .filter(
        (property) =>
          property &&
          typeof property.slug === "string" &&
          property.slug.trim() !== ""
      )
      .slice(0, 12);
  }, [initialProperties]);

  // ----------------------------------------------------------
  // AUTOPLAY
  // ----------------------------------------------------------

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

  // ----------------------------------------------------------
  // NAVIGATION
  // ----------------------------------------------------------

  const handlePrev = useCallback(() => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const handleNext = useCallback(() => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <section
      className="overflow-hidden bg-[#f6f3ee] py-10 md:py-12"
      aria-labelledby="featured-projects-heading"
    >
      <div className="mx-auto max-w-[1450px] px-5 xl:px-8">
        <div className="grid items-start gap-8 lg:grid-cols-[300px_1fr] xl:grid-cols-[320px_1fr] xl:gap-10">

          {/* LEFT CONTENT */}

          <div className="pt-2 lg:pt-4">
            <p className="mb-4 font-body text-[10px] font-semibold uppercase tracking-[2.5px] text-black/55">
              Featured Properties
            </p>

            <h2
              id="featured-projects-heading"
              className="font-heading text-[32px] leading-[1.12] text-[#151515] md:text-[38px]"
            >
              Exclusive Mandates.
              <br />
              Extraordinary Assets.
            </h2>

            <Link
              href="/properties"
              prefetch={false}
              className="group mt-6 inline-flex items-center gap-2.5 font-body text-[12px] font-semibold tracking-[1px] text-[#bf8b37]"
            >
              VIEW ALL PROPERTIES

              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>

          {/* RIGHT CAROUSEL */}

          <div className="min-w-0">

            {/* ARROWS */}

            <div className="mb-4 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous featured properties"
                disabled={featuredProperties.length <= 1}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black transition-colors hover:bg-[#c89948] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c89948] md:h-10 md:w-10"
              >
                <ChevronLeft size={16} />
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next featured properties"
                disabled={featuredProperties.length <= 1}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black transition-colors hover:bg-[#c89948] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c89948] md:h-10 md:w-10"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* EMBLA */}

            <div
              className="min-w-0 overflow-hidden"
              ref={emblaRef}
            >
              <div className="-ml-2 flex">

                {/* LOADING SKELETONS */}

                {isLoading &&
                  Array.from(
                    { length: 3 },
                    (_, index) => (
                      <PropertySkeleton
                        key={`skeleton-${index}`}
                      />
                    )
                  )}

                {/* PROPERTY CARDS */}

                {!isLoading &&
                  featuredProperties.map((item) => (
                    <FeaturedPropertyCard
                      key={item._id || item.slug}
                      item={item}
                      developers={developers}
                    />
                  ))}

                {/* EMPTY STATE */}

                {!isLoading &&
                  featuredProperties.length === 0 && (
                    <div className="w-full rounded-2xl border border-[#e8e1d6] bg-white p-8 text-center">
                      <p className="text-sm text-black/65">
                        {fetchFailed
                          ? "Featured properties are temporarily unavailable."
                          : "New featured properties will appear here soon."}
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
      </div>
    </section>
  );
}
