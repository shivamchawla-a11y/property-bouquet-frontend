"use client";

import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { useRef } from "react";
import { Bath, Bed, ChevronLeft, ChevronRight, WalletCards } from "lucide-react";
import { parseFragment } from "parse5";

const API = "/api";

import { formatPrice } from "@/utils/formatPrice";

import {
  Waves,
  Dumbbell,
  Building2,
  Trees,
  Car,
  ArrowUpCircle,
  ShieldCheck,
  Zap,
  Home,
  Baby,
  Footprints,
  Camera,
  Gamepad2,
  Sparkles,
  ShoppingBag,
  Coffee,
  School,
  Hospital,
  Wifi,
  Utensils,
  Film,
  Landmark,
  Bus,
  Store,
  MapPin,
   Phone,
  Mail,
  MessageCircle,
  ArrowRight,

  // ADD THESE
  Download,
  Play,
  LayoutGrid,
  Users,
  CalendarDays,
  IndianRupee,
  ArrowUpDown,
  Wind,
  MessageCircleCheckIcon,
  PhoneCall,
  X,
  Check,

} from "lucide-react";


const PREDEFINED_AMENITY_ICONS = {
  "Swimming Pool": Waves,
  Gym: Dumbbell,
  Clubhouse: Building2,
  Garden: Trees,
  Parking: Car,
  Lift: ArrowUpDown,
  Security: ShieldCheck,
  "Power Backup": Zap,
  Balcony: Home,
  "Kids Play Area": Baby,
  "Jogging Track": Footprints,
  CCTV: Camera,
  "Indoor Games": Gamepad2,
  Spa: Sparkles,
  "Shopping Center": ShoppingBag,
  WiFi: Wifi,
  "Fire Safety": ShieldCheck,
  "Rainwater Harvesting": Trees,
  Intercom: Phone,
  "Air Conditioning": Wind,
};

const fadeUp = {
  hidden: {
    opacity: 0,
    y: 60,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: "easeOut",
    },
  },
};

const fadeLeft = {
  hidden: {
    opacity: 0,
    x: -60,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.8,
    },
  },
};

const fadeRight = {
  hidden: {
    opacity: 0,
    x: 60,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.8,
    },
  },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.25,
      delayChildren: 0.2,
    },
  },
};


// Only the icons required by published properties
import {
  FaBuilding,
  FaHome,
  FaBorderStyle,
  FaCalendarCheck,
  FaRoad,
  FaRegMap,
  FaTag,
  FaCalendarAlt,
  FaMapMarkedAlt,
  FaCity,
  FaLayerGroup,
  FaCertificate,
} from "react-icons/fa";

import {
  MdConstruction,
  MdOutlineWarehouse,
} from "react-icons/md";

import {
  IoSparklesSharp,
} from "react-icons/io5";

import Image from "next/image";
import Footer from "@/components/home/Footer";

// Lightweight icon registry for public property pages
const PROPERTY_PAGE_ICONS = {
  // Existing saved property icons
  FaBuilding,
  FaHome,
  FaBorderStyle,
  FaCalendarCheck,
  FaRoad,
  FaRegMap,
  MdConstruction,
  MdOutlineWarehouse,
  IoSparklesSharp,

  // Default metric icons
  FaTag,
  FaCalendarAlt,
  FaMapMarkedAlt,
  FaCity,
  FaLayerGroup,
  FaCertificate,
};

// Consultation popup settings: four seconds AND 20% scroll depth.
// No sessionStorage, localStorage, cookies or module-level suppression.
const LEAD_POPUP_DELAY_MS = 3000;
const LEAD_POPUP_SCROLL_DEPTH = 0.10;

const LEAD_MODAL_COPY = {
  auto: { title: "Get Property Details", description: "Select what you would like to know about this project.", action: "Submit Enquiry" },
  consultation: { title: "Private Consultation", description: "Speak with our property advisor.", action: "Request Consultation" },
  brochure: { title: "Download Brochure", description: "Get the brochure, pricing and payment details.", action: "Download Brochure" },
  price: { title: "Price Details", description: "Get current pricing and availability.", action: "Request Price Details" },
  floorplan: { title: "Unlock Floor Plans", description: "Request available layouts and sizes.", action: "Request Floor Plans" },
  masterplan: { title: "View Master Plan", description: "Explore the project's layout and amenities.", action: "Request Master Plan" },
  visit: { title: "Book a Site Visit", description: "Our team will help arrange your visit.", action: "Request Site Visit" },
};

function normalizeLeadPhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.length === 12 && digits.startsWith("91")
    ? digits.slice(2)
    : digits;
}

export default function PropertyPreview({
  form,
  insideAdmin = false,
  developers = [],
  developerData,
  iconRegistry,
}) {
  if (!form) return null;
  return <PropertyPreviewContent form={form} insideAdmin={insideAdmin} developers={developers} developerData={developerData} iconRegistry={iconRegistry} />;
}

function PropertyPreviewContent({ form, insideAdmin, developers, developerData, iconRegistry }) {
const {
  coreDetails = {},
  overview = {},
  media = {},
  locationData = {},
  masterPlanData = {}, // ✅ ADD THIS
  faqs = [],
  faqSection = {}, // ADD THIS
  keyMetrics = {},
  gatedContent = {},
  heroSection = {},
  categoryData = {},
  configurationSection = {},
} = form;

const developerProjects =
  Array.isArray(developerData?.properties)
    ? developerData.properties
    : [];

const aboutSectionNumber =
  overview?.aboutSectionNumber || "02";

const aboutSectionLabel =
  overview?.aboutSectionLabel || "About The Project";

const aboutHeadingLine1 =
  overview?.aboutHeadingLine1 || "A Vision That";

const aboutParagraph2 =
  overview?.aboutParagraph2 ||
  "More than just a residence, it is a legacy in the making — crafted for discerning individuals and families who seek exclusivity in every detail of life.";

const featureBar =
  overview?.featureBar?.length > 0
    ? overview.featureBar
    : [
        {
          title: "TIMELESS ARCHITECTURE",
          desc: "Modern design rooted in elegance and longevity.",
          icon: "◈",
        },
        {
          title: "SPACES DESIGNED FOR LIFE",
          desc: "Expansive layouts that adapt to every moment.",
          icon: "⌂",
        },
        {
          title: "CURATED EXPERIENCE",
          desc: "Every detail carefully chosen for elevated living.",
          icon: "✦",
        },
        {
          title: "PRIVACY BY DESIGN",
          desc: "Low-density planning for unmatched seclusion.",
          icon: "▣",
        },
      ];

 function getDeveloperLogo() {
  // 1. Direct property value
  if (coreDetails?.developerLogo) {
    return coreDetails.developerLogo;
  }

  // 2. Server-fetched developer data
  if (developerData?.developer?.logo) {
    return developerData.developer.logo;
  }

  // 3. Populated developer object
  if (
    coreDetails?.developerRef &&
    typeof coreDetails.developerRef === "object"
  ) {
    return coreDetails.developerRef.logo || "";
  }

  // 4. Existing developers list fallback
  if (coreDetails?.developerRef) {
    const dev = developers.find(
      (d) => d._id === coreDetails.developerRef
    );

    return dev?.logo || "";
  }

  return "";
}

  // ================= DEVELOPER IMAGE RESOLVER =================
function getDeveloperImage() {
  // 1. Direct property value
  if (coreDetails?.developerImage) {
    return coreDetails.developerImage;
  }

  // 2. Server-fetched developer data
  if (developerData?.developer?.image) {
    return developerData.developer.image;
  }

  // 3. Populated developer object
  if (
    coreDetails?.developerRef &&
    typeof coreDetails.developerRef === "object"
  ) {
    return coreDetails.developerRef.image || "";
  }

  // 4. Existing developers list fallback
  if (coreDetails?.developerRef) {
    const dev = developers.find(
      (d) => d._id === coreDetails.developerRef
    );

    return dev?.image || "";
  }

  return "";
}

  const unitConfigurations = Array.isArray(form?.unitConfigurations)
  ? form.unitConfigurations
  : [];
  const [activePlan, setActivePlan] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [leadIntent, setLeadIntent] = useState("consultation");
  const [autoEnquiryIntent, setAutoEnquiryIntent] = useState("consultation");
  const [leadShortViewport, setLeadShortViewport] = useState(false);
  const [leadFormStep, setLeadFormStep] = useState(1);
  const [buyerType, setBuyerType] = useState("buyer");
  const [leadError, setLeadError] = useState("");
  const leadDialogRef = useRef(null);
  // Keep suppression in this mounted property visit only.
  const leadPopupVisitRef = useRef({ shown: false, visibleMs: 0, userScrolled: false });
  const leadPopupPropertyKey = String(form?.slug || form?._id || coreDetails?.title || "");
  const leadCloseRef = useRef(null);
  const leadSubmitLock = useRef(false);
  const leadRequestRef = useRef(null);
  const reduceLeadMotion = useReducedMotion();
  const modalCopy = LEAD_MODAL_COPY[leadIntent] || LEAD_MODAL_COPY.consultation;
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const developerLogo = getDeveloperLogo(); // ✅ ADD THIS LINE
  const developerImage = getDeveloperImage();
  const [selectedImage, setSelectedImage] = useState(null);
const [selectedIndex, setSelectedIndex] = useState(0);
const [scrolled, setScrolled] = useState(false);
const [activeSection, setActiveSection] = useState("overview");
const [mobileMenuOpen, setMobileMenuOpen] =
  useState(false);
  const [showAboutMore, setShowAboutMore] =
  useState(false);


const [name, setName] = useState("");
const [phone, setPhone] = useState("");
const [loading, setLoading] = useState(false);
const [locations, setLocations] = useState([]);

const [showSuccessModal, setShowSuccessModal] =
  useState(false);

// All manual enquiry CTAs use the same modal. Opening one suppresses
// automatic interruption only for the current property visit.
const openLeadModal = (intent = "consultation") => {
  if (!insideAdmin) leadPopupVisitRef.current.shown = true;
  setLeadIntent(intent);
  setLeadFormStep(1);
  setLeadError("");
  setShowSuccessModal(false);
  setShowModal(true);
};

const closeLeadModal = () => {
  if (leadSubmitLock.current) return;
  setShowModal(false);
  setShowSuccessModal(false);
  setLeadError("");
};

const leadDialogOpen = showModal || showSuccessModal;

// Native modal dialog provides browser-level focus trapping and background
// inertness. Lock the page scroll, restore it and return focus on close.
useEffect(() => {
  if (!leadDialogOpen) return;
  const dialog = leadDialogRef.current;
  if (!dialog) return;

  const previousFocus = document.activeElement;
  const previousOverflow = document.body.style.overflow;
  const previousHtmlOverflow = document.documentElement.style.overflow;
  document.body.style.overflow = "hidden";
  document.documentElement.style.overflow = "hidden";

  const viewport = window.visualViewport;
  const updateLeadViewport = () => {
    const height = viewport?.height || window.innerHeight;
    const width = viewport?.width || window.innerWidth;
    dialog.style.setProperty("--pb-lead-vh", height + "px");
    dialog.style.setProperty("--pb-lead-vw", width + "px");
    dialog.style.setProperty("--pb-lead-top", (viewport?.offsetTop || 0) + "px");
    dialog.style.setProperty("--pb-lead-left", (viewport?.offsetLeft || 0) + "px");
    dialog.dataset.tiny = String(height < 300);
    setLeadShortViewport(height < 520);
  };
  updateLeadViewport();
  window.addEventListener("resize", updateLeadViewport);
  viewport?.addEventListener("resize", updateLeadViewport);
  viewport?.addEventListener("scroll", updateLeadViewport);

  if (!dialog.open) dialog.showModal();
  // A long title, zoom or a validation message can increase the card height.
  // Reflow into two compact steps rather than allowing an internal scrollbar.
  const resizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => {
    const visibleHeight = viewport?.height || window.innerHeight;
    if (dialog.getBoundingClientRect().height > visibleHeight - 12 && dialog.dataset.short !== "true") {
      setLeadShortViewport(true);
    }
  });
  resizeObserver?.observe(dialog);
  leadCloseRef.current?.focus({ preventScroll: true });

  return () => {
    resizeObserver?.disconnect();
    window.removeEventListener("resize", updateLeadViewport);
    viewport?.removeEventListener("resize", updateLeadViewport);
    viewport?.removeEventListener("scroll", updateLeadViewport);
    if (dialog.open) dialog.close();
    document.body.style.overflow = previousOverflow;
    document.documentElement.style.overflow = previousHtmlOverflow;
    if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
      previousFocus.focus({ preventScroll: true });
    }
  };
}, [leadDialogOpen]);

useEffect(() => {
  if (showSuccessModal) leadCloseRef.current?.focus({ preventScroll: true });
}, [showSuccessModal]);

useEffect(() => () => {
  leadRequestRef.current?.abort();
}, []);

// Reset when navigating to a different property, even if React reuses
// this component. A refresh/remount also gets a brand-new ref.
useEffect(() => {
  leadPopupVisitRef.current = { shown: false, visibleMs: 0, userScrolled: false };
}, [leadPopupPropertyKey, insideAdmin]);

// Auto-open when BOTH the four-second visible-time threshold and 20%
// scroll depth have been reached. Do not interrupt an active enquiry,
// gallery, mobile menu or form. Closing the popup prevents another
// automatic opening on this visit, not on future visits.
useEffect(() => {
  const visit = leadPopupVisitRef.current;
  if (insideAdmin || !leadPopupPropertyKey || !coreDetails?.title || visit.shown) return;

  let lastTick = performance.now();

  const check = () => {
    const now = performance.now();
    if (!document.hidden) visit.visibleMs += Math.min(now - lastTick, 500);
    lastTick = now;

    if (document.hidden || visit.shown || !visit.userScrolled) return;
    if (visit.visibleMs < LEAD_POPUP_DELAY_MS) return;
    if (showModal || showSuccessModal || selectedImage || mobileMenuOpen || loading || submitting) return;
    if (name || phone) return;

    const focused = document.activeElement;
    if (focused?.closest?.("input, textarea, select, [contenteditable]:not([contenteditable='false'])")) return;
    if (document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')) return;

    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollable <= 0 || window.scrollY / scrollable < LEAD_POPUP_SCROLL_DEPTH) return;

    visit.shown = true;
    window.clearInterval(timer);
    setLeadIntent("auto");
    setAutoEnquiryIntent("consultation");
    setLeadFormStep(1);
    setLeadError("");
    setShowModal(true);
  };

  const onScroll = () => {
    visit.userScrolled = true;
    check();
  };
  const onVisibilityChange = () => { lastTick = performance.now(); };
  const timer = window.setInterval(check, 250);
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibilityChange);

  return () => {
    window.clearInterval(timer);
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("visibilitychange", onVisibilityChange);
  };
}, [
  leadPopupPropertyKey,
  insideAdmin,
  coreDetails?.title,
  showModal,
  showSuccessModal,
  selectedImage,
  mobileMenuOpen,
  loading,
  submitting,
  name,
  phone,
]);

useEffect(() => {
  const handleScroll = () => {
    setScrolled(window.scrollY > 80);
  };

  window.addEventListener("scroll", handleScroll);

  return () =>
    window.removeEventListener("scroll", handleScroll);
}, []);

// Fetch location tree only for Admin Preview
useEffect(() => {
  if (!insideAdmin) return;

  const controller = new AbortController();

  const fetchLocations = async () => {
    try {
      const res = await fetch(`${API}/locations/tree`, {
        signal: controller.signal,
      });

      const data = await res.json();

      if (res.ok) {
        setLocations(data.data || []);
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Error fetching locations:", error);
      }
    }
  };

  fetchLocations();

  return () => controller.abort();
}, [insideAdmin]);

const gallery =
  media.gallery?.filter((img) => img && img.trim()) || [];


// ================= METRICS (BACKWARD COMPATIBLE) =================

const displayMetrics = (() => {
  const metrics = [];

  const hasValue = (value) =>
    value !== null &&
    value !== undefined &&
    String(value).trim() !== "";

  // ================= PRICE METRICS =================

  if (coreDetails?.priceOnRequest === true) {
    metrics.push({
      label: "Price",
      value: "On Request",
      icon: "FaTag",
      isPriceRequest: true,
    });
  } else {
    const startPrice = coreDetails?.startingPrice;
    const maxPrice = coreDetails?.maxPrice;

    if (hasValue(startPrice) && hasValue(maxPrice)) {
      metrics.push({
        label: "Price Range",
        value: `₹ ${formatPrice(startPrice)} - ${formatPrice(maxPrice)}`,
        icon: "FaTag",
      });
    } else if (hasValue(startPrice)) {
      metrics.push({
        label: "Starting Price",
        value: `₹ ${formatPrice(startPrice)}`,
        icon: "FaTag",
      });
    }
  }

  // ================= STANDARD METRICS =================

  const standardMetrics = [
    {
      label: "Possession",
      value: keyMetrics?.possession,
      icon: "FaCalendarAlt",
    },
    {
      label: "Land Area",
      value: keyMetrics?.landArea,
      icon: "FaMapMarkedAlt",
    },
    {
      label: "Status",
      value: keyMetrics?.status,
      icon: "FaCertificate",
    },
    {
      label: "Units",
      value: keyMetrics?.totalUnits,
      icon: "FaBuilding",
    },
    {
      label: "Towers",
      value: keyMetrics?.totalTowers,
      icon: "FaCity",
    },
    {
      label: "Floors",
      value: keyMetrics?.floors,
      icon: "FaLayerGroup",
    },
    {
      label: "RERA",
      value: keyMetrics?.reraNumber,
      icon: "FaCertificate",
    },
  ];

  // Keep every standard metric that has a value
 // Keep standard metrics with valid values.
// Hide zero values for Units and Towers.
const visibleStandardMetrics = standardMetrics.filter((metric) => {
  if (metric.label === "Units" || metric.label === "Towers") {
    return (
      hasValue(metric.value) &&
      Number.isFinite(Number(metric.value)) &&
      Number(metric.value) > 0
    );
  }

  return hasValue(metric.value);
});

  // ================= ADDITIONAL METRICS =================

  const customMetrics = Array.isArray(keyMetrics?.customMetrics)
    ? keyMetrics.customMetrics
        .filter(
          (metric) =>
            metric &&
            hasValue(metric.label) &&
            hasValue(metric.value)
        )
        .map((metric) => ({
          label: String(metric.label).trim(),
          value: metric.value,
          icon: metric.icon || "FaBuilding",
        }))
    : [];

  // ================= FINAL METRICS =================

  return [
    ...metrics,
    ...visibleStandardMetrics,
    ...customMetrics,
  ];
})();
  

/* KEYBOARD NAVIGATION */
useEffect(() => {
  const handleKeyDown = (e) => {
    if (selectedImage === null) return;

    if (e.key === "Escape") {
      setSelectedImage(null);
    }

    if (e.key === "ArrowRight") {
      const newIndex =
        selectedIndex === gallery.length - 1
          ? 0
          : selectedIndex + 1;

      setSelectedIndex(newIndex);
      setSelectedImage(gallery[newIndex]);
    }

    if (e.key === "ArrowLeft") {
      const newIndex =
        selectedIndex === 0
          ? gallery.length - 1
          : selectedIndex - 1;

      setSelectedIndex(newIndex);
      setSelectedImage(gallery[newIndex]);
    }
  };

  window.addEventListener("keydown", handleKeyDown);

  return () =>
    window.removeEventListener("keydown", handleKeyDown);
}, [selectedImage, selectedIndex, gallery]);

useEffect(() => {
  const sections = [
    "overview",
    "about",
    "highlights",
    "amenities",
    "configuration",
    "gallery",
    "location",
    "faq",
  ];

  const handleScrollSpy = () => {
    const scrollPosition = window.scrollY + 140;

    sections.forEach((sectionId) => {
      const section =
        document.getElementById(sectionId);

      if (section) {
        const offsetTop = section.offsetTop;
        const offsetHeight = section.offsetHeight;

        if (
          scrollPosition >= offsetTop &&
          scrollPosition <
            offsetTop + offsetHeight
        ) {
          setActiveSection(sectionId);
        }
      }
    });
  };

  window.addEventListener(
    "scroll",
    handleScrollSpy
  );

  return () =>
    window.removeEventListener(
      "scroll",
      handleScrollSpy
    );
}, []);

const handleLeadSubmit = async (event) => {
  event?.preventDefault();
  if (leadSubmitLock.current) return;

  const cleanName = leadName.trim();
  const cleanPhone = normalizeLeadPhone(leadPhone);
  if (!cleanName) {
    setLeadFormStep(1);
    setLeadError("Please enter your full name.");
    return;
  }
  if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
    setLeadFormStep(1);
    setLeadError("Please enter a valid 10-digit Indian mobile number.");
    return;
  }

  const controller = new AbortController();
  leadRequestRef.current = controller;
  const timeout = window.setTimeout(() => controller.abort(), 15000);

  try {
    leadSubmitLock.current = true;
    setSubmitting(true);
    setLeadError("");

    const currentUrl = new URL(window.location.href);
    const campaign = {};
    for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
      const value = currentUrl.searchParams.get(key);
      if (value) campaign[key] = value.slice(0, 200);
    }

    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        // Existing backend contract stays intact.
        name: cleanName,
        phone: cleanPhone,
        property: coreDetails?.title || "",
        source: leadIntent === "auto" ? "Property Auto Popup" : "Property Preview",
        leadType: "Property Enquiry",
        // Additional metadata (backend must support these fields to store them).
        buyerType,
        countryCode: "+91",
        // Consent is indicated by submitting the form with the contact notice.
        consent: true,
        consentMethod: "form_submission",
        enquiryIntent: leadIntent === "auto" ? autoEnquiryIntent : leadIntent,
        propertyUrl: currentUrl.origin + currentUrl.pathname,
        ...campaign,
      }),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok || !data || data.success === false) {
      setLeadError(typeof data?.message === "string" ? data.message : "Unable to submit your enquiry. Please try again.");
      return;
    }

    leadPopupVisitRef.current.shown = true;
    setShowModal(false);
    setLeadName("");
    setLeadPhone("");
    setBuyerType("buyer");
    setShowSuccessModal(true);
  } catch (error) {
    console.error("Lead submission error:", error);
    setLeadError(error?.name === "AbortError"
      ? "We could not confirm the request. Please contact our advisor directly or try again."
      : "Something went wrong. Please try again or contact our advisor directly.");
  } finally {
    window.clearTimeout(timeout);
    if (leadRequestRef.current === controller) leadRequestRef.current = null;
    leadSubmitLock.current = false;
    setSubmitting(false);
  }
};

  // ================= FIX: DEVELOPER NAME RESOLVER =================
  const getDeveloperName = () => {
  // ✅ Custom name (highest priority)
  if (coreDetails?.developerName?.trim()) {
    return coreDetails.developerName;
  }

  // ✅ If populated object from backend
  if (
    coreDetails?.developerRef &&
    typeof coreDetails.developerRef === "object"
  ) {
    return coreDetails.developerRef.name || "DEVELOPER";
  }

  // ✅ If only ID (fallback case)
  if (coreDetails?.developerRef) {
    const dev = developers.find(
      (d) => d._id === coreDetails.developerRef
    );

    if (dev) return dev.name;
  }

  return "DEVELOPER";
};

  // ================= CATEGORY NAME RESOLVER =================
const getCategoryName = () => {
  if (form?.categoryData?.customCategory?.trim()) {
    return form.categoryData.customCategory;
  }

  if (form?.categoryData?.categoryName?.trim()) {
    return form.categoryData.categoryName;
  }

  return "CATEGORY";
};


// ================= LOCATION NAME RESOLVER =================

const findLocationById = (nodes, id, prefix = "") => {
  for (const node of nodes || []) {
    const path = prefix
      ? `${prefix} > ${node.name}`
      : node.name;

    if (String(node._id) === String(id)) {
      return {
        ...node,
        fullPath: path,
      };
    }

    if (node.children?.length) {
      const found = findLocationById(
        node.children,
        id,
        path
      );

      if (found) return found;
    }
  }

  return null;
};

const getLocationName = () => {
  if (locationData?.customLocation?.trim()) {
    return locationData.customLocation;
  }

  const locationRef = locationData?.locationRef;

  // Public page: Use populated location hierarchy
  if (
    locationRef &&
    typeof locationRef === "object" &&
    locationRef.name
  ) {
    const parts = [];
    let current = locationRef;

    while (current && typeof current === "object") {
      if (current.name) {
        parts.push(current.name);
      }

      current = current.parent;
    }

    if (parts.length >= 3) {
      return parts.slice(0, 3).join(", ");
    }

    if (parts.length > 0) {
      return parts.join(", ");
    }
  }

  // Admin preview: Resolve location ID using location tree
  if (locationRef && locations.length > 0) {
    const locationId =
      typeof locationRef === "object"
        ? locationRef._id
        : locationRef;

    const loc = findLocationById(
      locations,
      locationId
    );

    if (loc) {
      const parts = loc.fullPath
        .split(">")
        .map((part) => part.trim());

      if (parts.length >= 3) {
        return `${parts[parts.length - 1]}, ${parts[parts.length - 2]}, ${parts[parts.length - 3]}`;
      }

      if (parts.length === 2) {
        return `${parts[1]}, ${parts[0]}`;
      }

      return parts[0];
    }
  }

  return locationData?.locationName || "Location";
};

const categoryName = getCategoryName();
const locationName = getLocationName();


  const developerName = getDeveloperName();

const getDeveloperDescription = () => {
  // 1. Direct custom description
  if (coreDetails?.developerDescription?.trim()) {
    return coreDetails.developerDescription;
  }

  // 2. Server-fetched developer description
  if (developerData?.developer?.description?.trim()) {
    return developerData.developer.description;
  }

  // 3. Populated developer object
  if (
    coreDetails?.developerRef &&
    typeof coreDetails.developerRef === "object"
  ) {
    return (
      coreDetails.developerRef.description || ""
    );
  }

  // 4. Existing developers list fallback
  if (coreDetails?.developerRef) {
    const dev = developers.find(
      (d) => d._id === coreDetails.developerRef
    );

    return dev?.description || "";
  }

  return "";
};

const developerDescription =
  getDeveloperDescription();


const getShortLocation = (location) => {
  if (!location) return "Gurgaon";

  if (location.includes(">")) {
    const parts = location
      .split(">")
      .map((p) => p.trim());
      
if (parts.length >= 3) {
  return `${parts[parts.length - 1]}, ${parts[parts.length - 2]}, ${parts[parts.length - 3]}`;
}

if (parts.length === 2) {
  return `${parts[1]}, ${parts[0]}`;
}

return parts[0];
  }

  if (location.includes(",")) {
    return location.split(",")[0].trim();
  }

  return location;
};

const handleCallback = async () => {
  if (!name.trim()) {
    return toast.error("Please enter your name");
  }

  if (!/^[6-9]\d{9}$/.test(phone)) {
    return toast.error("Enter a valid phone number");
  }

  try {
    setLoading(true);

    const res = await fetch(`${API}/leads`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
  name,
  phone,
  property: coreDetails?.title || "",
  source: "Private Consultation",
}),
    });

    const data = await res.json();

    if (data.success) {
      if (!insideAdmin) leadPopupVisitRef.current.shown = true;
      toast.success(
        "Thank you! Our property advisor will contact you shortly."
      );

      setName("");
      setPhone("");
    } else {
      toast.error(data.message);
    }
  } catch (err) {
    toast.error("Something went wrong");
  } finally {
    setLoading(false);
  }
};

