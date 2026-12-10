"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import Link from "next/link";
import { createPortal } from "react-dom";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";

import { formatPrice } from "@/utils/formatPrice";

import {
  ArrowRight,
  Download,
  X,
  CheckCircle2,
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

        <div className="space-y-2.5 p-4">
          <div className="h-5 w-4/5 animate-pulse rounded bg-[#eeeae3]" />
          <div className="h-4 w-3/5 animate-pulse rounded bg-[#f0ede7]" />
          <div className="mt-2 border-t border-[#ece7df] pt-2.5">
            <div className="mb-2 h-3 w-1/3 animate-pulse rounded bg-[#f0ede7]" />
            <div className="h-6 w-1/2 animate-pulse rounded bg-[#eeeae3]" />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="h-12 animate-pulse rounded-[10px] bg-[#eaf0eb]" />
            <div className="h-12 animate-pulse rounded-[10px] bg-[#f5efdf]" />
          </div>
          <div className="h-12 animate-pulse rounded-[10px] bg-[#f7f2e8]" />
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
  const configuration = item?.unitConfigurations?.[0] || {};
  const status = String(item?.keyMetrics?.status || "").trim();
  const unitType = String(configuration?.unitType || "").trim();
  const bedrooms = String(configuration?.bedrooms || "").trim();
  const bhkLabel = /bhk/i.test(unitType)
    ? unitType
    : bedrooms
      ? `${bedrooms} BHK`
      : unitType;
  const propertyHref = item?.slug ? `/${item.slug}` : "/properties";
  const [modalMode, setModalMode] = useState(null);

  return (
    <div className="block min-w-0 flex-[0_0_100%] pl-2 md:flex-[0_0_50%] xl:flex-[0_0_33.3333%]">
      <article className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-[#e8e1d5] bg-white shadow-[0_8px_28px_rgba(25,35,27,0.055)] transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-[#d8c69f] hover:shadow-[0_20px_46px_rgba(25,35,27,0.12)]">
        <div className="relative h-[155px] shrink-0 overflow-hidden bg-[#eee9df]">
          <RecommendedPropertyImage image={image} title={title} />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

          {developer.logo && (
            <div
              className="absolute left-3 top-3 z-10 flex h-[42px] min-w-[68px] max-w-[min(160px,calc(100%-24px))] items-center justify-center rounded-[10px] border border-[#E8E2D7] bg-white/95 px-2.5 py-2 shadow-[0_5px_16px_rgba(0,0,0,0.14)] backdrop-blur-md"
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
                onError={(event) => event.currentTarget.closest("[data-developer-logo-badge]")?.remove()}
                className="max-h-[26px] max-w-[120px] object-contain"
              />
            </div>
          )}

          {status && (
            <span className="absolute right-3 top-3 z-10 inline-flex max-w-[58%] items-center gap-1.5 rounded-full bg-[#202724]/90 px-3 py-1.5 text-[10px] font-bold text-white shadow-md backdrop-blur-sm">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e2b953]" />
              <span className="truncate">{status}</span>
            </span>
          )}

          {bhkLabel && (
            <span className="absolute bottom-3 left-3 z-10 rounded-full bg-gradient-to-r from-[#d7a943] to-[#edc76b] px-3 py-1.5 text-[10px] font-extrabold text-white shadow-md">
              {bhkLabel}
            </span>
          )}
        </div>

        <div className="h-[2px] shrink-0 bg-gradient-to-r from-[#c9a64b] via-[#e3c97d] to-[#c9a64b]" />

        <div className="flex flex-1 flex-col p-4">
          <h3 className="h-[48px] shrink-0 overflow-hidden line-clamp-2 font-heading text-[19px] leading-[1.2] tracking-[-0.3px] text-[#172019] xl:text-[20px]">
            {title}
          </h3>

          <div className="mt-2 flex h-[34px] shrink-0 items-start gap-2 text-black/60">
            <MapPin size={14} className="mt-[2px] shrink-0 text-[#c99a3e]" />
            <span className="line-clamp-2 text-[12px] leading-snug">
              {getLocationName(item)}
            </span>
          </div>

          <div className="mt-2 border-t border-[#ece7df]" />

          <div className="mt-2 h-[50px] shrink-0">
            <p className="mb-1 text-[10px] uppercase tracking-[1px] text-black/45">
              {item?.coreDetails?.priceOnRequest ? "Price" : "Starting from"}
            </p>
            <p className="text-[20px] font-bold leading-tight tracking-[-0.4px] text-[#a77c2c]">
              {getPrice(item)}
            </p>
          </div>

          <div className="mt-3 grid shrink-0 grid-cols-2 gap-2">
            <Link
              href={propertyHref}
              prefetch={false}
              aria-label={`View property: ${title}`}
              className="inline-flex h-12 min-w-0 shrink-0 items-center justify-center gap-1 rounded-[10px] border border-[#d5e9dc] bg-[#eaf5ee] px-2 text-center text-[11px] font-extrabold leading-none text-[#176b3b] transition hover:bg-[#dff0e5] sm:px-3 sm:text-sm"
            >
              View Property <ArrowRight size={13} />
            </Link>
            <button
              type="button"
              onClick={() => setModalMode("enquiry")}
              className="inline-flex h-12 min-w-0 shrink-0 appearance-none items-center justify-center rounded-[10px] border border-[#f0dfb8] bg-[#fff5df] px-2 text-center text-[11px] font-extrabold leading-none text-[#8d671d] transition hover:bg-[#fcecc8] sm:px-3 sm:text-sm"
            >
              Enquire Now
            </button>
          </div>

          <button
            type="button"
            onClick={() => setModalMode("brochure")}
            className="mt-2 inline-flex h-12 w-full shrink-0 appearance-none items-center justify-center gap-1.5 rounded-[10px] border border-[#d9bd78] bg-white px-3 text-xs font-extrabold leading-none text-[#8d671d] transition hover:bg-[#fffaf0] sm:text-sm"
          >
            <Download size={14} /> Download Brochure
          </button>
        </div>
      </article>

      {modalMode && typeof document !== "undefined" && createPortal(
        <PropertyCardLeadModal
          item={item}
          mode={modalMode}
          source="Recommended Projects"
          onClose={() => setModalMode(null)}
        />,
        document.body
      )}
    </div>
  );
}


