
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import PropertyCardLeadModal from "./PropertyCardLeadModal";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";

import {
  ArrowRight,
  Download,
  MapPin,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { formatPrice } from "@/utils/formatPrice";

// ============================================================
// CONFIGURATION
// ============================================================

const AUTOPLAY_DELAY = 3500;

// ============================================================
// IMAGE OPTIMIZATION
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
// PROPERTY HELPERS
// ============================================================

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

// Show the actual unit configurations, not square-foot areas.
// The unitType text takes priority (e.g. 3.5 BHK over bedrooms: "3").
function getUnitTypeLabel(item) {
  const category = String(item?.categoryData?.categoryName || "").trim().toLowerCase();
  const gated = item?.gatedContent || {};
  const configurationType = String(gated.configurationType || "").trim().toLowerCase();

  const units = Array.isArray(item?.unitConfigurations) ? item.unitConfigurations : [];
  const plans = Array.isArray(gated.floorPlans) ? gated.floorPlans : [];

  if (/^(?:residential |commercial )?plots?$/.test(category) || configurationType === "plots") {
    const plots = Array.isArray(gated.plotConfigurations) ? gated.plotConfigurations : [];
    const plotTypes = [...new Set([...plots, ...units]
      .map((row) => String(row?.plotType || row?.unitType || "").trim())
      .filter((value) => value && !/bhk/i.test(value)))];
    return plotTypes.length ? plotTypes.join(", ") : "Plots";
  }

  const collect = (rows) => {
    const values = new Set();

    rows.forEach((row) => {
      const type = String(row?.unitType || "").trim();
      const bedrooms = String(row?.bedrooms || "").trim();

      // Handles "3.5 BHK", "2 & 3 BHK", "3 BHK + Study" and grouped labels.
      const bhkMatches = [...type.matchAll(
        /(\d+(?:\.\d+)?(?:\s*(?:,|&|\/|\band\b|[-–—])\s*\d+(?:\.\d+)?)*)\s*BHKs?\b/gi
      )];

      if (bhkMatches.length) {
        bhkMatches.forEach((match) => {
          (match[1].match(/\d+(?:\.\d+)?/g) || []).forEach((value) => {
            const number = Number(value);
            if (Number.isFinite(number) && number > 0) values.add(number);
          });
        });
      } else if (/^\d+(?:\.\d+)?$/.test(bedrooms)) {
        const number = Number(bedrooms);
        if (Number.isFinite(number) && number > 0) values.add(number);
      }
    });

    return [...values].sort((a, b) => a - b);
  };

  const primary = collect(units);
  const values = primary.length ? primary : collect(plans);

  if (values.length === 1) return `${values[0]} BHK`;
  if (values.length === 2) return `${values.join(" & ")} BHK`;
  if (values.length > 2) {
    return `${values.slice(0, -1).join(", ")} & ${values[values.length - 1]} BHK`;
  }

  // Preserve recorded non-BHK unit types (e.g. Studio or Retail Shop).
  const readTypes = (rows) => [...new Set(rows
    .map((row) => String(row?.unitType || "").trim())
    .filter(Boolean))];
  const primaryTypes = readTypes(units);
  const unitTypes = primaryTypes.length ? primaryTypes : readTypes(plans);

  return unitTypes.length ? unitTypes.join(", ") : "On Request";
}

// ============================================================
// DEVELOPER BRANDING
// Uses the same property schema as the project detail page/navbar.
// ============================================================

function readLogoUrl(value) {
  if (typeof value === "string") return value.trim();

  if (value && typeof value === "object") {
    return [value.url, value.secure_url, value.src, value.Location]
      .find((url) => typeof url === "string" && url.trim())?.trim() || "";
  }

  return "";
}

function getDeveloperInfo(item, developers = []) {
  const coreDetails = item?.coreDetails || {};
  const developerData = item?.developerData || {};
  const developerRef = coreDetails?.developerRef;

  // Featured receives the developer list from HomePageClient.
  // Preserve the existing developerRef ID lookup as an additional fallback.
  const developerId =
    developerRef && typeof developerRef === "object"
      ? developerRef?._id || developerRef?.id
      : developerRef;

  const developerFromList = developerId && Array.isArray(developers)
    ? developers.find((developer) => {
        const candidateId = developer?._id || developer?.id;
        return candidateId && String(candidateId) === String(developerId);
      })
    : null;

  const populatedDeveloper =
    developerRef && typeof developerRef === "object"
      ? developerRef
      : null;

  const name = [
    coreDetails?.developerName,
    developerData?.developer?.name,
    developerData?.developerName,
    populatedDeveloper?.name,
    populatedDeveloper?.developerName,
    developerFromList?.name,
  ].find((value) => typeof value === "string" && value.trim())?.trim() || "";

  // Keep the current priority, but allow a valid alternate logo if one
  // source has an empty URL, malformed object or broken image.
  const logos = [...new Set([
    coreDetails?.developerLogo,
    developerData?.developer?.logo,
    populatedDeveloper?.logo,
    developerFromList?.logo,
    developerData?.developerLogo,
  ].map(readLogoUrl).filter(Boolean))];

  return { name, logos };
}

// Detect mostly light lettering/artwork in transparent images. Do not
// reinterpret opaque logos: their backgrounds are part of the artwork.
function classifyDeveloperLogoPixels(pixels) {
  let transparent = 0;
  let visible = 0;
  let light = 0;
  let dark = 0;

  for (let i = 0; i < pixels.length; i += 4) {
    const [r, g, b, alpha] = [
      pixels[i], pixels[i + 1], pixels[i + 2], pixels[i + 3],
    ];

    if (alpha < 248) transparent += 1;
    if (alpha < 96) continue;

    const weight = alpha / 255;
    const brightness = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    visible += weight;

    if (brightness >= 215 && Math.min(r, g, b) >= 185) {
      light += weight;
    } else if (brightness <= 105) {
      dark += weight;
    }
  }

  if (!visible) return "unknown";

  const hasTransparency = transparent / (pixels.length / 4) > 0.04;
  return hasTransparency && light / visible >= 0.28 && light >= dark * 1.35
    ? "dark"
    : "light";
}

function detectDeveloperLogoBackground(image) {
  if (!image.naturalWidth || !image.naturalHeight) return "unknown";

  try {
    // Small sample only; never modify or re-upload the original image.
    const ratio = Math.min(1, 160 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));

    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return "unknown";

    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return classifyDeveloperLogoPixels(
      context.getImageData(0, 0, canvas.width, canvas.height).data
    );
  } catch {
    // A remote image without CORS may still display normally.
    return "unknown";
  }
}

