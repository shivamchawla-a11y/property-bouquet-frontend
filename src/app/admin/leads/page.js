"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  Phone,
  MessageCircle,
  CheckCircle,
  Mail,
  BarChart3,
  X,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Search,
  SlidersHorizontal,
  CalendarDays,
  UserRound,
  ClipboardList,
  Download,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";

const STATUSES = ["New", "Interested", "Not Interested", "Visit", "Closed"];
const PAGE_SIZES = [10, 25, 50, 100];
const safeText = (value) => String(value ?? "").trim();

// Keep these labels aligned with the lead model and property enquiry forms.
const BUYER_TYPE_LABELS = Object.freeze({
  buyer: "Buyer / Investor",
  channel_partner: "Channel Partner",
});

const ENQUIRY_INTENT_LABELS = Object.freeze({
  auto: "Property Details",
  consultation: "Property Consultation",
  price: "Price Details",
  brochure: "Download Brochure",
  floorplan: "Floor Plans",
  masterplan: "Master Plan",
  visit: "Site Visit",
});

const CONSENT_METHOD_LABELS = Object.freeze({
  form_submission: "Form submission",
  checkbox: "Checkbox",
});

const UTM_FIELDS = [
  ["utm_source", "UTM Source"],
  ["utm_medium", "UTM Medium"],
  ["utm_campaign", "UTM Campaign"],
  ["utm_content", "UTM Content"],
  ["utm_term", "UTM Term"],
];

const getLabel = (labels, value) => {
  const key = safeText(value);
  return Object.prototype.hasOwnProperty.call(labels, key) ? labels[key] : key;
};

const getBuyerType = (lead) => getLabel(BUYER_TYPE_LABELS, lead.buyerType);
const getEnquiryIntent = (lead) => getLabel(ENQUIRY_INTENT_LABELS, lead.enquiryIntent);
const getConsentMethod = (lead) => getLabel(CONSENT_METHOD_LABELS, lead.consentMethod);
const getConsentStatus = (lead) =>
  lead.consent === true ? "Recorded" : lead.consent === false ? "Not given" : "Not recorded";

const getSource = (lead) => safeText(lead.source) || "Website";
const getPageUrl = (lead) => safeText(lead.pageUrl) || safeText(lead.propertyUrl);
const formatMetadataDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toLocaleString("en-IN") : "";
};

// Include current supported values and any historic values returned by the API.
const getMetadataOptions = (leads, field, labels) =>
  [...new Set([...Object.keys(labels), ...leads.map((lead) => safeText(lead[field])).filter(Boolean)])]
    .sort((a, b) => getLabel(labels, a).localeCompare(getLabel(labels, b)));

const getSourceStyle = (lead) =>
  getSource(lead) === "Property Auto Popup"
    ? "border-[#e7d8b6] bg-[#faf4e7] text-[#8b6825]"
    : "border-[#e4eae6] bg-[#f7f9f7] text-[#63736a]";

// Highlight enquiries received within the last 24 hours.
// This is based on createdAt, not the lead's sales status.
const RECENT_LEAD_WINDOW_MS = 24 * 60 * 60 * 1000;
const isRecentlyReceived = (dateValue) => {
  const timestamp = new Date(dateValue).getTime();
  const age = Date.now() - timestamp;
  return Number.isFinite(timestamp) && age >= 0 && age <= RECENT_LEAD_WINDOW_MS;
};