// ============================================================
// PROPERTY CARD LEAD MODAL
// Visual treatment and lead payload follow PropertyPreview.jsx.
// ============================================================

function PropertyCardLeadModal({ item, mode, source, onClose }) {
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const propertyTitle = item?.coreDetails?.title || "Property";
  const brochureUrl = item?.gatedContent?.brochurePdfUrl || "";
  const isBrochure = mode === "brochure";

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !submitting) onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, submitting]);

  const handleLeadSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const cleanName = leadName.trim();
    const cleanPhone = leadPhone.replace(/\D/g, "").slice(0, 10);

    if (!cleanName) {
      setError("Please enter your full name.");
      return;
    }

    if (cleanPhone.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          phone: cleanPhone,
          property: propertyTitle,
          source: source || "Homepage Property Card",
          leadType: "Property Enquiry",
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || result?.success === false) {
        throw new Error(
          result?.message || "Failed to submit your request. Please try again."
        );
      }

      setSubmitted(true);
    } catch (submitError) {
      console.error("PROPERTY CARD LEAD ERROR:", submitError);
      setError(
        submitError?.message || "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center px-4 py-5"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <div className="absolute inset-0 bg-black/65 backdrop-blur-sm" />

      {!submitted ? (
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="property-card-modal-title"
          className="relative max-h-[92vh] w-[92%] max-w-md overflow-y-auto rounded-[24px] border border-white/10 bg-[rgba(7,10,10,0.94)] shadow-[0_20px_80px_rgba(0,0,0,0.55)] backdrop-blur-3xl"
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(201,166,75,0.16),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(201,166,75,0.10),transparent_30%)]" />
          <div className="pointer-events-none absolute inset-0 rounded-[24px] border border-white/5" />

          <div className="relative z-10 border-b border-white/10 px-6 pb-5 pt-6">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              aria-label="Close form"
              className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
            >
              <X size={15} />
            </button>

            <div className="mb-4 flex items-center gap-3">
              <div className="h-px w-10 bg-[#d8b46b]" />
              <p className="text-[10px] font-semibold uppercase tracking-[3px] text-[#d8b46b]">
                Private Access
              </p>
            </div>

            <h2
              id="property-card-modal-title"
              className="pr-8 text-[32px] font-normal leading-[1.05] tracking-[-1px] text-white sm:text-[34px]"
              style={{ fontFamily: "Georgia, Times New Roman, serif" }}
            >
              {isBrochure ? (
                <>Download<br />Brochure</>
              ) : (
                <>Enquire<br />Now</>
              )}
            </h2>

            <p className="mt-4 max-w-[320px] text-[13px] leading-[1.8] text-white/60">
              {isBrochure
                ? "Get access to pricing, floor plans, payment details and exclusive inventory."
                : "Share your details and our property advisor will contact you shortly."}
            </p>
            <p className="mt-2 line-clamp-2 text-xs font-semibold text-[#d8b46b]">
              {propertyTitle}
            </p>
          </div>

          <form onSubmit={handleLeadSubmit} className="relative z-10 space-y-5 px-6 py-6">
            <div>
              <label
                htmlFor="property-card-lead-name"
                className="mb-2 block text-[10px] font-semibold uppercase tracking-[2px] text-[#d8b46b]"
                style={{ fontFamily: "Inter, sans-serif" }}
              >
                Full Name
              </label>
              <input
                id="property-card-lead-name"
                type="text"
                value={leadName}
                onChange={(event) => setLeadName(event.target.value)}
                placeholder="Enter your full name"
                autoComplete="name"
                maxLength={100}
                required
                className="h-[52px] w-full rounded-[12px] border border-white/10 bg-white/5 px-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#d8b46b] focus:bg-white/[0.07]"
                style={{ fontFamily: "Inter, sans-serif" }}
              />
            </div>

            <div>
              <label
                htmlFor="property-card-lead-phone"
                className="mb-2 block text-[10px] font-semibold uppercase tracking-[2px] text-[#d8b46b]"
                style={{ fontFamily: "Inter, sans-serif" }}
              >
                Mobile Number
              </label>
              <div className="flex h-[52px] overflow-hidden rounded-[12px] border border-white/10 bg-white/5 transition focus-within:border-[#d8b46b]">
                <div className="flex h-full items-center border-r border-white/10 px-4 text-sm text-white/70">
                  🇮🇳 +91
                </div>
                <input
                  id="property-card-lead-phone"
                  type="tel"
                  value={leadPhone}
                  onChange={(event) =>
                    setLeadPhone(event.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  placeholder="Enter mobile number"
                  autoComplete="tel-national"
                  inputMode="numeric"
                  maxLength={10}
                  required
                  className="h-full min-w-0 flex-1 bg-transparent px-4 text-sm text-white outline-none placeholder:text-white/30"
                  style={{ fontFamily: "Inter, sans-serif" }}
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-500/10 px-3 py-2 text-xs leading-5 text-rose-200">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="group relative flex h-[52px] w-full items-center justify-center overflow-hidden rounded-[12px] bg-[#c9a64b] px-4 text-[10px] font-semibold uppercase tracking-[2px] text-[#111] shadow-[0_10px_30px_rgba(201,166,75,0.28)] transition duration-300 hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
              style={{ fontFamily: "Inter, sans-serif" }}
            >
              <span className="absolute inset-0 bg-white/10 opacity-0 transition group-hover:opacity-100" />
              <span className="relative flex items-center justify-center gap-2">
                {submitting
                  ? "Processing..."
                  : isBrochure
                    ? "Download Brochure →"
                    : "Submit Enquiry →"}
              </span>
            </button>

            <p className="pt-1 text-center text-[11px] tracking-[0.5px] text-white/40">
              Your information remains completely private.
            </p>
          </form>
        </section>
      ) : (
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="property-card-success-title"
          className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white px-6 py-8 text-center shadow-2xl sm:px-8 sm:py-10"
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
            aria-label="Close success message"
          >
            <X size={17} />
          </button>

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f8f1df]">
            <CheckCircle2 size={29} className="text-[#c89b4f]" />
          </div>

          <h2
            id="property-card-success-title"
            className="mt-6 text-2xl font-semibold text-[#111] sm:text-3xl"
            style={{ fontFamily: "Georgia, serif" }}
          >
            Thank You!
          </h2>

          <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-gray-600">
            Your enquiry has been received successfully.
          </p>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
            {isBrochure
              ? brochureUrl
                ? "Your brochure request is confirmed. You can access the brochure below."
                : "Our property executive will contact you and share the brochure shortly."
              : "One of our property executives will contact you shortly to assist you with this property."}
          </p>

          <div className="mt-5 rounded-2xl border border-[#eadfca] bg-[#faf8f3] px-4 py-3">
            <p className="text-xs uppercase tracking-wider text-gray-400">
              Enquiry For
            </p>
            <p className="mt-1 text-sm font-semibold text-[#222]">
              {propertyTitle}
            </p>
          </div>

          {isBrochure && brochureUrl && (
            <a
              href={brochureUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0f3b2e] px-4 text-sm font-semibold text-white transition hover:bg-[#145240]"
            >
              <Download size={17} />
              Open / Download Brochure
            </a>
          )}

          <button
            type="button"
            onClick={onClose}
            className="mt-5 w-full rounded-xl bg-[#c89b4f] px-6 py-3.5 text-sm font-semibold text-[#111] transition hover:bg-[#b88b40] active:scale-[0.98]"
          >
            Continue Exploring
          </button>
        </section>
      )}
    </div>
  );
}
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
