
import HomePageClient from "./HomePageClient";
import { siteSchema } from "@/lib/schema/siteSchema";

// ======================================================
// ISR CONFIGURATION
// ======================================================

export const revalidate = 300;

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://propertybouquet.com"
).replace(/\/+$/, "");

const REVALIDATE_SECONDS = 300;

// ======================================================
// FEATURED PROPERTIES - SERVER SIDE
// ======================================================

async function getInitialFeaturedProperties() {
  try {
    const response = await fetch(
      `${SITE_URL}/api/properties/featured`,
      {
        next: {
          revalidate: REVALIDATE_SECONDS,
        },
      }
    );

    if (!response.ok) {
      console.error(
        "Featured properties server request failed:",
        response.status
      );

      return [];
    }

    const result = await response.json();

    if (result?.success === false) {
      return [];
    }

    const list = Array.isArray(result?.data)
      ? result.data
      : Array.isArray(result?.properties)
        ? result.properties
        : Array.isArray(result)
          ? result
          : [];

    return list.filter(
      (property) =>
        property &&
        typeof property === "object" &&
        typeof property.slug === "string" &&
        property.slug.trim() !== ""
    );
  } catch (error) {
    console.error(
      "Could not load initial featured properties:",
      error
    );

    return [];
  }
}

// ======================================================
// NAVIGATION DATA - SERVER SIDE
// ======================================================

async function getInitialNavigationData() {
  try {
    const response = await fetch(
      `${SITE_URL}/api/navigation/home`,
      {
        next: {
          revalidate: REVALIDATE_SECONDS,
        },
      }
    );

    if (!response.ok) {
      console.error(
        "Navigation server request failed:",
        response.status
      );

      return null;
    }

    const result = await response.json();

    if (
      !result?.success ||
      !result?.data ||
      typeof result.data !== "object"
    ) {
      return null;
    }

    return result.data;
  } catch (error) {
    console.error(
      "Could not load initial navigation data:",
      error
    );

    return null;
  }
}

// ======================================================
// HOMEPAGE - SERVER COMPONENT
// ======================================================

export default async function HomePage() {
  // Fetch both datasets simultaneously.
  const [
    initialFeaturedProperties,
    initialNavigationData,
  ] = await Promise.all([
    getInitialFeaturedProperties(),
    getInitialNavigationData(),
  ]);

  return (
    <>
      {/* ==============================================
          WEBSITE STRUCTURED DATA
      ============================================== */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(siteSchema).replace(
            /</g,
            "\\u003c"
          ),
        }}
      />

      {/* ==============================================
          HOMEPAGE WITH SERVER-FETCHED DATA
      ============================================== */}

      <HomePageClient
        initialFeaturedProperties={initialFeaturedProperties}
        initialNavigationData={initialNavigationData}
      />
    </>
  );
}
