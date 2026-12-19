
"use client";

import KnowledgeSection from "../home/luxury/KnowledgeSection";
import NewsInsightSection from "../home/luxury/NewsInsightSection";
import AdvisorySection from "../home/luxury/AdvisorySection";
import ToolsSection from "./luxury/ToolsSection";

export default function LuxuryInsightsSection({
  onConsultationClick,
}) {
  return (
    <section className="bg-transparent">

      {/* Knowledge */}
      <div className="pt-10 pb-7 md:pt-12 md:pb-9">
        <KnowledgeSection />
      </div>

      {/* News */}
      <div className="py-7 md:py-9">
        <NewsInsightSection />
      </div>

      {/* Tools */}
      <ToolsSection />

      {/* Advisory */}
      <div className="bg-transparent pt-10 pb-12 md:pt-12 md:pb-16">
        <AdvisorySection
          onConsultationClick={onConsultationClick}
        />
      </div>

    </section>
  );
}