function DeveloperLogoBadge({ developer }) {
  const { name, logos } = developer;
  const [index, setIndex] = useState(0);
  const [useCors, setUseCors] = useState(true);
  const [background, setBackground] = useState("unknown");
  const logo = logos[index];

  if (!logo && !name) return null;

  const isDark = !!logo && background === "dark";

  return (
    <div
      className={`absolute left-2.5 top-2.5 z-10 flex h-[36px] min-w-[54px] max-w-[min(128px,42%)] items-center justify-center rounded-[8px] border px-2 py-1 shadow-sm ${isDark ? "border-[#476154] bg-[#18362c]" : "border-[#E8E2D7] bg-white"}`}
      aria-label={name ? `Developer: ${name}` : "Developer logo"}
      title={name || "Developer"}
      data-developer-logo-badge
    >
      {logo ? (
        <img
          key={`${index}-${useCors ? "cors" : "standard"}`}
          src={logo}
          crossOrigin={useCors ? "anonymous" : undefined}
          alt={name ? `${name} logo` : "Developer logo"}
          loading="lazy"
          decoding="async"
          draggable="false"
          onLoad={(event) => {
            setBackground(detectDeveloperLogoBackground(event.currentTarget));
          }}
          onError={() => {
            setBackground("unknown");
            // If CORS is unavailable, retry the exact original URL as a
            // normal image before moving to the next stored logo.
            if (useCors) {
              setUseCors(false);
            } else {
              setUseCors(true);
              setIndex((previous) => previous + 1);
            }
          }}
          className="block h-[26px] w-auto min-w-0 max-w-full object-contain"
          style={{
            // A small contrast outline helps white marks remain visible
            // even when a third-party server prevents pixel inspection.
            filter: background === "unknown"
              ? "drop-shadow(0 0 0.65px rgba(38,49,43,0.65))"
              : undefined,
          }}
        />
      ) : (
        <span className="line-clamp-2 text-center text-[10px] font-semibold leading-tight text-[#173b2b]">
          {name}
        </span>
      )}
    </div>
  );
}

// ============================================================
// LOADING SKELETON — matches the Recommended cards
// ============================================================