const getImageAlt = (url) => {
  if (!url) return "Property Image";

  const filename = decodeURIComponent(
    url
      .split("/")
      .pop()
      .split("?")[0] // Remove query parameters if any
      .split(".")[0]
  );

  return filename
    .replace(/[-_]+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const autoplay = useRef(
  Autoplay({
    delay: 3500,
    stopOnInteraction: false,
    stopOnMouseEnter: true,
  })
);

const [emblaRef, emblaApi] = useEmblaCarousel(
  {
    loop: true,
    align: "start",
    slidesToScroll: 1,
  },
  [autoplay.current]
);

const stripItems =
  locationData.bottomStrip?.length > 0
    ? locationData.bottomStrip
    : [
        {
          title: "Location that enhances life.",
          desc: "Investment that appreciates.",
          icon: "✦",
        },
        {
          title: "Strategically Connected",
          desc: "Seamless access to major hubs and expressways.",
          icon: "✦",
        },
        {
          title: "Thriving Neighborhood",
          desc: "Surrounded by premium communities and landmarks.",
          icon: "✦",
        },
        {
          title: "Future-Ready Development",
          desc:
            "Infrastructure and growth that future-proofs your investment.",
          icon: "✦",
        },
        {
          title: "High Investment Potential",
          desc:
            "Prime location ensures long-term value appreciation.",
          icon: "✦",
        },
      ];


      const getSafeMapEmbedUrl = (value) => {
  if (!value || typeof value !== "string") return "";

  let url = value.trim();

  // Decode common HTML entities that may come from CMS
  url = url
    .replace(/&quot;/gi, '"')
    .replace(/&#34;/gi, '"')
    .replace(/&amp;/gi, "&")
    .replace(/&#38;/gi, "&")
    .replace(/&#x2F;/gi, "/")
    .replace(/&#47;/gi, "/")
    .trim();

  /*
   * If CMS contains a complete iframe instead of only the URL,
   * extract the src attribute.
   */
  const iframeMatch = url.match(
    /<iframe[^>]+src=["']([^"']+)["'][^>]*>/i
  );

  if (iframeMatch?.[1]) {
    url = iframeMatch[1].trim();
  }

  // Remove accidental wrapping quotes
  url = url.replace(/^["']|["']$/g, "").trim();

  /*
   * Only allow actual map providers.
   * This prevents Property Bouquet pages from accidentally
   * being loaded inside the map iframe.
   */
  const isGoogleMaps =
    /^https?:\/\/(www\.)?(google\.com|google\.co\.in)\/maps\/embed/i.test(
      url
    );

  const isGoogleMapsDomain =
    /^https?:\/\/(www\.)?google\.[^/]+\/maps/i.test(url);

  const isGoogleMapsEmbed =
    /^https?:\/\/maps\.googleapis\.com/i.test(url);

  const isOpenStreetMap =
    /^https?:\/\/(www\.)?openstreetmap\.org/i.test(url);

  if (
    !isGoogleMaps &&
    !isGoogleMapsDomain &&
    !isGoogleMapsEmbed &&
    !isOpenStreetMap
  ) {
    return "";
  }

  return url;
};

  const leadWhatsAppUrl = "https://wa.me/919090106101?text=" + encodeURIComponent(
    `Hi Property Bouquet, I am interested in ${coreDetails?.title || "this property"}. Please share more details.`
  );

  return (
    <div className="relative overflow-hidden bg-black">

  {/* ================= ULTRA PREMIUM RESPONSIVE FLOATING NAVBAR ================= */}
<div
  className={`
    ${insideAdmin ? "absolute" : "fixed"}
    top-0
    left-0
    w-full
    z-[999]
    transition-all
    duration-500
    px-3
    md:px-5
    lg:px-8
    flex
    justify-center
    ${
      scrolled
        ? "pt-2"
        : "pt-4"
    }
  `}
>

  <div className="w-full max-w-[1600px]">

    <div
      className={`
        relative
overflow-visible
xl:overflow-hidden
        border
        border-[#8d6d2f]
        backdrop-blur-3xl
        transition-all
        duration-500
        ${
          scrolled
            ? `
              rounded-2xl
xl:rounded-full
              bg-[#1d1d1a]/95
              shadow-[0_10px_40px_rgba(0,0,0,0.38)]
            `
            : `
              rounded-2xl
xl:rounded-full
              bg-[#1d1d1a]/95
              shadow-[0_20px_80px_rgba(0,0,0,0.48)]
            `
        }
      `}
    >

      {/* PREMIUM GLOW */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(201,166,75,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(201,166,75,0.10),transparent_30%)]" />

      {/* BORDER SHINE */}
      <div className="absolute inset-0 rounded-[24px] border border-white/5" />

      {/* ================= NAV CONTENT ================= */}
      <div
        className={`
          relative
          z-10
          px-3
          md:px-5
          lg:px-6
          flex
          items-center
          justify-between
          transition-all
          duration-500
          ${
            scrolled ? "h-[44px]" : "h-[54px]"
          }
        `}  
      >

        {/* ================= LEFT ================= */}
        <div className="flex items-center gap-3 min-w-fit">

          {developerLogo &&
          developerLogo.trim() !== "" ? (
            <div className="h-[28px] md:h-[32px] w-[120px] flex items-center justify-start">
  <img
    src={developerLogo}
    alt={developerName}
    className="max-h-full max-w-full object-contain"
    style={{
      transform: "scale(1)",
      transformOrigin: "left center",
    }}
    onLoad={(e) => {
      const img = e.target;

      // Normalize visually based on aspect ratio
      const ratio = img.naturalWidth / img.naturalHeight;

      // small logos (too thin or too small) get slight boost
      if (ratio < 1.5) {
        img.style.transform = "scale(1.15)";
      }

      // very wide logos slightly shrink
      if (ratio > 4) {
        img.style.transform = "scale(0.9)";
      }
    }}
    onError={(e) => (e.target.style.display = "none")}
  />
</div>
          ) : (
            <h2
              className="
                text-white
                text-[13px]
                md:text-[15px]
                tracking-[2px]
                md:tracking-[3px]
                whitespace-nowrap
              "
              style={{
                fontFamily:
                  "Georgia, Times New Roman, serif",
              }}
            >
              {developerName}
            </h2>
          )}
        </div>

       {/* ================= DESKTOP NAV ================= */}
<div className="hidden xl:flex flex-1 items-center justify-center">

  {/* LEFT LINKS */}
  <div className="flex items-center gap-5">

    {[
      { label: "OVERVIEW", id: "overview" },
      { label: "ABOUT PROJECT", id: "about" },
      { label: "HIGHLIGHTS", id: "highlights" },
      { label: "AMENITIES", id: "amenities" },
    ].map((item) => (
      <button
        key={item.id}
        onClick={() => {
          document
            .getElementById(item.id)
            ?.scrollIntoView({
              behavior: "smooth",
            });
        }}
        className={`uppercase tracking-[1.5px] text-[9px] font-medium transition-all duration-300 ${
  activeSection === item.id
    ? "text-[#d7b05b]"
    : "text-white/70 hover:text-white"
}`}
      >
        {item.label}

      </button>
    ))}
  </div>

{/* CENTER LOGO */}
<div className="flex items-center justify-center flex-shrink-0 mx-6">
  <Link
    href="/"
    className="
      w-[46px]
      h-[46px]
      rounded-full
      bg-white
      border border-[#8d6d2f]
      shadow-[0_8px_20px_rgba(0,0,0,.28)]
      flex
      items-center
      justify-center
      transition-all
      duration-300
      hover:scale-105
      hover:border-[#d7b05b]
      cursor-pointer
    "
  >
    <Image
  src="/logo.webp"
  alt="Property Bouquet"
  width={38}
  height={38}
  className="w-[38px] h-auto object-contain"
  priority
/>
  </Link>
</div>

  {/* RIGHT LINKS */}
  <div className="flex items-center gap-5">

    {[
      { label: "FLOOR PLAN", id: "configuration" },
      { label: "GALLERY", id: "gallery" },
      { label: "LOCATION", id: "location" },
      { label: "FAQ's", id: "faq" },
    ].map((item) => (
      <button
        key={item.id}
        onClick={() => {
          document
            .getElementById(item.id)
            ?.scrollIntoView({
              behavior: "smooth",
            });
        }}
        className={`uppercase tracking-[1.5px] text-[9px] font-medium transition-all duration-300 ${
  activeSection === item.id
    ? "text-[#d7b05b]"
    : "text-white/70 hover:text-white"
}`}
      >
        {item.label}

      </button>
    ))}
  </div>

</div>

        {/* ================= RIGHT ================= */}
        <div className="flex items-center gap-3">

          {/* DESKTOP CTA */}
<button
  onClick={() => openLeadModal("consultation")}
  className="
    hidden
    md:flex
    group
    relative
    overflow-hidden
    h-[40px]
    px-3
    rounded-xl
    bg-[#c9a64b]
    text-[#111]
    transition-all
    duration-300
    hover:-translate-y-[1px]
    hover:brightness-110
    shadow-[0_10px_28px_rgba(201,166,75,0.24)]
    whitespace-nowrap
  "
  style={{
    fontFamily: "Inter, sans-serif",
  }}
>
  {/* Hover Shine */}
  <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition duration-300" />

  <div className="relative flex items-center gap-2">
    <Phone
      size={17}
      strokeWidth={2.4}
    />

    <span
      className="
        text-[16px]
        font-bold
        tracking-[-0.2px]
        leading-none
      "
    >
      9090 106 101
    </span>
  </div>
</button>

          {/* ================= MOBILE MENU BUTTON ================= */}
          <button
            onClick={() =>
              setMobileMenuOpen(
                !mobileMenuOpen
              )
            }
            className="
              xl:hidden
              relative
              w-[42px]
              h-[42px]
              rounded-full
              border
              border-white/10
              bg-white/5
              backdrop-blur-xl
              flex
              items-center
              justify-center
              transition-all
              duration-300
              hover:bg-white/10
            "
          >

            <div className="flex flex-col gap-[4px]">

              <span
                className={`
                  block
                  w-[18px]
                  h-[1.5px]
                  bg-white
                  transition-all
                  duration-300
                  ${
                    mobileMenuOpen
                      ? "rotate-45 translate-y-[5px]"
                      : ""
                  }
                `}
              />

              <span
                className={`
                  block
                  w-[18px]
                  h-[1.5px]
                  bg-white
                  transition-all
                  duration-300
                  ${
                    mobileMenuOpen
                      ? "opacity-0"
                      : ""
                  }
                `}
              />

              <span
                className={`
                  block
                  w-[18px]
                  h-[1.5px]
                  bg-white
                  transition-all
                  duration-300
                  ${
                    mobileMenuOpen
                      ? "-rotate-45 -translate-y-[6px]"
                      : ""
                  }
                `}
              />
            </div>
          </button>
        </div>
      </div>

      {/* ================= MOBILE MENU ================= */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{
              opacity: 0,
              y: -20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              y: -20,
            }}
            transition={{
              duration: 0.28,
            }}
            className="
              xl:hidden
              relative
              z-20
              border-t
              border-white/10
              bg-[rgba(5,8,8,0.96)]
              backdrop-blur-3xl
            "
          >

            <div className="px-5 py-5 space-y-1">

              {[
                {
                  label: "Overview",
                  id: "overview",
                },
                {
                  label: "About Project",
                  id: "about",
                },
                {
                  label: "Highlights",
                  id: "highlights",
                },
                {
                  label: "Amenities",
                  id: "amenities",
                },
                {
                  label: "Floor Plan",
                  id: "configuration",
                },
                {
                  label: "Gallery",
                  id: "gallery",
                },
                {
                  label: "Location",
                  id: "location",
                },
                {
                  label: "Faq's",
                  id: "faq",
                },
              ].map((item, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setMobileMenuOpen(false);

                    const section =
                      document.getElementById(
                        item.id
                      );

                    if (section) {
                      section.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                    }
                  }}
                  className={`
                    w-full
                    flex
                    items-center
                    justify-between
                    py-4
                    border-b
                    border-white/5
                    text-left
                    transition-all
                    duration-300
                    ${
                      activeSection === item.id
                        ? "text-[#d8b46b]"
                        : "text-white/75"
                    }
                  `}
                >

                  <span
                    className="
                      tracking-[1.5px]
                      text-[9px]
                      font-medium
                      uppercase
                    "
                    style={{
                      fontFamily:
                        "Inter, sans-serif",
                    }}
                  >
                    {item.label}
                  </span>

                  <span className="text-[#c9a64b] text-[18px]">
                    →
                  </span>
                </button>
              ))}

              {/* MOBILE CTA */}
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  openLeadModal("brochure");
                }}
                className="
                  mt-5
                  w-full
                  h-[52px]
                  rounded-[10px]
                  bg-[#c9a64b]
                  text-[#111]
                  text-[11px]
                  tracking-[1.4px]
                  font-semibold
                  flex
                  items-center
                  justify-center
                  gap-3
                  shadow-[0_10px_30px_rgba(201,166,75,0.25)]
                "
              >

                <Download size={15} />

                DOWNLOAD BROCHURE
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  </div>
</div>

{/* ================= CINEMATIC HERO ================= */}
<motion.div 
  id="overview"
  initial={{
    scale: 1.05,
    opacity: 1,
  }}
  animate={{
    scale: 1,
    opacity: 1,
  }}
  transition={{
    duration: 1.4,
  }}
  className="
  relative
  md:min-h-screen
  overflow-hidden
  flex
  items-end
  isolate
  bg-[#081310]
  md:bg-transparent
  "
  >
<div className="absolute inset-0 -z-10">
  {media?.heroImageUrl ? (
    <Image
      src={media.heroImageUrl}
      alt={`${coreDetails?.title} by ${developerName} in ${locationName} - Luxury ${categoryName || "Property"}`}
      fill
      priority
      quality={90}
      fetchPriority="high"
      placeholder="empty"
      sizes="100vw"
      className="hidden md:block object-cover"
    />
  ) : (
    <div className="absolute inset-0 bg-[#111]" />
  )}
</div>

  {/* ================= LUXURY OVERLAYS ================= */}
  <div className="absolute inset-0">

    {/* LEFT DARK */}
    <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#020806]/95 via-[#07120f]/70 to-transparent" />

    {/* RIGHT GOLD */}
    <div className="hidden md:block absolute inset-0 bg-gradient-to-l from-[#c89d581f] via-transparent to-transparent" />

    {/* BOTTOM DEPTH */}
    <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/10" />

    {/* GOLD LIGHT */}
    <div className="hidden md:block absolute left-[6%] top-[14%] w-[220px] h-[220px] md:w-[520px] md:h-[520px] bg-[#c89d58]/10 blur-[100px] md:blur-[140px] rounded-full" />

    {/* EXTRA AMBIENT LIGHT */}
    <div className="hidden md:block absolute right-[10%] bottom-[10%] w-[180px] h-[180px] md:w-[380px] md:h-[380px] bg-[#d8b46b]/10 blur-[80px] md:blur-[120px] rounded-full" />
  </div>

  {/* ================= CONTENT ================= */}
  <motion.div
    variants={staggerContainer}
    initial="visible"
    animate="visible"
    className="
      relative
      z-20
      w-full
      px-3
md:px-5
lg:px-6
      pb-8
      sm:pb-10
      md:pb-14
      xl:pb-16
      pt-8
      sm:pt-10
      md:pt-28
    "
  >

    <div className="max-w-[1450px] mx-auto w-full">

{/* ================= MOBILE HERO IMAGE ================= */}
<div className="block md:hidden mt-20 mb-8">
  <div className="overflow-hidden rounded-[26px] border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.35)]">

    {(heroSection?.heroImage || media?.heroImageUrl) && (
      <Image
        src={heroSection?.heroImage || media?.heroImageUrl}
        alt={coreDetails?.title || "Property image"}
        width={1200}
        height={800}
        quality={75}
        priority
        fetchPriority="high"
        sizes="100vw"
        className="w-full h-[250px] object-cover"
      />
    )}

  </div>
</div>

      <div className="max-w-[860px]">

  {/* ================= VISIBLE BREADCRUMB ================= */}
  <motion.nav
    initial={{ opacity: 1, y: 0 }}
  animate={{ opacity: 1, y: 0 }}
    aria-label="Breadcrumb"
    className="
      mb-6
      sm:mb-7
      flex
      items-center
      flex-wrap
      gap-x-2
      gap-y-1
      text-[10px]
      sm:text-[11px]
      md:text-[12px]
      tracking-[0.8px]
      sm:tracking-[1px]
      font-light
    "
    style={{
      fontFamily: "Inter, sans-serif",
    }}
  >
    {/* HOME */}
    <a
      href="/"
      className="
        text-white/55
        hover:text-[#d8b46b]
        transition-colors
        duration-300
      "
    >
      Home
    </a>

    {/* SEPARATOR */}
    <span
      aria-hidden="true"
      className="text-[#d8b46b]/60"
    >
      ›
    </span>

    {/* PROPERTIES */}
    <a
      href="/properties"
      className="
        text-white/55
        hover:text-[#d8b46b]
        transition-colors
        duration-300
      "
    >
      Properties
    </a>

    {/* SEPARATOR */}
    <span
      aria-hidden="true"
      className="text-[#d8b46b]/60"
    >
      ›
    </span>

    {/* CURRENT PROPERTY */}
    <span
      aria-current="page"
      className="
        text-white/85
        max-w-[260px]
        sm:max-w-[400px]
        truncate
      "
    >
      {coreDetails?.title || "Property"}
    </span>
  </motion.nav>

  {/* LABEL */}
  {/* <motion.div 
          variants={fadeUp}
          className="inline-flex items-center gap-2 sm:gap-3 mb-5 sm:mb-6 flex-wrap"
        >
          <div className="w-8 sm:w-10 h-[1px] bg-[#d8b46b]" />

          <p
            className="
  text-[#d8b46b]
  text-[9px]
  sm:text-[10px]
  tracking-[2px]
  sm:tracking-[3px]
  uppercase
  font-semibold
"
            style={{
              fontFamily:
                "Inter, sans-serif",
            }}
          >
            {heroSection?.propertyStatus ||
              "PRIVATE DIGITAL MANDATE"}
          </p>
        </motion.div> */}

{/* TITLE */}
<motion.h1
  initial={{ opacity: 1, y: 0 }}
animate={{ opacity: 1, y: 0 }}
  className="
    text-white
    font-light
    leading-[1.03]
    tracking-[-0.5px]
    sm:tracking-[-1px]
    md:tracking-[-1.5px]
    text-[38px]
    sm:text-5xl
    md:text-6xl
    lg:text-[68px]
    xl:text-[78px]
    max-w-[900px]
    break-words
  "
  style={{
    fontFamily: "Cormorant Garamond, serif",
  }}
>
  {coreDetails?.title}
</motion.h1>

        {/* LOCATION */}
<motion.div
  initial={{ opacity: 1, y: 0 }}
  animate={{ opacity: 1, y: 0 }}
  className="
flex
items-center
gap-3
mt-3
sm:mt-4
text-[14px]
sm:text-[16px]
md:text-[18px]
font-light
tracking-[0.5px]
flex-wrap
"
>
  <div
    className="
      w-9
      h-9
      sm:w-10
      sm:h-10
      rounded-full
      bg-white/10
      backdrop-blur-xl
      border
      border-white/10
      flex
      items-center
      justify-center
      shrink-0
    "
  >
    <MapPin
      size={16}
      className="text-[#d8b46b] sm:w-[18px] sm:h-[18px]"
    />
  </div>

  <p
    className="
      text-[13px]
      sm:text-[16px]
      md:text-[24px]
      font-light
      tracking-wide
      leading-tight
      break-words
    "
    style={{
      fontFamily: "Inter, sans-serif",
    }}
  >
    {locationName}
  </p>
</motion.div>

        {/* DIVIDER */}
        <motion.div
  initial={{ opacity: 1, y: 0 }}
  animate={{ opacity: 1, y: 0 }}
          className="w-[70px] sm:w-[90px] h-[1px] bg-gradient-to-r from-[#c9a64b] to-transparent mt-7 sm:mt-8"
        />

        {/* DESCRIPTION */}
<motion.p
  initial={{ opacity: 1, y: 0 }}
  animate={{ opacity: 1, y: 0 }}
  className="
    mt-6
    sm:mt-7
    max-w-[620px]
    text-[13px]
    sm:text-[15px]
    md:text-[17px]
    leading-[1.5]
    sm:leading-[1.65]
    text-white/72
    font-light
  "
  style={{
    fontFamily: "Inter, sans-serif",
  }}
>
  {heroSection?.heroDescription ||
    `${coreDetails?.title} by ${developerName} is a luxury ${
      categoryName?.toLowerCase() || "residential"
    } project in ${locationName}, offering premium residences, world-class amenities, elegant architecture and exceptional connectivity.`}
</motion.p>

        {/* BUTTONS */}
<motion.div
  initial={{ opacity: 1, y: 0 }}
  animate={{ opacity: 1, y: 0 }}
          className="
            flex
            flex-col
            sm:flex-row
            sm:flex-wrap
            items-start
            sm:items-center
            gap-5
            mt-10
            sm:mt-12
          "
        >

          {/* DOWNLOAD */}
          <button
            onClick={() => openLeadModal("brochure")}
            className="
              group
              relative
              overflow-hidden
              h-[48px]
              sm:h-[50px]
              w-full
              sm:w-auto
              px-6
              sm:px-7
              rounded-[5px]
              bg-[#c9a64b]
              text-[#111]
              text-[10px]
              sm:text-[11px]
              tracking-[1.3px]
              sm:tracking-[1.5px]
              font-[600]
              transition-all
              duration-300
              hover:brightness-110
              shadow-[0_10px_30px_rgba(201,166,75,0.28)]
            "
            style={{
              fontFamily: "Inter, sans-serif",
            }}
          >
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition duration-300" />

            <div className="relative flex items-center justify-center gap-3">
              <Download size={15} strokeWidth={2.2} />

              {heroSection?.brochureButtonText ||
                "DOWNLOAD BROCHURE"}
            </div>
          </button>

        </motion.div>
      </div>

      {/* ================= PREMIUM METRICS ================= */}
      <motion.div
  initial={{ opacity: 1, y: 0 }}
  animate={{ opacity: 1, y: 0 }}
  className="mt-12 sm:mt-14"
>

        <div
          className="
            relative
            overflow-hidden
            rounded-[18px]
            sm:rounded-[22px]
            border
            border-white/12
            backdrop-blur-xl
            shadow-[0_20px_60px_rgba(0,0,0,0.38)]
          "
          style={{
            background:
              `
              linear-gradient(
                90deg,
                rgba(7,20,18,0.82) 0%,
                rgba(8,30,24,0.78) 28%,
                rgba(15,40,30,0.72) 52%,
                rgba(28,45,34,0.66) 72%,
                rgba(42,48,36,0.58) 100%
              )
              `,
          }}
        >

          {/* PREMIUM TINT */}
          <div
            className="absolute inset-0"
            style={{
              background: `
                radial-gradient(circle at left center, rgba(0,180,120,0.08), transparent 32%),
                radial-gradient(circle at center, rgba(201,166,75,0.10), transparent 35%),
                radial-gradient(circle at right center, rgba(201,166,75,0.08), transparent 30%)
              `,
            }}
          />

          <div
  className="
  relative
  z-10
  flex
  flex-wrap
"
>
  {displayMetrics.map((metric, index) => {

    const Icon =
  (insideAdmin && iconRegistry?.[metric.icon]) ||
  PROPERTY_PAGE_ICONS[metric.icon] ||
  FaHome;

    return (
      <div
  key={index}
  className="
    flex-1
    min-w-[140px]
    py-4
    lg:py-5
    px-3
    sm:px-4
    text-center
    border-r
    border-white/10
  "
>
        <div className="flex justify-center mb-2">
          <Icon
            size={16}
            className="text-[#d8b46b]"
          />
        </div>

        {metric.isPriceRequest ? (
  <button
    onClick={() => openLeadModal("price")}
    className="
      text-[16px]
      sm:text-[18px]
      md:text-[22px]
      px-4
      py-2
      rounded-full
      border
      border-[#d8b46b]/40
      bg-[#d8b46b]/10
      text-[#d8b46b]
      hover:bg-[#d8b46b]
      hover:text-black
      transition-all
      duration-300
      cursor-pointer
      font-medium
    "
  >
    On Request
  </button>
) : (
  <p
    className="
      text-[20px]
      sm:text-[22px]
      md:text-[28px]
      leading-none
      text-white
      font-light
    "
    style={{
      fontFamily:
        "Georgia, Times New Roman, serif",
    }}
  >
    {metric.value}
  </p>
)}

        <p
          className="
            mt-1
            text-white/55
            text-[9px]
            sm:text-[10px]
            tracking-[1.5px]
            sm:tracking-[2px]
            uppercase
          "
        >
          {metric.label}
        </p>
      </div>
    );
  })}

        
          </div>
        </div>
      </motion.div>

      {/* ================= TAGLINE ================= */}
      <motion.div
  initial={{ opacity: 1, y: 0 }}
  animate={{ opacity: 1, y: 0 }}
  className="
          flex
          flex-wrap
          items-center
          justify-center
          gap-2
          sm:gap-4
          mt-8
          text-[#d8b46b]/90
          text-[8px]
          sm:text-[10px]
          tracking-[2px]
          sm:tracking-[4px]
          uppercase
          text-center
        "
        style={{
          fontFamily: "Inter, sans-serif",
        }}
      >

        <div className="w-8 sm:w-16 h-[1px] bg-[#c9a64b]/40" />

        {(
          heroSection?.taglineItems?.filter(
            item => item?.trim() !== ""
          )?.length > 0
            ? heroSection.taglineItems.filter(
                item => item?.trim() !== ""
              )
            : [
                "Ultra-Luxury Residences",
                "Low-Density Living",
                "Exclusive Community",
              ]
        ).map((item, index, arr) => (
          <React.Fragment key={index}>
            <span>{item}</span>

            {index !== arr.length - 1 && (
              <span>|</span>
            )}
          </React.Fragment>
        ))}

        <div className="w-8 sm:w-16 h-[1px] bg-[#c9a64b]/40" />
      </motion.div>
    </div>
  </motion.div>
</motion.div>

{/* ================= REFINED ULTRA PREMIUM ABOUT SECTION ================= */}
<section
  id="about"
  className="
    relative
    bg-[#f7f3ec]
    py-12
    sm:py-14
    md:py-20
    overflow-hidden
  "
>
  {/* SOFT AMBIENT GLOW */}
  <div className="absolute top-[-120px] left-[-120px] w-[240px] h-[240px] sm:w-[320px] sm:h-[320px] md:w-[420px] md:h-[420px] bg-[#c9a64b]/8 blur-[80px] md:blur-[120px] rounded-full" />

  <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-5 lg:px-6">

    {/* ================= MAIN GRID ================= */}
    <div
  className="
    grid
    grid-cols-1
    lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]
    gap-8
    xl:gap-10
    items-start
    w-full
    min-w-0
  "
>

      {/* ================= LEFT IMAGE ================= */}
      <div className="relative">

        {/* THIN GOLD FRAME */}
        <div className="absolute inset-0 border border-[#d7bc88] rounded-[14px] sm:rounded-[18px] translate-x-2 sm:translate-x-3 translate-y-2 sm:translate-y-3" />

        {/* IMAGE WRAPPER */}
        <motion.div
          whileHover={{
            scale: 1.01,
          }}
          transition={{
            duration: 0.45,
          }}
          className="relative overflow-hidden rounded-[12px] sm:rounded-[14px] h-[260px] sm:h-[340px] md:h-[500px]"
        >
          <Image
  src={
    overview?.aboutImageUrl?.trim()
      ? overview.aboutImageUrl.trim()
      : "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85"
  }
  alt={`${coreDetails?.title} by ${developerName} in ${locationName} - Luxury ${categoryName || "Residential"} Project`}
  fill
  quality={90}
  loading="lazy"
  decoding="async"
  placeholder="empty"
  sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 45vw"
  className="object-cover"
/>

          {/* DARK OVERLAY */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/5" />
        </motion.div>
      </div>

      {/* ================= RIGHT CONTENT ================= */}
      <div className="pt-2 lg:pt-6 min-w-0 w-full max-w-full overflow-hidden">

        {/* ================= HEADING ================= */}
<div className="text-center md:text-left">

  {/* SECTION LABEL */}
<div className="flex items-center justify-center md:justify-start gap-2 sm:gap-3 mb-4">

  <p
    className="text-[#b58b47] text-[10px] sm:text-[11px] tracking-[1px] uppercase"
    style={{
      fontFamily: "Inter, sans-serif",
      fontWeight: 600,
    }}
  >
    {aboutSectionNumber}
  </p>

  <div className="w-6 sm:w-8 h-[1px] bg-[#c8a66a]" />

  <p
    className="text-[#2d4137] text-[10px] sm:text-[11px] tracking-[1px] uppercase"
    style={{
      fontFamily: "Inter, sans-serif",
    }}
  >
    {overview?.aboutLabel || "Luxury Living"}
  </p>

</div>

  {/* TITLE */}
  <h2
    className="
      text-[#17342d]
      text-[34px]
      sm:text-5xl
      md:text-6xl
      leading-[1.05]
      max-w-[720px]
      px-2
      md:px-0
    "
    style={{
      fontFamily: "Cormorant Garamond, serif",
      fontWeight: 400,
    }}
  >
    {overview?.aboutTitleLine1}

  </h2>

  {/* DIVIDER */}
  <div className="w-20 md:w-24 h-[1px] bg-[#c8a66a] mt-5 relative mx-auto md:mx-0">
    <div className="absolute left-1/2 md:left-0 md:translate-x-0 -translate-x-1/2 top-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-[#c8a66a]" />
  </div>

</div>

        {/* ================= GOLD DIVIDER ================= */}
        <div className="flex items-center gap-3 mt-5 sm:mt-6 mb-6 sm:mb-7">

          <div className="w-10 sm:w-14 h-[1px] bg-[#c9a64b]" />

          <div className="w-[5px] h-[5px] rotate-45 border border-[#c9a64b]" />
        </div>

{/* ================= DESCRIPTION ================= */}
<div className="w-full min-w-0">
  <div
    className="
      about-text-box
      w-full
      max-w-[700px]
      min-w-0
      overflow-hidden
      text-[#505050]
    "
  >
    {(() => {
      const paragraph1 =
        overview?.description ||
        "Eldeco Camelot is envisioned for those who value space, privacy and refined living. Every element of this address reflects thoughtful planning, timeless design and an uncompromising commitment to quality.";

      const paragraph2 =
        aboutParagraph2 ||
        "Designed with an emphasis on elegance and functionality, the residences offer a harmonious blend of contemporary architecture, premium finishes and lifestyle-enhancing experiences.";

      /* ============================================================
         CLEAN RICH TEXT
         ReactQuill can generate:
         &nbsp;
         &#160;
         &#xA0;
         actual NBSP characters

         Normalize them so normal browser wrapping is restored.
      ============================================================ */

      const normalizeRichText = (text = "") => {
        if (typeof text !== "string") return "";

        return text
          .replace(/&nbsp;/gi, " ")
          .replace(/&#160;/gi, " ")
          .replace(/&#xA0;/gi, " ")
          .replace(/\u00a0/g, " ")
          .replace(/\r\n/g, "\n")
          .trim();
      };

      const cleanParagraph1 = normalizeRichText(paragraph1);
      const cleanParagraph2 = normalizeRichText(paragraph2);

      /* ============================================================
         HTML DETECTION
      ============================================================ */

      const isHtml = (text = "") =>
        /<\/?[a-z][\s\S]*>/i.test(text);

      /* ============================================================
         PLAIN TEXT LENGTH
      ============================================================ */

      const plainText = `${cleanParagraph1} ${cleanParagraph2}`
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();

      const shouldTruncate = plainText.length > 700;

      return (
        <>
          {/* ================= TEXT CONTENT BOX ================= */}

          <div
            className={`
              about-description-content
              relative
              w-full
              max-w-full
              min-w-0

              /* IMPORTANT:
                 Never force individual words to break.
              */
              whitespace-normal
              break-normal

              ${
                showAboutMore || !shouldTruncate
                  ? "max-h-[5000px] overflow-visible"
                  : "max-h-[340px] overflow-hidden"
              }
            `}
          >
            {/* ====================================================
                FIRST PARAGRAPH
            ==================================================== */}

            {isHtml(cleanParagraph1) ? (
              <div
                className="
                  about-rich-text

                  w-full
                  max-w-full
                  min-w-0

                  whitespace-normal
                  break-normal

                  text-[14px]
                  leading-7
                  text-[#505050]

                  sm:text-[15px]
                  sm:leading-7

                  /* NORMAL WORD WRAPPING */
                  [overflow-wrap:break-word]
                  [word-break:normal]
                  [hyphens:none]

                  /* QUILL PARAGRAPHS */
                  [&_p]:block
                  [&_p]:w-full
                  [&_p]:max-w-full
                  [&_p]:m-0
                  [&_p]:mb-5
                  [&_p]:p-0

                  [&_p]:whitespace-normal
                  [&_p]:break-normal
                  [&_p]:[overflow-wrap:break-word]
                  [&_p]:[word-break:normal]
                  [&_p]:[hyphens:none]

                  [&_p:last-child]:mb-0

                  /* HEADINGS */
                  [&_h1]:block
                  [&_h1]:max-w-full
                  [&_h1]:whitespace-normal
                  [&_h1]:break-normal
                  [&_h1]:[overflow-wrap:break-word]
                  [&_h1]:[word-break:normal]

                  [&_h2]:block
                  [&_h2]:max-w-full
                  [&_h2]:whitespace-normal
                  [&_h2]:break-normal
                  [&_h2]:[overflow-wrap:break-word]
                  [&_h2]:[word-break:normal]

                  [&_h3]:block
                  [&_h3]:max-w-full
                  [&_h3]:whitespace-normal
                  [&_h3]:break-normal
                  [&_h3]:[overflow-wrap:break-word]
                  [&_h3]:[word-break:normal]

                  [&_h4]:block
                  [&_h4]:max-w-full
                  [&_h4]:whitespace-normal
                  [&_h4]:break-normal
                  [&_h4]:[overflow-wrap:break-word]
                  [&_h4]:[word-break:normal]

                  [&_h5]:block
                  [&_h5]:max-w-full
                  [&_h5]:whitespace-normal
                  [&_h5]:break-normal
                  [&_h5]:[overflow-wrap:break-word]
                  [&_h5]:[word-break:normal]

                  [&_h6]:block
                  [&_h6]:max-w-full
                  [&_h6]:whitespace-normal
                  [&_h6]:break-normal
                  [&_h6]:[overflow-wrap:break-word]
                  [&_h6]:[word-break:normal]

                  /* LISTS */
                  [&_ul]:block
                  [&_ul]:max-w-full
                  [&_ul]:mb-5
                  [&_ul]:pl-6
                  [&_ul]:list-disc
                  [&_ul]:whitespace-normal
                  [&_ul]:break-normal
                  [&_ul]:[overflow-wrap:break-word]
                  [&_ul]:[word-break:normal]

                  [&_ol]:block
                  [&_ol]:max-w-full
                  [&_ol]:mb-5
                  [&_ol]:pl-6
                  [&_ol]:list-decimal
                  [&_ol]:whitespace-normal
                  [&_ol]:break-normal
                  [&_ol]:[overflow-wrap:break-word]
                  [&_ol]:[word-break:normal]

                  [&_li]:max-w-full
                  [&_li]:mb-1
                  [&_li]:whitespace-normal
                  [&_li]:break-normal
                  [&_li]:[overflow-wrap:break-word]
                  [&_li]:[word-break:normal]

                  /* STRONG / BOLD */
                  [&_strong]:font-semibold
                  [&_strong]:text-[#263832]

                  [&_b]:font-semibold
                  [&_b]:text-[#263832]

                  /* EMPHASIS */
                  [&_em]:italic

                  /* LINKS */
                  [&_a]:text-[#A47A2B]
                  [&_a]:underline
                  [&_a]:underline-offset-2
                  [&_a]:whitespace-normal
                  [&_a]:break-normal
                  [&_a]:[overflow-wrap:break-word]
                  [&_a]:[word-break:normal]

                  /* IMAGES */
                  [&_img]:block
                  [&_img]:h-auto
                  [&_img]:max-w-full

                  /* TABLES */
                  [&_table]:block
                  [&_table]:w-full
                  [&_table]:max-w-full
                  [&_table]:overflow-x-auto

                  /* SPANS */
                  [&_span]:max-w-full
                  [&_span]:whitespace-normal
                "
                dangerouslySetInnerHTML={{
                  __html: cleanParagraph1,
                }}
              />
            ) : (
              <p
                className="
                  about-paragraph
                  m-0
                  w-full
                  max-w-full

                  text-[14px]
                  leading-7
                  text-[#505050]

                  sm:text-[15px]
                  sm:leading-7

                  whitespace-normal
                  break-normal
                  [overflow-wrap:break-word]
                  [word-break:normal]
                  [hyphens:none]
                "
              >
                {cleanParagraph1}
              </p>
            )}

            {/* ====================================================
                SECOND PARAGRAPH
            ==================================================== */}

            {cleanParagraph2 &&
              (isHtml(cleanParagraph2) ? (
                <div
                  className="
                    about-rich-text
                    mt-5

                    w-full
                    max-w-full
                    min-w-0

                    whitespace-normal
                    break-normal

                    text-[14px]
                    leading-7
                    text-[#505050]

                    sm:text-[15px]
                    sm:leading-7

                    [overflow-wrap:break-word]
                    [word-break:normal]
                    [hyphens:none]

                    [&_p]:block
                    [&_p]:w-full
                    [&_p]:max-w-full
                    [&_p]:m-0
                    [&_p]:mb-5
                    [&_p]:p-0

                    [&_p]:whitespace-normal
                    [&_p]:break-normal
                    [&_p]:[overflow-wrap:break-word]
                    [&_p]:[word-break:normal]
                    [&_p]:[hyphens:none]

                    [&_p:last-child]:mb-0

                    [&_h1]:block
                    [&_h1]:max-w-full
                    [&_h1]:whitespace-normal
                    [&_h1]:break-normal
                    [&_h1]:[overflow-wrap:break-word]
                    [&_h1]:[word-break:normal]

                    [&_h2]:block
                    [&_h2]:max-w-full
                    [&_h2]:whitespace-normal
                    [&_h2]:break-normal
                    [&_h2]:[overflow-wrap:break-word]
                    [&_h2]:[word-break:normal]

                    [&_h3]:block
                    [&_h3]:max-w-full
                    [&_h3]:whitespace-normal
                    [&_h3]:break-normal
                    [&_h3]:[overflow-wrap:break-word]
                    [&_h3]:[word-break:normal]

                    [&_h4]:block
                    [&_h4]:max-w-full
                    [&_h4]:whitespace-normal
                    [&_h4]:break-normal
                    [&_h4]:[overflow-wrap:break-word]
                    [&_h4]:[word-break:normal]

                    [&_ul]:block
                    [&_ul]:max-w-full
                    [&_ul]:mb-5
                    [&_ul]:pl-6
                    [&_ul]:list-disc
                    [&_ul]:whitespace-normal
                    [&_ul]:break-normal
                    [&_ul]:[overflow-wrap:break-word]
                    [&_ul]:[word-break:normal]

                    [&_ol]:block
                    [&_ol]:max-w-full
                    [&_ol]:mb-5
                    [&_ol]:pl-6
                    [&_ol]:list-decimal
                    [&_ol]:whitespace-normal
                    [&_ol]:break-normal
                    [&_ol]:[overflow-wrap:break-word]
                    [&_ol]:[word-break:normal]

                    [&_li]:max-w-full
                    [&_li]:mb-1
                    [&_li]:whitespace-normal
                    [&_li]:break-normal
                    [&_li]:[overflow-wrap:break-word]
                    [&_li]:[word-break:normal]

                    [&_strong]:font-semibold
                    [&_strong]:text-[#263832]

                    [&_b]:font-semibold
                    [&_b]:text-[#263832]

                    [&_em]:italic

                    [&_a]:text-[#A47A2B]
                    [&_a]:underline
                    [&_a]:underline-offset-2
                    [&_a]:whitespace-normal
                    [&_a]:break-normal
                    [&_a]:[overflow-wrap:break-word]
                    [&_a]:[word-break:normal]

                    [&_img]:block
                    [&_img]:h-auto
                    [&_img]:max-w-full

                    [&_table]:block
                    [&_table]:w-full
                    [&_table]:max-w-full
                    [&_table]:overflow-x-auto

                    [&_span]:max-w-full
                    [&_span]:whitespace-normal
                  "
                  dangerouslySetInnerHTML={{
                    __html: cleanParagraph2,
                  }}
                />
              ) : (
                <p
                  className="
                    about-paragraph
                    mt-5
                    m-0
                    w-full
                    max-w-full

                    text-[14px]
                    leading-7
                    text-[#505050]

                    sm:text-[15px]
                    sm:leading-7

                    whitespace-normal
                    break-normal
                    [overflow-wrap:break-word]
                    [word-break:normal]
                    [hyphens:none]
                  "
                >
                  {cleanParagraph2}
                </p>
              ))}

            {/* ====================================================
                FADE
            ==================================================== */}

            {!showAboutMore && shouldTruncate && (
              <div
                className="
                  pointer-events-none
                  absolute
                  bottom-0
                  left-0
                  right-0
                  h-24
                  bg-gradient-to-t
                  from-[#f7f3ec]
                  via-[#f7f3ec]/85
                  to-transparent
                "
              />
            )}
          </div>

          {/* ================= BUTTONS ================= */}

          <div
            className="
              flex
              flex-row
              gap-3
              mt-8
              w-full
              md:w-auto
            "
          >
            {shouldTruncate && (
              <button
                type="button"
                onClick={() =>
                  setShowAboutMore((previous) => !previous)
                }
                aria-expanded={showAboutMore}
                className="
                  group
                  flex-1
                  md:flex-none
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  h-[50px]
                  md:h-[52px]
                  px-4
                  md:px-7
                  rounded-xl
                  border
                  border-[#17342d]
                  bg-transparent
                  text-[#17342d]
                  transition-colors
                  duration-300
                  hover:bg-[#17342d]
                  hover:text-white
                "
              >
                <span
                  className="
                    text-[12px]
                    md:text-[13px]
                    font-semibold
                    uppercase
                    tracking-[1.2px]
                    md:tracking-[2px]
                    whitespace-nowrap
                  "
                >
                  {showAboutMore ? "Read Less" : "Read More"}
                </span>

                <span
                  className="
                    text-base
                    md:text-lg
                  "
                  aria-hidden="true"
                >
                  →
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => openLeadModal("brochure")}
              className="
                group
                flex-1
                md:flex-none
                inline-flex
                items-center
                justify-center
                gap-2
                h-[50px]
                md:h-[52px]
                px-4
                md:px-8
                rounded-xl
                bg-[#17342d]
                text-white
                border
                border-[#17342d]
                shadow-[0_14px_35px_rgba(23,52,45,.18)]
                transition-colors
                duration-300
                hover:bg-[#c9a64b]
                hover:border-[#c9a64b]
                hover:text-[#17342d]
              "
            >
              <Download
                size={16}
                strokeWidth={2.2}
                aria-hidden="true"
                className="shrink-0"
              />

              <span
                className="
                  text-[11px]
                  md:text-[12px]
                  uppercase
                  tracking-[1px]
                  md:tracking-[2px]
                  font-semibold
                  whitespace-nowrap
                "
              >
                Download Brochure
              </span>
            </button>
          </div>
        </>
      );
    })()}
  </div>
</div>
      </div>
    </div>

{/* ================= FULL WIDTH FEATURE BAR ================= */}
<div
  className="
    relative
    mt-10
    rounded-[12px]
    overflow-hidden
    border
    border-[#123126]
    shadow-[0_25px_45px_rgba(0,0,0,0.10)]
  "
  style={{
    background:
      "linear-gradient(90deg,#03261d 0%,#073328 50%,#05251d 100%)",
  }}
>
  {/* SUBTLE GLOW */}
  <div
    className="absolute inset-0 opacity-40"
    style={{
      background:
        "radial-gradient(circle at left, rgba(201,166,75,0.10), transparent 25%), radial-gradient(circle at right, rgba(201,166,75,0.08), transparent 25%)",
    }}
  />

  <div className="relative z-10 grid grid-cols-2 md:grid-cols-4">
    {featureBar.slice(0, 4).map((item, index) => (
      <div
        key={index}
        className="
          relative
          px-3
          sm:px-5
          py-5
          sm:py-7
          md:py-8
          text-center
          border-r
          border-b
          md:border-b-0
          last:border-r-0
          border-white/10
          min-w-0
        "
      >
        {/* ICON */}
        <div className="flex justify-center mb-3 sm:mb-4">
          <div
            className="
              w-9
              h-9
              sm:w-11
              sm:h-11
              rounded-full
              border
              border-[#c9a64b]/35
              flex
              items-center
              justify-center
              text-[#d8b46b]
              text-[15px]
              sm:text-[18px]
              shrink-0
            "
          >
            {item?.icon || "✦"}
          </div>
        </div>

        {/* TITLE */}
        <h3
          className="
            text-[#d7b367]
            text-[9px]
            sm:text-[10px]
            md:text-[11px]
            leading-[1.6]
            sm:leading-[1.7]
            tracking-[1px]
            sm:tracking-[1.4px]
            uppercase
            mb-2
          "
          style={{
            fontFamily: "Inter, sans-serif",
            fontWeight: 600,
          }}
        >
          {item?.title}
        </h3>

        {/* DESC — HTML CONTENT */}
        <div
          className="
            text-white/60
            text-[9px]
            sm:text-[10px]
            md:text-[11px]
            leading-[1.7]
            sm:leading-[1.8]
            max-w-[220px]
            mx-auto
            break-words
            whitespace-normal
            overflow-hidden

            [&_p]:m-0
            [&_p]:p-0
            [&_p]:mb-2
            [&_p:last-child]:mb-0

            [&_strong]:text-white/80
            [&_strong]:font-semibold

            [&_b]:text-white/80
            [&_b]:font-semibold

            [&_em]:italic

            [&_h1]:text-[12px]
            [&_h2]:text-[12px]
            [&_h3]:text-[11px]
            [&_h4]:text-[11px]

            [&_h1]:font-semibold
            [&_h2]:font-semibold
            [&_h3]:font-semibold
            [&_h4]:font-semibold

            [&_ul]:list-disc
            [&_ul]:pl-4
            [&_ol]:list-decimal
            [&_ol]:pl-4
          "
          style={{
            fontFamily: "Inter, sans-serif",
          }}
          dangerouslySetInnerHTML={{
            __html: item?.desc || "",
          }}
        />
      </div>
    ))}
  </div>
</div>
  </div>
</section>


{/* ================= PROPERTY HIGHLIGHTS SECTION ================= */}
<section
  id="highlights"
  className="
    relative
    bg-[#f7f3ec]
    py-12
    sm:py-14
    md:py-20
    overflow-hidden
  "
>

  {/* AMBIENT GLOW */}
  <div className="absolute right-[-120px] top-[120px] w-[320px] h-[320px] bg-[#c9a64b]/10 blur-[120px] rounded-full" />

  <div
  className="
    relative
    z-10
    w-full
    min-w-0
    max-w-[1320px]
    mx-auto
    px-4
    sm:px-5
    lg:px-6
  "
>

    {/* ================= HEADING ================= */}
<div className="text-center mb-12 md:mb-16">

  {/* SECTION LABEL */}
  <div className="flex items-center justify-center gap-2 sm:gap-3 mb-4">
    <p
      className="text-[#b58b47] text-[10px] sm:text-[11px] tracking-[2px] sm:tracking-[3px] uppercase"
      style={{
        fontFamily: "Inter, sans-serif",
        fontWeight: 600,
      }}
    >
      03
    </p>

    <div className="w-6 sm:w-8 h-[1px] bg-[#c8a66a]" />

    <p
      className="text-[#2d4137] text-[10px] sm:text-[11px] tracking-[2px] sm:tracking-[3px] uppercase"
      style={{
        fontFamily: "Inter, sans-serif",
      }}
    >
      Property Highlights
    </p>
  </div>

  {/* TITLE */}
  <h2
    className="text-[34px] sm:text-5xl md:text-6xl font-light text-[#17342d] leading-[1.05] px-2"
    style={{
      fontFamily: "Cormorant Garamond, serif",
    }}
  >
    {overview?.highlightsHeading || "Crafted for Elevated"}

    <span className="text-[#b58b47]">
      {" "}
      {overview?.highlightsSubheading || "Modern Living"}
    </span>
  </h2>

  {/* DIVIDER */}
  <div className="w-20 md:w-24 h-[1px] bg-[#c8a66a] mx-auto mt-5 relative">
    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-[#c8a66a]" />
  </div>

  {/* DESCRIPTION */}
  <p
    className="max-w-3xl mx-auto mt-6 md:mt-7 text-[#6b6b6b] text-[14px] sm:text-base md:text-lg leading-relaxed px-2"
    style={{
      fontFamily: "Inter, sans-serif",
      fontWeight: 300,
    }}
  >
    Thoughtfully curated spaces, timeless architecture and refined
    lifestyle experiences crafted for those who seek exclusivity,
    elegance and long-term value.
  </p>

</div>

    {/* ================= HIGHLIGHTS GRID ================= */}
    <div
      className="
        grid
        grid-cols-1
        sm:grid-cols-2
        xl:grid-cols-4
        gap-4
        md:gap-5
      "
    >

      {(
        overview?.highlights?.some(
          (item) => item?.heading || item?.subheading
        )
          ? overview.highlights
          : [
              {
                heading: "A Landmark Address",
                subheading:
                  "Positioned within one of the city’s most prestigious and fast-growing locations.",
                icon: "▥",
              },
              {
                heading: "Private Low-Density Living",
                subheading:
                  "Expansive residences designed for privacy, openness and peace.",
                icon: "◈",
              },
              {
                heading: "Luxury Lifestyle Amenities",
                subheading:
                  "Curated wellness, leisure and social experiences for elevated living.",
                icon: "✦",
              },
              {
                heading: "Future-Ready Investment",
                subheading:
                  "A rare blend of refined living and long-term appreciation potential.",
                icon: "↗",
              },
            ]
      )
        .slice(0, 8)
        .map((item, index) => (
          <motion.div
            key={index}
            whileHover={{
              y: -6,
            }}
            transition={{
              duration: 0.35,
            }}
            className="
              relative
              overflow-hidden
              rounded-[16px]
              border
              border-[#dfd3c0]
              bg-[#fbf8f2]
              px-5
              sm:px-6
              py-7
              sm:py-8
              shadow-[0_12px_30px_rgba(0,0,0,0.05)]
            "
          >

            {/* GOLD GLOW */}
            <div className="absolute top-[-40px] right-[-40px] w-[120px] h-[120px] bg-[#c9a64b]/10 blur-[50px] rounded-full" />

            {/* NUMBER */}
            <p
              className="
                relative
                z-10
                text-[#bc924c]
                text-[10px]
                sm:text-[11px]
                tracking-[2px]
                uppercase
                mb-4
                sm:mb-5
              "
              style={{
                fontFamily: "Inter, sans-serif",
                fontWeight: 600,
              }}
            >
              {String(index + 1).padStart(2, "0")}
            </p>

            {/* ICON */}
            <div
              className="
                absolute
                right-4
                sm:right-5
                top-4
                sm:top-5
                text-[#d6bc88]/30
                text-[42px]
                sm:text-[54px]
                leading-none
              "
              style={{
                fontFamily: "Georgia, serif",
              }}
            >
              {item.icon || "✦"}
            </div>

            {/* TITLE */}
            <h3
              className="
                relative
                z-10
                text-[#21392f]
                text-[22px]
                sm:text-[24px]
                leading-[1.15]
                mb-3
                sm:mb-4
                max-w-[240px]
                pr-8
              "
              style={{
                fontFamily: "Georgia, Times New Roman, serif",
                fontWeight: 400,
              }}
            >
              {item.heading || item.name}
            </h3>

{/* DESCRIPTION */}
<div
  className="
    relative
    z-10
    prose-luxury
    max-w-full
    text-[#5c5c5c]
    text-[12px]
    sm:text-[13px]
    leading-[1.8]
    sm:leading-[1.9]
    overflow-hidden
  "
  style={{
    fontFamily: "Inter, sans-serif",
  }}
>
  {(() => {
    const description =
      item.subheading || item.desc || "";

    const isHtml = /<\/?[a-z][\s\S]*>/i.test(description);

    return isHtml ? (
      <div
        className="
          max-w-full
          overflow-hidden
          whitespace-normal
          break-words
          [&_*]:max-w-full
          [&_*]:break-words
          [&_p]:m-0
          [&_p]:mb-3
        "
        dangerouslySetInnerHTML={{
          __html: description,
        }}
      />
    ) : (
      <p className="m-0 whitespace-pre-line break-words">
        {description}
      </p>
    );
  })()}
</div>

            {/* BOTTOM GOLD LINE */}
            <div className="relative z-10 w-10 h-[1px] bg-[#c9a64b] mt-6 sm:mt-7" />
          </motion.div>
        ))}
    </div>

    {/* ================= QUOTE SECTION ================= */}
    <div
      className="
        mt-12
        md:mt-14
        rounded-[12px]
        bg-[#efe9de]
        border
        border-[#e0d3be]
        px-5
        sm:px-6
        md:px-10
        py-7
        md:py-10
        relative
        overflow-hidden
      "
    >

      {/* LEFT QUOTE */}
      <div
        className="
          absolute
          left-3
          sm:left-6
          top-2
          sm:top-5
          text-[#c9a64b]/40
          text-[50px]
          sm:text-[70px]
          leading-none
        "
        style={{
          fontFamily: "Georgia, serif",
        }}
      >
        “
      </div>

      {/* RIGHT QUOTE */}
      <div
        className="
          absolute
          right-3
          sm:right-6
          bottom-[-10px]
          sm:bottom-0
          text-[#c9a64b]/40
          text-[50px]
          sm:text-[70px]
          leading-none
        "
        style={{
          fontFamily: "Georgia, serif",
        }}
      >
        ”
      </div>

      <p
        className="
          text-[#4d4d4d]
          italic
          text-[14px]
          sm:text-[20px]
          md:text-[28px]
          leading-[1.6]
          md:leading-[1.5]
          text-center
          max-w-[900px]
          mx-auto
          px-2
        "
        style={{
          fontFamily: "Georgia, Times New Roman, serif",
          fontWeight: 400,
        }}
      >
        {overview?.highlightQuote ||
          `At ${coreDetails.title}, every detail is designed not just for today, but for a lifetime of unparalleled living.`}
      </p>

      <div className="w-20 md:w-24 h-[1px] bg-[#c9a64b] mx-auto mt-5 md:mt-6" />
    </div>
  </div>
</section>

{/* ================= ULTRA PREMIUM AMENETIES SECTION ================= */}
<section
  id="amenities"
  className="
    relative
    overflow-hidden
    py-16
    md:py-24
    bg-[#031611]
  "
>
  {/* ================= CINEMATIC BACKGROUND ================= */}
  <div className="absolute inset-0">

    {/* MAIN GRADIENT */}
    <div
      className="absolute inset-0"
      style={{
        background:
          "radial-gradient(circle at top, rgba(7,51,40,0.55) 0%, rgba(2,22,17,1) 55%, rgba(0,0,0,1) 100%)",
      }}
    />

    {/* GOLD GLOW */}
    <div className="absolute top-[10%] left-[15%] w-[420px] h-[420px] bg-[#c9a64b]/10 blur-[140px] rounded-full" />

    {/* RIGHT GLOW */}
    <div className="absolute bottom-[5%] right-[10%] w-[350px] h-[350px] bg-[#0d4b3c]/25 blur-[120px] rounded-full" />

    {/* SUBTLE GRID */}
    <div
      className="absolute inset-0 opacity-[0.04]"
      style={{
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
        backgroundSize: "70px 70px",
      }}
    />
  </div>

  <div className="relative z-10 max-w-[1380px] mx-auto px-5 lg:px-8">

    {/* ================= HEADING ================= */}
<div className="text-center mb-12 md:mb-16">
  {/* SECTION LABEL */}
  <div className="flex items-center justify-center gap-2 sm:gap-3 mb-4">
    <p
      className="text-[#b58b47] text-[10px] sm:text-[11px] tracking-[2px] sm:tracking-[3px] uppercase"
      style={{
        fontFamily: "Inter, sans-serif",
        fontWeight: 600,
      }}
    >
      {overview?.amenitiesSectionNumber || "04"}
    </p>

    <div className="w-6 sm:w-8 h-[1px] bg-[#c8a66a]" />

    <p
      className="text-white/70 text-[10px] sm:text-[11px] tracking-[2px] sm:tracking-[3px] uppercase"
      style={{
        fontFamily: "Inter, sans-serif",
      }}
    >
      {overview?.amenitiesSectionLabel || "Project Amenities"}
    </p>
  </div>

  {/* TITLE */}
  <motion.h2
    variants={fadeUp}
    className="text-[34px] sm:text-5xl md:text-6xl font-light text-white leading-[1.05] px-2"
    style={{
      fontFamily: "Cormorant Garamond, serif",
    }}
  >
    {overview?.amenitiesHeadingLine1 || "Every Detail."}

    <span className="text-[#b58b47]">
      {" "}
      {overview?.amenitiesHeadingLine3 || "Beyond Expectation."}
    </span>
  </motion.h2>

  {/* DIVIDER */}
  <div className="w-20 md:w-24 h-[1px] bg-[#c8a66a] mx-auto mt-5 relative">
    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-[#c8a66a]" />
  </div>

</div>

    {/* ================= PREMIUM GRID ================= */}
{Array.isArray(overview?.amenities) &&
  overview.amenities.filter(Boolean).length > 0 && (

    <div
  className="
    grid
    grid-cols-1
    sm:grid-cols-2
    lg:grid-cols-4
    gap-5
    mt-14
  "
>
      {overview.amenities
        .filter((h) => h)
        .slice(0, 8)
        .map((h, i) => {

          // ================= AMENITY NAME =================
          const amenityName =
            typeof h === "string"
              ? h
              : h?.heading ||
                h?.icon ||
                "Amenity";

          const iconKey =
  typeof h === "string"
    ? h
    : h?.icon || h?.heading;

let IconComponent;

// OLD PREDEFINED AMENITIES
if (PREDEFINED_AMENITY_ICONS[iconKey]) {
  IconComponent =
    PREDEFINED_AMENITY_ICONS[iconKey];
}

// ADMIN: Use complete icon registry
else if (
  insideAdmin &&
  iconRegistry?.[iconKey]
) {
  IconComponent = iconRegistry[iconKey];
}

// PUBLIC: Use lightweight icon registry
else if (PROPERTY_PAGE_ICONS[iconKey]) {
  IconComponent = PROPERTY_PAGE_ICONS[iconKey];
}

// FALLBACK
else {
  IconComponent = Home;
}

          // ================= DESCRIPTION =================
          
          return (
            <motion.div
              key={i}
              whileHover={{
                y: -6,
                scale: 1.01,
              }}
              transition={{
                duration: 0.35,
              }}
              className="
                relative
                overflow-hidden
                rounded-[14px]
                border
                border-[#8f6a2c]/45
                bg-[rgba(4,31,24,0.72)]
                backdrop-blur-xl
                px-7
                py-9
                text-center
                shadow-[0_15px_40px_rgba(0,0,0,0.28)]
              "
            >

              {/* CARD GLOW */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(201,166,75,0.12),transparent_60%)] opacity-70" />

              {/* ICON */}
              <div className="relative flex justify-center mb-5">

                <div
                  className="
                    w-[72px]
                    h-[72px]
                    rounded-full
                    border
                    border-[#c9a64b]/30
                    bg-[#08271f]
                    flex
                    items-center
                    justify-center
                  "
                >
                  {IconComponent && (
                    <IconComponent
                      size={34}
                      className="text-[#d7b367]"
                    />
                  )}
                </div>
              </div>

              {/* TITLE */}
              <h3
                className="
                  relative
                  text-white
                  text-[15px]
                  md:text-[16px]
                  uppercase
                  tracking-[1.3px]
                  leading-[1.6]
                "
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontWeight: 500,
                }}
              >
                {amenityName}
              </h3>

              {/* GOLD LINE */}
              <div className="relative w-10 h-[1px] bg-[#c9a64b] mx-auto my-4" />

              
            </motion.div>
          );
        })}
    </div>
)}

    {/* ================= BOTTOM STRIP ================= */}
    <div
  className="
        mt-10
        rounded-[14px]
        overflow-hidden
        border
        border-[#8f6a2c]/40
        bg-[rgba(5,30,24,0.75)]
        backdrop-blur-2xl
        shadow-[0_20px_45px_rgba(0,0,0,0.20)]
      "
    >
      <div className="grid md:grid-cols-4">

        {/* LEFT BIG TEXT */}
        <div
          className="
            flex
            items-center
            gap-5
            px-7
            py-7
            border-r
            border-white/10
            md:col-span-1
          "
        >
          <div className="text-[#d7b367] text-[42px]">
            ✺
          </div>

          <div>
            <p
              className="
                text-[#d7b367]
                text-[16px]
                leading-[1.5]
              "
              style={{
                fontFamily:
                  "Georgia, Times New Roman, serif",
                fontWeight: 400,
              }}
            >
              {overview?.bottomStripTitle1 ||
  "Thoughtfully by Design."}
            </p>

            <p
              className="
                text-white
                text-[16px]
                leading-[1.5]
              "
              style={{
                fontFamily:
                  "Georgia, Times New Roman, serif",
                fontWeight: 400,
              }}
            >
              {overview?.bottomStripTitle2 ||
  "Crafted for the Exceptional."}
            </p>
          </div>
        </div>

        {/* RIGHT FEATURES */}
        <div className="grid grid-cols-1 md:grid-cols-3 md:col-span-3">

          {[
  overview?.bottomStripFeature1 ||
    "Premium Specifications",

  overview?.bottomStripFeature2 ||
    "Finest Quality Materials",

  overview?.bottomStripFeature3 ||
    "Curated for Discerning Families",
].map((item, index) => (
            <div
              key={index}
              className="
                flex
                items-center
                justify-center
                gap-3
                px-5
                py-6
                border-r
                last:border-r-0
                border-white/10
              "
            >
              <div className="text-[#d7b367] text-[24px]">
                ✦
              </div>

              <p
                className="
                  text-white/85
                  text-[13px]
                  tracking-[0.4px]
                "
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontWeight: 400,
                }}
              >
                {item}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
</section>

{/* ================= ULTRA PREMIUM CONFIGURATION SECTION ================= */}

{(() => {
  const configurationType =
    gatedContent?.configurationType || "Apartments";

  const isPlots =
    String(configurationType).toLowerCase() === "plots";

  // Safely check whether a value contains usable data.
  const hasValue = (value) =>
    value !== null &&
    value !== undefined &&
    String(value).trim() !== "";

  // Filter out empty placeholder configuration records.
  const isValidConfiguration = (item) => {
    if (!item || typeof item !== "object") return false;

    if (isPlots) {
      return [
        item.plotType,
        item.plotArea,
        item.price,
        item.paymentPlan,
        item.image,
      ].some(hasValue);
    }

    return [
      item.unitType,
      item.area,
      item.price,
      item.bedrooms,
      item.bathrooms,
      item.balconies,
      item.paymentPlan,
      item.image,
    ].some(hasValue);
  };

  // Get configurations from the gated-content fields.
  const gatedSource = isPlots
    ? gatedContent?.plotConfigurations
    : gatedContent?.floorPlans;

  const gatedConfigurations = (
    Array.isArray(gatedSource) ? gatedSource : []
  ).filter(isValidConfiguration);

  // Get the property's actual unit configurations.
  const propertyConfigurations = Array.isArray(form?.unitConfigurations)
    ? form.unitConfigurations.filter(isValidConfiguration)
    : [];

  // Prefer populated gated configurations.
  // Otherwise, use the property's unitConfigurations.
  // Plot listings must not fall back to apartment configurations.
  const configurations = gatedConfigurations.length > 0
    ? gatedConfigurations
    : isPlots
      ? []
      : propertyConfigurations;

  // Do not render an empty configuration section.
  if (configurations.length === 0) return null;

  // Keep the active tab within the available range.
  const safeActivePlan =
    activePlan >= 0 && activePlan < configurations.length
      ? activePlan
      : 0;

  const activeConfiguration =
    configurations[safeActivePlan] || {};

  // Check whether a valid configuration image exists.
  const hasConfigurationImage =
    typeof activeConfiguration?.image === "string" &&
    activeConfiguration.image.trim() !== "";

  return (
    <section
  id="configuration"
  className="
        relative
        py-14
        md:py-24
        bg-[#f7f3ec]
        overflow-hidden
      "
    >

      {/* ================= SOFT GLOW ================= */}

      <div
        className="
          absolute
          top-0
          left-0
          w-[420px]
          h-[420px]
          bg-[#c9a64b]/10
          blur-[130px]
          rounded-full
          pointer-events-none
        "
      />

      <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-5 lg:px-6">

        {/* ========================================================= */}
        {/* ================= HEADING =============================== */}
        {/* ========================================================= */}

        <div className="text-center mb-12 md:mb-16">

          {/* ================= SECTION LABEL ================= */}

          <div className="flex items-center justify-center gap-2 sm:gap-3 mb-4">

            <p
              className="
                text-[#b89149]
                text-[10px]
                sm:text-[11px]
                tracking-[2px]
                sm:tracking-[3px]
                uppercase
              "
              style={{
                fontFamily: "Inter, sans-serif",
                fontWeight: 600,
              }}
            >
              {configurationSection?.sectionNumber || "05"}
            </p>

            <div className="w-6 sm:w-8 h-[1px] bg-[#c8a66a]" />

            <p
              className="
                text-[#2d4137]
                text-[10px]
                sm:text-[11px]
                tracking-[2px]
                sm:tracking-[3px]
                uppercase
              "
              style={{
                fontFamily: "Inter, sans-serif",
              }}
            >
              {configurationSection?.sectionLabel ||
                "Residence Configurations"}
            </p>

          </div>


          {/* ================= TITLE ================= */}

          <motion.h2
            variants={fadeUp}
            className="
              text-[34px]
              sm:text-5xl
              md:text-6xl
              font-light
              text-[#17342d]
              leading-[1.05]
              px-2
            "
            style={{
              fontFamily: "Cormorant Garamond, serif",
            }}
          >
            {configurationSection?.titleLine1 ||
              "Residences Tailored"}

            <span className="text-[#b58b47]">
              {" "}
              {configurationSection?.titleLine2 ||
                "to Your Lifestyle"}
            </span>
          </motion.h2>


          {/* ================= DIVIDER ================= */}

          <div
            className="
              w-20
              md:w-24
              h-[1px]
              bg-[#c8a66a]
              mx-auto
              mt-5
              relative
            "
          >
            <div
              className="
                absolute
                left-1/2
                top-1/2
                -translate-x-1/2
                -translate-y-1/2
                w-2
                h-2
                rotate-45
                bg-[#c8a66a]
              "
            />
          </div>


          {/* ================= SUBTEXT ================= */}

          <motion.p
            variants={fadeUp}
            className="
              max-w-3xl
              mx-auto
              mt-6
              md:mt-7
              text-[#6b6b6b]
              text-[14px]
              sm:text-base
              md:text-lg
              leading-relaxed
              px-2
            "
            style={{
              fontFamily: "Inter, sans-serif",
              fontWeight: 300,
            }}
          >
            {configurationSection?.subheading ||
              "Thoughtfully designed layouts that redefine space, privacy, and luxury."}
          </motion.p>

        </div>


        {/* ========================================================= */}
        {/* ================= MAIN CARD ============================= */}
        {/* ========================================================= */}

        <div
  className="
    mt-10
            md:mt-14
            bg-[#f9f7f3]
            border
            border-[#e4dac8]
            rounded-[18px]
            md:rounded-[22px]
            shadow-[0_20px_60px_rgba(0,0,0,0.08)]
            overflow-hidden
          "
        >

          {/* ======================================================= */}
          {/* ================= CONFIGURATION TABS ================== */}
          {/* ======================================================= */}

          <div
            className="
              flex
              overflow-x-auto
              bg-[#f5f0e7]
              border-b
              border-[#e6dccb]
              scrollbar-hide
            "
          >

            {configurations.map((configuration, index) => {

              const active = safeActivePlan === index;

              const tabTitle = isPlots
                ? configuration?.plotType || `Plot ${index + 1}`
                : configuration?.unitType || `Configuration ${index + 1}`;

              const tabArea = isPlots
                ? configuration?.plotArea || "Plot Area"
                : configuration?.area || "Residence Area";

              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => setActivePlan(index)}
                  className={`
                    relative
                    flex-1
                    min-w-[190px]
                    px-8
                    py-6
                    text-left
                    transition-all
                    duration-300
                    border-r
                    last:border-r-0
                    border-[#e6dccb]
                    group
                    overflow-hidden

                    ${
                      active
                        ? "bg-[#03261d] text-white shadow-[0_10px_30px_rgba(0,0,0,0.12)]"
                        : "bg-[#faf7f2] hover:bg-white hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
                    }
                  `}
                >

                  {/* ================= GOLD SIDE LINE ================= */}

                  <div
                    className={`
                      absolute
                      left-0
                      top-0
                      h-full
                      w-[3px]
                      transition-all
                      duration-300

                      ${
                        active
                          ? "bg-[#c9a64b]"
                          : "bg-transparent group-hover:bg-[#d0ac63]"
                      }
                    `}
                  />


                  {/* ================= ACTIVE BOTTOM LINE ================= */}

                  {active && (
                    <div
                      className="
                        absolute
                        bottom-0
                        left-0
                        w-full
                        h-[3px]
                        bg-[#c9a64b]
                      "
                    />
                  )}


                  {/* ================= TAB TITLE ================= */}

                  <h3
                    className={`
                      text-[24px]
                      leading-none
                      transition-colors
                      duration-300

                      ${
                        active
                          ? "text-white"
                          : "text-[#17342d] group-hover:text-[#0f2b22]"
                      }
                    `}
                    style={{
                      fontFamily: "Cormorant Garamond, serif",
                      fontWeight: 500,
                    }}
                  >
                    {tabTitle}
                  </h3>


                  {/* ================= TAB AREA ================= */}

                  <p
                    className={`
                      mt-2
                      text-[14px]
                      transition-colors
                      duration-300

                      ${
                        active
                          ? "text-[#d7b367]"
                          : "text-[#8b6f3d] group-hover:text-[#b58b47]"
                      }
                    `}
                  >
                    {tabArea}
                  </p>


                  {/* ================= HOVER SHINE ================= */}

                  {!active && (
                    <div
                      className="
                        absolute
                        inset-0
                        opacity-0
                        group-hover:opacity-100
                        transition-opacity
                        duration-300
                        pointer-events-none
                        bg-gradient-to-r
                        from-transparent
                        via-white/40
                        to-transparent
                      "
                    />
                  )}

                </button>
              );
            })}

          </div>


          {/* ======================================================= */}
          {/* ================= CONTENT ============================= */}
          {/* ======================================================= */}

          <div className="p-5 sm:p-6 lg:p-8">

            <div
              className="
                grid
                lg:grid-cols-[1.45fr_0.65fr]
                gap-10
                lg:gap-12
                items-start
              "
            >

              {/* =================================================== */}
              {/* ================= DETAILS ========================= */}
              {/* =================================================== */}

              <div>

                {/* ================= TYPE ================= */}

                <h3
                  className="
                    text-[#1b3127]
                    text-[34px]
                    sm:text-[42px]
                    leading-none
                  "
                  style={{
                    fontFamily:
                      "Georgia, Times New Roman, serif",
                  }}
                >
                  {isPlots
                    ? activeConfiguration?.plotType ||
                      "Premium Plot"
                    : activeConfiguration?.unitType ||
                      "Luxury Unit"}
                </h3>


                {/* ================= AREA ================= */}

                <p
                  className="
                    mt-3
                    text-[#b89149]
                    text-[16px]
                    sm:text-[18px]
                  "
                >
                  {isPlots
                    ? activeConfiguration?.plotArea ||
                      "Premium Plot Area"
                    : activeConfiguration?.area ||
                      "Luxury Residences"}
                </p>


                {/* ================= GOLD DIVIDER ================= */}

                <div
                  className="
                    w-14
                    h-[1px]
                    bg-[#c9a64b]
                    mt-6
                    sm:mt-7
                    mb-6
                    sm:mb-7
                  "
                />


                {/* ================================================= */}
                {/* ================= METRICS ======================= */}
                {/* ================================================= */}

                {isPlots ? (

                  /* ================= PLOT METRICS ================= */

                  <div
                    className="
                      grid
                      grid-cols-2
                      md:grid-cols-3
                      gap-y-6
                      gap-x-0
                    "
                  >

                    {[
                      {
                        label: "Plot Area",
                        value:
                          activeConfiguration?.plotArea ||
                          "On Request",
                        icon: Building2,
                      },
                      {
                        label: "Price",
                        value:
                          activeConfiguration?.price ||
                          "On Request",
                        icon: IndianRupee,
                      },
                      {
                        label: "Payment Plan",
                        value:
                          activeConfiguration?.paymentPlan ||
                          "Flexible",
                        icon: WalletCards,
                      },
                    ].map((item, index) => (

                      <div
                        key={index}
                        className="
                        border-r
                        last:border-r-0
                        border-[#e2d6c2]
                        px-4
                        md:px-6
                        min-w-0
                      "
                      >

                        <div className="mb-2">

                          <item.icon
                            className="
                              w-5
                              h-5
                              sm:w-6
                              sm:h-6
                              text-[#c9a64b]
                            "
                            strokeWidth={1.7}
                          />

                        </div>


                        <p
                          className="
                            text-[#1f352c]
                            text-[15px]
                            lg:text-[17px]
                            leading-snug
                            break-words
                          "
                          style={{
                            fontFamily:
                              "Georgia, Times New Roman, serif",
                          }}
                        >
                          {item.value}
                        </p>


                        <p
                          className="
                            mt-2
                            text-[#6a6a6a]
                            text-[10px]
                            lg:text-[10.5px]
                            leading-[1.7]
                            uppercase
                            tracking-[1px]
                          "
                        >
                          {item.label}
                        </p>

                      </div>

                    ))}

                  </div>

                ) : (

                  /* ================= APARTMENT METRICS ================= */

                  <div
                    className="
                      grid
                      grid-cols-2
                      md:grid-cols-5
                      gap-y-6
                      gap-x-0
                    "
                  >

                    {[
                      {
                        label: "Bedrooms",
                        value:
                          activeConfiguration?.bedrooms ||
                          "On Request",
                        icon: Bed,
                      },
                      {
                        label: "Bathrooms",
                        value:
                          activeConfiguration?.bathrooms ||
                          "On Request",
                        icon: Bath,
                      },
                      {
                        label: "Balconies",
                        value:
                          activeConfiguration?.balconies ||
                          "On Request",
                        icon: Building2,
                      },
                      {
                        label: "Price",
                        value:
                          activeConfiguration?.price ||
                          "On Request",
                        icon: IndianRupee,
                      },
                      {
                        label: "Payment Plan",
                        value:
                          activeConfiguration?.paymentPlan ||
                          "Flexible",
                        icon: WalletCards,
                      },
                    ].map((item, index) => (

                      <div
                        key={index}
                        className="
                        border-r
                        last:border-r-0
                        border-[#e2d6c2]
                        px-4
                        md:px-6
                        min-w-0
                      "
                      >

                        <div className="mb-2">

                          <item.icon
                            className="
                              w-5
                              h-5
                              sm:w-6
                              sm:h-6
                              text-[#c9a64b]
                            "
                            strokeWidth={1.7}
                          />

                        </div>


                        <p
                          className="
                            text-[#1f352c]
                            text-[15px]
                            lg:text-[17px]
                            leading-snug
                            break-words
                          "
                          style={{
                            fontFamily:
                              "Georgia, Times New Roman, serif",
                          }}
                        >
                          {item.value}
                        </p>


                        <p
                          className="
                            mt-2
                            text-[#6a6a6a]
                            text-[10px]
                            lg:text-[10.5px]
                            leading-[1.7]
                            uppercase
                            tracking-[1px]
                          "
                        >
                          {item.label}
                        </p>

                      </div>

                    ))}

                  </div>
                )}


                {/* ================================================= */}
                {/* ================= FEATURES ====================== */}
                {/* ================================================= */}

                {!isPlots && (
                  <div className="mt-8 sm:mt-10 space-y-4">

                    {(
                      configurationSection?.features?.length > 0
                        ? configurationSection.features
                        : [
                            "Spacious living & dining area",
                            "Wide balconies for natural light & ventilation",
                            "Master suite with walk-in wardrobe",
                            "Dedicated utility area",
                          ]
                    ).map((item, index) => (

                      <div
                        key={index}
                        className="
                          flex
                          items-start
                          gap-3
                        "
                      >

                        <div
                          className="
                            mt-[5px]
                            text-[#c9a64b]
                            text-[14px]
                          "
                        >
                          ⊚
                        </div>

                        <p
                          className="
                            text-[#4f4f4f]
                            text-[13px]
                            sm:text-[14px]
                            leading-[1.9]
                          "
                        >
                          {item}
                        </p>

                      </div>

                    ))}

                  </div>
                )}


                {/* ================================================= */}
                {/* ================= PLOT DESCRIPTION ============== */}
                {/* ================================================= */}

                {isPlots && (
  <div className="mt-8 sm:mt-10">

    <div className="flex items-start gap-3">

      <div
        className="
          mt-[5px]
          flex-shrink-0
          w-[7px]
          h-[7px]
          rounded-full
          bg-[#c9a64b]
        "
      />

      <p
        className="
          text-[#4f4f4f]
          text-[13px]
          sm:text-[14px]
          leading-[1.9]
        "
      >
        Premium residential plots thoughtfully planned for
        comfortable living, future growth and long-term
        investment potential.
      </p>

    </div>

  </div>
)}


                {/* ================================================= */}
                {/* ================= BUTTON ======================== */}
                {/* ================================================= */}

                <button
                  type="button"
                  onClick={() => openLeadModal("floorplan")}
                  className="
                    mt-8
                    sm:mt-10
                    w-full
                    sm:w-auto
                    h-[50px]
                    sm:h-[52px]
                    px-7
                    sm:px-8
                    rounded-[8px]
                    bg-[#03261d]
                    hover:bg-[#0a3328]
                    transition-all
                    duration-300
                    text-white
                    flex
                    items-center
                    justify-center
                    gap-3
                    text-[14px]
                    sm:text-[15px]
                  "
                >

                  {configurationSection?.buttonText ||
                    "Unlock Floor Plan"}

                  <span className="text-[#d7b367] text-[18px]">
                    →
                  </span>

                </button>

              </div>


              {/* =================================================== */}
              {/* ================= IMAGE =========================== */}
              {/* =================================================== */}

              <div className="relative">

                <div
                  className="
                    relative
                    rounded-[16px]
                    md:rounded-[18px]
                    border
                    border-[#e3d7c5]
                    bg-[#f6f2eb]
                    p-3
                    sm:p-4
                    md:p-5
                    shadow-[0_12px_35px_rgba(0,0,0,0.06)]
                    overflow-hidden
                  "
                >

                  {/* ================================================= */}
                  {/* ================= IMAGE EXISTS ================== */}
                  {/* ================================================= */}

                  {hasConfigurationImage ? (

                    <img
                      src={activeConfiguration.image}
                      alt={
                        isPlots
                          ? activeConfiguration?.plotType ||
                            "Plot configuration"
                          : activeConfiguration?.unitType ||
                            "Floor plan"
                      }
                      className="
                        w-full
                        h-[260px]
                        sm:h-[360px]
                        md:h-[500px]
                        object-contain
                      "
                    />

                  ) : (

                    /* ================================================= */
                    /* ================= LOCKED PLACEHOLDER ============ */
                    /* ================================================= */

                    <div
                      className="
                        relative
                        h-[260px]
                        sm:h-[360px]
                        md:h-[500px]
                        overflow-hidden
                        rounded-[12px]
                        bg-gradient-to-br
                        from-[#f3ede2]
                        to-[#ece3d4]
                      "
                    >

                      {/* ================= FAKE PLAN LINES ================= */}

                      <div className="absolute inset-0 opacity-40">

                        <div
                          className="
                            absolute
                            top-10
                            left-10
                            w-40
                            h-24
                            border
                            border-[#cbb58c]
                          "
                        />

                        <div
                          className="
                            absolute
                            top-40
                            left-28
                            w-56
                            h-32
                            border
                            border-[#cbb58c]
                          "
                        />

                        <div
                          className="
                            absolute
                            bottom-20
                            right-20
                            w-44
                            h-28
                            border
                            border-[#cbb58c]
                          "
                        />

                        <div
                          className="
                            absolute
                            top-20
                            right-16
                            w-28
                            h-20
                            border
                            border-[#cbb58c]
                          "
                        />

                      </div>


                      {/* ================= BLUR ================= */}

                      <div
                        className="
                          absolute
                          inset-0
                          backdrop-blur-[5px]
                          bg-white/30
                        "
                      />


                      {/* ================= LOCK CONTENT ================= */}

                      <div
                        className="
                          absolute
                          inset-0
                          flex
                          flex-col
                          items-center
                          justify-center
                          text-center
                          px-6
                        "
                      >

                        {/* ================= LOCK ICON ================= */}

                        <div
                          className="
                            w-20
                            h-20
                            rounded-full
                            bg-white/90
                            backdrop-blur-xl
                            flex
                            items-center
                            justify-center
                            shadow-2xl
                            border
                            border-white/50
                          "
                        >

                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-9 h-9 text-[#0b2c23]"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={1.8}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M16 11V7a4 4 0 10-8 0v4m-2 0h12a2 2 0 012 2v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5a2 2 0 012-2z"
                            />
                          </svg>

                        </div>


                        {/* ================= LOCK TITLE ================= */}

                        <h4
                          className="
                            mt-7
                            text-[#17342d]
                            text-[28px]
                            sm:text-[34px]
                          "
                          style={{
                            fontFamily:
                              "Georgia, Times New Roman, serif",
                          }}
                        >
                          {isPlots
                            ? "Unlock Plot Plan"
                            : "Unlock Floor Plan"}
                        </h4>


                        {/* ================= LOCK BUTTON ================= */}

                        <button
                          type="button"
                          onClick={() => openLeadModal("floorplan")}
                          className="
                            mt-7
                            h-[52px]
                            px-8
                            rounded-full
                            bg-[#03261d]
                            hover:bg-[#0a3328]
                            text-white
                            text-[14px]
                            tracking-[1px]
                            uppercase
                            flex
                            items-center
                            gap-3
                            transition-all
                            duration-300
                            shadow-xl
                          "
                        >

                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-5 h-5 text-[#d7b367]"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={1.8}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2h-1V7a5 5 0 00-10 0v4H6a2 2 0 00-2 2v6a2 2 0 002 2z"
                            />
                          </svg>

                          Unlock Now

                        </button>

                      </div>

                    </div>
                  )}

                </div>

              </div>

            </div>

          </div>

                </div>


        {/* ========================================================= */}
        {/* ================= PLOT FEATURES ========================= */}
        {/* ========================================================= */}

        {isPlots && (
          <div
  className="
    mt-8
    md:mt-10
              bg-[#f9f8f4]
              border
              border-[#e4dfd5]
              rounded-[18px]
              md:rounded-[20px]
              overflow-hidden
              shadow-[0_12px_35px_rgba(0,0,0,0.035)]
            "
          >

            {/* ================= FEATURE HEADER ================= */}

            <div
              className="
                px-6
                sm:px-8
                md:px-10
                pt-6
                sm:pt-7
                md:pt-8
                pb-5
                md:pb-6
              "
            >

              <h3
                className="
                  text-[#17342d]
                  text-[17px]
                  sm:text-[18px]
                  md:text-[19px]
                  uppercase
                  tracking-[1px]
                "
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontWeight: 600,
                }}
              >
                Plot Features
              </h3>

            </div>


            {/* ================= FEATURES GRID ================= */}

            <div
              className="
                grid
                grid-cols-1
                sm:grid-cols-2
                lg:grid-cols-3
                xl:grid-cols-6
                border-t
                border-[#e4dfd5]
              "
            >

              {/* ================= FEATURE 1 ================= */}

              <div
                className="
                  group
                  relative
                  flex
                  items-center
                  gap-4
                  px-6
                  sm:px-7
                  lg:px-6
                  xl:px-7
                  py-6
                  md:py-7
                  border-b
                  sm:border-r
                  lg:border-b-0
                  xl:border-r
                  border-[#e4dfd5]
                  last:border-r-0
                  transition-all
                  duration-300
                  hover:bg-white
                "
              >

                <div
                  className="
                    flex-shrink-0
                    w-[34px]
                    h-[34px]
                    flex
                    items-center
                    justify-center
                    text-[#174b3d]
                    transition-transform
                    duration-300
                    group-hover:scale-105
                  "
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.45"
                    className="w-[27px] h-[27px]"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 19.5c1.5-2.8 4-4.2 6.5-4.2S15.5 16.7 17 19.5"
                    />
                    <circle cx="7" cy="9" r="2.2" />
                    <circle cx="12" cy="7" r="2.2" />
                    <circle cx="17" cy="9" r="2.2" />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3.5 19.5h17"
                    />
                  </svg>
                </div>

                <p
                  className="
                    text-[#26372f]
                    text-[12px]
                    sm:text-[13px]
                    leading-[1.65]
                  "
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 400,
                  }}
                >
                  Spacious plots in a
                  <br />
                  well-planned layout
                </p>

              </div>


              {/* ================= FEATURE 2 ================= */}

              <div
                className="
                  group
                  relative
                  flex
                  items-center
                  gap-4
                  px-6
                  sm:px-7
                  lg:px-6
                  xl:px-7
                  py-6
                  md:py-7
                  border-b
                  lg:border-b-0
                  xl:border-r
                  sm:border-r-0
                  lg:border-r
                  border-[#e4dfd5]
                  transition-all
                  duration-300
                  hover:bg-white
                "
              >

                <div
                  className="
                    flex-shrink-0
                    w-[34px]
                    h-[34px]
                    flex
                    items-center
                    justify-center
                    text-[#174b3d]
                    transition-transform
                    duration-300
                    group-hover:scale-105
                  "
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.45"
                    className="w-[27px] h-[27px]"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 17h18"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 17l2-8h10l2 8"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 9l-2-3M16 9l2-3"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 20h4M16 20h4"
                    />
                  </svg>
                </div>

                <p
                  className="
                    text-[#26372f]
                    text-[12px]
                    sm:text-[13px]
                    leading-[1.65]
                  "
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 400,
                  }}
                >
                  Wide internal roads
                  <br />
                  and landscaping
                </p>

              </div>


              {/* ================= FEATURE 3 ================= */}

              <div
                className="
                  group
                  relative
                  flex
                  items-center
                  gap-4
                  px-6
                  sm:px-7
                  lg:px-6
                  xl:px-7
                  py-6
                  md:py-7
                  border-b
                  sm:border-r
                  lg:border-b-0
                  xl:border-r
                  border-[#e4dfd5]
                  transition-all
                  duration-300
                  hover:bg-white
                "
              >

                <div
                  className="
                    flex-shrink-0
                    w-[34px]
                    h-[34px]
                    flex
                    items-center
                    justify-center
                    text-[#174b3d]
                    transition-transform
                    duration-300
                    group-hover:scale-105
                  "
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.45"
                    className="w-[27px] h-[27px]"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 21V9"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 9c2-2 4-2 6 0v12"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M14 13h4"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M14 17h4"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 21h14"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 6h4M5 3h6"
                    />
                  </svg>
                </div>

                <p
                  className="
                    text-[#26372f]
                    text-[12px]
                    sm:text-[13px]
                    leading-[1.65]
                  "
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 400,
                  }}
                >
                  Underground utilities
                  <br />
                  and infrastructure
                </p>

              </div>


              {/* ================= FEATURE 4 ================= */}

              <div
                className="
                  group
                  relative
                  flex
                  items-center
                  gap-4
                  px-6
                  sm:px-7
                  lg:px-6
                  xl:px-7
                  py-6
                  md:py-7
                  border-b
                  sm:border-r-0
                  lg:border-r
                  lg:border-b-0
                  xl:border-r
                  border-[#e4dfd5]
                  transition-all
                  duration-300
                  hover:bg-white
                "
              >

                <div
                  className="
                    flex-shrink-0
                    w-[34px]
                    h-[34px]
                    flex
                    items-center
                    justify-center
                    text-[#174b3d]
                    transition-transform
                    duration-300
                    group-hover:scale-105
                  "
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.45"
                    className="w-[27px] h-[27px]"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 3l7 3v5c0 4.7-2.8 7.9-7 10-4.2-2.1-7-5.3-7-10V6l7-3z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12l2 2 4-4"
                    />
                  </svg>
                </div>

                <p
                  className="
                    text-[#26372f]
                    text-[12px]
                    sm:text-[13px]
                    leading-[1.65]
                  "
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 400,
                  }}
                >
                  24×7 Security in
                  <br />
                  a gated community
                </p>

              </div>


              {/* ================= FEATURE 5 ================= */}

              <div
                className="
                  group
                  relative
                  flex
                  items-center
                  gap-4
                  px-6
                  sm:px-7
                  lg:px-6
                  xl:px-7
                  py-6
                  md:py-7
                  border-b
                  sm:border-r
                  lg:border-b-0
                  xl:border-r
                  border-[#e4dfd5]
                  transition-all
                  duration-300
                  hover:bg-white
                "
              >

                <div
                  className="
                    flex-shrink-0
                    w-[34px]
                    h-[34px]
                    flex
                    items-center
                    justify-center
                    text-[#174b3d]
                    transition-transform
                    duration-300
                    group-hover:scale-105
                  "
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.45"
                    className="w-[27px] h-[27px]"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 20V9l8-5 8 5v11"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 20v-5h8v5"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M7 10h.01M12 10h.01M17 10h.01"
                    />
                  </svg>
                </div>

                <p
                  className="
                    text-[#26372f]
                    text-[12px]
                    sm:text-[13px]
                    leading-[1.65]
                  "
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 400,
                  }}
                >
                  Close to schools,
                  <br />
                  hospitals & hubs
                </p>

              </div>


              {/* ================= FEATURE 6 ================= */}

              <div
                className="
                  group
                  relative
                  flex
                  items-center
                  gap-4
                  px-6
                  sm:px-7
                  lg:px-6
                  xl:px-7
                  py-6
                  md:py-7
                  transition-all
                  duration-300
                  hover:bg-white
                "
              >

                <div
                  className="
                    flex-shrink-0
                    w-[34px]
                    h-[34px]
                    flex
                    items-center
                    justify-center
                    text-[#174b3d]
                    transition-transform
                    duration-300
                    group-hover:scale-105
                  "
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.45"
                    className="w-[27px] h-[27px]"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 21V8l7-4 7 4v13"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 21v-6h8v6"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 9v2M9 10h6"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 21h18"
                    />
                  </svg>
                </div>

                <p
                  className="
                    text-[#26372f]
                    text-[12px]
                    sm:text-[13px]
                    leading-[1.65]
                  "
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 400,
                  }}
                >
                  Ideal for living or
                  <br />
                  long-term investment
                </p>

              </div>

            </div>

          </div>
        )}

      </div>

    </section>
  );
})()}

{/* ============================================================
    PREMIUM GALLERY SECTION — PERFORMANCE OPTIMIZED
    ============================================================

    Performance changes:
    - Removed Framer Motion from the gallery
    - Removed whileInView / whileHover animations
    - Removed AnimatePresence
    - Removed priority from gallery thumbnails
    - Added loading="lazy" to gallery thumbnails
    - Reduced thumbnail image quality from 100 to 80
    - Kept fullscreen image priority because it is loaded
      only after the user explicitly opens it
    - Preserved gallery navigation and keyboard functionality
    - Preserved existing premium visual design
    - Added accessible button labels
============================================================ */}

{gallery.length > 0 && (
  <>
    <section
      id="gallery"
      className="relative bg-[#f7f3ee] py-16 md:py-24 overflow-hidden"
    >
      {/* BACKGROUND */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle, #17342d 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1500px] mx-auto px-4 sm:px-5">

        {/* =====================================================
            HEADING
        ===================================================== */}

        <div className="text-center mb-12 md:mb-16">

          <p className="uppercase tracking-[3px] md:tracking-[4px] text-[#b58b47] text-[11px] sm:text-sm font-medium mb-4">
            06 | GALLERY
          </p>

          <h2
            className="text-[34px] sm:text-5xl md:text-6xl font-light text-[#17342d] leading-[1.05] px-2"
            style={{
              fontFamily: "Cormorant Garamond, serif",
            }}
          >
            A Glimpse Into
            <span className="text-[#b58b47]">
              {" "}Elevated Living.
            </span>
          </h2>

          <div
            className="w-20 md:w-24 h-[1px] bg-[#c8a66a] mx-auto mt-5 relative"
            aria-hidden="true"
          >
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-[#c8a66a]" />
          </div>

          <p className="max-w-3xl mx-auto mt-6 md:mt-7 text-[#6b6b6b] text-[14px] sm:text-base md:text-lg leading-relaxed px-2">
            Discover elegant architecture, luxurious interiors, lush
            landscapes, and thoughtfully curated experiences designed
            for a timeless lifestyle.
          </p>

        </div>


        {/* =====================================================
            GALLERY WRAPPER
        ===================================================== */}

        <div className="relative rounded-[24px] md:rounded-[40px] border border-[#e6d7c3] bg-white/80 backdrop-blur-xl p-4 sm:p-5 md:p-7 shadow-[0_25px_80px_rgba(0,0,0,0.10)] overflow-hidden">

          {/* SOFT GLOW */}
          <div
            className="absolute -top-32 -left-20 w-72 h-72 bg-[#d4b071]/10 blur-3xl rounded-full pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative z-10">

            {/* =================================================
                TOP BAR
            ================================================= */}

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8 md:mb-10">

              <div>

                <p className="uppercase tracking-[3px] md:tracking-[4px] text-[#b58b47] text-[10px] sm:text-xs font-semibold mb-3">
                  Premium Lifestyle Showcase
                </p>

                <h3
                  className="text-[28px] sm:text-4xl md:text-5xl text-[#17342d] font-light leading-tight"
                  style={{
                    fontFamily: "Cormorant Garamond, serif",
                  }}
                >
                  Curated Spaces &amp; Experiences
                </h3>

              </div>


              {/* =================================================
                  OPEN FULL GALLERY BUTTON
              ================================================= */}

              <button
                type="button"
                aria-label="Open full property gallery"
                onClick={() => {
                  if (!gallery.length) return;

                  setSelectedImage(gallery[0]);
                  setSelectedIndex(0);
                }}
                className="group w-full sm:w-auto justify-center bg-gradient-to-r from-[#08211c] to-[#0f3a30] border border-[#d4b071] text-[#e0bd7d] px-5 sm:px-8 py-3.5 sm:py-4 rounded-2xl flex items-center gap-3 sm:gap-4 uppercase tracking-[1.5px] sm:tracking-[2px] text-[11px] sm:text-sm font-semibold shadow-lg hover:shadow-[0_0_35px_rgba(212,176,113,0.25)] transition-shadow duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d4b071] focus-visible:ring-offset-2"
              >

                <span
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[#d4b071] flex items-center justify-center transition-transform duration-300 group-hover:rotate-12"
                  aria-hidden="true"
                >
                  ✦
                </span>

                Open Full Gallery

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:translate-x-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>

              </button>

            </div>


            {/* =================================================
                PREMIUM SMART GRID
            ================================================= */}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 md:gap-6">

              {gallery.map((img, i) => {

                const remainder = gallery.length % 4;

                /*
                 * When exactly one image would be left,
                 * make the first image span the entire row.
                 */
                const heroFirst =
                  remainder === 1 &&
                  gallery.length > 4 &&
                  i === 0;

                return (
                  <button
                    key={`${img}-${i}`}
                    type="button"
                    aria-label={`View gallery image ${i + 1} of ${gallery.length}`}
                    onClick={() => {
                      setSelectedImage(img);
                      setSelectedIndex(i);
                    }}
                    className={`
                      group
                      relative
                      block
                      w-full
                      cursor-pointer
                      overflow-hidden
                      rounded-[28px]
                      bg-white
                      border
                      border-[#ebe2d5]
                      shadow-[0_15px_45px_rgba(0,0,0,0.08)]
                      text-left
                      transition-shadow
                      duration-300
                      hover:shadow-[0_25px_60px_rgba(0,0,0,0.14)]
                      focus:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-[#b58b47]
                      focus-visible:ring-offset-2

                      ${
                        heroFirst
                          ? "sm:col-span-2 lg:col-span-3 xl:col-span-4"
                          : ""
                      }
                    `}
                  >

                    {/* =================================================
                        IMAGE CONTAINER
                    ================================================= */}

                    <div
                      className={`
                        relative
                        overflow-hidden

                        ${
                          heroFirst
                            ? "aspect-[21/8] lg:aspect-[18/6]"
                            : "aspect-[4/3]"
                        }
                      `}
                    >

                      <Image
                        src={img}
                        alt={getImageAlt(img)}
                        fill
                        loading="lazy"
                        quality={80}
                        sizes={
                          heroFirst
                            ? "(max-width:640px) 100vw, (max-width:1024px) 100vw, 100vw"
                            : "(max-width:640px) 100vw, (max-width:1024px) 50vw, (max-width:1440px) 33vw, 25vw"
                        }
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />


                      {/* =================================================
                          HOVER OVERLAY
                      ================================================= */}

                      <span
                        className="absolute inset-0 bg-gradient-to-t from-black/35 via-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                        aria-hidden="true"
                      />


                      {/* =================================================
                          VIEW ICON
                      ================================================= */}

                      <span
                        className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                        aria-hidden="true"
                      >
                        <span className="w-16 h-16 rounded-full backdrop-blur-xl border border-white/25 bg-white/10 flex items-center justify-center">

                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-7 h-7 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={1.8}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M15 12H9m0 0l3-3m-3 3l3 3"
                            />
                          </svg>

                        </span>
                      </span>

                    </div>

                  </button>
                );
              })}

            </div>

          </div>
        </div>
      </div>
    </section>


    {/* ============================================================
        FULLSCREEN GALLERY
        ============================================================

        This remains interactive because it is opened by the user.

        The fullscreen image uses priority because it is intentionally
        requested only after the user clicks an image.
    ============================================================ */}

    {selectedImage && (
      <div
        className="fixed inset-0 z-[9999] bg-black/95 backdrop-blur-md flex items-center justify-center px-3 sm:px-4"
        role="dialog"
        aria-modal="true"
        aria-label="Property image gallery"
      >

        {/* ========================================================
            CLOSE
        ======================================================== */}

        <button
          type="button"
          aria-label="Close gallery"
          onClick={() => setSelectedImage(null)}
          className="absolute top-4 right-4 sm:top-6 sm:right-6 z-50 w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-white/10 border border-white/20 text-white flex items-center justify-center backdrop-blur-xl hover:bg-white/20 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <span aria-hidden="true">✕</span>
        </button>


        {/* ========================================================
            LEFT
        ======================================================== */}

        {gallery.length > 1 && (
          <button
            type="button"
            aria-label="View previous gallery image"
            onClick={() => {

              const newIndex =
                selectedIndex === 0
                  ? gallery.length - 1
                  : selectedIndex - 1;

              setSelectedIndex(newIndex);
              setSelectedImage(gallery[newIndex]);

            }}
            className="absolute left-2 sm:left-5 md:left-10 z-50 w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full bg-white/10 border border-white/20 text-white flex items-center justify-center backdrop-blur-xl hover:bg-white/20 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span
              className="text-xl sm:text-2xl"
              aria-hidden="true"
            >
              ←
            </span>
          </button>
        )}


        {/* ========================================================
            IMAGE
        ======================================================== */}

        <div className="relative w-[96vw] h-[92vh]">

          <Image
            src={selectedImage}
            alt={getImageAlt(selectedImage)}
            fill
            priority
            quality={80}
            sizes="100vw"
            className="object-contain rounded-[24px]"
          />

        </div>


        {/* ========================================================
            RIGHT
        ======================================================== */}

        {gallery.length > 1 && (
          <button
            type="button"
            aria-label="View next gallery image"
            onClick={() => {

              const newIndex =
                selectedIndex === gallery.length - 1
                  ? 0
                  : selectedIndex + 1;

              setSelectedIndex(newIndex);
              setSelectedImage(gallery[newIndex]);

            }}
            className="absolute right-2 sm:right-5 md:right-10 z-50 w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full bg-white/10 border border-white/20 text-white flex items-center justify-center backdrop-blur-xl hover:bg-white/20 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span
              className="text-xl sm:text-2xl"
              aria-hidden="true"
            >
              →
            </span>
          </button>
        )}

      </div>
    )}
  </>
)}

{/* ================= LOCATION ADVANTAGES PREMIUM SECTION ================= */}
<section
  id="location"
  className="bg-[#f7f3ee] py-16 md:py-20 overflow-hidden"
>
  <div className="max-w-[1450px] mx-auto px-4 sm:px-5">

    {/* TOP HEADING */}
    <div className="text-center mb-12 md:mb-14">
      <p className="uppercase tracking-[3px] md:tracking-[4px] text-[#b58b47] text-[11px] sm:text-sm font-medium mb-4">
        {locationData.sectionNumber || "07"} |{" "}
        {locationData.topLabel || "PRIME LOCATION"}
      </p>

      <h2
        className="text-[34px] sm:text-5xl md:text-6xl font-light text-[#17342d] leading-[1.05] md:leading-tight px-2"
        style={{
          fontFamily: "Cormorant Garamond, serif",
        }}
      >
        {locationData.headingLine1 || "A Location That"}{" "}
        <span className="text-[#b58b47]">
          {locationData.headingHighlight || "Defines Privilege."}
        </span>
      </h2>

      <p className="max-w-3xl mx-auto mt-5 md:mt-6 text-[#555] text-[14px] sm:text-base md:text-lg leading-relaxed px-2">
        {locationData.description || coreDetails.title}
      </p>
    </div>

    {/* ================= MAIN GRID ================= */}
    <div className="grid lg:grid-cols-[360px_1fr] gap-5 md:gap-6 items-stretch">

      {/* ================= LEFT SIDE LOCATION CARDS ================= */}
      <div
        className="rounded-[24px] md:rounded-[30px] overflow-hidden border border-[#dcc8a8] bg-white shadow-[0_10px_40px_rgba(0,0,0,0.08)]"
      >

        {/* TOP HEADER */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#08211c] via-[#0f3a30] to-[#123f34] px-5 sm:px-7 md:px-8 py-8 sm:py-10">

          {/* GLOW */}
          <div className="absolute -top-20 -right-20 w-52 h-52 bg-[#d4b071]/20 blur-3xl rounded-full" />

          <div className="relative z-10">
            <p className="uppercase tracking-[3px] md:tracking-[4px] text-[#d4b071] text-[10px] sm:text-xs font-semibold mb-4">
              {locationData.leftCardTag || "Prime Connectivity"}
            </p>

            <h3
              className="text-[34px] sm:text-[42px] md:text-4xl text-white leading-tight font-light"
              style={{
                fontFamily: "Cormorant Garamond, serif",
              }}
            >
              {locationData.leftCardTitleLine1 || "Everything"} <br />
              {locationData.leftCardTitleLine2 || "Within Reach"}
            </h3>

            <p className="text-white/70 mt-5 leading-relaxed text-[13px] sm:text-sm">
              {locationData.leftCardDescription ||
                "Strategically positioned near major business hubs, expressways, hospitals, schools and premium lifestyle destinations."}
            </p>
          </div>
        </div>

        {/* LOCATION LIST */}
        <div className="p-4 sm:p-5 space-y-4 bg-[#fcfaf7] h-full">

          {locationData.landmarks?.map((l, i) => (
            l.name && (
              <div
                key={i}
                className="relative overflow-hidden rounded-[18px] sm:rounded-[22px] border border-[#eadfce] bg-white p-4 sm:p-5 shadow-sm"
              >

                <div className="relative z-10 flex items-center justify-between gap-3 sm:gap-4">

                  {/* LEFT */}
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">

                    {/* ICON */}
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#08211c] to-[#123f34] text-[#d4b071] flex items-center justify-center shadow-lg flex-shrink-0 text-sm sm:text-base">
                      {l.icon || "✦"}
                    </div>

                    {/* TEXT */}
                    <div className="min-w-0">
                      <h4 className="text-[#17342d] font-semibold text-[13px] sm:text-[15px] uppercase tracking-wide truncate">
                        {l.name}
                      </h4>

                      <p className="text-[#777] text-[12px] sm:text-sm mt-1 leading-relaxed">
                        {l.subtitle || "Premium Connectivity"}
                      </p>
                    </div>
                  </div>

                  {/* DISTANCE */}
                  <div className="text-right flex-shrink-0">

                    <p className="text-xl sm:text-2xl font-light text-[#b58b47] leading-none">
                      {l.distance}
                    </p>

                    <span className="uppercase tracking-[1.5px] sm:tracking-[2px] text-[9px] sm:text-[10px] text-[#999]">
                      Away
                    </span>
                  </div>
                </div>
              </div>
            )
          ))}
        </div>
      </div>

      {/* ================= MAP SECTION ================= */}
      <div
        className="relative rounded-[24px] md:rounded-[34px] overflow-hidden border border-[#dcc8a8] shadow-[0_20px_60px_rgba(0,0,0,0.12)] bg-white flex flex-col h-full"
      >

        {/* MAP TOP BAR */}
        <div className="relative z-20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 px-5 sm:px-6 md:px-7 py-5 border-b border-[#ece2d3] bg-white">

          <div>
            <p className="uppercase tracking-[2px] sm:tracking-[3px] text-[#b58b47] text-[10px] sm:text-xs font-semibold mb-2">
              {locationData.mapSectionTag || "Interactive Location Map"}
            </p>

            <h3
              className="text-[28px] sm:text-3xl text-[#17342d] font-light leading-tight"
              style={{
                fontFamily: "Cormorant Garamond, serif",
              }}
            >
              {locationData.mapSectionTitle || "Discover The Neighborhood"}
            </h3>
          </div>

          {/* BADGE */}
          <div className="flex sm:self-start md:self-auto items-center gap-3 bg-gradient-to-r from-[#08211c] to-[#0f3a30] text-[#d4b071] px-4 sm:px-5 py-3 rounded-2xl border border-[#d4b071]/30 shadow-lg w-fit">

            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#d4b071] flex items-center justify-center text-sm sm:text-base">
              ✦
            </div>

            <div>
              <p className="uppercase tracking-[2px] text-[9px] sm:text-[10px]">
                {locationData.badgeTitle || "Prime"}
              </p>

              <p className="text-[12px] sm:text-sm text-white leading-tight">
                {locationData.badgeSubtitle || "Location Advantage"}
              </p>
            </div>
          </div>
        </div>

        {/* MAP */}
        <div className="relative flex-1 min-h-[420px] sm:min-h-[520px] md:min-h-[720px]">

  {(() => {
    const safeMapUrl = getSafeMapEmbedUrl(
      locationData?.mapEmbedUrl
    );

    return safeMapUrl ? (
      <iframe
        src={safeMapUrl}
        title={
          locationData?.mapSectionTitle ||
          "Interactive location map"
        }
        className="absolute inset-0 w-full h-full"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        style={{
          border: 0,
          filter:
            "grayscale(0.15) contrast(1.05) brightness(0.98)",
          pointerEvents: "auto",
        }}
      />
    ) : (
      <div className="absolute inset-0 flex items-center justify-center bg-[#08211c] text-white text-sm sm:text-base text-center px-6">
        <div>
          <p className="text-[#d4b071] uppercase tracking-[3px] text-xs mb-3">
            Location Map
          </p>

          <p className="text-white/80">
            Map Not Available
          </p>
        </div>
      </div>
    );
  })()}

  {/* FLOATING INFO CARD */}
  <div
    className="
      absolute
      left-3
      right-3
      sm:left-6
      sm:right-auto
      bottom-4
      sm:bottom-8
      z-20
      sm:max-w-sm
      backdrop-blur-xl
      bg-white/90
      border
      border-white/60
      rounded-[22px]
      sm:rounded-[28px]
      p-4
      sm:p-6
      shadow-[0_10px_40px_rgba(0,0,0,0.18)]
    "
  >

    <div className="flex items-start gap-3 sm:gap-4">

      <div
        className="
          w-12
          h-12
          sm:w-14
          sm:h-14
          rounded-xl
          sm:rounded-2xl
          bg-gradient-to-br
          from-[#08211c]
          to-[#0f3a30]
          text-[#d4b071]
          flex
          items-center
          justify-center
          shadow-lg
          flex-shrink-0
          text-lg
          sm:text-xl
        "
      >
        ✦
      </div>

      <div>
        <p
          className="
            uppercase
            tracking-[2px]
            sm:tracking-[3px]
            text-[#b58b47]
            text-[10px]
            sm:text-[11px]
            font-semibold
            mb-2
          "
        >
          {locationData?.floatingCardTag ||
            "Signature Address"}
        </p>

        <h4
          className="
            text-[#17342d]
            text-[18px]
            sm:text-xl
            font-semibold
            leading-tight
          "
        >
          {locationData?.floatingCardTitle ||
            "Prime Sector Connectivity"}
        </h4>

        <p
          className="
            text-[#666]
            text-[12px]
            sm:text-sm
            mt-3
            leading-relaxed
          "
        >
          {locationData?.floatingCardDescription ||
            "Positioned in one of the fastest growing luxury corridors with seamless access to major destinations."}
        </p>
      </div>

    </div>
  </div>

</div>
      </div>
    </div>

    {/* ================= BOTTOM STRIP ================= */}
    <div className="mt-6 md:mt-8">

      {/* Navigation */}
      <div
        ref={emblaRef}
        className="overflow-hidden rounded-[20px] md:rounded-[24px]"
      >
        <div className="flex -ml-3">

          {stripItems.map((item, i) => (
            <div
              key={i}
              className="
                pl-3
                flex-[0_0_100%]
                sm:flex-[0_0_50%]
                lg:flex-[0_0_33.3333%]
                xl:flex-[0_0_25%]
                min-w-0
              "
            >

              <div
                className="
                  h-full
                  rounded-[22px]
                  border
                  border-[#c9a96a]
                  bg-gradient-to-r
                  from-[#07211c]
                  to-[#0f3a30]
                  p-6
                  md:p-7
                "
              >

                <div className="flex items-start gap-4">

                  <div
                    className="
                      w-12
                      h-12
                      rounded-full
                      border
                      border-[#c9a96a]
                      flex
                      items-center
                      justify-center
                      text-[#d8b06b]
                      text-lg
                      shrink-0
                    "
                  >
                    {item.icon || "✦"}
                  </div>

                  <div>
                    <h4
                      className="
                        text-[#d8b06b]
                        text-sm
                        uppercase
                        tracking-[1px]
                        font-semibold
                        leading-relaxed
                      "
                    >
                      {item.title}
                    </h4>

                    <p
                      className="
                        text-white/70
                        text-sm
                        mt-3
                        leading-relaxed
                      "
                    >
                      {item.desc}
                    </p>
                  </div>

                </div>
              </div>
            </div>
          ))}

        </div>
      </div>
    </div>
  </div>
</section>


{/* ================= MASTER PLAN PREMIUM SECTION ================= */}
{gatedContent?.brochurePdfUrl && (
  <section className="relative bg-[#f7f3ee] py-16 md:py-24 overflow-hidden">

    {/* SOFT PATTERN */}
    <div
      className="absolute inset-0 opacity-[0.03]"
      style={{
        backgroundImage:
          "radial-gradient(circle, #17342d 1px, transparent 1px)",
        backgroundSize: "28px 28px",
      }}
    />

    <div className="relative z-10 max-w-[1450px] mx-auto px-4 md:px-5">

      {/* ================= HEADING ================= */}
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeUp}
        className="text-center mb-12 md:mb-16"
      >
        <p className="uppercase tracking-[3px] md:tracking-[4px] text-[#b58b47] text-[11px] md:text-sm font-medium mb-4">
          {masterPlanData?.sectionNumber || "08"} |{" "}
          {masterPlanData?.topLabel || "MASTER PLAN"}
        </p>

        <h2
          className="text-[34px] sm:text-5xl md:text-6xl font-light text-[#17342d] leading-[1.08] md:leading-tight"
          style={{
            fontFamily: "Cormorant Garamond, serif",
          }}
        >
          {masterPlanData?.headingLine1 || "Crafted With Vision."}

          <span className="text-[#b58b47]">
            {" "}
            {masterPlanData?.headingHighlight ||
              "Designed For Legacy."}
          </span>
        </h2>

        <div className="w-24 h-[1px] bg-[#c8a66a] mx-auto mt-5 relative">
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-[#c8a66a]" />
        </div>

        <p className="max-w-3xl mx-auto mt-6 md:mt-7 text-[#6b6b6b] text-[14px] md:text-base lg:text-lg leading-relaxed px-2 md:px-0">
          {masterPlanData?.description ||
            "Explore the thoughtfully designed master plan featuring elegant layouts, landscaped greens, premium amenities, and seamless connectivity crafted for elevated living."}
        </p>
      </motion.div>

      {/* ================= MAIN LAYOUT ================= */}
      <div className="relative max-w-7xl mx-auto">

        {/* SIDE STRIPS - DESKTOP ONLY */}
        <div className="hidden lg:block absolute inset-y-24 left-0 w-[22%] bg-gradient-to-b from-[#08211c] to-[#0f3a30] rounded-l-[40px]" />

        <div className="hidden lg:block absolute inset-y-24 right-0 w-[22%] bg-gradient-to-b from-[#b58b47] to-[#d4b071] rounded-r-[40px]" />

        {/* MAIN CARD */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          whileHover={{
            y: -6,
          }}
          className="relative z-10 max-w-6xl mx-auto rounded-[26px] md:rounded-[32px] overflow-hidden border border-[#dfd5c8] shadow-[0_20px_60px_rgba(0,0,0,0.12)] bg-white"
        >

          {/* IMAGE WRAPPER */}
          <div className="relative overflow-hidden">

            {/* IMAGE */}
            <img
              src={
                masterPlanData?.imageUrl ||
                media?.gallery?.[0] ||
                media?.heroImageUrl ||
                "/placeholder.jpg"
              }
              alt="Master Plan"
              className="w-full h-[640px] sm:h-[700px] md:h-[720px] object-cover scale-[1.02]"
            />

            {/* OVERLAYS */}
            <div className="absolute inset-0 bg-black/20" />

            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/20" />

            {/* TOP LABEL */}
            <div className="absolute top-4 sm:top-6 md:top-8 left-4 sm:left-6 md:left-8 z-20">

              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 sm:px-5 md:px-6 py-2.5 md:py-3 flex items-center gap-3 max-w-[92vw]">

                <div className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-[#d4b071] animate-pulse flex-shrink-0" />

                <span className="uppercase tracking-[2px] md:tracking-[3px] text-white text-[9px] sm:text-[10px] md:text-xs font-medium">
                  {masterPlanData?.topBadge ||
                    "Premium Architectural Planning"}
                </span>
              </div>
            </div>

            {/* CENTER CONTENT */}
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-4 sm:px-6">

              {/* GOLD EMBLEM */}
              <motion.div
                animate={{
                  y: [0, -8, 0],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-full border border-[#d4b071] bg-[#08211c]/70 backdrop-blur-md flex items-center justify-center shadow-[0_0_40px_rgba(212,176,113,0.35)] mb-6 md:mb-8"
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full border border-[#d4b071]/70 flex items-center justify-center">

                  <span className="text-[#d4b071] text-3xl sm:text-4xl md:text-5xl">
                    {masterPlanData?.centerIcon || "✦"}
                  </span>
                </div>
              </motion.div>

              {/* TITLE */}
              <h3
                className="text-white text-[38px] sm:text-5xl md:text-7xl font-light leading-[1.05] md:leading-tight"
                style={{
                  fontFamily: "Cormorant Garamond, serif",
                }}
              >
                {masterPlanData?.centerTitle ||
                  "The Master Plan"}
              </h3>

              <p className="max-w-2xl mx-auto mt-5 md:mt-6 text-white/80 text-[14px] sm:text-[16px] md:text-lg leading-relaxed px-2">
                {masterPlanData?.centerDescription ||
                  "Every space is carefully envisioned to create harmony between luxury, comfort, and timeless architecture."}
              </p>

              {/* BUTTON */}
              <motion.button
                whileHover={{
                  scale: 1.05,
                }}
                whileTap={{
                  scale: 0.98,
                }}
                onClick={() => openLeadModal("masterplan")}
                className="mt-7 md:mt-10 bg-gradient-to-r from-[#08211c] to-[#0f3a30] border border-[#d4b071] hover:shadow-[0_0_35px_rgba(212,176,113,0.35)] transition-all duration-300 text-[#e0bd7d] px-6 sm:px-8 md:px-10 py-4 md:py-5 rounded-2xl flex items-center gap-3 md:gap-5 uppercase tracking-[1.5px] md:tracking-[2px] text-[11px] md:text-sm font-semibold w-full sm:w-auto justify-center max-w-[320px]"
              >

                {/* ICON */}
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-[#d4b071] flex items-center justify-center flex-shrink-0">

                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5 md:w-6 md:h-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 7l9-4 9 4-9 4-9-4zm0 5l9 4 9-4m-18 5l9 4 9-4"
                    />
                  </svg>
                </div>

                <span>
                  {masterPlanData?.buttonText ||
                    "View Master Plan"}
                </span>

                {/* ARROW */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-4 h-4 md:w-5 md:h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </motion.button>
            </div>

            {/* ================= DESKTOP BOTTOM INFO STRIP ================= */}
            <div className="hidden md:block absolute bottom-0 left-0 w-full bg-gradient-to-r from-[#08211c]/95 to-[#0f3a30]/95 backdrop-blur-md border-t border-white/10 z-20">

              <div
                className={`grid md:grid-cols-${
                  masterPlanData?.bottomStrip?.length || 4
                }`}
              >

                {(masterPlanData?.bottomStrip || []).map(
                  (item, i) => (
                    <div
                      key={i}
                      className="p-6 border-r border-white/10 last:border-r-0"
                    >
                      <div className="flex items-start gap-4">

                        {/* ICON */}
                        <div className="w-11 h-11 rounded-full border border-[#d4b071] flex items-center justify-center text-[#d4b071] flex-shrink-0">
                          {item.icon || "✦"}
                        </div>

                        {/* TEXT */}
                        <div>
                          <h4 className="text-[#d4b071] uppercase tracking-wide text-sm font-semibold">
                            {item.title}
                          </h4>

                          <p className="text-white/70 text-sm mt-2 leading-relaxed">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    </div>
                  )
                )}

                {/* FALLBACK STATIC */}
                {(!masterPlanData?.bottomStrip ||
                  masterPlanData.bottomStrip.length === 0) && (
                  <>
                    {[
                      {
                        title: "Thoughtful Layouts",
                        desc: "Optimized space planning",
                      },
                      {
                        title: "Landscape Greens",
                        desc: "Open green environments",
                      },
                      {
                        title: "Premium Amenities",
                        desc: "Luxury lifestyle experiences",
                      },
                      {
                        title: "Future-Ready Living",
                        desc: "Modern & sustainable planning",
                      },
                    ].map((item, i) => (
                      <div
                        key={i}
                        className="p-6 border-r border-white/10 last:border-r-0"
                      >
                        <div className="flex items-start gap-4">

                          <div className="w-11 h-11 rounded-full border border-[#d4b071] flex items-center justify-center text-[#d4b071] flex-shrink-0">
                            ✦
                          </div>

                          <div>
                            <h4 className="text-[#d4b071] uppercase tracking-wide text-sm font-semibold">
                              {item.title}
                            </h4>

                            <p className="text-white/70 text-sm mt-2 leading-relaxed">
                              {item.desc}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* ================= MOBILE FEATURES ================= */}
        <div className="md:hidden mt-5 grid grid-cols-1 gap-3">

          {(masterPlanData?.bottomStrip?.length
            ? masterPlanData.bottomStrip
            : [
                {
                  title: "Thoughtful Layouts",
                  desc: "Optimized space planning",
                  icon: "✦",
                },
                {
                  title: "Landscape Greens",
                  desc: "Open green environments",
                  icon: "✦",
                },
                {
                  title: "Premium Amenities",
                  desc: "Luxury lifestyle experiences",
                  icon: "✦",
                },
                {
                  title: "Future-Ready Living",
                  desc: "Modern & sustainable planning",
                  icon: "✦",
                },
              ]).map((item, i) => (
            <div
              key={i}
              className="bg-gradient-to-r from-[#08211c] to-[#0f3a30] border border-[#d4b071]/20 rounded-[20px] p-5 shadow-lg"
            >
              <div className="flex items-start gap-4">

                <div className="w-11 h-11 rounded-full border border-[#d4b071] flex items-center justify-center text-[#d4b071] flex-shrink-0">
                  {item.icon || "✦"}
                </div>

                <div>
                  <h4 className="text-[#d4b071] uppercase tracking-wide text-[13px] font-semibold">
                    {item.title}
                  </h4>

                  <p className="text-white/70 text-sm mt-2 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  </section>
)}

{/* ============================================================
    PREMIUM FAQ SECTION — PERFORMANCE OPTIMIZED
    ============================================================

    Performance improvements:
    - Removed Framer Motion completely
    - Removed whileInView / variants / animation observers
    - Removed developer image hover animation
    - Removed animated logo pulse
    - Uses native <details>/<summary> accordion
    - Uses Next.js Image for developer imagery
    - Developer imagery is lazy loaded
    - Uses CSS transitions only for lightweight interaction
    - Preserves enquiry modal functionality
    - Preserves Call + WhatsApp actions
    - Preserves premium visual design
============================================================ */}

{faqs.filter((f) => f.question).length > 0 && (
  <section
    id="faq"
    className="relative bg-[#f7f3ee] py-20 md:py-24 overflow-hidden"
  >

    {/* ==========================================================
        SOFT BACKGROUND
    ========================================================== */}

    <div
      className="absolute inset-0 opacity-[0.03] pointer-events-none"
      style={{
        backgroundImage:
          "radial-gradient(circle, #17342d 1px, transparent 1px)",
        backgroundSize: "28px 28px",
      }}
      aria-hidden="true"
    />


    <div className="relative z-10 max-w-[1450px] mx-auto px-4 sm:px-5">


      {/* ========================================================
          HEADING
      ======================================================== */}

      <div className="text-center mb-12 md:mb-16">

        <p className="uppercase tracking-[3px] md:tracking-[4px] text-[#b58b47] text-[11px] sm:text-sm font-medium mb-4">
          {faqSection?.sectionNumber || "10"} |{" "}
          {faqSection?.topLabel || "FAQ"}
        </p>


        <h2
          className="text-4xl sm:text-5xl md:text-6xl font-light text-[#17342d] leading-tight"
          style={{
            fontFamily: "Cormorant Garamond, serif",
          }}
        >
          {faqSection?.heading || "Frequently Asked Questions"}
        </h2>


        <div
          className="w-20 md:w-24 h-[1px] bg-[#c8a66a] mx-auto mt-5 relative"
          aria-hidden="true"
        >
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-[#c8a66a]" />
        </div>


        <p className="max-w-2xl mx-auto mt-6 md:mt-7 text-[#6b6b6b] text-sm sm:text-base leading-relaxed">
          {faqSection?.subheading ||
            "Find answers to common questions about the project and your journey to your dream home."}
        </p>

      </div>


      {/* ========================================================
          MAIN GRID
      ======================================================== */}

      <div className="grid lg:grid-cols-[320px_1fr] gap-7 md:gap-8 items-start">


        {/* ======================================================
            LEFT DEVELOPER CARD
        ====================================================== */}

        <div className="rounded-[28px] overflow-hidden border border-[#dfd5c8] bg-white shadow-[0_20px_60px_rgba(0,0,0,0.09)]">

          {/* ====================================================
              DEVELOPER IMAGE
          ==================================================== */}

          <div className="relative h-[360px] sm:h-[400px] overflow-hidden group">

            <Image
              src={developerImage || "/location6.webp"}
              alt={
                developerName
                  ? `${developerName} developer`
                  : "Property developer"
              }
              fill
              loading="lazy"
              quality={78}
              sizes="(max-width:1024px) 100vw, 320px"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />


            {/* DARK OVERLAY */}

            <div
              className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10 pointer-events-none"
              aria-hidden="true"
            />


            {/* GOLD LIGHT */}

            <div
              className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(214,177,111,0.18),transparent_60%)] pointer-events-none"
              aria-hidden="true"
            />


            {/* ==================================================
                CONTENT
            ================================================== */}

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-7 sm:px-8">

              {/* =================================================
                  DEVELOPER LOGO
              ================================================= */}

              {developerLogo && (
                <div className="relative mb-6">

                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border border-[#d6b16f] bg-white/10 backdrop-blur-md flex items-center justify-center overflow-hidden shadow-[0_15px_40px_rgba(0,0,0,0.30)]">

                    <Image
                      src={developerLogo}
                      alt={
                        developerName
                          ? `${developerName} logo`
                          : "Developer logo"
                      }
                      width={112}
                      height={112}
                      loading="lazy"
                      quality={80}
                      sizes="112px"
                      className="w-16 h-16 object-contain"
                    />

                  </div>

                </div>
              )}


              {/* =================================================
                  DEVELOPER NAME
              ================================================= */}

              <h3
                className="text-4xl md:text-5xl xl:text-6xl text-white font-light leading-tight"
                style={{
                  fontFamily: "Cormorant Garamond, serif",
                }}
              >
                {developerName}
              </h3>


              {/* DIVIDER */}

              <div
                className="relative w-28 h-[1px] bg-[#d6b16f] my-5 md:my-6"
                aria-hidden="true"
              >
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rotate-45 bg-[#d6b16f]" />
              </div>


              <p className="uppercase tracking-[5px] text-[10px] md:text-xs text-[#f0d29a] font-semibold">
                Luxury Developer
              </p>

            </div>

          </div>


          {/* ====================================================
              CONTACT BOX
          ==================================================== */}

          <div className="relative overflow-hidden bg-gradient-to-br from-[#071c17] via-[#0b2d25] to-[#123c32] p-7 sm:p-9 text-white">

            {/* GLOW */}

            <div
              className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#d6b16f]/10 blur-3xl pointer-events-none"
              aria-hidden="true"
            />


            <div className="relative z-10">

              <div className="flex items-start gap-4 sm:gap-5">

                {/* ICON */}

                <div
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border border-[#d6b16f]/30 bg-white/5 flex items-center justify-center text-[#d6b16f] shadow-lg flex-shrink-0"
                  aria-hidden="true"
                >

                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-6 h-6 sm:w-7 sm:h-7"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.7}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 5h18M9 3v2m6-2v2m-7 8h8m-8 4h5m-9 4h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>

                </div>


                <div className="flex-1 min-w-0">

                  <h4
                    className="text-2xl md:text-[30px] font-light leading-tight"
                    style={{
                      fontFamily: "Cormorant Garamond, serif",
                    }}
                  >
                    {faqSection?.contactTitle ||
                      "Still have questions?"}
                  </h4>


                  <p className="text-white/70 text-sm sm:text-[15px] leading-7 mt-3 max-w-md">
                    {faqSection?.contactDescription ||
                      "Connect with our luxury property specialists and discover every detail crafted for elevated living."}
                  </p>


                  {/* GOLD DIVIDER */}

                  <div
                    className="w-16 h-[1px] bg-[#d6b16f] mt-5 mb-5"
                    aria-hidden="true"
                  />


                  {/* PHONE CARD */}

                  <div className="rounded-2xl border border-white/10 bg-white/5 px-4 sm:px-5 py-4 sm:py-5">

                    <p className="uppercase tracking-[3px] text-[10px] sm:text-[11px] text-[#d6b16f] mb-2">
                      Contact Advisor
                    </p>

                    <div className="text-xl md:text-2xl font-semibold tracking-wide text-white">
                      {faqSection?.contactPhone || "9090 106 101"}
                    </div>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>


        {/* ======================================================
            FAQ ACCORDION
        ====================================================== */}

        <div className="space-y-3 md:space-y-4">

          {faqs.map(
            (f, i) =>
              f.question && (
                <details
                  key={i}
                  open={i === 0}
                  className="group rounded-[18px] border border-[#e3d9cc] bg-[#fbf9f6] overflow-hidden shadow-sm transition-shadow duration-200 hover:shadow-md"
                >

                  {/* =================================================
                      QUESTION
                  ================================================= */}

                  <summary className="list-none cursor-pointer px-5 sm:px-6 md:px-7 py-5 md:py-6 flex items-center justify-between gap-4 select-text">

                    <div className="flex items-center gap-4 md:gap-5 min-w-0">

                      {/* ICON */}

                      <div
                        className="w-11 h-11 md:w-12 md:h-12 rounded-full border border-[#dbc7a0] flex items-center justify-center text-[#c8a66a] flex-shrink-0"
                        aria-hidden="true"
                      >

                        {i % 6 === 0 && (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-5 h-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={1.8}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M3 21h18M5 21V8l7-5 7 5v13"
                            />
                          </svg>
                        )}

                        {i % 6 === 1 && (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-5 h-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={1.8}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M9 12h6m-3-3v6m9 0a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                        )}

                        {i % 6 === 2 && (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-5 h-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={1.8}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M17.657 16.657L13.414 12.414m0 0A6 6 0 1012 18a6 6 0 001.414-5.586z"
                            />
                          </svg>
                        )}

                        {i % 6 === 3 && (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-5 h-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={1.8}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M9 17v-2m3 2v-4m3 4v-6"
                            />
                          </svg>
                        )}

                        {i % 6 === 4 && (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-5 h-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={1.8}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M8 7V3m8 4V3m-9 8h10"
                            />
                          </svg>
                        )}

                        {i % 6 === 5 && (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-5 h-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={1.8}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M8 16h8M8 12h8m-8-4h8"
                            />
                          </svg>
                        )}

                      </div>


                      {/* QUESTION */}

                      <h3 className="text-[#1c2d28] text-base sm:text-lg md:text-[19px] font-medium leading-relaxed">
                        {f.question}
                      </h3>

                    </div>


                    {/* =================================================
                        ARROW
                    ================================================= */}

                    <div
                      className="ml-2 flex-shrink-0 text-[#17342d] transition-transform duration-200 group-open:rotate-180"
                      aria-hidden="true"
                    >

                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>

                    </div>

                  </summary>


                  {/* =================================================
                      ANSWER
                  ================================================= */}

                  <div className="px-5 sm:px-6 md:px-7 pb-6 md:pb-7 border-t border-[#ece3d8] w-full max-w-full min-w-0">
  {(() => {
    const answer = typeof f.answer === "string" ? f.answer.trim() : "";

    // ReactQuill may store regular spaces as NBSP characters or HTML entities.
    // Normalize text after parsing so rich-text markup and link URLs stay intact.
    const normalizeText = (text = "") =>
      text
        .replace(/[\u00a0\u202f\u2007]/g, " ")
        .replace(/\r\n?/g, "\n");

    const normalizePlainText = (text = "") =>
      normalizeText(
        text.replace(/&nbsp;|&#0*160;|&#x0*a0;/gi, " ")
      );

    // The same type scale, line height, colours and paragraph spacing
    // as your working About description (without its Read More truncation).
    const baseClass = `
      w-full max-w-full min-w-0
      text-[14px] leading-7 text-[#505050]
      sm:text-[15px] sm:leading-7
      break-normal
      ![word-break:normal]
      ![overflow-wrap:break-word]
      ![hyphens:none]
    `;

    const isHtml = /<\/?[a-z][^>]*>/i.test(answer);

    if (!isHtml) {
      return (
        <p className={`m-0 mt-5 whitespace-pre-line ${baseClass}`}>
          {normalizePlainText(answer)}
        </p>
      );
    }

    // Only these content elements can be created as React elements.
    const allowedTags = new Set([
      "div", "p", "span", "strong", "b", "em", "i",
      "u", "s", "del", "br", "hr", "ul", "ol", "li",
      "blockquote", "a", "h3", "h4", "h5", "h6",
      "code", "pre", "sub", "sup",
    ]);

    // Remove active content and its descendants completely.
    const blockedTags = new Set([
      "script", "style", "iframe", "object", "embed",
      "template", "noscript", "form", "input", "button",
      "select", "textarea", "link", "meta", "base",
      "svg", "math", "img", "video", "audio", "source",
      "picture",
    ]);

    const safeHref = (value) => {
      const href = (value || "").trim();

      if (!href || /[\u0000-\u001f\u007f\\]/.test(href)) {
        return null;
      }

      try {
        const url = new URL(href, "https://propertybouquet.com/");

        if (
          !["http:", "https:"].includes(url.protocol) ||
          url.username ||
          url.password
        ) {
          return null;
        }

        return href;
      } catch {
        return null;
      }
    };

    const renderNode = (node, index) => {
      if (node.nodeName === "#text") {
        return normalizeText(node.value || "");
      }

      if (
        !node.tagName ||
        node.namespaceURI !== "http://www.w3.org/1999/xhtml"
      ) {
        return null;
      }

      const tag = node.tagName.toLowerCase();

      if (blockedTags.has(tag)) return null;

      const children = (node.childNodes || []).map(renderNode);

      if (!allowedTags.has(tag)) {
        return (
          <React.Fragment key={index}>
            {children}
          </React.Fragment>
        );
      }

      const props = { key: index };

      // Preserve safe links only. Do not copy arbitrary HTML attributes.
      if (tag === "a") {
        const href = safeHref(
          node.attrs?.find((attr) => attr.name === "href")?.value
        );

        if (!href) {
          return (
            <React.Fragment key={index}>
              {children}
            </React.Fragment>
          );
        }

        props.href = href;
      }

      // Preserve common editor span formatting, not arbitrary CSS.
      if (tag === "span") {
        const inlineStyle =
          node.attrs?.find((attr) => attr.name === "style")?.value || "";

        const style = {};

        for (const declaration of inlineStyle.split(";")) {
          const separator = declaration.indexOf(":");
          if (separator === -1) continue;

          const property = declaration.slice(0, separator).trim().toLowerCase();
          const value = declaration.slice(separator + 1).trim().toLowerCase();

          if (
            property === "font-weight" &&
            /^(normal|bold|[1-9]00)$/.test(value)
          ) {
            style.fontWeight = value;
          }

          if (property === "font-style" && /^(normal|italic)$/.test(value)) {
            style.fontStyle = value;
          }

          if (
            property === "text-decoration" &&
            /^(none|underline|line-through)$/.test(value)
          ) {
            style.textDecoration = value;
          }
        }

        if (Object.keys(style).length) props.style = style;
      }

      if (tag === "pre") props.className = "whitespace-pre-wrap";

      if (tag === "br" || tag === "hr") {
        return React.createElement(tag, props);
      }

      return React.createElement(tag, props, children);
    };

    const fragment = parseFragment(answer);

    return (
      <div
        className={`
          faq-rich-text mt-5 whitespace-normal
          ${baseClass}
          [&_*]:![word-break:normal]
          [&_*]:![overflow-wrap:break-word]
          [&_*]:![hyphens:none]
          [&_p]:block
          [&_p]:w-full
          [&_p]:max-w-full
          [&_p]:m-0
          [&_p]:mb-5
          [&_p]:p-0
          [&_p]:!whitespace-normal
          [&_p:last-child]:mb-0
          [&_div]:max-w-full
          [&_div]:!whitespace-normal
          [&_span]:max-w-full
          [&_span]:!whitespace-normal
          [&_strong]:font-semibold
          [&_strong]:text-[#263832]
          [&_strong]:!whitespace-normal
          [&_b]:font-semibold
          [&_b]:text-[#263832]
          [&_b]:!whitespace-normal
          [&_em]:italic
          [&_em]:!whitespace-normal
          [&_i]:italic
          [&_i]:!whitespace-normal
          [&_h3]:block
          [&_h3]:max-w-full
          [&_h3]:whitespace-normal
          [&_h4]:block
          [&_h4]:max-w-full
          [&_h4]:whitespace-normal
          [&_h5]:block
          [&_h5]:max-w-full
          [&_h5]:whitespace-normal
          [&_h6]:block
          [&_h6]:max-w-full
          [&_h6]:whitespace-normal
          [&_ul]:block
          [&_ul]:max-w-full
          [&_ul]:mb-5
          [&_ul]:pl-6
          [&_ul]:list-disc
          [&_ul]:whitespace-normal
          [&_ol]:block
          [&_ol]:max-w-full
          [&_ol]:mb-5
          [&_ol]:pl-6
          [&_ol]:list-decimal
          [&_ol]:whitespace-normal
          [&_li]:max-w-full
          [&_li]:mb-1
          [&_li]:whitespace-normal
          [&_a]:text-[#A47A2B]
          [&_a]:underline
          [&_a]:underline-offset-2
          [&_a]:!whitespace-normal
        `}
      >
        {fragment.childNodes.map(renderNode)}
      </div>
    );
  })()}
</div>


                </details>
              )
          )}

        </div>

      </div>


      {/* ========================================================
          BOTTOM CTA
      ======================================================== */}

      <div className="mt-8 md:mt-10 rounded-[24px] border border-[#e0d6ca] bg-[#fbf8f4] overflow-hidden shadow-[0_8px_30px_rgba(0,0,0,0.05)]">

        {/* ======================================================
            DESKTOP
        ====================================================== */}

        <div className="hidden lg:grid lg:grid-cols-[1fr_auto]">

          {/* LEFT */}

          <div className="flex items-center gap-5 p-7">

            <div
              className="w-16 h-16 rounded-full bg-gradient-to-r from-[#08211c] to-[#0f3a30] flex items-center justify-center text-[#d6b16f] shadow-lg flex-shrink-0"
              aria-hidden="true"
            >

              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-8 h-8"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8 7V3m8 4V3m-9 8h10"
                />
              </svg>

            </div>


            <div>

              <h3
                className="text-3xl text-[#17342d] font-light"
                style={{
                  fontFamily: "Cormorant Garamond, serif",
                }}
              >
                {faqSection?.ctaTitle ||
                  "Ready to experience your dream home?"}
              </h3>

              <p className="text-[#777] mt-2 leading-relaxed">
                {faqSection?.ctaDescription ||
                  "Book a site visit and take the first step towards your dream home."}
              </p>

            </div>

          </div>


          {/* RIGHT */}

          <div className="border-l border-[#e5ddd2] p-6 flex items-center gap-3">

            <button
              type="button"
              aria-label={
                faqSection?.ctaButtonText ||
                "Book a Site Visit"
              }
              onClick={() => openLeadModal("visit")}
              className="bg-gradient-to-r from-[#08211c] to-[#0f3a30] hover:brightness-110 transition text-[#d6b16f] px-10 py-4 rounded-xl flex items-center gap-4 uppercase tracking-wide text-sm font-semibold shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d6b16f] focus-visible:ring-offset-2"
            >

              {faqSection?.ctaButtonText ||
                "Book A Site Visit"}

              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>

            </button>


            <a
              href="tel:+919090106101"
              aria-label="Call Property Bouquet"
              className="px-6 py-4 rounded-xl border border-[#17342d] text-[#17342d] font-semibold hover:bg-[#17342d] hover:text-white transition-colors duration-200"
            >
              Call
            </a>


            <a
              href="https://wa.me/919090106101"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Contact Property Bouquet on WhatsApp"
              className="px-6 py-4 rounded-xl bg-[#25D366] text-white font-semibold hover:brightness-110 transition duration-200"
            >
              WhatsApp
            </a>

          </div>

        </div>


        {/* ======================================================
            MOBILE
        ====================================================== */}

        <div className="lg:hidden">

          <div className="p-5 sm:p-6">

            <div className="flex items-start gap-4">

              <div
                className="w-14 h-14 rounded-full bg-gradient-to-r from-[#08211c] to-[#0f3a30] flex items-center justify-center text-[#d6b16f] shrink-0"
                aria-hidden="true"
              >

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-7 h-7"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8 7V3m8 4V3m-9 8h10"
                  />
                </svg>

              </div>


              <div className="min-w-0">

                <h3
                  className="text-[28px] leading-tight text-[#17342d]"
                  style={{
                    fontFamily: "Cormorant Garamond, serif",
                  }}
                >
                  {faqSection?.ctaTitle ||
                    "Ready to experience your dream home?"}
                </h3>


                <p className="text-[#777] mt-2 text-[14px] leading-7">
                  {faqSection?.ctaDescription ||
                    "Book a site visit and take the first step towards your dream home."}
                </p>

              </div>

            </div>

          </div>


          <div className="border-t border-[#e5ddd2] p-5">

            <div className="flex flex-col gap-3">

              <button
                type="button"
                aria-label={
                  faqSection?.ctaButtonText ||
                  "Book a Site Visit"
                }
                onClick={() => openLeadModal("visit")}
                className="w-full bg-gradient-to-r from-[#08211c] to-[#0f3a30] text-[#d6b16f] py-4 rounded-xl font-semibold uppercase tracking-wide focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d6b16f] focus-visible:ring-offset-2"
              >
                {faqSection?.ctaButtonText ||
                  "Book A Site Visit"}
              </button>


              <div className="grid grid-cols-2 gap-3">

                <a
                  href="tel:+919090106101"
                  aria-label="Call Property Bouquet"
                  className="border border-[#17342d] rounded-xl py-4 text-center font-semibold text-[#17342d] hover:bg-[#17342d] hover:text-white transition-colors duration-200"
                >
                  Call
                </a>


                <a
                  href="https://wa.me/919090106101"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Contact Property Bouquet on WhatsApp"
                  className="rounded-xl py-4 text-center bg-[#25D366] text-white font-semibold hover:brightness-110 transition duration-200"
                >
                  WhatsApp
                </a>

              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  </section>
)}

{/* ================= DEVELOPER PROJECTS PREMIUM SECTION ================= */}
{developerProjects.length > 0 && (
  <section className="relative bg-[#f7f3ee] py-28 overflow-hidden">

    {/* BACKGROUND PATTERN */}
    <div
      className="absolute inset-0 opacity-[0.03]"
      style={{
        backgroundImage:
          "radial-gradient(circle, #17342d 1px, transparent 1px)",
        backgroundSize: "28px 28px",
      }}
    />

    {/* GOLD GLOW */}
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[850px] h-[320px] bg-[#d4b071]/10 blur-3xl rounded-full" />

    {/* SIDE GLOW */}
    <div className="absolute right-0 top-1/3 w-[300px] h-[300px] bg-[#17342d]/[0.04] blur-3xl rounded-full" />

    <div className="relative z-10 max-w-[1500px] mx-auto px-5">

      {/* ================= MAIN HEADING ================= */}
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeUp}
        className="text-center mb-20"
      >

        <div className="inline-flex items-center gap-4 mb-6">

          <div className="w-14 h-[1px] bg-[#c8a66a]" />

          <p className="uppercase tracking-[5px] text-[#b58b47] text-xs md:text-sm font-medium">
            10 | Developer Portfolio
          </p>

          <div className="w-14 h-[1px] bg-[#c8a66a]" />

        </div>

        <h2
          className="text-5xl md:text-7xl leading-[1.05] font-light text-[#17342d]"
          style={{
            fontFamily: "Cormorant Garamond, serif",
          }}
        >
          More Signature Creations By

          <span className="inline text-[#b58b47] ml-2">
            {developerName}
          </span>
        </h2>

        <div className="w-28 h-[1px] bg-[#c8a66a] mx-auto mt-7 relative">

          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rotate-45 bg-[#c8a66a]" />

        </div>

      </motion.div>


      {/* ================= ABOUT DEVELOPER ================= */}
      {developerDescription && (
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="mb-28"
        >

          <div className="relative overflow-hidden rounded-[42px] border border-[#ddd2c4] bg-gradient-to-br from-white via-[#fcfaf7] to-[#f5ede1] shadow-[0_30px_80px_rgba(0,0,0,0.08)]">

            {/* GOLD TOP LINE */}
            <div className="h-[4px] w-full bg-gradient-to-r from-[#b58b47] via-[#f0cf92] to-[#b58b47]" />

            {/* DECOR */}
            <div className="absolute -top-32 right-0 w-[340px] h-[340px] bg-[#d4b071]/10 blur-3xl rounded-full" />

            <div className="absolute bottom-0 left-0 w-[260px] h-[260px] bg-[#17342d]/[0.03] blur-3xl rounded-full" />

            <div className="relative z-10 p-7 md:p-14 lg:p-16">

              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] gap-8 xl:gap-10 items-start min-w-0">

                {/* ================= LEFT ================= */}
                <div>

                  {/* LABEL */}
                  <div className="inline-flex items-center gap-3 mb-6">

                    <div className="w-10 h-[1px] bg-[#c8a66a]" />

                    <p className="uppercase tracking-[4px] text-[#b58b47] text-xs font-medium">
                      About The Developer
                    </p>

                  </div>


                  {/* HEADING */}
                  <h2
                    className="text-5xl md:text-6xl leading-[1.05] font-light text-[#17342d]"
                    style={{
                      fontFamily: "Cormorant Garamond, serif",
                    }}
                  >
                    The Legacy Of

                    <span className="block text-[#b58b47] mt-2">
                      {developerName}
                    </span>

                  </h2>


                  {/* DIVIDER */}
                  <div className="w-24 h-[1px] bg-[#c8a66a] mt-8 mb-8 relative">

                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-[#c8a66a]" />

                  </div>


                  {/* DESCRIPTION */}
                  <p className="text-[#5f5f5f] text-[16px] md:text-[18px] leading-[1.75] whitespace-pre-line font-light max-w-3xl">
                    {developerDescription}
                  </p>

                </div>


                {/* ================= RIGHT IMAGE ================= */}
                <div className="relative">

                  <div className="relative overflow-hidden rounded-[36px] border border-[#dccfbf] bg-[#17342d] h-[580px] shadow-[0_30px_70px_rgba(0,0,0,0.18)]">

                    {/* IMAGE */}
                    {developerImage ? (
                      <img
                        src={developerImage}
                        alt={developerName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0f2c26] to-[#17342d]">

                        <Building2
                          className="text-[#d4b071]"
                          size={90}
                        />

                      </div>
                    )}

                    {/* OVERLAY */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#081b18] via-[#081b18]/20 to-transparent" />


                    {/* LOGO */}
                    {developerLogo && (
                      <div className="absolute top-7 left-7 w-24 h-24 rounded-[24px] bg-white/90 backdrop-blur-md border border-white/40 flex items-center justify-center p-3 shadow-2xl">

                        <img
                          src={developerLogo}
                          alt={`${developerName} logo`}
                          className="w-full h-full object-contain"
                        />

                      </div>
                    )}


                    {/* BOTTOM CARD */}
                    <div className="absolute bottom-7 left-7 right-7">

                      <div className="rounded-[30px] border border-white/10 bg-white/10 backdrop-blur-xl p-7">

                        <p className="text-white/60 text-[10px] uppercase tracking-[3px] mb-3">
                          Signature Developments
                        </p>

                        <h3
                          className="text-white text-3xl md:text-4xl leading-tight font-light"
                          style={{
                            fontFamily: "Cormorant Garamond, serif",
                          }}
                        >
                          Crafted With Vision,
                          Elegance & Trust
                        </h3>

                        <div className="w-16 h-[1px] bg-[#d4b071] mt-6 relative">

                          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-[#d4b071]" />

                        </div>

                      </div>

                    </div>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </motion.div>
      )}


{/* ============================================================
    OTHER PROJECTS BY DEVELOPER
    ============================================================ */}

{(() => {
  /* ==========================================================
     FILTER ONLY VALID OTHER PUBLISHED PROJECTS
     ========================================================== */

  const currentSlug =
    form?.slug?.trim()?.toLowerCase() || "";

  const otherDeveloperProjects =
    Array.isArray(developerProjects)
      ? developerProjects
          .filter((project) => {
            if (
              project?.status !== "published" ||
              project?.isDeleted === true ||
              project?.deletedFromStatus === "trash"
            ) {
              return false;
            }

            const projectSlug =
              project?.slug
                ?.trim()
                ?.toLowerCase() || "";

            if (!projectSlug) {
              return false;
            }

            /* Never show the current property */
            if (projectSlug === currentSlug) {
              return false;
            }

            return true;
          })
          .slice(0, 4)
      : [];

  /* ==========================================================
     DO NOT SHOW THIS SECTION IF THERE ARE NO OTHER PROJECTS
     ========================================================== */

  if (!otherDeveloperProjects.length) {
    return null;
  }

  /* ==========================================================
     BUILD CORRECT PUBLIC DEVELOPER SLUG
     ========================================================== */

 /* ==========================================================
   BUILD CORRECT PUBLIC DEVELOPER SLUG
   ========================================================== */

const buildPublicDeveloperSlug = (
  developerSlug
) => {
  if (!developerSlug) {
    return "";
  }

  const cleanSlug = String(developerSlug)
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, "");

  if (!cleanSlug) {
    return "";
  }

  /* ========================================================
     ALREADY COMPLETE PUBLIC URL

     m3m-developer-projects
     spiti-developer-projects
     spiti-developers-projects
     ======================================================== */

  if (
    cleanSlug.endsWith(
      "-developer-projects"
    ) ||
    cleanSlug.endsWith(
      "-developers-projects"
    )
  ) {
    return cleanSlug;
  }

  /* ========================================================
     BACKEND SLUG ALREADY ENDS WITH "-developer"

     spiti-developer
     ↓
     spiti-developer-projects
     ======================================================== */

  if (
    cleanSlug.endsWith(
      "-developer"
    )
  ) {
    return `${cleanSlug}-projects`;
  }

  /* ========================================================
     BACKEND SLUG ALREADY ENDS WITH "-developers"

     spiti-developers
     ↓
     spiti-developers-projects
     ======================================================== */

  if (
    cleanSlug.endsWith(
      "-developers"
    )
  ) {
    return `${cleanSlug}-projects`;
  }

  /* ========================================================
     NORMAL BACKEND SLUG

     m3m
     ↓
     m3m-developer-projects

     parsvnath
     ↓
     parsvnath-developer-projects
     ======================================================== */

  return `${cleanSlug}-developer-projects`;
};

  /* ==========================================================
     GET BACKEND DEVELOPER SLUG

     IMPORTANT:
     There is NO use of an undefined `slug` variable here.

     We check several possible fields that may already exist
     inside developerData.
     ========================================================== */

  const backendDeveloperSlug =
    developerData?.slug ||
    developerData?.backendSlug ||
    developerData?.developerSlug ||
    developerData?.data?.slug ||
    developerData?.data?.backendSlug ||
    developerData?.data?.developerSlug ||
    developerData?.developer?.slug ||
    "";

  /* ==========================================================
     BUILD PUBLIC DEVELOPER SLUG
     ========================================================== */

  let publicDeveloperSlug =
    buildPublicDeveloperSlug(
      backendDeveloperSlug
    );

  /* ==========================================================
     SAFE FALLBACK

     If the developer object does not contain a slug,
     use developerName so the CTA does not disappear.

     IMPORTANT:
     This is only a fallback. If the actual backend slug
     exists, it always takes priority above.
     ========================================================== */

  if (!publicDeveloperSlug && developerName) {
    publicDeveloperSlug =
      buildPublicDeveloperSlug(
        developerName
      );
  }

  /* ==========================================================
     FINAL DEVELOPER PORTFOLIO URL
     ========================================================== */

  const developerPortfolioUrl =
    publicDeveloperSlug
      ? `/developers/${encodeURIComponent(
          publicDeveloperSlug
        )}`
      : null;

  return (
    <section className="mt-28">

      {/* ======================================================
          OTHER PROJECTS HEADING
          ====================================================== */}

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeUp}
        className="text-center mb-16 px-4"
      >

        <h2
          className="
            text-4xl
            md:text-6xl
            leading-[1.1]
            font-light
            text-[#17342d]
          "
          style={{
            fontFamily:
              "Cormorant Garamond, serif",
          }}
        >
          Other Landmark Projects By

          <span className="inline-block text-[#b58b47] ml-2">
            {developerName}
          </span>
        </h2>

        <div
          className="
            w-24
            h-[1px]
            bg-[#c8a66a]
            mx-auto
            mt-6
            relative
          "
        >

          <div
            className="
              absolute
              left-1/2
              top-1/2
              -translate-x-1/2
              -translate-y-1/2
              w-2
              h-2
              rotate-45
              bg-[#c8a66a]
            "
          />

        </div>

      </motion.div>


      {/* ======================================================
          PROJECT GRID
          ====================================================== */}

      <div
        className="
          grid
          grid-cols-1
          sm:grid-cols-2
          xl:grid-cols-4
          gap-8
        "
      >

        {otherDeveloperProjects.map(
          (project, i) => {

            const projectSlug =
              project?.slug
                ?.trim()
                ?.replace(
                  /^\/+|\/+$/g,
                  ""
                ) || "";

            const projectUrl =
              projectSlug
                ? `/${projectSlug}`
                : null;

            const projectTitle =
              project?.coreDetails?.title ||
              "Property";

            const heroImage =
              project?.media?.heroImageUrl
                ?.trim() || "";

            return (
              <motion.div
                key={
                  project?._id ||
                  project?.slug ||
                  i
                }
                initial="hidden"
                whileInView="visible"
                viewport={{
                  once: true,
                }}
                variants={fadeUp}
                whileHover={{
                  y: -10,
                }}
                className="
                  group
                  relative
                  rounded-[34px]
                  overflow-hidden
                  border
                  border-[#ddd2c4]
                  bg-white
                  shadow-[0_20px_50px_rgba(0,0,0,0.08)]
                  hover:shadow-[0_30px_80px_rgba(0,0,0,0.12)]
                  transition-all
                  duration-700
                "
              >

                {/* ==================================================
                    PROJECT IMAGE
                    ================================================== */}

                <div
                  className="
                    relative
                    h-[460px]
                    overflow-hidden
                  "
                >

                  {heroImage ? (

                    projectUrl ? (

                      <Link
                        href={projectUrl}
                        aria-label={`View ${projectTitle}`}
                        className="
                          absolute
                          inset-0
                          block
                        "
                      >

                        <img
                          src={heroImage}
                          alt={projectTitle}
                          loading="lazy"
                          className="
                            w-full
                            h-full
                            object-cover
                            transition
                            duration-[2500ms]
                            group-hover:scale-110
                          "
                        />

                      </Link>

                    ) : (

                      <img
                        src={heroImage}
                        alt={projectTitle}
                        loading="lazy"
                        className="
                          w-full
                          h-full
                          object-cover
                        "
                      />

                    )

                  ) : (

                    <div
                      className="
                        w-full
                        h-full
                        bg-[#0f0f0f]
                      "
                    />

                  )}


                  {/* ==================================================
                      OVERLAY
                      ================================================== */}

                  <div
                    className="
                      absolute
                      inset-0
                      bg-gradient-to-t
                      from-[#081b18]
                      via-[#081b18]/35
                      to-transparent
                      pointer-events-none
                    "
                  />


                  {/* ==================================================
                      BADGE
                      ================================================== */}

                  <div
                    className="
                      absolute
                      top-6
                      left-6
                      z-20
                      pointer-events-none
                    "
                  >

                    <div
                      className="
                        bg-white/10
                        backdrop-blur-md
                        border
                        border-white/20
                        rounded-full
                        px-4
                        py-2
                        flex
                        items-center
                        gap-2
                      "
                    >

                      <div
                        className="
                          w-2
                          h-2
                          rounded-full
                          bg-[#d4b071]
                          animate-pulse
                        "
                      />

                      <span
                        className="
                          uppercase
                          tracking-[2px]
                          text-white
                          text-[10px]
                          font-medium
                        "
                      >
                        Premium Development
                      </span>

                    </div>

                  </div>


                  {/* ==================================================
                      CONTENT
                      ================================================== */}

                  <div
                    className="
                      absolute
                      inset-0
                      flex
                      flex-col
                      justify-end
                      p-8
                      z-20
                      pointer-events-none
                    "
                  >

                    {/* =================================================
                        LOCATION
                        ================================================= */}

                    <div className="mb-6">

                      <div
                        className="
                          inline-flex
                          items-center
                          gap-2
                          bg-white/10
                          backdrop-blur-xl
                          border
                          border-white/10
                          px-4
                          py-2
                          rounded-full
                        "
                      >

                        <MapPin
                          className="
                            w-3.5
                            h-3.5
                            text-[#e0bd7d]
                          "
                        />

                        <span
                          className="
                            text-white
                            text-[11px]
                            uppercase
                            tracking-[2px]
                            font-medium
                          "
                        >
                          {getShortLocation(
                            project?.locationData
                              ?.locationName
                          )}
                        </span>

                      </div>

                    </div>


                    {/* =================================================
                        TITLE
                        ================================================= */}

                    <div>

                      {projectUrl ? (

                        <h3
                          className="
                            text-white
                            text-[32px]
                            md:text-[36px]
                            leading-[1.08]
                            font-light
                            tracking-wide
                          "
                          style={{
                            fontFamily:
                              "Cormorant Garamond, serif",
                          }}
                        >

                          <Link
                            href={projectUrl}
                            aria-label={`View ${projectTitle}`}
                            className="
                              pointer-events-auto
                              hover:text-[#e0bd7d]
                              transition-colors
                              duration-300
                            "
                          >
                            {projectTitle}
                          </Link>

                        </h3>

                      ) : (

                        <h3
                          className="
                            text-white
                            text-[32px]
                            md:text-[36px]
                            leading-[1.08]
                            font-light
                            tracking-wide
                          "
                          style={{
                            fontFamily:
                              "Cormorant Garamond, serif",
                          }}
                        >
                          {projectTitle}
                        </h3>

                      )}


                      {/* TITLE DIVIDER */}

                      <div
                        className="
                          w-16
                          h-[1px]
                          bg-[#d4b071]
                          mt-5
                          mb-7
                          relative
                        "
                      >

                        <div
                          className="
                            absolute
                            right-0
                            top-1/2
                            -translate-y-1/2
                            w-2
                            h-2
                            rotate-45
                            bg-[#d4b071]
                          "
                        />

                      </div>

                    </div>


                    {/* =================================================
                        BOTTOM
                        ================================================= */}

                    <div
                      className="
                        flex
                        items-end
                        justify-between
                        gap-4
                      "
                    >

                      {/* =================================================
                          PRICE
                          ================================================= */}

                      <div>

                        <p
                          className="
                            text-white/40
                            text-[10px]
                            uppercase
                            tracking-[3px]
                            mb-2
                          "
                        >
                          Starting Price
                        </p>

                        {project?.coreDetails
                          ?.priceOnRequest ? (

                          <h4
                            className="
                              text-[#f0cf92]
                              text-[26px]
                              font-semibold
                              tracking-wide
                            "
                          >
                            Price On Request
                          </h4>

                        ) : project?.coreDetails
                            ?.startingPrice ? (

                          <h4
                            className="
                              text-[#f0cf92]
                              text-[28px]
                              font-semibold
                              tracking-wide
                            "
                          >
                            ₹{" "}
                            {formatPrice(
                              project
                                .coreDetails
                                .startingPrice
                            )}
                          </h4>

                        ) : (

                          <h4
                            className="
                              text-[#f0cf92]
                              text-[26px]
                              font-semibold
                              tracking-wide
                            "
                          >
                            Price On Request
                          </h4>

                        )}

                      </div>


                      {/* =================================================
                          ARROW
                          ================================================= */}

                      {projectUrl ? (

                        <Link
                          href={projectUrl}
                          aria-label={`View ${projectTitle}`}
                          className="
                            pointer-events-auto
                            shrink-0
                            w-14
                            h-14
                            rounded-full
                            border
                            border-[#d4b071]/70
                            bg-white/5
                            backdrop-blur-md
                            flex
                            items-center
                            justify-center
                            text-[#d4b071]
                            hover:bg-[#d4b071]
                            hover:text-[#08211c]
                            transition-all
                            duration-500
                            shadow-[0_8px_30px_rgba(0,0,0,0.25)]
                          "
                        >

                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="
                              w-5
                              h-5
                            "
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                          >

                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M13 7l5 5m0 0l-5 5m5-5H6"
                            />

                          </svg>

                        </Link>

                      ) : (

                        <div
                          className="
                            shrink-0
                            w-14
                            h-14
                            rounded-full
                            border
                            border-[#d4b071]/70
                            bg-white/5
                            backdrop-blur-md
                            flex
                            items-center
                            justify-center
                            text-[#d4b071]
                            shadow-[0_8px_30px_rgba(0,0,0,0.25)]
                          "
                        >

                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-5 h-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                          >

                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M13 7l5 5m0 0l-5 5m5-5H6"
                            />

                          </svg>

                        </div>

                      )}

                    </div>

                  </div>

                </div>

              </motion.div>
            );
          }
        )}

      </div>


      {/* ============================================================
          VIEW ALL DEVELOPER PROJECTS CTA
          ============================================================ */}

      {developerPortfolioUrl && (

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="
            mt-20
            flex
            justify-center
            px-4
          "
        >

          <Link
            href={developerPortfolioUrl}
            aria-label={`View all projects by ${developerName}`}
            className="
              group
              relative
              overflow-hidden
              bg-gradient-to-r
              from-[#08211c]
              to-[#0f3a30]
              border
              border-[#d4b071]
              hover:shadow-[0_0_40px_rgba(212,176,113,0.3)]
              transition-all
              duration-500
              px-10
              md:px-14
              py-5
              rounded-[24px]
              flex
              items-center
              gap-5
            "
          >

            {/* ======================================================
                SHINE
                ====================================================== */}

            <div
              className="
                absolute
                inset-0
                bg-[linear-gradient(120deg,transparent,rgba(255,255,255,0.08),transparent)]
                translate-x-[-120%]
                group-hover:translate-x-[120%]
                transition
                duration-1000
                pointer-events-none
              "
            />


            {/* ======================================================
                ICON
                ====================================================== */}

            <div
              className="
                relative
                z-10
                w-12
                h-12
                rounded-full
                border
                border-[#d4b071]
                flex
                items-center
                justify-center
                text-[#d4b071]
                shrink-0
              "
            >

              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >

                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 7l9-4 9 4-9 4-9-4zm0 5l9 4 9-4m-18 5l9 4 9-4"
                />

              </svg>

            </div>


            {/* ======================================================
                TEXT
                ====================================================== */}

            <div
              className="
                relative
                z-10
                text-left
              "
            >

              <p
                className="
                  text-white/50
                  text-[11px]
                  uppercase
                  tracking-[3px]
                  mb-1
                "
              >
                Explore Complete Portfolio
              </p>

              <h4
                className="
                  text-[#e0bd7d]
                  text-sm
                  md:text-base
                  uppercase
                  tracking-[2px]
                  font-semibold
                "
              >
                View All Projects By{" "}
                {developerName}
              </h4>

            </div>


            {/* ======================================================
                ARROW
                ====================================================== */}

            <div
              className="
                relative
                z-10
                text-[#d4b071]
                group-hover:translate-x-1
                transition
                duration-300
                shrink-0
              "
            >

              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >

                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />

              </svg>

            </div>

          </Link>

        </motion.div>

      )}

    </section>
  );
})()}

    </div>
  </section>
)}

{/* ================= ULTRA PREMIUM FOOTER ================= */}
<footer className="relative overflow-hidden bg-[#f6f3ee] border-t border-black/10">

  {/* TOP SECTION */}
  <div className="relative overflow-hidden">

    {/* BACKGROUND GLOW */}
    <div className="absolute top-[-150px] left-[-120px] w-[420px] h-[420px] rounded-full bg-[#c89d58]/10 blur-[140px]" />

    <div className="absolute bottom-[-180px] right-[-120px] w-[420px] h-[420px] rounded-full bg-[#c89d58]/10 blur-[150px]" />

    <div className="max-w-[1450px] mx-auto px-5 py-20">

      <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-14 items-center">

        {/* LEFT */}
        <div className="relative z-10">

          {/* TAG */}
          <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-[#c89d58]/20 bg-white/70 backdrop-blur-xl mb-8 shadow-sm">

            <div className="w-2 h-2 rounded-full bg-[#c89d58]" />

            <span className="text-[11px] tracking-[2px] uppercase text-[#9a6f2f] font-semibold">
              Luxury Real Estate Advisory
            </span>
          </div>

          {/* LOGO */}
          <div className="flex items-center gap-5 mb-8">

            <div className="w-[74px] h-[74px] rounded-[24px] bg-gradient-to-br from-[#021f1b] via-[#032821] to-[#04150f] flex items-center justify-center shadow-[0_10px_40px_rgba(0,0,0,0.18)] border border-[#c89d58]/10">

              <Image
  src="/logo.webp"
  alt="Property Bouquet"
  width={38}
  height={38}
  className="w-[38px] h-auto object-contain"
  priority
/>
            </div>

            <div>

              <h2
                className="text-[40px] leading-none text-[#171717]"
                style={{
                  fontFamily:
                    "Georgia, Times New Roman, serif",
                }}
              >
                Property Bouquet
              </h2>

              <p className="text-black/45 mt-2 text-[15px] tracking-wide">
                Curating Luxury Investments Across India.
              </p>
            </div>
          </div>

          {/* DESCRIPTION */}
          <p className="text-[16px] leading-[2] text-black/60 max-w-[720px]">
            Property Bouquet specializes in premium luxury
            residences, branded developments, and investment
            opportunities across Gurgaon and Delhi NCR.
            Discover elite homes crafted for modern luxury
            living and long-term investment growth.
          </p>

          {/* CONTACT */}
          <div className="mt-12 grid sm:grid-cols-3 gap-5">

            {/* PHONE */}
            <div className="group rounded-[26px] border border-black/5 bg-white/70 backdrop-blur-2xl p-5 shadow-[0_10px_40px_rgba(0,0,0,0.04)] hover:-translate-y-1 transition-all duration-500">

              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#02231d] to-[#04150f] text-[#d4ae67] flex items-center justify-center shadow-lg">

                <Phone size={18} />
              </div>

              <p className="text-black/45 text-[12px] mt-5 uppercase tracking-[1.5px] font-semibold">
                Call Us
              </p>

              <h4 className="text-[#171717] text-[18px] font-semibold mt-1">
                <a
  href="tel:+919090106101"
  className="text-[#171717] text-[17px] font-semibold hover:text-[#b88731]"
>
  +91 90901 06101
</a>
              </h4>
            </div>

            {/* EMAIL */}
            <div className="group rounded-[26px] border border-black/5 bg-white/70 backdrop-blur-2xl p-5 shadow-[0_10px_40px_rgba(0,0,0,0.04)] hover:-translate-y-1 transition-all duration-500">

              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#02231d] to-[#04150f] text-[#d4ae67] flex items-center justify-center shadow-lg">

                <Mail size={18} />
              </div>

              <p className="text-black/45 text-[12px] mt-5 uppercase tracking-[1.5px] font-semibold">
                Email
              </p>

              <h4 className="text-[#171717] text-[16px] font-semibold mt-1 break-all">
                          <a
            href="mailto:propertybouquet@gmail.com"
            className="text-[#171717] text-[15px] font-semibold break-all hover:text-[#b88731]"
          >
            propertybouquet@gmail.com
          </a>
              </h4>
            </div>

            {/* WHATSAPP */}
            <div className="group rounded-[26px] border border-black/5 bg-white/70 backdrop-blur-2xl p-5 shadow-[0_10px_40px_rgba(0,0,0,0.04)] hover:-translate-y-1 transition-all duration-500 overflow-hidden">

              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#02231d] to-[#04150f] text-[#d4ae67] flex items-center justify-center shadow-lg">

                <MessageCircle size={18} />
              </div>

              <p className="text-black/45 text-[12px] mt-5 uppercase tracking-[1.5px] font-semibold">
                WhatsApp
              </p>

              <h4 className="text-[#171717] text-[15px] font-semibold mt-1 break-all leading-[1.5]">
                <a
  href="https://wa.me/919090106101?text=Hi%20Property%20Bouquet,%20I%20am%20interested%20in%20a%20property."
  target="_blank"
  rel="noopener noreferrer"
  className="text-[#171717] text-[15px] font-semibold hover:text-[#25D366]"
>
  Chat on WhatsApp
</a>
              </h4>
            </div>
          </div>
        </div>

        {/* RIGHT FORM */}
        <div className="relative">

          {/* OUTER GLOW */}
          <div className="absolute inset-0 bg-[#c89d58]/10 blur-[80px] rounded-[40px]" />

          {/* CARD */}
          <div className="relative overflow-hidden rounded-[38px] border border-black/5 bg-white/75 backdrop-blur-2xl p-8 md:p-10 shadow-[0_25px_80px_rgba(0,0,0,0.08)]">

            {/* TOP LIGHT */}
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#d4ae67]/60 to-transparent" />

            {/* HEADER */}
            <div className="text-center">

              <p className="text-[11px] tracking-[2px] uppercase text-[#b98b3c] font-semibold mb-4">
                Private Consultation
              </p>

              <h3
                className="text-[42px] leading-[1.08] text-[#171717]"
                style={{
                  fontFamily:
                    "Georgia, Times New Roman, serif",
                }}
              >
                Get Instant
                <br />
                Callback
              </h3>

              <p className="text-black/50 mt-5 text-[15px] leading-8 max-w-[420px] mx-auto">
                Get expert advice on your luxury property
                investment from our senior advisory team.
              </p>
            </div>

            {/* FORM */}
            <div className="mt-10 space-y-5">

              <input
  type="text"
  placeholder="Your Name"
  value={name}
  onChange={(e) => setName(e.target.value)}
  className="w-full h-[54px] rounded-xl border border-black/8 bg-[#fbf9f5] px-6 text-[#171717] placeholder:text-black/35 outline-none focus:border-[#c89d58]/40 transition-all"
/>

              <input
  type="text"
  placeholder="Phone Number"
  value={phone}
  maxLength={10}
  onChange={(e) =>
    setPhone(e.target.value.replace(/\D/g, ""))
  }
  className="w-full h-[54px] rounded-xl border border-black/8 bg-[#fbf9f5] px-6 text-[#171717] placeholder:text-black/35 outline-none focus:border-[#c89d58]/40 transition-all"
/>

              <button
  onClick={handleCallback}
  disabled={loading}
  className="group relative overflow-hidden w-full h-[54px] rounded-xl bg-gradient-to-r from-[#d8b36c] to-[#b88731] text-black font-semibold text-[14px] shadow-[0_15px_40px_rgba(212,174,103,0.35)] hover:scale-[1.01] transition-all duration-500 disabled:opacity-60"
>

                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition" />

                <span className="relative flex items-center justify-center gap-2">

                  {loading ? "Submitting..." : "Request Callback"}

                  <ArrowRight
                    size={16}
                    className="group-hover:translate-x-1 transition"
                  />
                </span>
              </button>
            </div>

            {/* BOTTOM */}
            <p className="text-center text-black/40 text-[13px] mt-6 leading-7">
              Our luxury property consultants will contact
              you within 30 minutes.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</footer>

<Footer/>

      {/* ================= PROPERTY ENQUIRY MODAL ================= */}
      {leadDialogOpen && (
        <dialog
          ref={leadDialogRef}
          className="pb-lead-modal"
          aria-labelledby="pb-lead-dialog-title"
          aria-describedby="pb-lead-dialog-description"
          aria-modal="true"
          data-short={leadShortViewport}
          onCancel={(event) => {
            event.preventDefault();
            closeLeadModal();
          }}
          onClick={(event) => {
            if (event.target !== event.currentTarget) return;
            const bounds = event.currentTarget.getBoundingClientRect();
            if (event.clientX < bounds.left || event.clientX > bounds.right ||
                event.clientY < bounds.top || event.clientY > bounds.bottom) {
              closeLeadModal();
            }
          }}
        >
          <style>{`
            /* Shared light-theme enquiry and brochure modal. */
            .pb-lead-modal {
              --pb-lead-green: #103e2d;
              --pb-lead-gold: #9b742e;
              --pb-lead-muted: #536259;
              --pb-lead-line: #e0dcd2;
              position: fixed; inset: auto;
              top: calc(var(--pb-lead-top, 0px) + var(--pb-lead-vh, 100dvh) / 2);
              left: calc(var(--pb-lead-left, 0px) + var(--pb-lead-vw, 100vw) / 2);
              transform: translate(-50%, -50%);
              width: min(456px, calc(var(--pb-lead-vw, 100vw) - 24px));
              max-width: none; max-height: none; height: max-content; margin: 0;
              padding: 0; overflow: hidden; box-sizing: border-box; color-scheme: light;
              border: 1px solid #e6dcc7; border-radius: 22px;
              color: var(--pb-lead-green); background: #fffefa;
              box-shadow: 0 24px 80px rgba(8,25,18,.28), 0 3px 12px rgba(8,25,18,.10);
              font-family: Inter, sans-serif;
            }
            .pb-lead-modal::backdrop {
              background: rgba(8,22,17,.60);
              backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);
            }
            .pb-lead-modal *, .pb-lead-modal *::before, .pb-lead-modal *::after { box-sizing: border-box; }
            .pb-lead-content { position: relative; background: #fffefa; }
            .pb-lead-header {
              padding: 20px 24px 14px; border-bottom: 1px solid #e6dfd1;
              background: linear-gradient(120deg,#f8f3e8 0%,#fffefa 63%,#f3f7ef 100%);
            }
            .pb-lead-close {
              position:absolute; z-index:2; top:15px; right:17px; width:34px; height:34px;
              display:grid; place-items:center; border:1px solid #dcded3; border-radius:50%;
              background:#fffefa; color:#52665b; cursor:pointer;
              transition:color .2s, background-color .2s, border-color .2s;
            }
            .pb-lead-close:hover { color:#103e2d; background:#edf2e9; border-color:#bfcfbe; }
            .pb-lead-eyebrow {
              display:flex; align-items:center; gap:8px; padding-right:40px;
              color:#8c692b; font-size:10px; font-weight:700; letter-spacing:1.8px;
              text-transform:uppercase; line-height:1.3; margin:0 0 8px;
            }
            .pb-lead-eyebrow::before { content:""; width:25px; height:2px; flex-shrink:0; background:#b38e4a; border-radius:2px; }
            .pb-lead-title {
              margin:0; padding-right:28px; font-family:"Cormorant Garamond",Georgia,"Times New Roman",serif;
              font-size:33px; font-weight:600; line-height:1.06; letter-spacing:-1.05px; color:#103e2d;
            }
            .pb-lead-project {
              margin:6px 0 0; font-size:13px; font-weight:600; line-height:1.35; color:#83612c;
              overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
            }
            .pb-lead-description { margin:4px 0 0; font-size:12px; color:var(--pb-lead-muted); line-height:1.4; }
            .pb-lead-form { padding:14px 24px 16px; display:grid; gap:9px; }
            .pb-lead-fields, .pb-lead-options { display:grid; gap:8px; min-width:0; }
            .pb-lead-label {
              display:block; margin:0 0 4px; font-size:11px; line-height:1.2;
              letter-spacing:0; text-transform:none; font-weight:600; color:#314b3c;
            }
            .pb-lead-input, .pb-lead-phone, .pb-lead-select {
              display:block; width:100%; height:41px; border:1px solid #dcded4; background:#fff;
              border-radius:10px; color:#173e31; font:inherit; font-size:14px;
              outline:none; transition:border-color .2s, box-shadow .2s, background-color .2s;
            }
            .pb-lead-input, .pb-lead-select { padding:0 12px; }
            .pb-lead-input::placeholder, .pb-lead-phone input::placeholder { color:#737e76; }
            .pb-lead-input:hover, .pb-lead-select:hover, .pb-lead-phone:hover { border-color:#a8b8a9; }
            .pb-lead-input:focus, .pb-lead-select:focus, .pb-lead-phone:focus-within {
              border-color:#648972; box-shadow:0 0 0 3px rgba(16,62,45,.10);
            }
            .pb-lead-phone { display:flex; align-items:center; overflow:hidden; }
            .pb-lead-phone > span {
              height:100%; padding:0 11px; display:flex; align-items:center; gap:5px; flex-shrink:0;
              color:#344c3e; border-right:1px solid #e3e4dc; background:#f4f7f1; font-size:13px; font-weight:600;
            }
            .pb-lead-phone input {
              width:100%; min-width:0; height:100%; outline:none; border:0; background:transparent;
              color:#173e31; font:inherit; padding:0 11px;
            }
            .pb-lead-select {
              appearance:none; -webkit-appearance:none; padding-right:33px; cursor:pointer;
              background-color:#fff;
              background-image:linear-gradient(45deg,transparent 50%,#63796a 50%),linear-gradient(135deg,#63796a 50%,transparent 50%);
              background-position:calc(100% - 17px) 50%,calc(100% - 12px) 50%;
              background-size:5px 5px,5px 5px; background-repeat:no-repeat;
            }
            .pb-lead-select option { color:#173e31; background:#fff; }
            .pb-lead-choice { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:8px; }
            .pb-lead-choice label { position:relative; min-width:0; cursor:pointer; }
            .pb-lead-choice input { position:absolute; opacity:0; width:1px; height:1px; }
            .pb-lead-choice span {
              min-height:36px; padding:6px 7px; display:flex; gap:6px; align-items:center; justify-content:center;
              border-radius:9px; border:1px solid #dcded4; background:#fff;
              color:#405649; font-size:12px; font-weight:500; text-align:center; line-height:1.2;
              transition:background-color .2s, border-color .2s, color .2s;
            }
            .pb-lead-choice span::before {
              content:""; width:12px; height:12px; border:1px solid #aab8aa; background:#fff;
              border-radius:50%; flex-shrink:0;
            }
            .pb-lead-choice label:hover span { border-color:#a8b8a9; background:#f8faf6; }
            .pb-lead-choice input:checked + span {
              color:#103e2d; font-weight:600; border-color:#b38e4a; background:#f5f0e3;
            }
            .pb-lead-choice input:checked + span::before {
              border-color:#8b6c32; background:#8b6c32; box-shadow:inset 0 0 0 3px #fffefa;
            }
            .pb-lead-choice input:focus-visible + span, .pb-lead-modal button:focus-visible, .pb-lead-modal a:focus-visible {
              outline:2px solid #8d713c; outline-offset:2px;
            }
            .pb-lead-notice { margin:0; font-size:10px; line-height:1.35; text-align:center; color:#536259; }
            .pb-lead-error { margin:0; color:#a43831; font-size:11px; line-height:1.35; overflow-wrap:anywhere; }
            .pb-lead-submit {
              width:100%; min-height:44px; border:1px solid #103e2d; border-radius:10px;
              display:flex; gap:9px; align-items:center; justify-content:center; padding:9px 12px;
              color:#fff; background:linear-gradient(105deg,#103e2d,#21543e);
              font-size:13px; font-weight:600; line-height:1.3; letter-spacing:.05px;
              text-transform:none; cursor:pointer; box-shadow:0 5px 14px rgba(16,62,45,.18);
              text-decoration:none; transition:background .2s, box-shadow .2s, transform .2s;
            }
            .pb-lead-secondary { background:#fff; border-color:#bdcabb; color:#103e2d; box-shadow:none; }
            .pb-lead-secondary:hover:not(:disabled) { background:#edf3e9; box-shadow:none; }
            .pb-lead-submit svg { flex-shrink:0; color:#e4c67f; }
            .pb-lead-submit:hover:not(:disabled) { background:linear-gradient(105deg,#174c38,#2a644b); box-shadow:0 7px 16px rgba(16,62,45,.23); }
            .pb-lead-submit:active:not(:disabled) { transform:translateY(1px); }
            .pb-lead-modal button:disabled { opacity:.55; cursor:wait; }
            .pb-lead-contact { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:8px; font-size:12px; line-height:1.2; }
            .pb-lead-contact a {
              min-height:34px; padding:6px; border:1px solid #dce2d8; border-radius:9px; background:#fff;
              color:#315a43; font-weight:600; text-decoration:none; display:flex; justify-content:center;
              align-items:center; gap:6px; transition:border-color .2s, background-color .2s;
            }
            .pb-lead-contact a:hover { color:#103e2d; background:#eff5ec; border-color:#adc2ad; }
            .pb-lead-success { display:grid; justify-items:center; gap:13px; padding:44px 24px 23px; text-align:center; }
            .pb-lead-success .pb-lead-title { padding:0; }
            .pb-lead-success-icon {
              width:49px; height:49px; display:grid; place-items:center;
              border:1px solid #d9cbb0; border-radius:50%; color:#103e2d; background:#f4eedf;
            }
            .pb-lead-success .pb-lead-project { width:100%; }
            .pb-lead-back {
              border:1px solid #dce2d8; border-radius:9px; min-height:36px;
              background:#fff; color:#28543e; padding:6px 10px; font-size:12px; font-weight:600; cursor:pointer;
            }
            .pb-lead-back:hover { background:#edf3e9; }
            .pb-lead-actions { display:flex; gap:8px; align-items:center; }
            .pb-lead-modal [hidden] { display:none !important; }
            @media (max-width: 480px) {
              .pb-lead-header { padding:16px 18px 11px; }
              .pb-lead-form { padding:12px 18px 14px; }
              .pb-lead-title { font-size:30px; }
              .pb-lead-input, .pb-lead-phone, .pb-lead-select { font-size:16px; }
              .pb-lead-choice span { gap:5px; font-size:11px; padding-inline:5px; }
            }
            /* Compact two-step mode prevents internal scrolling on short screens. */
            .pb-lead-modal[data-short="true"] .pb-lead-header { padding:11px 17px 8px; }
            .pb-lead-modal[data-short="true"] .pb-lead-close { top:9px; right:11px; width:29px; height:29px; }
            .pb-lead-modal[data-short="true"] .pb-lead-eyebrow { margin-bottom:5px; letter-spacing:1.3px; font-size:9px; }
            .pb-lead-modal[data-short="true"] .pb-lead-title { font-size:25px; letter-spacing:-.6px; }
            .pb-lead-modal[data-short="true"] .pb-lead-project { margin-top:4px; font-size:11px; }
            .pb-lead-modal[data-short="true"] .pb-lead-description { display:none; }
            .pb-lead-modal[data-short="true"] .pb-lead-form { padding:9px 17px 11px; gap:7px; }
            .pb-lead-modal[data-short="true"] .pb-lead-fields, .pb-lead-modal[data-short="true"] .pb-lead-options { gap:6px; }
            .pb-lead-modal[data-short="true"] .pb-lead-label { margin-bottom:3px; font-size:10px; }
            .pb-lead-modal[data-short="true"] .pb-lead-input, .pb-lead-modal[data-short="true"] .pb-lead-phone, .pb-lead-modal[data-short="true"] .pb-lead-select { height:36px; }
            .pb-lead-modal[data-short="true"] .pb-lead-choice span { min-height:30px; }
            .pb-lead-modal[data-short="true"] .pb-lead-submit { min-height:37px; }
            .pb-lead-modal[data-short="true"] .pb-lead-contact { display:none; }
            .pb-lead-modal[data-short="true"] .pb-lead-success { padding:30px 17px 12px; gap:7px; }
            .pb-lead-modal[data-short="true"] .pb-lead-success-icon { width:36px; height:36px; }
            .pb-lead-modal[data-short="true"] .pb-lead-success .pb-lead-description { display:block; }
            /* Very short keyboard/landscape view: only essential controls. */
            .pb-lead-modal[data-tiny="true"] .pb-lead-eyebrow,
            .pb-lead-modal[data-tiny="true"] .pb-lead-header .pb-lead-project { display:none; }
            .pb-lead-modal[data-tiny="true"] .pb-lead-header { padding:8px 16px; }
            .pb-lead-modal[data-tiny="true"] .pb-lead-title { font-size:22px; }
            .pb-lead-modal[data-tiny="true"] .pb-lead-success-icon { display:none; }
            .pb-lead-modal[data-tiny="true"] .pb-lead-success { padding-top:14px; }
            @media (prefers-reduced-motion: reduce) {
              .pb-lead-modal *, .pb-lead-modal *::before, .pb-lead-modal *::after { transition:none !important; }
            }
          `}</style>
          <motion.div
            className="pb-lead-content"
            initial={reduceLeadMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: reduceLeadMotion ? 0 : .35, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              ref={leadCloseRef}
              type="button"
              className="pb-lead-close"
              aria-label="Close enquiry"
              disabled={submitting}
              onClick={closeLeadModal}
            >
              <X size={17} aria-hidden="true" />
            </button>
            {showSuccessModal ? (
              <div className="pb-lead-success">
                <div className="pb-lead-success-icon"><Check size={25} aria-hidden="true" /></div>
                <h2 id="pb-lead-dialog-title" className="pb-lead-title">Thank You!</h2>
                <p id="pb-lead-dialog-description" className="pb-lead-description">
                  Your enquiry has been received. Our property advisor will contact you shortly.
                </p>
                {coreDetails?.title && <p className="pb-lead-project" title={coreDetails.title}>{coreDetails.title}</p>}
                {(leadIntent === "brochure" || (leadIntent === "auto" && autoEnquiryIntent === "brochure")) &&
                  typeof gatedContent?.brochurePdfUrl === "string" &&
                  /^(https?:\/\/[^\s]+|\/(?!\/)[^\s]+)$/i.test(gatedContent.brochurePdfUrl.trim()) && (
                    <a href={gatedContent.brochurePdfUrl.trim()} target="_blank" rel="noopener noreferrer" className="pb-lead-submit">
                      <Download size={15} aria-hidden="true" /> Open Brochure
                    </a>
                  )}
                <button type="button" onClick={closeLeadModal} className="pb-lead-submit pb-lead-secondary">Continue Exploring</button>
              </div>
            ) : (
              <>
                <header className="pb-lead-header">
                  <p className="pb-lead-eyebrow">Private Access</p>
                  <h2 id="pb-lead-dialog-title" className="pb-lead-title">{modalCopy.title}</h2>
                  {coreDetails?.title && <p className="pb-lead-project" title={coreDetails.title}>{coreDetails.title}</p>}
                  <p id="pb-lead-dialog-description" className="pb-lead-description">{modalCopy.description}</p>
                </header>
                <form className="pb-lead-form" onSubmit={(event) => {
                  if (leadShortViewport && leadFormStep === 1) {
                    event.preventDefault();
                    if (!leadName.trim()) { setLeadError("Please enter your full name."); return; }
                    if (!/^[6-9]\d{9}$/.test(normalizeLeadPhone(leadPhone))) { setLeadError("Enter a valid 10-digit mobile number."); return; }
                    setLeadError("");
                    setLeadFormStep(2);
                  } else {
                    handleLeadSubmit(event);
                  }
                }} noValidate>
                  <div className="pb-lead-fields" hidden={leadShortViewport && leadFormStep === 2}>
                    <div>
                      <label htmlFor="pb-lead-name" className="pb-lead-label">Full Name</label>
                      <input id="pb-lead-name" name="name" className="pb-lead-input" type="text" autoComplete="name" required maxLength={120} placeholder="Enter your full name" value={leadName} disabled={submitting}
                        onFocus={() => setLeadFormStep(1)}
                        onChange={(event) => { setLeadName(event.target.value); setLeadError(""); }} />
                    </div>
                    <div>
                      <label htmlFor="pb-lead-phone" className="pb-lead-label">Mobile Number</label>
                      <div className="pb-lead-phone">
                        <span><span aria-hidden="true">🇮🇳</span> +91</span>
                        <input id="pb-lead-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel-national" required placeholder="Enter mobile number" value={leadPhone} disabled={submitting}
                          onFocus={() => setLeadFormStep(1)}
                          onChange={(event) => { setLeadPhone(normalizeLeadPhone(event.target.value).slice(0, 15)); setLeadError(""); }} />
                      </div>
                    </div>
                  </div>
                  <div className="pb-lead-options" hidden={leadShortViewport && leadFormStep === 1}>
                    {leadIntent === "auto" && (
                      <div>
                        <label htmlFor="pb-lead-intent" className="pb-lead-label">Interested In</label>
                        <select id="pb-lead-intent" name="enquiryIntent" className="pb-lead-select" value={autoEnquiryIntent} disabled={submitting} onChange={(event) => setAutoEnquiryIntent(event.target.value)}>
                          <option value="consultation">Property Consultation</option>
                          <option value="price">Price Details</option>
                          <option value="brochure">Download Brochure</option>
                          <option value="floorplan">Floor Plans</option>
                          <option value="visit">Book a Site Visit</option>
                        </select>
                      </div>
                    )}
                    <fieldset disabled={submitting} style={{ padding: 0, border: 0, minWidth: 0, margin: 0 }}>
                      <legend className="pb-lead-label">I Am Enquiring As</legend>
                      <div className="pb-lead-choice">
                        {[["buyer", "Buyer / Investor"], ["channel_partner", "Channel Partner"]].map(([value, label]) => (
                          <label key={value}>
                            <input type="radio" name="buyerType" value={value} checked={buyerType === value} onChange={() => setBuyerType(value)} />
                            <span>{label}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  </div>
                  {leadError && <p role="alert" className="pb-lead-error">{leadError.length > 100 ? "Unable to submit your enquiry. Please check your details or try again." : leadError}</p>}
                  <div className="pb-lead-actions">
                    {leadShortViewport && leadFormStep === 2 && (
                      <button type="button" className="pb-lead-back" disabled={submitting} onClick={() => { setLeadError(""); setLeadFormStep(1); }}>Back</button>
                    )}
                    <button type="submit" className="pb-lead-submit" disabled={submitting}
                      aria-describedby={leadShortViewport && leadFormStep === 1 ? undefined : "pb-lead-contact-notice"}>
                      {submitting ? "Processing..." : leadShortViewport && leadFormStep === 1 ? "Continue" : modalCopy.action}
                      {!submitting && (leadIntent === "brochure" || (leadIntent === "auto" && autoEnquiryIntent === "brochure"))
                        && !(leadShortViewport && leadFormStep === 1)
                        ? <Download size={16} aria-hidden="true" />
                        : !submitting && <ArrowRight size={16} aria-hidden="true" />}
                    </button>
                  </div>
                  {!(leadShortViewport && leadFormStep === 1) && (
                    <p id="pb-lead-contact-notice" className="pb-lead-notice">By submitting, you agree to be contacted about this enquiry.</p>
                  )}
                  <div className="pb-lead-contact">
                    <a href={leadWhatsAppUrl} target="_blank" rel="noopener noreferrer"><MessageCircle size={13} aria-hidden="true" /> WhatsApp</a>
                    <a href="tel:+919090106101"><Phone size={13} aria-hidden="true" /> Call +91 9090-106-101 </a>
                  </div>
                </form>
              </>
            )}
          </motion.div>
        </dialog>
      )}

    </div>
  );
}