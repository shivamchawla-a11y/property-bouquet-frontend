"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, Layers, MapPin, House, Lightbulb } from "lucide-react";
import SearchPanel from "./SearchPanel";

// Keep these destinations aligned with your existing property filters.
const INSIGHTS_URL = "/insights";
const KNOWLEDGE_URL = "/knowledge";
const PICKS = [
  { label: "Apartments", type: "apartments", aliases: ["apartments", "apartment"], Icon: Building2, x: 54, y: 28 },
  { label: "Builder Floors", type: "builder floors", aliases: ["builder floors", "builder floor", "independent floors", "independent floor"], Icon: Layers, x: 28, y: 42 },
  { label: "Plots", type: "plots", aliases: ["plots", "plot", "residential plots", "residential plot"], Icon: MapPin, x: 78, y: 42 },
  { label: "Villas", type: "villas", aliases: ["villas", "villa"], Icon: House, x: 54, y: 59 },
];

const normalizeType = (value) => String(value || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");

function getPropertyHref(pick, propertyTypes) {
  if (pick.type === "apartments") return "/properties?propertyType=apartments";
  const matched = pick.aliases.map(normalizeType)
    .map((alias) => propertyTypes.find((type) => normalizeType(type) === alias))
    .find(Boolean);
  return `/properties?propertyType=${encodeURIComponent(matched || pick.type)}`;
}

export default function HeroSection() {
  const [propertyTypes, setPropertyTypes] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    async function loadPropertyTypes() {
      try {
        const response = await fetch("/api/navigation/home", { signal: controller.signal });
        if (!response.ok) return;
        const result = await response.json();
        if (result?.success && Array.isArray(result?.data?.propertyTypes) && !controller.signal.aborted) {
          setPropertyTypes(result.data.propertyTypes.filter((type) => typeof type === "string" && type.trim()));
        }
      } catch (error) {
        if (error?.name !== "AbortError") console.error("Hero navigation error:", error);
      }
    }
    loadPropertyTypes();
    return () => controller.abort();
  }, []);

  return (
    <section
      className="relative z-[10] grid overflow-visible bg-transparent text-[#17342d]"
      style={{
        gridTemplateColumns: "minmax(0, 1fr)",
        gridTemplateRows: "auto 1fr 1fr auto",
      }}
    >
      {/* One continuous hero background spanning the hero and the upper half
          of the search panel. The two equal grid rows follow the panel height
          automatically; the lower half inherits the homepage background. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[#fbefe1] bg-[radial-gradient(ellipse_at_75%_0%,#f0e8df_0%,transparent_65%),linear-gradient(115deg,#fbefe1,#fff8ed_55%,#f5e6d4)]"
        style={{ gridArea: "1 / 1 / 3 / 2" }}
      />

      {/* Transfer the existing negative overlap to the bottom of the hero
          so neither the artwork nor the search panel moves. */}
      <div
        className="relative isolate -mb-[42px] min-w-0 overflow-hidden sm:-mb-[46px] lg:-mb-[50px]"
        style={{ gridArea: "1 / 1 / 2 / 2" }}
      >
        <div className="relative mx-auto flex w-full max-w-[1800px] flex-col items-center px-5 pb-[54px] pt-[90px] sm:px-8 md:min-h-[clamp(470px,44vw,680px)] md:flex-row md:px-[5.2%] md:pb-[65px] md:pt-[80px]">
          <div className="relative z-20 w-full text-center md:w-[48%] md:text-left">
            <h1 className="text-[clamp(28px,4vw,64px)] font-normal leading-[1.1] tracking-[-0.045em] text-[#103e2d]">
              A Bouquet of
              <span className="mt-1 block font-bold text-[0.91em]">Real Estate Possibilities</span>
            </h1>
            <div aria-hidden="true" className="mx-auto mt-4 h-[3px] w-[clamp(100px,15vw,220px)] rounded-full bg-gradient-to-r from-[#b58a25] via-[#d3ad54] to-transparent md:mx-0" />
            <p className="mx-auto mt-5 max-w-[590px] text-[clamp(15px,1.65vw,25px)] leading-[1.5] font-normal text-[#234638] md:mx-0">
              Expert insights, market knowledge and curated opportunities — all in one place.
            </p>
            <Link href={INSIGHTS_URL} className="group mt-7 inline-flex min-h-[46px] items-center justify-center gap-4 rounded-full border-[1.5px] border-[#174c38] px-6 py-3 text-[clamp(14px,1.35vw,20px)] font-semibold text-[#103e2d] transition-colors hover:bg-[#103e2d] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b48b27]">
              Explore Insights <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
            </Link>
          </div>
          {/* Cropped artwork and links use exactly the same aspect ratio. */}
          <div className="relative mt-5 aspect-[1008/915] w-full max-w-[560px] md:absolute md:bottom-[36px] md:right-[2.5%] md:mt-0 md:w-[min(53%,calc(clamp(470px,44vw,680px)*1.1016-110px))] md:max-w-none">
            <Image src="/images/bouquet-refined.webp" alt="A bouquet featuring apartments, builder floors, plots and villas" fill priority sizes="(max-width: 767px) 95vw, 53vw" className="object-contain [mask-image:linear-gradient(to_right,transparent,black_7%,black_96%,transparent)]" />
            {PICKS.map((pick) => {
              const { label, Icon, x, y } = pick;
              const href = getPropertyHref(pick, propertyTypes);
              return (
              <Link key={label} href={href} style={{ left: `${x}%`, top: `${y}%` }} className="absolute z-10 inline-flex min-h-[32px] -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-1 whitespace-nowrap rounded-full px-1.5 py-1 text-[clamp(10px,1.15vw,19px)] font-semibold tracking-[-0.025em] text-[#103e2d] transition-colors hover:bg-[#fff8e8]/90 hover:text-[#98701b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174c38]">
                <Icon className="h-[1.25em] w-[1.25em] shrink-0" aria-hidden="true" />{label}
              </Link>
              );
            })}
            <Link href={KNOWLEDGE_URL} style={{ left: "71%", top: "88%" }} className="absolute z-10 flex w-[17%] -translate-x-1/2 -translate-y-1/2 rotate-[12deg] items-center gap-1 text-[clamp(8px,0.85vw,13px)] font-semibold leading-tight text-[#17342d] hover:underline focus-visible:ring-2 focus-visible:ring-[#174c38]">
              <Lightbulb className="h-[1.2em] w-[1.2em] shrink-0" aria-hidden="true" /> Real Estate Knowledge &amp; Insights
            </Link>
          </div>
        </div>
      </div>

      {/* ================================================
          SEARCH PANEL
      ================================================= */}

      <div
        className="relative z-30 mx-auto w-full min-w-0 max-w-[1060px] px-4 sm:px-6 lg:px-8 xl:px-10"
        style={{ gridArea: "2 / 1 / 4 / 2" }}
      >

        <div
          className="
            rounded-[16px]
            border border-[#e7decd]
            bg-[#fffefa]
            p-[4px]
            shadow-[0_10px_28px_rgba(24,46,36,0.12)]
            sm:rounded-[18px]
            sm:p-[5px]
          "
        >

          <div className="rounded-[12px] sm:rounded-[14px]">
            <SearchPanel />
          </div>

        </div>

      </div>

      {/* SPACING */}

      <div
        className="h-3 sm:h-4 lg:h-5"
        style={{ gridArea: "4 / 1 / 5 / 2" }}
      />

    </section>
  );
}