function PropertySkeleton() {
  return (
    <div
      aria-hidden="true"
      className="min-w-0 flex-[0_0_100%] pl-3 md:flex-[0_0_50%] xl:flex-[0_0_33.3333%]"
    >
      <div className="h-full overflow-hidden rounded-[18px] border border-[#e8e1d5] bg-white">
        <div className="h-[152px] animate-pulse bg-[#eae5dc]" />
        <div className="h-[2px] bg-[#d4af68]" />

        <div className="space-y-2 p-3.5">
          <div className="space-y-1.5">
            <div className="h-4 w-4/5 animate-pulse rounded bg-[#eeeae3]" />
            <div className="h-4 w-3/5 animate-pulse rounded bg-[#eeeae3]" />
          </div>
          <div className="h-7 animate-pulse rounded bg-[#f0ede7]" />
          <div className="grid grid-cols-2 gap-3 border-t border-[#ece7df] pt-2">
            <div>
              <div className="mb-1.5 h-2.5 w-3/4 animate-pulse rounded bg-[#f0ede7]" />
              <div className="h-5 w-full animate-pulse rounded bg-[#eeeae3]" />
            </div>
            <div className="flex flex-col items-end">
              <div className="mb-1.5 h-2.5 w-3/4 animate-pulse rounded bg-[#f0ede7]" />
              <div className="h-5 w-full animate-pulse rounded bg-[#eeeae3]" />
            </div>
          </div>
          <div className="h-11 animate-pulse rounded-[9px] bg-[#f7f2e8]" />
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PROPERTY IMAGE
// ============================================================

function FeaturedPropertyImage({ image, title }) {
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
// FEATURED PROPERTY CARD — matches the Recommended cards
// ============================================================

function FeaturedPropertyCard({ item, developers = [] }) {
  const title = item?.coreDetails?.title || "Featured Property";
  const startingSize = getUnitTypeLabel(item);
  const startingPrice = getPrice(item);
  const developer = getDeveloperInfo(item, developers);
  const image = item?.media?.heroImageUrl;
  const status = String(item?.keyMetrics?.status || "").trim();
  const propertyHref = item?.slug ? `/${item.slug}` : "/properties";
  const [modalMode, setModalMode] = useState(null);

  return (
    <div className="block min-w-0 flex-[0_0_100%] pl-3 md:flex-[0_0_50%] xl:flex-[0_0_33.3333%]">
      <article className="group relative isolate flex h-full min-w-0 flex-col overflow-hidden rounded-[18px] border border-[#e8e1d5] bg-white transition-colors duration-200 hover:border-[#c9a86a]">
        {/* Real link covers the card. The brochure button is a separate sibling
            above it, so keyboard navigation and carousel dragging remain intact. */}
        <Link
          href={propertyHref}
          prefetch={false}
          aria-label={`View property: ${title}`}
          className="absolute inset-0 z-[15] rounded-[18px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#b68b3e]"
        >
          <span className="sr-only">View property: {title}</span>
        </Link>
        <div className="relative h-[152px] shrink-0 overflow-hidden bg-[#eee9df]">
          <FeaturedPropertyImage image={image} title={title} />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

          <DeveloperLogoBadge
            key={JSON.stringify(developer.logos)}
            developer={developer}
          />

          {status && (
            <span className="absolute right-2.5 top-2.5 z-10 inline-flex max-w-[51%] items-center gap-1 rounded-full bg-[#202724]/90 px-2 py-1 text-[9px] font-semibold text-white shadow-sm backdrop-blur-sm">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e2b953]" />
              <span className="truncate">{status}</span>
            </span>
          )}

        </div>

        <div className="h-[2px] shrink-0 bg-gradient-to-r from-[#c9a64b] via-[#e3c97d] to-[#c9a64b]" />

        <div className="flex min-w-0 flex-1 flex-col p-3.5">
          <h3 title={title} className="h-[46px] shrink-0 overflow-hidden line-clamp-2 font-heading text-[18px] leading-[1.24] tracking-[-0.25px] text-[#172019] sm:text-[18.5px]">
            {title}
          </h3>

          <div className="mt-1.5 flex h-[30px] shrink-0 items-start gap-1.5 text-black/60">
            <MapPin size={13} className="mt-[2px] shrink-0 text-[#c99a3e]" />
            <span className="line-clamp-2 text-[11px] leading-[1.35]">
              {getLocationName(item)}
            </span>
          </div>

          <div className="mt-2 border-t border-[#ece7df]" />

          <div className="mt-2 grid min-h-[41px] shrink-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-2">
            <div className="min-w-0">
              <p className="mb-1 text-[9px] font-medium uppercase tracking-[0.65px] text-black/45">
                Starting Sizes
              </p>
              <p title={startingSize} className="text-[15px] font-semibold leading-tight tracking-[-0.25px] text-[#173b2b] break-words sm:text-[16px]">
                {startingSize}
              </p>
            </div>

            <div className="min-w-0 text-right">
              <p className="mb-1 text-[9px] font-medium uppercase tracking-[0.65px] text-black/45">
                Starting Price
              </p>
              <p title={startingPrice} className="text-[17px] font-bold leading-tight tracking-[-0.3px] text-[#a77c2c] break-words sm:text-[18px]">
                {startingPrice}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setModalMode("brochure")}
            aria-label={`Download brochure for ${title}`}
            className="relative z-20 mt-2.5 inline-flex h-11 w-full shrink-0 appearance-none items-center justify-center gap-1.5 rounded-[9px] border border-[#d9bd78] bg-white px-2.5 text-[11px] font-semibold leading-none text-[#8d671d] transition-colors hover:bg-[#fffaf0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b68b3e]"
          >
            <Download size={14} /> Download Brochure
          </button>
        </div>
      </article>

      {modalMode && typeof document !== "undefined" && createPortal(
        <PropertyCardLeadModal
          item={item}
          mode={modalMode}
          source="Featured Projects"
          onClose={() => setModalMode(null)}
        />,
        document.body
      )}
    </div>
  );
}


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
        stopOnMouseEnter: true,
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
              <div className="-ml-3 flex">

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
