"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Menu,
  X,
  ChevronDown,
  Phone,
} from "lucide-react";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Poppins } from "next/font/google";

const logoFont = Poppins({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

// =========================================================
// MOBILE NAVIGATION ITEMS
// =========================================================

const navItems = [
  {
    title: "Properties",
    key: "properties",
    href: "/properties",
  },

  {
    title: "Locations",
    key: "locations",
    href: "/locations",
  },

  {
    title: "Developers",
    key: "developers",
    href: "/developers",
  },

  {
    title: "Knowledge Centre",
    key: "knowledge",
    href: "/knowledge",
    items: [
      "Buying Guides",
      "Home Loans",
      "Legal Guides",
      "Investment Guides",
    ],
  },

  {
    title: "Property Insights",
    key: "insights",
    href: "/insights",
    items: [
      "Market Reports",
      "Luxury News",
      "Investment Trends",
    ],
  },

  {
    title: "Tools",
    key: "tools",
    href: "/#tools",
    items: [
      "ROI Calculator",
      "Area Converter",
    ],
  },

  {
    title: "About Us",
    key: "about",
    href: "/about",
  },

  {
    title: "Contact",
    key: "contact",
    href: "/contact",
  },
];

// =========================================================
// DEVELOPER PUBLIC URL
// =========================================================

const getDeveloperProjectUrl = (slug) => {
  if (!slug) {
    return "/developers";
  }

  const cleanSlug = String(slug)
    .toLowerCase()
    .trim()
    .replace(/^\/+|\/+$/g, "");

  if (!cleanSlug) {
    return "/developers";
  }

  // Already complete public URL
  if (
    cleanSlug.endsWith("-developer-projects") ||
    cleanSlug.endsWith("-developers-projects")
  ) {
    return `/developers/${cleanSlug}`;
  }

  // Backend slug already ends with "-developer"
  if (cleanSlug.endsWith("-developer")) {
    return `/developers/${cleanSlug}-projects`;
  }

  // Backend slug already ends with "-developers"
  if (cleanSlug.endsWith("-developers")) {
    return `/developers/${cleanSlug}-projects`;
  }

  // Normal backend slug
  return `/developers/${cleanSlug}-developer-projects`;
};

// =========================================================
// LOCATION PREPOSITION
// =========================================================

const getLocationPreposition = (location) => {
  const name = String(location?.name || "")
    .trim()
    .toLowerCase();

  const slug = String(location?.slug || "")
    .trim()
    .toLowerCase();

  const value = `${name} ${slug}`;

  const onKeywords = [
    "expressway",
    "express way",
    "highway",
    "road",
    "street",
    "avenue",
    "boulevard",
    "drive",
    "marg",
  ];

  return onKeywords.some((keyword) =>
    value.includes(keyword)
  )
    ? "on"
    : "in";
};

// =========================================================
// LOCATION SLUGIFY
// =========================================================

const slugifyLocation = (value) => {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

// =========================================================
// FIND LOCATION + ROOT
// =========================================================

const findLocationInTree = (
  tree,
  locationName,
  root = null
) => {
  if (!Array.isArray(tree)) {
    return null;
  }

  const target = String(locationName || "")
    .trim()
    .toLowerCase();

  for (const location of tree) {
    const currentRoot = root || location;

    const currentName = String(
      location?.name || ""
    )
      .trim()
      .toLowerCase();

    if (currentName === target) {
      return {
        location,
        root: currentRoot,
      };
    }

    const found = findLocationInTree(
      location?.children || [],
      locationName,
      currentRoot
    );

    if (found) {
      return found;
    }
  }

  return null;
};

// =========================================================
// PUBLIC LOCATION SEO URL
// =========================================================

const getPublicLocationUrl = (
  location,
  root = null
) => {
  if (!location) {
    return "/locations";
  }

  const currentSlug = slugifyLocation(
    location.slug ||
      location.name ||
      ""
  );

  if (!currentSlug) {
    return "/locations";
  }

  const rootSlug = slugifyLocation(
    root?.slug ||
      root?.name ||
      ""
  );

  const preposition =
    getLocationPreposition(location);

  // Child location
  if (
    rootSlug &&
    rootSlug !== currentSlug
  ) {
    return `/locations/properties-${preposition}-${currentSlug}-${rootSlug}`;
  }

  // Root location
  return `/locations/properties-${preposition}-${currentSlug}`;
};

// =========================================================
// NAVBAR MOBILE
// =========================================================

export default function NavbarMobile({
  onConsultationClick,
  navigationData = null,
}) {
  const router = useRouter();

  // =======================================================
  // UI STATE
  // =======================================================

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  const [mobileDropdown, setMobileDropdown] =
    useState(null);

    // Shared navigation data from HomePageClient.
const navData =
  navigationData?.data || navigationData || {};

const locations = Array.isArray(navData.locations)
  ? navData.locations
  : [];

const locationTree = Array.isArray(navData.locationTree)
  ? navData.locationTree
  : [];

const developers = Array.isArray(navData.developers)
  ? navData.developers
  : [];

const propertyTypes = Array.isArray(navData.propertyTypes)
  ? navData.propertyTypes
  : [];

  const [showLocationModal, setShowLocationModal] =
    useState(false);

  const [locationSearch, setLocationSearch] =
    useState("");

  const [showDeveloperModal, setShowDeveloperModal] =
    useState(false);

  const [developerSearch, setDeveloperSearch] =
    useState("");

  // =========================================================
  // MOBILE ITEMS
  // =========================================================

  const mobileItems =
    navItems.map((item) => {
      let items =
        item.items || [];

      if (
        item.key === "properties"
      ) {
        items = propertyTypes;
      }

      if (
        item.key === "locations"
      ) {
        items = [
          ...locations.slice(0, 5),
          "View All Locations →",
        ];
      }

      if (
        item.key === "developers"
      ) {
        items = [
          ...developers
            .slice(0, 5)
            .map(
              (developer) =>
                developer.name
            ),
          "View All Developers →",
        ];
      }

      return {
        ...item,
        items,
      };
    });

  // =========================================================
  // CLOSE MOBILE MENU
  // =========================================================

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setMobileDropdown(null);
  };

  // =========================================================
  // MOBILE NAVIGATION
  // =========================================================

  const handleMobileNavigation = (
    item,
    sub
  ) => {
    // =======================================================
    // PROPERTIES
    // =======================================================

    if (
      item.key === "properties"
    ) {
      closeMobileMenu();

      router.push(
        `/properties?propertyType=${encodeURIComponent(
          sub
        )}`
      );

      return;
    }

    // =======================================================
    // LOCATIONS
    // =======================================================

    if (
      item.key === "locations"
    ) {
      // View All
      if (
        sub ===
        "View All Locations →"
      ) {
        closeMobileMenu();

        setLocationSearch("");

        setShowLocationModal(
          true
        );

        return;
      }

      // Find location
      const locationData =
        findLocationInTree(
          locationTree,
          sub
        );

      closeMobileMenu();

      if (locationData) {
        router.push(
          getPublicLocationUrl(
            locationData.location,
            locationData.root
          )
        );
      } else {
        router.push(
          `/properties?location=${encodeURIComponent(
            sub
          )}`
        );
      }

      return;
    }

    // =======================================================
    // DEVELOPERS
    // =======================================================

    if (
      item.key === "developers"
    ) {
      // View All
      if (
        sub ===
        "View All Developers →"
      ) {
        closeMobileMenu();

        setDeveloperSearch("");

        setShowDeveloperModal(
          true
        );

        return;
      }

      const developer =
        developers.find(
          (item) =>
            item.name === sub
        );

      closeMobileMenu();

      if (developer?.slug) {
        router.push(
          getDeveloperProjectUrl(
            developer.slug
          )
        );
      }

      return;
    }

    // =======================================================
    // KNOWLEDGE CENTRE
    // =======================================================

    if (
      item.key === "knowledge"
    ) {
      closeMobileMenu();

      router.push(
        "/knowledge"
      );

      return;
    }

    // =======================================================
    // PROPERTY INSIGHTS
    // =======================================================

    if (
      item.key === "insights"
    ) {
      closeMobileMenu();

      router.push(
        "/insights"
      );

      return;
    }

    // =======================================================
    // TOOLS
    // =======================================================

    if (
      item.key === "tools"
    ) {
      const routes = {
        "ROI Calculator":
          "/tools/roi-calculator",

        "Area Converter":
          "/tools/area-converter",
      };

      const route =
        routes[sub];

      if (route) {
        closeMobileMenu();

        router.push(route);
      }

      return;
    }
  };

  // =========================================================
  // MOBILE MAIN ITEM CLICK
  // =========================================================



  // =========================================================
  // RENDER
  // =========================================================

  return (
    <>
      {/* =====================================================
          MOBILE NAVBAR
      ===================================================== */}

      <header
        className="
          fixed
          top-0
          left-0
          w-full
          z-[999]
          xl:hidden
          bg-[#071b16]/95
          backdrop-blur-xl
          border-b
          border-white/10
        "
      >
        <div className="w-full px-4">
          <div
            className="
              h-[68px]
              flex
              items-center
              justify-between
            "
          >

            {/* =================================================
                LOGO
            ================================================= */}

            <Link
              href="/"
              onClick={closeMobileMenu}
              aria-label="Property Bouquet"
              className="flex items-center shrink-0 select-none"
            >
              {/* ORIGINAL LOGO ICON */}

              <div
                className="
                  relative
                  w-[27px]
                  h-[33px]
                  sm:w-[30px]
                  sm:h-[36px]
                  xl:w-[35px]
                  xl:h-[42px]
                  shrink-0
                "
              >
                <Image
                  src="/logo.webp"
                  alt=""
                  fill
                  priority
                  sizes="(min-width: 1280px) 49px, (min-width: 640px) 42px, 38px"
                  className="object-contain scale-[1.4]"
                />
              </div>

              {/* VERTICAL SEPARATOR */}

              <div
                aria-hidden="true"
                className="
                  ml-[5px]
                  mr-[9px]
                  sm:ml-[6px]
                  sm:mr-[10px]
                  xl:ml-[7px]
                  xl:mr-[11px]
                  w-[1.5px]
                  h-[26px]
                  sm:h-[28px]
                  xl:h-[35px]
                  shrink-0
                "
                style={{
                  background:
                    "linear-gradient(180deg, #C6A343 0%, #315B26 100%)",
                }}
              />

              {/* BRAND TYPOGRAPHY */}

              <div
                className={`
                  ${logoFont.className}
                  flex
                  flex-col
                  justify-center
                  select-none
                  whitespace-nowrap
                  text-white
                `}
              >
                <span
                  className="
                    text-[16px]
                    sm:text-[17px]
                    xl:text-[20px]
                    font-bold
                    leading-[0.98]
                    tracking-[-0.015em]
                  "
                >
                  Property
                </span>

                <span
                  className="
                    text-[16px]
                    sm:text-[17px]
                    xl:text-[20px]
                    font-normal
                    leading-[0.98]
                    tracking-[-0.045em]
                  "
                >
                  Bouquet
                </span>
              </div>
            </Link>

            {/* =================================================
                HAMBURGER
            ================================================= */}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(
                  !mobileMenuOpen
                );

                setMobileDropdown(
                  null
                );
              }}
              className="
                w-[42px]
                h-[42px]
                rounded-full
                border
                border-[#c89d58]/40
                bg-black/30
                backdrop-blur-xl
                flex
                items-center
                justify-center
                text-[#d9b061]
                active:scale-95
                transition-all
                duration-300
              "
              aria-label="Toggle mobile menu"
              aria-expanded={
                mobileMenuOpen
              }
            >
              {mobileMenuOpen ? (
                <X size={19} />
              ) : (
                <Menu size={19} />
              )}
            </button>

          </div>
        </div>
      </header>

      {/* =====================================================
          MOBILE MENU
      ===================================================== */}

      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* =================================================
                BACKDROP
            ================================================= */}

            <motion.div
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              exit={{
                opacity: 0,
              }}
              onClick={
                closeMobileMenu
              }
              className="
                fixed
                inset-0
                bg-black/70
                backdrop-blur-md
                z-[998]
                xl:hidden
              "
            />

            {/* =================================================
                DRAWER
            ================================================= */}

            <motion.div
              initial={{
                x: "100%",
              }}
              animate={{
                x: 0,
              }}
              exit={{
                x: "100%",
              }}
              transition={{
                type: "spring",
                damping: 28,
                stiffness: 250,
              }}
              className="
                fixed
                top-0
                right-0
                h-[100dvh]
                w-[90%]
                max-w-[380px]
                bg-[#071b16]
                border-l
                border-[#c89d58]/15
                z-[999]
                overflow-y-auto
                overscroll-contain
                xl:hidden
              "
            >

              {/* =================================================
                  GOLD TOP ACCENT
              ================================================= */}

              <div
                className="
                  absolute
                  top-0
                  left-0
                  right-0
                  h-[2px]
                  bg-gradient-to-r
                  from-transparent
                  via-[#c89d58]
                  to-transparent
                  z-40
                "
              />

              {/* =================================================
                  DRAWER HEADER
              ================================================= */}

              <div
                className="
                  sticky
                  top-0
                  z-30
                  bg-[#071b16]/95
                  backdrop-blur-xl
                  border-b
                  border-white/10
                  px-5
                  py-4
                  flex
                  items-center
                  justify-between
                "
              >

                <Link
                  href="/"
                  onClick={closeMobileMenu}
                  aria-label="Property Bouquet"
                  className="flex items-center shrink-0 select-none"
                >
                  {/* ORIGINAL LOGO ICON */}

                  <div
                    className="
                      relative
                      w-[27px]
                      h-[33px]
                      sm:w-[30px]
                      sm:h-[36px]
                      xl:w-[35px]
                      xl:h-[42px]
                      shrink-0
                    "
                  >
                    <Image
                      src="/logo.webp"
                      alt=""
                      fill
                      priority
                      sizes="(min-width: 1280px) 49px, (min-width: 640px) 42px, 38px"
                      className="object-contain scale-[1.4]"
                    />
                  </div>

                  {/* VERTICAL SEPARATOR */}

                  <div
                    aria-hidden="true"
                    className="
                      ml-[5px]
                      mr-[9px]
                      sm:ml-[6px]
                      sm:mr-[10px]
                      xl:ml-[7px]
                      xl:mr-[11px]
                      w-[1.5px]
                      h-[26px]
                      sm:h-[28px]
                      xl:h-[35px]
                      shrink-0
                    "
                    style={{
                      background:
                        "linear-gradient(180deg, #C6A343 0%, #315B26 100%)",
                    }}
                  />

                  {/* BRAND TYPOGRAPHY */}

                  <div
                    className={`
                      ${logoFont.className}
                      flex
                      flex-col
                      justify-center
                      select-none
                      whitespace-nowrap
                      text-white
                    `}
                  >
                    <span
                      className="
                        text-[16px]
                        sm:text-[17px]
                        xl:text-[20px]
                        font-bold
                        leading-[0.98]
                        tracking-[-0.015em]
                      "
                    >
                      Property
                    </span>

                    <span
                      className="
                        text-[16px]
                        sm:text-[17px]
                        xl:text-[20px]
                        font-normal
                        leading-[0.98]
                        tracking-[-0.045em]
                      "
                    >
                      Bouquet
                    </span>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={
                    closeMobileMenu
                  }
                  className="
                    w-10
                    h-10
                    rounded-full
                    border
                    border-white/10
                    bg-white/[0.04]
                    text-white/80
                    flex
                    items-center
                    justify-center
                    active:scale-95
                    transition
                  "
                  aria-label="Close menu"
                >
                  <X size={18} />
                </button>

              </div>

              {/* =================================================
                  NAV ITEMS
              ================================================= */}

              <div className="px-4 py-2">

                {mobileItems.map(
                  (item) => {
                    const hasDropdown =
                      item.items &&
                      item.items.length >
                        0;

                    const isOpen =
                      mobileDropdown ===
                      item.title;

                    return (
                      <div
                        key={
                          item.title
                        }
                        className="
                          border-b
                          border-white/[0.08]
                        "
                      >

                        {/* =======================================
                            MAIN ITEM
                        ======================================= */}

                        <div className="flex items-center gap-2">
                          <Link
                            href={item.href || "/"}
                            onClick={closeMobileMenu}
                            className="flex-1 min-w-0 py-5 text-left text-white font-medium text-[14px]"
                          >
                            {item.title}
                          </Link>
                          {hasDropdown && (
                            <button
                              type="button"
                              aria-label={`${isOpen ? "Collapse" : "Expand"} ${item.title} submenu`}
                              aria-expanded={isOpen}
                              onClick={() => setMobileDropdown((current) => current === item.title ? null : item.title)}
                              className="w-11 h-11 shrink-0 flex items-center justify-center rounded-full text-white/70 hover:text-[#d6aa53] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d6aa53]"
                            >
                              <span className="w-7 h-7 rounded-full border border-white/10 bg-white/[0.04] flex items-center justify-center">
                                <ChevronDown size={15} className={`transition-transform duration-300 ${isOpen ? "rotate-180 text-[#d6aa53]" : ""}`} />
                              </span>
                            </button>
                          )}
                        </div>

                        {/* =======================================
                            SUBMENU
                        ======================================= */}

                        <AnimatePresence>
                          {hasDropdown &&
                            isOpen && (
                              <motion.div
                                initial={{
                                  height: 0,
                                  opacity: 0,
                                }}
                                animate={{
                                  height:
                                    "auto",
                                  opacity: 1,
                                }}
                                exit={{
                                  height: 0,
                                  opacity: 0,
                                }}
                                transition={{
                                  duration: 0.22,
                                  ease: [
                                    0.22,
                                    1,
                                    0.36,
                                    1,
                                  ],
                                }}
                                className="
                                  overflow-hidden
                                  pb-3
                                "
                              >

                                <div
                                  className="
                                    ml-1
                                    rounded-2xl
                                    border
                                    border-[#c89d58]/10
                                    bg-black/10
                                    p-1.5
                                  "
                                >

                                  {item.items.map(
                                    (sub) => (
                                      <button
                                        key={
                                          sub
                                        }
                                        type="button"
                                        onClick={() =>
                                          handleMobileNavigation(
                                            item,
                                            sub
                                          )
                                        }
                                        className="
                                          block
                                          w-full
                                          text-left
                                          px-4
                                          py-3
                                          rounded-xl
                                          text-white/65
                                          hover:bg-white/[0.05]
                                          hover:text-[#d6aa53]
                                          active:bg-white/[0.07]
                                          transition-all
                                          duration-200
                                          text-[13px]
                                        "
                                      >
                                        {sub}
                                      </button>
                                    )
                                  )}

                                </div>

                              </motion.div>
                            )}
                        </AnimatePresence>

                      </div>
                    );
                  }
                )}

                {/* =================================================
                    CONSULTATION BUTTON
                ================================================= */}

                <button
                  type="button"
                  onClick={() => {
                    closeMobileMenu();

                    if (
                      typeof onConsultationClick ===
                      "function"
                    ) {
                      onConsultationClick();
                    }
                  }}
                  className="
                    w-full
                    mt-6
                    h-[52px]
                    rounded-[15px]
                    bg-gradient-to-b
                    from-[#d9b061]
                    to-[#b8862e]
                    text-black
                    shadow-[0_10px_35px_rgba(0,0,0,0.3)]
                    active:scale-[0.98]
                    transition-all
                    duration-300
                    flex
                    items-center
                    justify-center
                    gap-2
                  "
                >

                  <Phone
                    size={17}
                    strokeWidth={2.4}
                  />

                  <span
                    className="
                      font-bold
                      text-[14px]
                      tracking-[0.04em]
                    "
                  >
                    +91 9090 106 101
                  </span>

                </button>

                {/* =================================================
                    AUTH BUTTONS
                ================================================= */}

                <div className="space-y-3 mt-5 mb-8">

                  <div className="grid grid-cols-2 gap-3">

                    <Link
                      href="/auth"
                      onClick={
                        closeMobileMenu
                      }
                      className="
                        h-[48px]
                        rounded-[14px]
                        border
                        border-white/10
                        bg-white/[0.02]
                        flex
                        items-center
                        justify-center
                        text-white/80
                        text-[13px]
                        font-medium
                        hover:border-[#c89d58]/30
                        hover:text-[#d9b061]
                        transition
                      "
                    >
                      Login
                    </Link>

                    <Link
                      href="/auth"
                      onClick={
                        closeMobileMenu
                      }
                      className="
                        h-[48px]
                        rounded-[14px]
                        bg-white
                        text-black
                        font-semibold
                        text-[13px]
                        flex
                        items-center
                        justify-center
                        hover:bg-[#f7f3ee]
                        transition
                      "
                    >
                      Sign Up
                    </Link>

                  </div>

                  <Link
                    href="/contact"
                    onClick={
                      closeMobileMenu
                    }
                    className="
                      h-[48px]
                      rounded-[14px]
                      border
                      border-white/10
                      bg-white/[0.02]
                      flex
                      items-center
                      justify-center
                      text-white/80
                      text-[13px]
                      font-medium
                      hover:border-[#c89d58]/30
                      hover:text-[#d9b061]
                      transition
                    "
                  >
                    Contact Us
                  </Link>

                </div>

              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* =====================================================
          DEVELOPER MODAL
      ===================================================== */}

      <AnimatePresence>
        {showDeveloperModal && (
          <motion.div
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            className="
              fixed
              inset-0
              z-[999999]
              bg-black/50
              backdrop-blur-[6px]
              flex
              items-start
              justify-center
              pt-[90px]
              pb-6
              px-4
              xl:hidden
            "
            onClick={() =>
              setShowDeveloperModal(
                false
              )
            }
          >

            <motion.div
              initial={{
                opacity: 0,
                scale: 0.96,
                y: 20,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                scale: 0.96,
                y: 20,
              }}
              transition={{
                duration: 0.25,
              }}
              onClick={(e) =>
                e.stopPropagation()
              }
              className="
                relative
                w-full
                max-w-[540px]
                max-h-[calc(100dvh-110px)]
                rounded-[26px]
                border
                border-[#c89d58]/15
                bg-[#071b16]
                shadow-[0_40px_120px_rgba(0,0,0,0.65)]
                overflow-hidden
              "
            >

              {/* TOP LINE */}

              <div
                className="
                  h-[2px]
                  bg-gradient-to-r
                  from-transparent
                  via-[#c89d58]
                  to-transparent
                "
              />

              {/* HEADER */}

              <div
                className="
                  px-5
                  py-4
                  border-b
                  border-white/10
                "
              >

                <div className="flex items-start justify-between">

                  <div>

                    <p
                      className="
                        text-[#c89d58]
                        text-[9px]
                        uppercase
                        tracking-[3px]
                        mb-1.5
                      "
                    >
                      Developer Directory
                    </p>

                    <h3
                      className="
                        text-white
                        text-[20px]
                        font-semibold
                      "
                    >
                      Select Developer
                    </h3>

                    <p
                      className="
                        text-white/40
                        text-[12px]
                        mt-1.5
                      "
                    >
                      Browse all developer partners
                    </p>

                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setShowDeveloperModal(
                        false
                      )
                    }
                    className="
                      w-9
                      h-9
                      rounded-full
                      bg-white/5
                      hover:bg-white/10
                      text-white/60
                      flex
                      items-center
                      justify-center
                      transition
                    "
                  >
                    <X size={17} />
                  </button>

                </div>

              </div>

              {/* SEARCH */}

              <div
                className="
                  px-5
                  py-4
                  border-b
                  border-white/10
                  bg-[#071b16]
                "
              >

                <input
                  value={
                    developerSearch
                  }
                  onChange={(e) =>
                    setDeveloperSearch(
                      e.target.value
                    )
                  }
                  placeholder="Search developer..."
                  className="
                    w-full
                    h-[48px]
                    rounded-[15px]
                    bg-white/[0.04]
                    border
                    border-white/10
                    px-4
                    text-[13px]
                    text-white
                    placeholder:text-white/30
                    outline-none
                    focus:border-[#c89d58]/40
                    transition-all
                  "
                />

              </div>

              {/* LIST */}

              <div
                className="
                  max-h-[55dvh]
                  overflow-y-auto
                  overscroll-contain
                "
              >

                {developers
                  .filter(
                    (developer) =>
                      developer.name
                        .toLowerCase()
                        .includes(
                          developerSearch.toLowerCase()
                        )
                  )
                  .map(
                    (developer) => (
                      <button
                        key={
                          developer.name
                        }
                        type="button"
                        onClick={() => {
                          setShowDeveloperModal(
                            false
                          );

                          if (
                            developer?.slug
                          ) {
                            router.push(
                              getDeveloperProjectUrl(
                                developer.slug
                              )
                            );
                          }
                        }}
                        className="
                          w-full
                          px-5
                          py-3.5
                          flex
                          items-center
                          gap-3
                          border-b
                          border-white/[0.04]
                          hover:bg-white/[0.03]
                          transition-all
                          text-left
                          group
                        "
                      >

                        <img
                          src={
                            developer.logo
                          }
                          alt={
                            developer.name
                          }
                          onError={(e) => {
                            e.currentTarget.src =
                              "/placeholder.jpg";
                          }}
                          className="
                            w-11
                            h-11
                            rounded-xl
                            object-cover
                            border
                            border-white/10
                            bg-white/5
                            shrink-0
                          "
                        />

                        <div className="flex-1 min-w-0">

                          <p
                            className="
                              text-white
                              text-[14px]
                              font-medium
                              group-hover:text-[#c89d58]
                              transition-colors
                              truncate
                            "
                          >
                            {
                              developer.name
                            }
                          </p>

                          <p
                            className="
                              text-white/35
                              text-[11px]
                              mt-0.5
                            "
                          >
                            Developer Partner
                          </p>

                        </div>

                        <span
                          className="
                            text-[#c89d58]/60
                            text-[16px]
                          "
                        >
                          →
                        </span>

                      </button>
                    )
                  )}

                {developers.filter(
                  (developer) =>
                    developer.name
                      .toLowerCase()
                      .includes(
                        developerSearch.toLowerCase()
                      )
                ).length === 0 && (
                  <div className="py-14 text-center">
                    <p className="text-white/40 text-[13px]">
                      No developers found
                    </p>
                  </div>
                )}

              </div>

            </motion.div>
          </motion.div>
        )}

        {/* =====================================================
            LOCATION MODAL
        ===================================================== */}

        {showLocationModal && (
          <motion.div
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            className="
              fixed
              inset-0
              z-[999999]
              bg-black/50
              backdrop-blur-[6px]
              flex
              items-start
              justify-center
              pt-[90px]
              pb-6
              px-4
              xl:hidden
            "
            onClick={() =>
              setShowLocationModal(
                false
              )
            }
          >

            <motion.div
              initial={{
                opacity: 0,
                scale: 0.96,
                y: 20,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                scale: 0.96,
                y: 20,
              }}
              transition={{
                duration: 0.25,
              }}
              onClick={(e) =>
                e.stopPropagation()
              }
              className="
                relative
                w-full
                max-w-[540px]
                max-h-[calc(100dvh-110px)]
                rounded-[26px]
                border
                border-[#c89d58]/15
                bg-[#071b16]
                shadow-[0_40px_120px_rgba(0,0,0,0.65)]
                overflow-hidden
              "
            >

              {/* TOP LINE */}

              <div
                className="
                  h-[2px]
                  bg-gradient-to-r
                  from-transparent
                  via-[#c89d58]
                  to-transparent
                "
              />

              {/* HEADER */}

              <div
                className="
                  px-5
                  py-4
                  border-b
                  border-white/10
                "
              >

                <div className="flex items-start justify-between">

                  <div>

                    <p
                      className="
                        text-[#c89d58]
                        text-[9px]
                        uppercase
                        tracking-[3px]
                        mb-1.5
                      "
                    >
                      Location Directory
                    </p>

                    <h3
                      className="
                        text-white
                        text-[20px]
                        font-semibold
                      "
                    >
                      Select Location
                    </h3>

                    <p
                      className="
                        text-white/40
                        text-[12px]
                        mt-1.5
                      "
                    >
                      Browse all available locations
                    </p>

                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setShowLocationModal(
                        false
                      )
                    }
                    className="
                      w-9
                      h-9
                      rounded-full
                      bg-white/5
                      hover:bg-white/10
                      text-white/60
                      flex
                      items-center
                      justify-center
                      transition
                    "
                  >
                    <X size={17} />
                  </button>

                </div>

              </div>

              {/* SEARCH */}

              <div
                className="
                  p-4
                  border-b
                  border-white/10
                "
              >

                <input
                  value={
                    locationSearch
                  }
                  onChange={(e) =>
                    setLocationSearch(
                      e.target.value
                    )
                  }
                  placeholder="Search location..."
                  className="
                    w-full
                    h-[48px]
                    rounded-[15px]
                    bg-white/[0.04]
                    border
                    border-white/10
                    px-4
                    text-[13px]
                    text-white
                    placeholder:text-white/30
                    outline-none
                    focus:border-[#c89d58]/40
                    transition-all
                  "
                />

              </div>

              {/* LIST */}

              <div
                className="
                  max-h-[55dvh]
                  overflow-y-auto
                  overscroll-contain
                "
              >

                {locations
                  .filter(
                    (location) =>
                      location
                        .toLowerCase()
                        .includes(
                          locationSearch.toLowerCase()
                        )
                  )
                  .map(
                    (location) => (
                      <button
                        key={
                          location
                        }
                        type="button"
                        onClick={() => {
                          setShowLocationModal(
                            false
                          );

                          const locationData =
                            findLocationInTree(
                              locationTree,
                              location
                            );

                          if (
                            locationData
                          ) {
                            router.push(
                              getPublicLocationUrl(
                                locationData.location,
                                locationData.root
                              )
                            );
                          } else {
                            router.push(
                              `/properties?location=${encodeURIComponent(
                                location
                              )}`
                            );
                          }
                        }}
                        className="
                          w-full
                          px-5
                          py-3.5
                          flex
                          items-center
                          justify-between
                          border-b
                          border-white/[0.04]
                          hover:bg-white/[0.03]
                          active:bg-white/[0.05]
                          transition-all
                          text-left
                        "
                      >

                        <span
                          className="
                            text-white/80
                            text-[13px]
                          "
                        >
                          {location}
                        </span>

                        <span
                          className="
                            text-[#c89d58]
                            text-[16px]
                          "
                        >
                          →
                        </span>

                      </button>
                    )
                  )}

                {locations.filter(
                  (location) =>
                    location
                      .toLowerCase()
                      .includes(
                        locationSearch.toLowerCase()
                      )
                ).length === 0 && (
                  <div className="py-14 text-center">
                    <p className="text-white/40 text-[13px]">
                      No locations found
                    </p>
                  </div>
                )}

              </div>

            </motion.div>

          </motion.div>
        )}

      </AnimatePresence>
    </>
  );
}