export default function LeadsPage() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [notice, setNotice] = useState(null);
  const [updatingLeadIds, setUpdatingLeadIds] = useState([]);

  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [propertyFilter, setPropertyFilter] = useState("All");
  const [leadTypeFilter, setLeadTypeFilter] = useState("All");
  const [sourceFilter, setSourceFilter] = useState("All");
  const [buyerTypeFilter, setBuyerTypeFilter] = useState("All");
  const [enquiryIntentFilter, setEnquiryIntentFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const [editingNoteId, setEditingNoteId] = useState(null);
  const [noteValue, setNoteValue] = useState("");
  const [roiModal, setRoiModal] = useState(null);
  const [detailsLeadId, setDetailsLeadId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const API = "/api";

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  useEffect(() => {
    fetchLeads();
    // Initial data load only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchLeads = async ({ silent = false } = {}) => {
    if (!silent) setRefreshing(true);

    try {
      const res = await fetch(`${API}/leads`, {
        headers: getHeaders(),
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data?.message || "Unable to load leads.");
      }

      setLeads(Array.isArray(data?.data) ? data.data : []);
      setFetchError("");
    } catch (err) {
      console.error("FETCH LEADS ERROR:", err);
      setFetchError(err?.message || "Unable to load leads. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };


  const updateLead = async (id, payload) => {
    const leadId = String(id);
    setUpdatingLeadIds((current) =>
      current.includes(leadId) ? current : [...current, leadId]
    );

    try {
      const res = await fetch(`${API}/leads/${id}`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data?.message || "Failed to update lead.");
      }

      // Refresh from the API so populated fields (agent and note history)
      // remain in the exact shape expected by the existing UI.
      await fetchLeads({ silent: true });
      setNotice({
        type: "success",
        message: data?.message || "Lead updated successfully.",
      });
      return true;
    } catch (err) {
      console.error("UPDATE LEAD ERROR:", err);
      setNotice({
        type: "error",
        message: err?.message || "Could not update this lead. Please try again.",
      });
      return false;
    } finally {
      setUpdatingLeadIds((current) => current.filter((item) => item !== leadId));
    }
  };

  const handleLeadratAction = async (lead, action) => {
    const leadId = String(lead._id);
    const isPush = action === "push-to-leadrat";
    const isUndo = action === "undo-rejection";
    const confirmation = isPush
      ? `Send ${lead.name || "this lead"} to Leadrat? This will submit the enquiry to your CRM.`
      : isUndo
        ? `Undo the rejection for ${lead.name || "this lead"}? The lead will return to Pending Review and will NOT be sent to Leadrat until you separately approve it.`
        : `Reject ${lead.name || "this lead"}? It will remain on the website and will not be sent to Leadrat.`;

    if (!window.confirm(confirmation)) return;

    setUpdatingLeadIds((current) =>
      current.includes(leadId) ? current : [...current, leadId]
    );

    try {
      const res = await fetch(`${API}/leads/${leadId}/${action}`, {
        method: "POST",
        headers: getHeaders(),
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || "Unable to update Leadrat status.");
      }

      await fetchLeads({ silent: true });
      setNotice({
        type: "success",
        message:
          data?.message ||
          (isPush
            ? "Lead sent to Leadrat."
            : isUndo
              ? "Rejection undone. Lead returned to Pending Review."
              : "Lead rejected."),
      });
    } catch (err) {
      console.error("LEADRAT ACTION ERROR:", err);
      await fetchLeads({ silent: true });
      setNotice({
        type: "error",
        message: err?.message || "Could not complete the Leadrat action.",
      });
    } finally {
      setUpdatingLeadIds((current) => current.filter((item) => item !== leadId));
    }
  };

  const getLeadratStatus = (lead) => lead.leadratSyncStatus || "Pending Review";

  const getLatestNote = (notes) => {
    if (Array.isArray(notes) && notes.length > 0) {
      return notes[notes.length - 1]?.text || "";
    }
    return "";
  };

  const getWhatsAppNumber = (phone) => {
    let digits = safeText(phone).replace(/\D/g, "");
    if (digits.startsWith("0")) digits = digits.replace(/^0+/, "");
    if (digits.length === 10) digits = `91${digits}`;
    return digits;
  };

  const formatReceived = (dateValue) => {
    if (!dateValue) return { relative: "—", exact: "Date unavailable" };
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return { relative: "—", exact: "Date unavailable" };
    return {
      relative: formatDistanceToNow(date, { addSuffix: true }),
      exact: date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  const total = leads.length;
  const newCount = leads.filter((lead) => (lead.status || "New") === "New").length;
  const interestedCount = leads.filter((lead) => lead.status === "Interested").length;
  const visitCount = leads.filter((lead) => lead.status === "Visit").length;
  const closedCount = leads.filter((lead) => lead.status === "Closed").length;

  const properties = useMemo(
    () => [...new Set(leads.map((lead) => safeText(lead.property)).filter(Boolean))].sort(),
    [leads]
  );
  const sources = useMemo(
    () => [...new Set(leads.map(getSource))].sort(),
    [leads]
  );
  const leadTypes = useMemo(
    () => [...new Set(leads.map((lead) => safeText(lead.leadType) || "General"))].sort(),
    [leads]
  );

  const buyerTypes = useMemo(
    () => getMetadataOptions(leads, "buyerType", BUYER_TYPE_LABELS),
    [leads]
  );
  const enquiryIntents = useMemo(
    () => getMetadataOptions(leads, "enquiryIntent", ENQUIRY_INTENT_LABELS),
    [leads]
  );
  const detailsLead = detailsLeadId === null
    ? null
    : leads.find((lead) => String(lead._id) === detailsLeadId) || null;

  const filteredLeads = useMemo(() => {
    const normalizedSearch = search.toLowerCase().trim();

    return leads
      .filter((lead) => {
        const searchMatch =
          !normalizedSearch ||
          [
            lead.name, lead.phone, lead.email, lead.property, getSource(lead),
            lead.leadType, getLeadratStatus(lead), getBuyerType(lead),
            lead.buyerType, getEnquiryIntent(lead), lead.enquiryIntent,
            getPageUrl(lead), lead.pagePath, lead.pageTitle,
            ...UTM_FIELDS.map(([key]) => lead[key]),
          ]
            .some((value) => safeText(value).toLowerCase().includes(normalizedSearch));

        const propertyMatch = propertyFilter === "All" || lead.property === propertyFilter;
        const statusMatch = statusFilter === "All" || (lead.status || "New") === statusFilter;
        const typeMatch = leadTypeFilter === "All" || (lead.leadType || "General") === leadTypeFilter;
        const sourceMatch = sourceFilter === "All" || getSource(lead) === sourceFilter;
        const buyerTypeMatch = buyerTypeFilter === "All" || safeText(lead.buyerType) === buyerTypeFilter;
        const enquiryIntentMatch = enquiryIntentFilter === "All" || safeText(lead.enquiryIntent) === enquiryIntentFilter;
        const createdDate = lead.createdAt ? new Date(lead.createdAt) : null;
        const validCreatedDate = createdDate && !Number.isNaN(createdDate.getTime());
        const startMatch = !startDate || (validCreatedDate && createdDate >= new Date(`${startDate}T00:00:00`));
        const endMatch = !endDate || (validCreatedDate && createdDate <= new Date(`${endDate}T23:59:59.999`));
        const crmStatus = getLeadratStatus(lead);
        const crmTabMatch =
          tab === "All" ||
          (tab === "Pending Review" && crmStatus === "Pending Review") ||
          (tab === "Sent" && crmStatus === "Sent") ||
          (tab === "Rejected" && crmStatus === "Rejected") ||
          (tab === "Failed" && ["Failed", "Needs Verification"].includes(crmStatus));

        return searchMatch && propertyMatch && statusMatch && typeMatch && sourceMatch &&
          buyerTypeMatch && enquiryIntentMatch && startMatch && endMatch && crmTabMatch;
      })
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }, [leads, search, propertyFilter, statusFilter, leadTypeFilter, sourceFilter, buyerTypeFilter, enquiryIntentFilter, startDate, endDate, tab]);

  const totalPages = Math.ceil(filteredLeads.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedLeads = filteredLeads.slice(startIndex, startIndex + itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, propertyFilter, statusFilter, leadTypeFilter, sourceFilter, buyerTypeFilter, enquiryIntentFilter, startDate, endDate, tab]);

  const activeAdvancedFilterCount = [
    propertyFilter !== "All",
    leadTypeFilter !== "All",
    sourceFilter !== "All",
    buyerTypeFilter !== "All",
    enquiryIntentFilter !== "All",
    Boolean(startDate),
    Boolean(endDate),
  ].filter(Boolean).length;

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setPropertyFilter("All");
    setLeadTypeFilter("All");
    setSourceFilter("All");
    setBuyerTypeFilter("All");
    setEnquiryIntentFilter("All");
    setStartDate("");
    setEndDate("");
    setTab("All");
  };

  const statusStyle = (status) => {
    if (status === "New") return "border-blue-200 bg-blue-50 text-blue-700";
    if (status === "Interested") return "border-emerald-200 bg-emerald-50 text-emerald-700";
    if (status === "Not Interested") return "border-rose-200 bg-rose-50 text-rose-700";
    if (status === "Visit") return "border-amber-200 bg-amber-50 text-amber-700";
    if (status === "Closed") return "border-violet-200 bg-violet-50 text-violet-700";
    return "border-slate-200 bg-slate-50 text-slate-700";
  };

  const leadTypeStyle = (type) => {
    if (type === "ROI Calculator") return "border-violet-200 bg-violet-50 text-violet-700";
    if (type === "Private Consultation") return "border-amber-200 bg-amber-50 text-amber-700";
    if (type === "Property Enquiry") return "border-emerald-200 bg-emerald-50 text-emerald-700";
    return "border-slate-200 bg-slate-50 text-slate-600";
  };

  const formatCurrency = (value) => {
    if (value === undefined || value === null || value === "") return "—";
    const number = Number(value);
    if (!Number.isFinite(number)) return "—";
    return `₹${number.toLocaleString("en-IN")}`;
  };

  const exportToExcel = () => {
    const exportData = filteredLeads.map((lead) => {
      const roi = lead.roiDetails || {};
      return {
        Name: lead.name || "",
        Phone: lead.phone || "",
        Email: lead.email || "",
        Property: lead.property || "General Enquiry",
        LeadType: lead.leadType || "General",
        Source: getSource(lead),
        BuyerType: getBuyerType(lead),
        EnquiryIntent: getEnquiryIntent(lead),
        CountryCode: safeText(lead.countryCode),
        PageURL: getPageUrl(lead),
        PagePath: safeText(lead.pagePath),
        PageTitle: safeText(lead.pageTitle),
        UTMSource: safeText(lead.utm_source),
        UTMMedium: safeText(lead.utm_medium),
        UTMCampaign: safeText(lead.utm_campaign),
        UTMContent: safeText(lead.utm_content),
        UTMTerm: safeText(lead.utm_term),
        Consent: getConsentStatus(lead),
        ConsentMethod: getConsentMethod(lead),
        ConsentAt: formatMetadataDate(lead.consentAt),
        Status: lead.status || "New",
        LeadratStatus: getLeadratStatus(lead),
        LeadratSyncedAt: lead.leadratSyncedAt ? new Date(lead.leadratSyncedAt).toLocaleString("en-IN") : "",
        LeadratError: lead.leadratLastError || "",
        PropertyType: roi.propertyType || "",
        Location: roi.location || "",
        PropertyValue: roi.propertyValue || "",
        CarpetArea: roi.carpetArea || "",
        PurchaseDate: roi.purchaseDate || "",
        HoldingPeriod: roi.holdingPeriod || "",
        DownPayment: roi.downPayment || "",
        DownPaymentPercent: roi.downPaymentPercent || "",
        LoanAmount: roi.loanAmount || "",
        LoanPercent: roi.loanPercent || "",
        InterestRate: roi.interestRate || "",
        LoanTenure: roi.loanTenure || "",
        MonthlyRent: roi.monthlyRent || "",
        RentEscalation: roi.rentEscalation || "",
        Maintenance: roi.maintenance || "",
        PropertyTax: roi.propertyTax || "",
        Insurance: roi.insurance || "",
        OtherExpenses: roi.otherExpenses || "",
        TotalInvestment: roi.totalInvestment || "",
        TotalProfit: roi.totalProfit || "",
        TotalAppreciation: roi.totalAppreciation || "",
        GrossReturns: roi.grossReturns || "",
        ROI: roi.roi || "",
        Notes: getLatestNote(lead.notes),
        CreatedAt: lead.createdAt ? new Date(lead.createdAt).toLocaleString("en-IN") : "",
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Leads");
    XLSX.writeFile(workbook, `Leads_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#f5f7f6] text-sm font-semibold text-[#234238]">
        <div className="flex items-center gap-3 rounded-2xl border border-[#e3eae6] bg-white px-5 py-4 shadow-sm">
          <RefreshCw size={18} className="animate-spin text-[#0b5d3b]" />
          Loading leads...
        </div>
      </div>
    );
  }

  const inputClass = "h-10 w-full rounded-xl border border-[#dce5e0] bg-white px-3 text-sm text-[#263a32] outline-none transition placeholder:text-[#9aa8a1] focus:border-[#0b6b48] focus:ring-4 focus:ring-[#0b6b48]/10";

  return (
    <div className="min-h-screen bg-[#f5f7f6] px-4 py-4 pb-24 text-[#172b24] md:px-6 md:py-5 md:pb-5 xl:px-7">
      <div className="mx-auto max-w-[1800px] space-y-4">
        {/* COMPACT PAGE HEADER */}
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e7f0eb] text-[#0b5d3b]">
                <Users size={19} />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-[#123c2e] md:text-[27px]">Leads</h1>
              <span className="rounded-full border border-[#dce7e0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#597067]">
                {total} total
              </span>
            </div>
            <p className="mt-1 pl-0.5 text-xs text-[#78877f] md:text-sm">Enquiries, sales activity and agent ownership in one place.</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchLeads()}
              disabled={refreshing}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#dce5e0] bg-white px-3.5 text-sm font-semibold text-[#315447] shadow-sm transition hover:border-[#b9cec2] hover:bg-[#fbfdfc] disabled:cursor-wait disabled:opacity-60"
            >
              <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
              <span>{refreshing ? "Refreshing" : "Refresh"}</span>
            </button>
            <button
              type="button"
              onClick={exportToExcel}
              disabled={filteredLeads.length === 0}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#0b5d3b] px-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#084a30] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Download size={15} />
              Export Excel
            </button>
          </div>
        </header>

        {/* FEEDBACK */}
        {notice && (
          <div
            role={notice.type === "error" ? "alert" : "status"}
            className={`flex items-start justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${
              notice.type === "error"
                ? "border-rose-200 bg-rose-50 text-rose-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            <div className="flex items-center gap-2">
              {notice.type === "error" ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
              <span>{notice.message}</span>
            </div>
            <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss message" className="rounded-md p-0.5 hover:bg-black/5">
              <X size={15} />
            </button>
          </div>
        )}

        {fetchError && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            <span>{fetchError}</span>
            <button type="button" onClick={() => fetchLeads()} className="font-semibold underline underline-offset-2">Try again</button>
          </div>
        )}

        {/* COMPACT KPI STRIP: SINGLE ROW */}
        <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5" aria-label="Lead overview">
          <MetricCard label="Total leads" value={total} icon={<Users size={17} />} accent="green" />
          <MetricCard label="New" value={newCount} icon={<ClipboardList size={17} />} accent="blue" />
          <MetricCard label="Interested" value={interestedCount} icon={<UserRound size={17} />} accent="emerald" />
          <MetricCard label="Site visits" value={visitCount} icon={<CalendarDays size={17} />} accent="amber" />
          <MetricCard label="Closed" value={closedCount} icon={<CheckCircle size={17} />} accent="violet" />
        </section>

        {/* LEAD LIST + QUICK FILTERS */}
        <section className="overflow-hidden rounded-2xl border border-[#e1e9e4] bg-white shadow-[0_5px_22px_rgba(19,55,39,0.045)]">
          <div className="border-b border-[#edf1ee] px-4 py-3.5 md:px-5">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex items-center gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#1b342a]">Lead enquiries</h2>
                  <p className="mt-0.5 text-xs text-[#89958f]">
                    Showing <span className="font-semibold text-[#435b50]">{filteredLeads.length}</span> matching {filteredLeads.length === 1 ? "lead" : "leads"}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative min-w-0 flex-1 sm:w-[290px] sm:flex-none">
                  <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#91a097]" />
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search leads, property, intent..."
                    aria-label="Search leads"
                    className={`${inputClass} pl-9 pr-9`}
                  />
                  {search && (
                    <button type="button" onClick={() => setSearch("")} aria-label="Clear search" className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#809087] hover:bg-[#f0f4f1]">
                      <X size={14} />
                    </button>
                  )}
                </div>

                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className={`${inputClass} sm:w-[155px]`} aria-label="Filter by status">
                  <option value="All">All statuses</option>
                  {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>

                <button
                  type="button"
                  onClick={() => setShowAdvancedFilters((value) => !value)}
                  aria-expanded={showAdvancedFilters}
                  className={`inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition ${
                    showAdvancedFilters || activeAdvancedFilterCount > 0
                      ? "border-[#a9c7b6] bg-[#f0f7f2] text-[#155d3e]"
                      : "border-[#dce5e0] bg-white text-[#52665c] hover:bg-[#f8faf8]"
                  }`}
                >
                  <SlidersHorizontal size={15} />
                  Filters
                  {activeAdvancedFilterCount > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0b5d3b] px-1 text-[10px] font-bold text-white">{activeAdvancedFilterCount}</span>}
                </button>

              </div>
            </div>

            {/* ADVANCED FILTERS: COLLAPSED BY DEFAULT */}
            {showAdvancedFilters && (
              <div className="mt-3 grid grid-cols-1 gap-2.5 rounded-xl border border-[#e8eeea] bg-[#fafcfb] p-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                <select value={propertyFilter} onChange={(event) => setPropertyFilter(event.target.value)} className={inputClass} aria-label="Filter by property">
                  <option value="All">All properties</option>
                  {properties.map((property) => <option key={property} value={property}>{property}</option>)}
                </select>

                <select value={leadTypeFilter} onChange={(event) => setLeadTypeFilter(event.target.value)} className={inputClass} aria-label="Filter by lead type">
                  <option value="All">All enquiry types</option>
                  {leadTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>

                <select value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)} className={inputClass} aria-label="Filter by source">
                  <option value="All">All sources</option>
                  {sources.map((source) => <option key={source} value={source}>{source}</option>)}
                </select>

                <select value={buyerTypeFilter} onChange={(event) => setBuyerTypeFilter(event.target.value)} className={inputClass} aria-label="Filter by buyer type">
                  <option value="All">All buyer types</option>
                  {buyerTypes.map((type) => <option key={type} value={type}>{getLabel(BUYER_TYPE_LABELS, type)}</option>)}
                  <option value="">Not recorded</option>
                </select>

                <select value={enquiryIntentFilter} onChange={(event) => setEnquiryIntentFilter(event.target.value)} className={inputClass} aria-label="Filter by enquiry intent">
                  <option value="All">All enquiry intents</option>
                  {enquiryIntents.map((intent) => <option key={intent} value={intent}>{getLabel(ENQUIRY_INTENT_LABELS, intent)}</option>)}
                  <option value="">Not recorded</option>
                </select>

                <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} className={inputClass} aria-label="From date" />
                <input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} className={inputClass} aria-label="To date" />

                <div className="flex items-center justify-between gap-2 sm:col-span-2 lg:col-span-3 xl:col-span-5">
                  <p className="text-[11px] text-[#849188]">Filter by property, enquiry type, source, buyer type, intent or received date.</p>
                  <button type="button" onClick={clearFilters} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#557064] transition hover:bg-[#edf3ef]">
                    <RotateCcw size={13} /> Clear filters
                  </button>
                </div>
              </div>
            )}

            {/* LEADRAT REVIEW FILTERS */}
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {["All", "Pending Review", "Sent", "Rejected", "Failed"].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setTab(value)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    tab === value
                      ? "bg-[#eaf3ed] text-[#0b5d3b]"
                      : "text-[#718078] hover:bg-[#f4f7f5] hover:text-[#315447]"
                  }`}
                >
                  {value}
                </button>
              ))}
              <div className="ml-auto flex flex-wrap items-center gap-3">
                <span className="text-[11px] text-[#9aa69f]">Newest enquiries first</span>
              </div>
            </div>
          </div>

          {/* TABLE TOOLBAR */}
          <div className="flex flex-col gap-2 border-b border-[#edf1ee] bg-[#fcfdfc] px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between md:px-5">
            <p className="text-xs text-[#85928a]">
              {filteredLeads.length === 0
                ? "No enquiries match the current filters"
                : `Showing ${startIndex + 1}–${Math.min(startIndex + itemsPerPage, filteredLeads.length)} of ${filteredLeads.length}`}
            </p>
            <label className="flex items-center gap-2 text-xs text-[#7b8981]">
              Rows per page
              <select
                value={itemsPerPage}
                onChange={(event) => {
                  setItemsPerPage(Number(event.target.value));
                  setCurrentPage(1);
                }}
                className="h-8 rounded-lg border border-[#dce5e0] bg-white px-2 text-xs font-semibold text-[#42594e] outline-none focus:border-[#0b6b48]"
              >
                {PAGE_SIZES.map((size) => <option key={size} value={size}>{size}</option>)}
              </select>
            </label>
          </div>

          {/* DESKTOP LEADS TABLE - retained exactly for desktop */}
          <div className="hidden md:block">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1240px] table-auto text-left">
              <thead className="sticky top-0 z-10 border-b border-[#e8eeea] bg-[#f7faf8]">
                <tr className="text-[11px] font-bold uppercase tracking-[0.07em] text-[#718078]">
                  <th className="w-[18%] px-4 py-3">Lead</th>
                  <th className="w-[16%] px-4 py-3">Property</th>
                  <th className="w-[11%] px-4 py-3">Enquiry type</th>
                  <th className="w-[11%] px-4 py-3">Status</th>
                  <th className="w-[12%] px-4 py-3">Received</th>
                  <th className="w-[16%] px-4 py-3">Leadrat / Approval</th>
                  <th className="w-[8%] px-4 py-3">Contact</th>
                  <th className="w-[12%] px-4 py-3">Last note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf1ee]">
                {paginatedLeads.length > 0 ? (
                  paginatedLeads.map((lead) => {
                    const busy = updatingLeadIds.includes(String(lead._id));
                    const received = formatReceived(lead.createdAt);
                    const isRecentLead = isRecentlyReceived(lead.createdAt);
                    const latestNote = getLatestNote(lead.notes);
                    const whatsappNumber = getWhatsAppNumber(lead.phone);

                    return (
                      <tr
                        key={lead._id}
                        className={`align-top transition ${
                          isRecentLead
                            ? "bg-[#f1f8f3] shadow-[inset_3px_0_0_#0b6b48] hover:bg-[#eaf5ee]"
                            : "hover:bg-[#fbfdfb]"
                        }`}
                      >
                        <td className="px-4 py-3.5">
                          <div className="max-w-[230px]">
                            <div className="flex min-w-0 items-center gap-2">
                              <p className="min-w-0 truncate text-base font-bold tracking-tight text-[#173b2c]" title={lead.name || "Unnamed lead"}>{lead.name || "Unnamed lead"}</p>
                              {isRecentLead && (
                                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#c6e4d0] bg-[#e5f4e9] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#176640]">
                                  <span className="h-1.5 w-1.5 rounded-full bg-[#159455]" />
                                  JUST IN
                                </span>
                              )}
                            </div>
                            <a href={`tel:${lead.phone || ""}`} className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold tracking-[0.01em] text-[#405b4d] transition hover:text-[#0b6b48]">
                              <Phone size={14} strokeWidth={2.2} /> {lead.phone || "No phone provided"}
                            </a>
                            {lead.email ? (
                              <a href={`mailto:${lead.email}`} className="mt-1 block truncate text-xs text-[#7d8d83] hover:text-[#0b6b48]" title={lead.email}>{lead.email}</a>
                            ) : (
                              <p className="mt-1 text-xs text-[#929f96]">No email provided</p>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="max-w-[205px]">
                            <p className="line-clamp-2 text-sm font-medium leading-5 text-[#3c5046]" title={lead.property || "General Enquiry"}>{lead.property || "General Enquiry"}</p>
                            {lead.leadType === "ROI Calculator" && <span className="mt-1 inline-flex text-[10px] font-semibold text-violet-600">Investment analysis</span>}
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          <span className={`inline-flex max-w-[130px] whitespace-normal rounded-lg border px-2 py-1 text-[10px] font-semibold leading-4 ${leadTypeStyle(lead.leadType)}`}>
                            {lead.leadType || "General"}
                          </span>
                          <div className="mt-1.5">
                            <span className={`inline-flex max-w-full rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${getSourceStyle(lead)}`}>
                              {getSource(lead)}
                            </span>
                          </div>
                          <LeadMetadataSummary lead={lead} onDetails={() => setDetailsLeadId(String(lead._id))} />
                        </td>

                        <td className="px-4 py-3.5">
                          <select
                            aria-label={`Change status for ${lead.name || "lead"}`}
                            value={lead.status || "New"}
                            disabled={busy}
                            onChange={(event) => updateLead(lead._id, { status: event.target.value })}
                            className={`h-8 max-w-[130px] rounded-lg border px-2 text-xs font-semibold outline-none transition disabled:cursor-wait disabled:opacity-60 ${statusStyle(lead.status || "New")}`}
                          >
                            {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                          </select>
                          {busy && <p className="mt-1 text-[10px] text-[#84958b]">Saving…</p>}
                        </td>

                        <td className="px-4 py-3.5">
                          <p className="whitespace-nowrap text-xs font-semibold text-[#3d5147]">{received.relative}</p>
                          <p className="mt-1 whitespace-nowrap text-[10px] text-[#98a39c]">{received.exact}</p>
                        </td>

                        <td className="px-4 py-3.5">
                          {(() => {
                            const crmStatus = getLeadratStatus(lead);
                            const crmTone = {
                              "Pending Review": "border-amber-200 bg-amber-50 text-amber-700",
                              Sending: "border-blue-200 bg-blue-50 text-blue-700",
                              Sent: "border-emerald-200 bg-emerald-50 text-emerald-700",
                              Rejected: "border-rose-200 bg-rose-50 text-rose-700",
                              Failed: "border-rose-200 bg-rose-50 text-rose-700",
                              "Needs Verification": "border-orange-200 bg-orange-50 text-orange-700",
                            };

                            return (
                              <div className="min-w-[175px] max-w-[220px] space-y-2">
                                <span className={`inline-flex rounded-lg border px-2 py-1 text-[10px] font-bold ${crmTone[crmStatus] || crmTone["Pending Review"]}`}>
                                  {crmStatus}
                                </span>

                                {crmStatus === "Pending Review" && (
                                  <div className="flex flex-wrap items-center gap-2">
                                    <button
                                      type="button"
                                      disabled={busy}
                                      onClick={() => handleLeadratAction(lead, "push-to-leadrat")}
                                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0b5d3b] px-2.5 text-[11px] font-semibold text-white transition hover:bg-[#084a30] disabled:cursor-wait disabled:opacity-50"
                                    >
                                      <CheckCircle2 size={13} /> Push to Leadrat
                                    </button>
                                    <button
                                      type="button"
                                      disabled={busy}
                                      onClick={() => handleLeadratAction(lead, "reject-from-leadrat")}
                                      className="text-[10px] font-semibold text-rose-600 hover:underline disabled:opacity-50"
                                    >
                                      Reject
                                    </button>
                                  </div>
                                )}

                                {crmStatus === "Failed" && (
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => handleLeadratAction(lead, "push-to-leadrat")}
                                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-2.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                                  >
                                    <RefreshCw size={12} /> Retry push
                                  </button>
                                )}

                                {crmStatus === "Rejected" && (
                                  <div className="space-y-1">
                                    <button
                                      type="button"
                                      disabled={busy}
                                      onClick={() => handleLeadratAction(lead, "undo-rejection")}
                                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#cbded2] bg-white px-2.5 text-[11px] font-semibold text-[#176640] transition hover:bg-[#f0f7f2] disabled:cursor-wait disabled:opacity-50"
                                    >
                                      <RotateCcw size={12} /> Undo rejection
                                    </button>
                                    <p className="text-[10px] leading-4 text-[#829087]">
                                      Returns to Pending Review. Not sent automatically.
                                    </p>
                                  </div>
                                )}

                                {crmStatus === "Sending" && (
                                  <p className="text-[10px] text-blue-600">Sending to Leadrat…</p>
                                )}

                                {crmStatus === "Sent" && lead.leadratSyncedAt && (
                                  <p className="text-[10px] text-[#829087]">Sent {formatReceived(lead.leadratSyncedAt).relative}</p>
                                )}

                                {(crmStatus === "Failed" || crmStatus === "Needs Verification") && lead.leadratLastError && (
                                  <p className="line-clamp-3 text-[10px] leading-4 text-rose-600" title={lead.leadratLastError}>{lead.leadratLastError}</p>
                                )}

                                {crmStatus === "Needs Verification" && (
                                  <p className="text-[10px] font-semibold text-orange-700">Check Leadrat before retrying.</p>
                                )}
                              </div>
                            );
                          })()}
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1.5">
                            <a href={`tel:${lead.phone || ""}`} aria-label={`Call ${lead.name || "lead"}`} title="Call" className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#eaf4ed] text-[#137342] transition hover:bg-[#dceee2]">
                              <Phone size={14} />
                            </a>
                            {whatsappNumber && (
                              <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${lead.name || "lead"}`} title="WhatsApp" className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#e8f8ed] text-[#169b50] transition hover:bg-[#d6f2df]">
                                <MessageCircle size={14} />
                              </a>
                            )}
                            {lead.email && (
                              <a href={`mailto:${lead.email}`} aria-label={`Email ${lead.name || "lead"}`} title="Email" className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#edf3fb] text-[#3c70ad] transition hover:bg-[#e0ebf8]">
                                <Mail size={14} />
                              </a>
                            )}
                            {lead.leadType === "ROI Calculator" && (
                              <button type="button" onClick={() => setRoiModal(lead)} aria-label="View ROI details" title="ROI details" className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#f1edfb] text-[#7251b4] transition hover:bg-[#e8e0f8]">
                                <BarChart3 size={14} />
                              </button>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          {editingNoteId === lead._id ? (
                            <div className="min-w-[170px] space-y-1.5">
                              <textarea
                                value={noteValue}
                                onChange={(event) => setNoteValue(event.target.value)}
                                rows={2}
                                autoFocus
                                className="w-full resize-y rounded-lg border border-[#d5e1da] px-2.5 py-2 text-xs text-[#263a32] outline-none focus:border-[#0b6b48] focus:ring-2 focus:ring-[#0b6b48]/10"
                                placeholder="Add call outcome or next discussion point…"
                              />
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={async () => {
                                    const saved = await updateLead(lead._id, { notes: noteValue || "" });
                                    if (saved) {
                                      setEditingNoteId(null);
                                      setNoteValue("");
                                    }
                                  }}
                                  className="rounded-md bg-[#0b5d3b] px-2.5 py-1.5 text-[10px] font-semibold text-white disabled:opacity-50"
                                >{busy ? "Saving…" : "Save"}</button>
                                <button type="button" onClick={() => { setEditingNoteId(null); setNoteValue(""); }} className="rounded-md border border-[#dce5e0] px-2.5 py-1.5 text-[10px] font-semibold text-[#66786e]">Cancel</button>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingNoteId(lead._id);
                                setNoteValue(latestNote);
                              }}
                              title={latestNote || "Add a note"}
                              className="block min-w-[160px] max-w-[220px] text-left"
                            >
                              {latestNote ? (
                                <span className="line-clamp-2 text-xs leading-5 text-[#65766d]">{latestNote}</span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-lg border border-dashed border-[#cfddd4] px-2.5 py-1.5 text-[11px] font-semibold text-[#718278] hover:border-[#8fb19c] hover:text-[#0b6b48]">+ Add note</span>
                              )}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={8} className="px-5 py-14 text-center">
                      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f0f5f1] text-[#82968a]">
                        <Search size={19} />
                      </div>
                      <p className="mt-3 text-sm font-semibold text-[#3e5549]">No leads found</p>
                      <p className="mt-1 text-xs text-[#8b9890]">Try changing your search or filters.</p>
                      <button type="button" onClick={clearFilters} className="mt-3 text-xs font-semibold text-[#0b6b48] hover:underline">Clear all filters</button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          </div>

          {/* MOBILE LEAD CARDS */}
          <div className="divide-y divide-[#edf1ee] md:hidden">
            {paginatedLeads.length > 0 ? (
              paginatedLeads.map((lead) => {
                const busy = updatingLeadIds.includes(String(lead._id));
                const received = formatReceived(lead.createdAt);
                const isRecentLead = isRecentlyReceived(lead.createdAt);
                const latestNote = getLatestNote(lead.notes);
                const whatsappNumber = getWhatsAppNumber(lead.phone);
                const crmStatus = getLeadratStatus(lead);
                const crmTone = {
                  "Pending Review": "border-amber-200 bg-amber-50 text-amber-700",
                  Sending: "border-blue-200 bg-blue-50 text-blue-700",
                  Sent: "border-emerald-200 bg-emerald-50 text-emerald-700",
                  Rejected: "border-rose-200 bg-rose-50 text-rose-700",
                  Failed: "border-rose-200 bg-rose-50 text-rose-700",
                  "Needs Verification": "border-orange-200 bg-orange-50 text-orange-700",
                };

                return (
                  <article
                    key={lead._id}
                    className={`p-4 ${isRecentLead ? "bg-[#f1f8f3]" : "bg-white"}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="break-words text-sm font-extrabold text-[#173b2c]">
                            {lead.name || "Unnamed lead"}
                          </h3>
                          {isRecentLead && (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#c6e4d0] bg-[#e5f4e9] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#176640]">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#159455]" /> JUST IN
                            </span>
                          )}
                        </div>
                        {lead.phone ? (
                          <a href={`tel:${lead.phone}`} className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#405b4d]">
                            <Phone size={13} /> {lead.phone}
                          </a>
                        ) : (
                          <p className="mt-1.5 text-xs text-gray-400">No phone provided</p>
                        )}
                        <p className="mt-1 break-all text-[10px] text-[#7d8d83]">{lead.email || "No email provided"}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="inline-flex rounded-lg border border-[#dce7e0] bg-white px-2 py-1 text-[10px] font-semibold text-[#597067]">
                          {received.relative}
                        </span>
                        <p className="mt-1 text-[9px] text-[#98a39c]">{received.exact}</p>
                      </div>
                    </div>

                    <div className="mt-3 rounded-xl border border-[#e8eeea] bg-white/80 p-3">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-[#92a098]">Enquiry</p>
                      <p className="mt-1 break-words text-xs font-semibold leading-5 text-[#3c5046]">
                        {lead.property || "General Enquiry"}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <span className={`inline-flex rounded-lg border px-2 py-1 text-[9px] font-semibold ${leadTypeStyle(lead.leadType)}`}>
                          {lead.leadType || "General"}
                        </span>
                        <span className={`inline-flex rounded-lg border px-2 py-1 text-[9px] font-semibold ${getSourceStyle(lead)}`}>
                          {getSource(lead)}
                        </span>
                      </div>
                      <LeadMetadataSummary lead={lead} onDetails={() => setDetailsLeadId(String(lead._id))} />
                    </div>

                    <div className="mt-3 grid grid-cols-[1fr_1fr] gap-2">
                      <div>
                        <label className="mb-1 block text-[9px] font-bold uppercase tracking-wider text-[#92a098]">Lead status</label>
                        <select
                          aria-label={`Change status for ${lead.name || "lead"}`}
                          value={lead.status || "New"}
                          disabled={busy}
                          onChange={(event) => updateLead(lead._id, { status: event.target.value })}
                          className={`h-10 w-full rounded-lg border px-2 text-xs font-bold outline-none disabled:opacity-60 ${statusStyle(lead.status || "New")}`}
                        >
                          {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[9px] font-bold uppercase tracking-wider text-[#92a098]">Leadrat status</label>
                        <div className="flex min-h-10 items-center">
                          <span className={`inline-flex max-w-full rounded-lg border px-2 py-1.5 text-[10px] font-bold ${crmTone[crmStatus] || crmTone["Pending Review"]}`}>
                            {crmStatus}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {crmStatus === "Pending Review" && (
                        <>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleLeadratAction(lead, "push-to-leadrat")}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0b5d3b] px-3 text-[10px] font-bold text-white disabled:opacity-50"
                          >
                            <CheckCircle2 size={13} /> Push to Leadrat
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleLeadratAction(lead, "reject-from-leadrat")}
                            className="h-9 rounded-lg border border-rose-200 px-3 text-[10px] font-bold text-rose-600 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {crmStatus === "Failed" && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleLeadratAction(lead, "push-to-leadrat")}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 text-[10px] font-bold text-rose-700 disabled:opacity-50"
                        >
                          <RefreshCw size={12} /> Retry push
                        </button>
                      )}
                      {crmStatus === "Rejected" && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleLeadratAction(lead, "undo-rejection")}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cbded2] bg-white px-3 text-[10px] font-bold text-[#176640] disabled:opacity-50"
                        >
                          <RotateCcw size={12} /> Undo rejection
                        </button>
                      )}
                      {crmStatus === "Sending" && <span className="text-[10px] font-semibold text-blue-600">Sending to Leadrat…</span>}
                      {crmStatus === "Sent" && lead.leadratSyncedAt && <span className="text-[10px] text-[#829087]">Sent {formatReceived(lead.leadratSyncedAt).relative}</span>}
                    </div>
                    {(crmStatus === "Failed" || crmStatus === "Needs Verification") && lead.leadratLastError && (
                      <p className="mt-2 rounded-lg bg-rose-50 p-2 text-[10px] leading-4 text-rose-700">{lead.leadratLastError}</p>
                    )}
                    {crmStatus === "Needs Verification" && (
                      <p className="mt-1 text-[10px] font-semibold text-orange-700">Check Leadrat before retrying.</p>
                    )}
                    {crmStatus === "Rejected" && (
                      <p className="mt-1 text-[10px] text-[#829087]">Undo returns the lead to Pending Review. It is not sent automatically.</p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#edf1ee] pt-3">
                      {lead.phone && (
                        <a href={`tel:${lead.phone}`} aria-label={`Call ${lead.name || "lead"}`} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#eaf4ed] px-3 text-[10px] font-bold text-[#137342]">
                          <Phone size={14} /> Call
                        </a>
                      )}
                      {whatsappNumber && (
                        <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${lead.name || "lead"}`} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#e8f8ed] px-3 text-[10px] font-bold text-[#169b50]">
                          <MessageCircle size={14} /> WhatsApp
                        </a>
                      )}
                      {lead.email && (
                        <a href={`mailto:${lead.email}`} aria-label={`Email ${lead.name || "lead"}`} className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#edf3fb] text-[#3c70ad]">
                          <Mail size={14} />
                        </a>
                      )}
                      {lead.leadType === "ROI Calculator" && (
                        <button type="button" onClick={() => setRoiModal(lead)} aria-label="View ROI details" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#f1edfb] px-3 text-[10px] font-bold text-[#7251b4]">
                          <BarChart3 size={14} /> ROI details
                        </button>
                      )}
                    </div>

                    <div className="mt-3 rounded-xl border border-dashed border-[#dce5e0] p-3">
                      {editingNoteId === lead._id ? (
                        <div className="space-y-2">
                          <label className="block text-[9px] font-bold uppercase tracking-wider text-[#92a098]">Lead note</label>
                          <textarea
                            value={noteValue}
                            onChange={(event) => setNoteValue(event.target.value)}
                            rows={3}
                            autoFocus
                            className="w-full resize-y rounded-lg border border-[#d5e1da] bg-white px-3 py-2 text-xs text-[#263a32] outline-none focus:border-[#0b6b48] focus:ring-2 focus:ring-[#0b6b48]/10"
                            placeholder="Add call outcome or next discussion point…"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={async () => {
                                const saved = await updateLead(lead._id, { notes: noteValue || "" });
                                if (saved) {
                                  setEditingNoteId(null);
                                  setNoteValue("");
                                }
                              }}
                              className="rounded-lg bg-[#0b5d3b] px-3 py-2 text-[10px] font-bold text-white disabled:opacity-50"
                            >{busy ? "Saving…" : "Save note"}</button>
                            <button
                              type="button"
                              onClick={() => { setEditingNoteId(null); setNoteValue(""); }}
                              className="rounded-lg border border-[#dce5e0] px-3 py-2 text-[10px] font-bold text-[#66786e]"
                            >Cancel</button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => { setEditingNoteId(lead._id); setNoteValue(latestNote); }}
                          className="block w-full text-left"
                        >
                          <span className="block text-[9px] font-bold uppercase tracking-wider text-[#92a098]">Latest note</span>
                          {latestNote ? (
                            <span className="mt-1 block break-words text-xs leading-5 text-[#65766d]">{latestNote}</span>
                          ) : (
                            <span className="mt-1 inline-flex rounded-lg border border-dashed border-[#cfddd4] px-2.5 py-1.5 text-[10px] font-semibold text-[#718278]">+ Add note</span>
                          )}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="px-5 py-12 text-center">
                <Search size={22} className="mx-auto text-gray-300" />
                <p className="mt-3 text-sm font-semibold text-[#3e5549]">No leads found</p>
                <p className="mt-1 text-xs text-[#8b9890]">Try changing your search or filters.</p>
                <button type="button" onClick={clearFilters} className="mt-3 text-xs font-semibold text-[#0b6b48]">Clear all filters</button>
              </div>
            )}
          </div>

          {/* PAGINATION */}
          <div className="flex flex-col gap-3 border-t border-[#edf1ee] px-4 py-3 sm:flex-row sm:items-center sm:justify-between md:px-5">
            <p className="text-xs text-[#87938c]">
              {filteredLeads.length === 0
                ? "Showing 0 leads"
                : `Showing ${startIndex + 1}–${Math.min(startIndex + itemsPerPage, filteredLeads.length)} of ${filteredLeads.length} leads`}
            </p>
            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#dce5e0] px-2.5 text-xs font-semibold text-[#52675c] hover:bg-[#f7faf8] disabled:cursor-not-allowed disabled:opacity-40"
                ><ChevronLeft size={14} /> Previous</button>
                <span className="px-2 text-xs font-semibold text-[#50665a]">Page {currentPage} of {totalPages}</span>
                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#dce5e0] px-2.5 text-xs font-semibold text-[#52675c] hover:bg-[#f7faf8] disabled:cursor-not-allowed disabled:opacity-40"
                >Next <ChevronRight size={14} /></button>
              </div>
            )}
          </div>
        </section>
      </div>


      {/* MOBILE BOTTOM NAVIGATION */}
      <nav className="fixed inset-x-0 bottom-0 z-[80] border-t border-[#e1e9e4] bg-white/95 px-6 pb-[max(10px,env(safe-area-inset-bottom))] pt-3 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-md items-center justify-around">
          <Link href="/admin" className="flex min-w-[90px] flex-col items-center gap-1 text-gray-400 transition hover:text-[#0f3b2e]">
            <LayoutDashboard size={21} />
            <span className="text-[10px] font-bold">Dashboard</span>
          </Link>
          <Link href="/admin/leads" aria-current="page" className="flex min-w-[90px] flex-col items-center gap-1 text-[#0f3b2e]">
            <Users size={21} />
            <span className="text-[10px] font-extrabold">Lead CRM</span>
          </Link>
        </div>
      </nav>

      {/* ENQUIRY DETAILS — public form metadata, read-only */}
      {detailsLead && (
        <LeadDetailsModal
          key={detailsLead._id}
          lead={detailsLead}
          onClose={() => setDetailsLeadId(null)}
        />
      )}

      {/* ROI DETAILS MODAL */}
      {roiModal && <ROIModal lead={roiModal} onClose={() => setRoiModal(null)} formatCurrency={formatCurrency} />}
    </div>
  );
}

// Shared by the desktop enquiry column and mobile lead cards.
function LeadMetadataSummary({ lead, onDetails }) {
  const buyer = getBuyerType(lead);
  const intent = getEnquiryIntent(lead);

  return (
    <div className="mt-1.5 space-y-1">
      {intent && <p className="break-words text-xs font-semibold leading-4 text-[#315e47]">{intent}</p>}
      {buyer && <p className="break-words text-[11px] leading-4 text-[#72847a]">{buyer}</p>}
      <button
        type="button"
        onClick={onDetails}
        aria-label={`View enquiry details for ${lead.name || "lead"}`}
        className="inline-flex items-center gap-1 rounded-md py-1 text-[11px] font-semibold text-[#0b6b48] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0b6b48]"
      >
        <ClipboardList size={12} /> View details
      </button>
    </div>
  );
}

function LeadDetailsModal({ lead, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  const pageUrl = getPageUrl(lead);

  const detail = (label, value, fullWidth = false) => (
    <div key={label} className={`min-w-0 rounded-xl border border-[#e7ede9] bg-[#fafcfb] px-3 py-2.5 ${fullWidth ? "sm:col-span-2" : ""}`}>
      <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#78877f]">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-[#254637]">{value || "Not recorded"}</dd>
    </div>
  );

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="pb-enquiry-details-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] max-w-xl overflow-hidden rounded-2xl border border-[#e2eae4] bg-white p-0 text-[#172b24] shadow-2xl backdrop:bg-[#122a20]/60 backdrop:backdrop-blur-sm"
    >
      <div className="flex max-h-[calc(100dvh-24px)] flex-col">
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-[#e8eeea] px-4 py-4 sm:px-5">
          <div className="min-w-0">
            <h2 id="pb-enquiry-details-title" className="text-lg font-bold tracking-tight text-[#123c2e]">Enquiry details</h2>
            <p className="mt-1 break-words text-xs text-[#74857b]">{lead.name || "Unnamed lead"} · {lead.property || "General Enquiry"}</p>
          </div>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label="Close enquiry details"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e5ebe7] bg-[#f7faf8] text-[#52685d] hover:bg-[#eaf3ed] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0b6b48]"
          >
            <X size={18} />
          </button>
        </header>

        <div className="min-h-0 space-y-5 overflow-y-auto px-4 py-4 sm:px-5">
          <section>
            <h3 className="mb-2.5 text-xs font-bold text-[#254637]">Enquiry information</h3>
            <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {detail("Source", getSource(lead))}
              {detail("Enquiry type", lead.leadType || "General")}
              {detail("Buyer type", getBuyerType(lead))}
              {detail("Requested information", getEnquiryIntent(lead))}
              {detail("Country code", safeText(lead.countryCode))}
              {detail("Received", formatMetadataDate(lead.createdAt))}
            </dl>
          </section>

          <section>
            <h3 className="mb-2.5 text-xs font-bold text-[#254637]">Page and campaign</h3>
            <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {detail("Page title", safeText(lead.pageTitle), true)}
              {detail("Page URL", pageUrl, true)}
              {detail("Page path", safeText(lead.pagePath), true)}
              {UTM_FIELDS.map(([key, label]) => detail(label, safeText(lead[key])))}
            </dl>
          </section>

          <section>
            <h3 className="mb-2.5 text-xs font-bold text-[#254637]">Contact consent record</h3>
            <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {detail("Consent", getConsentStatus(lead))}
              {detail("Recorded via", getConsentMethod(lead))}
              {detail("Recorded at", formatMetadataDate(lead.consentAt), true)}
            </dl>
          </section>
        </div>

        <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-[#e8eeea] px-4 py-3 sm:px-5">
          <button type="button" onClick={onClose} className="rounded-lg bg-[#0b5d3b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#084a30] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b5d3b]">
            Done
          </button>
        </footer>
      </div>
    </dialog>
  );
}

function MetricCard({ label, value, icon, accent = "green" }) {
  const accents = {
    green: "bg-[#edf5ef] text-[#0b6942]",
    blue: "bg-[#edf4fc] text-[#4276b4]",
    emerald: "bg-[#eaf6f0] text-[#168052]",
    amber: "bg-[#fbf4e7] text-[#a97822]",
    violet: "bg-[#f2effa] text-[#7657b4]",
  };

  return (
    <div className="flex min-h-[70px] items-center justify-between rounded-xl border border-[#e3ebe6] bg-white px-3.5 py-2.5 shadow-[0_2px_8px_rgba(24,55,39,0.035)] sm:px-4">
      <div className="min-w-0">
        <p className="truncate text-[11px] font-medium text-[#849188]">{label}</p>
        <p className="mt-0.5 text-xl font-bold leading-6 tracking-tight text-[#1c382c]">{value}</p>
      </div>
      <div className={`ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${accents[accent] || accents.green}`}>{icon}</div>
    </div>
  );
}

function ROIModal({ lead, onClose, formatCurrency }) {
  const roi = lead?.roiDetails || {};

  const Row = ({ label, value }) => (
    <div className="flex items-center justify-between gap-5 border-b border-gray-100 py-3 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-right text-sm font-semibold text-gray-900">{value || "—"}</span>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="text-violet-600" size={21} />
              <h2 className="text-lg font-bold text-gray-900">ROI investment details</h2>
            </div>
            <p className="mt-1 text-xs text-gray-500">{lead.name} · {lead.email || lead.phone}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close ROI details" className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"><X size={18} /></button>
        </div>

        <div className="max-h-[calc(90vh-76px)] space-y-6 overflow-y-auto p-5">
          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-900">Property details</h3>
            <div className="rounded-xl border border-gray-200 px-4">
              <Row label="Property type" value={roi.propertyType} />
              <Row label="Location" value={roi.location} />
              <Row label="Property value" value={formatCurrency(roi.propertyValue)} />
              <Row label="Carpet area" value={roi.carpetArea ? `${roi.carpetArea} sq.ft.` : "—"} />
              <Row label="Purchase date" value={roi.purchaseDate} />
              <Row label="Holding period" value={roi.holdingPeriod ? `${roi.holdingPeriod} Years` : "—"} />
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-900">Financing</h3>
            <div className="rounded-xl border border-gray-200 px-4">
              <Row label="Down payment" value={roi.downPayment ? `${formatCurrency(roi.downPayment)}${roi.downPaymentPercent ? ` (${roi.downPaymentPercent}%)` : ""}` : "—"} />
              <Row label="Loan amount" value={roi.loanAmount ? `${formatCurrency(roi.loanAmount)}${roi.loanPercent ? ` (${roi.loanPercent}%)` : ""}` : "—"} />
              <Row label="Interest rate" value={roi.interestRate ? `${roi.interestRate}%` : "—"} />
              <Row label="Loan tenure" value={roi.loanTenure ? `${roi.loanTenure} Years` : "—"} />
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-900">Rental and expenses</h3>
            <div className="rounded-xl border border-gray-200 px-4">
              <Row label="Monthly rent" value={formatCurrency(roi.monthlyRent)} />
              <Row label="Rent escalation" value={roi.rentEscalation ? `${roi.rentEscalation}%` : "—"} />
              <Row label="Maintenance" value={formatCurrency(roi.maintenance)} />
              <Row label="Property tax" value={formatCurrency(roi.propertyTax)} />
              <Row label="Insurance" value={formatCurrency(roi.insurance)} />
              <Row label="Other expenses" value={formatCurrency(roi.otherExpenses)} />
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-900">Calculated returns</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <ResultCard label="Total investment" value={formatCurrency(roi.totalInvestment)} />
              <ResultCard label="Total appreciation" value={formatCurrency(roi.totalAppreciation)} />
              <ResultCard label="Gross returns" value={formatCurrency(roi.grossReturns)} />
              <ResultCard label="Total profit" value={formatCurrency(roi.totalProfit)} highlight />
              <ResultCard label="ROI" value={roi.roi !== undefined ? `${roi.roi}%` : "—"} highlight />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function ResultCard({ label, value, highlight = false }) {
  return (
    <div className={`rounded-xl border p-3.5 ${highlight ? "border-[#e5d3a5] bg-[#f8f4ea]" : "border-gray-200 bg-gray-50"}`}>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">{label}</p>
      <p className={`mt-1 text-lg font-bold ${highlight ? "text-[#8d6a24]" : "text-gray-900"}`}>{value}</p>
    </div>
  );
}
