"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Download, MessageCircle, Phone, X } from "lucide-react";

const CONTACT_PHONE = "+919090106101";
const CARD_SOURCES = new Set([
  "Recommended Projects",
  "Featured Projects",
  "Trending Projects",
]);

// Use the existing project brochure URL. Never allow executable URLs.
function getSafeBrochureUrl(value) {
  if (typeof value !== "string") return "";
  const url = value.trim();
  if (!url || /[\s\\]/.test(url)) return "";
  if (/^\/(?!\/)/.test(url)) return url;

  try {
    const parsed = new URL(url);
    return ["https:", "http:"].includes(parsed.protocol) &&
      !parsed.username && !parsed.password
      ? parsed.href
      : "";
  } catch {
    return "";
  }
}

const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
];

// Same Indian mobile-number normalization as PropertyPreview.
function normalizeMobilePhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.length === 12 && digits.startsWith("91")
    ? digits.slice(2)
    : digits;
}

// Preserve each homepage card section's lead attribution.
// Include the page and campaign context supported by the lead controller.
function buildLeadPayload(name, phone, propertyTitle, source, isBrochure, currentUrl, pageTitle) {
  const url = new URL(currentUrl);
  const campaign = {};

  for (const key of UTM_KEYS) {
    const value = url.searchParams.get(key);
    if (value) campaign[key] = value.slice(0, 200);
  }

  return {
    name,
    phone,
    property: propertyTitle,
    source: CARD_SOURCES.has(source) ? source : "Website",
    leadType: "Property Enquiry",
    countryCode: "+91",
    consent: true,
    consentMethod: "form_submission",
    enquiryIntent: isBrochure ? "brochure" : "consultation",
    pageUrl: url.origin + url.pathname,
    pagePath: url.pathname,
    pageTitle: String(pageTitle || "").slice(0, 500),
    ...campaign,
  };
}

export default function PropertyCardLeadModal({
  item,
  mode = "brochure",
  source = "Website",
  onClose,
  open = true,
}) {
  const propertyTitle = String(item?.coreDetails?.title || "Property");
  const isBrochure = mode === "brochure";
  const brochureUrl = getSafeBrochureUrl(item?.gatedContent?.brochurePdfUrl);
  const whatsappUrl =
    "https://wa.me/919090106101?text=" +
    encodeURIComponent(
      `Hi Property Bouquet, I would like ${isBrochure ? "the brochure for" : "more information about"} ${propertyTitle}.`
    );

  const id = useId();
  const titleId = `${id}-card-title`;
  const descriptionId = `${id}-card-description`;
  const noticeId = `${id}-contact-notice`;
  const nameId = `${id}-name`;
  const phoneId = `${id}-phone`;

  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const successRef = useRef(null);
  const requestRef = useRef(null);
  const submitLock = useRef(false);

  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [leadError, setLeadError] = useState("");

  const reduceMotion = useReducedMotion();

  // Support both conditionally mounted property cards and
  // pages that keep the modal mounted while setting open={false}.
  useEffect(() => {
    if (open) return;
    setLeadName("");
    setLeadPhone("");
    setSubmitting(false);
    setSubmitted(false);
    setLeadError("");
  }, [open]);

  // Native dialog: browser focus trap, background inertness, scroll lock.
  // The visual viewport keeps the modal centred when a keyboard opens.
  useEffect(() => {
    if (!open) return;

    const dialog = dialogRef.current;
    if (!dialog) return;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const viewport = window.visualViewport;

    function updateViewport() {
      const height = viewport?.height || window.innerHeight;
      const width = viewport?.width || window.innerWidth;

      dialog.style.setProperty("--pb-card-lead-vh", height + "px");
      dialog.style.setProperty("--pb-card-lead-vw", width + "px");
      dialog.style.setProperty("--pb-card-lead-top", (viewport?.offsetTop || 0) + "px");
      dialog.style.setProperty("--pb-card-lead-left", (viewport?.offsetLeft || 0) + "px");
      dialog.dataset.short = String(height < 520);
      dialog.dataset.tiny = String(height < 300);
    }

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    updateViewport();
    window.addEventListener("resize", updateViewport);
    viewport?.addEventListener("resize", updateViewport);
    viewport?.addEventListener("scroll", updateViewport);

    if (!dialog.open) dialog.showModal();

    // Switch to smaller spacing rather than introducing a scrollbar.
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => {
            const available = viewport?.height || window.innerHeight;
            if (dialog.getBoundingClientRect().height > available - 12) {
              if (dialog.dataset.short !== "true") {
                dialog.dataset.short = "true";
              } else if (dialog.dataset.tiny !== "true") {
                dialog.dataset.tiny = "true";
              }
            }
          });

    observer?.observe(dialog);
    // Do not immediately trigger the mobile keyboard.
    closeRef.current?.focus({ preventScroll: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", updateViewport);
      viewport?.removeEventListener("resize", updateViewport);
      viewport?.removeEventListener("scroll", updateViewport);

      const pendingRequest = requestRef.current;
      requestRef.current = null;
      pendingRequest?.abort();
      submitLock.current = false;

      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;

      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [open]);

  useEffect(() => {
    if (open && submitted) {
      successRef.current?.focus({ preventScroll: true });
    }
  }, [open, submitted]);

  const handleClose = () => {
    // Do not interrupt an in-flight request or generate a duplicate lead.
    if (submitLock.current) return;
    setLeadName("");
    setLeadPhone("");
    setLeadError("");
    setSubmitted(false);
    onClose?.();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitLock.current) return;

    const name = leadName.trim();
    const phone = normalizeMobilePhone(leadPhone);

    if (!name) {
      setLeadError("Please enter your full name.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setLeadError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    const controller = new AbortController();
    requestRef.current = controller;
    submitLock.current = true;
    setSubmitting(true);
    setLeadError("");

    const timeout = window.setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify(
          buildLeadPayload(
            name,
            phone,
            propertyTitle,
            source,
            isBrochure,
            window.location.href,
            document.title
          )
        ),
      });

      const data = await response.json().catch(() => null);

      // If externally closed/unmounted, do not update stale form state.
      if (requestRef.current !== controller) return;

      if (!response.ok || data?.success !== true) {
        const message = typeof data?.message === "string" ? data.message : "";
        setLeadError(
          message && message.length <= 100
            ? message
            : "Unable to submit your request. Please try again."
        );
        return;
      }

      // Includes the backend's success response for recent duplicate leads.
      setLeadName("");
      setLeadPhone("");
      setSubmitted(true);
    } catch (error) {
      if (requestRef.current !== controller) return;

      setLeadError(
        error?.name === "AbortError"
          ? "We could not confirm your request. Please call us or try again."
          : "Something went wrong. Please try again or contact our advisor directly."
      );
    } finally {
      window.clearTimeout(timeout);

      if (requestRef.current === controller) {
        requestRef.current = null;
        submitLock.current = false;
        setSubmitting(false);
      }
    }
  };

  if (!open || typeof document === "undefined") return null;

  // Parent property cards already render this dialog in a document.body portal.
  return (
    <dialog
      ref={dialogRef}
      className="pb-card-lead-modal"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      aria-modal="true"
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom
        ) {
          handleClose();
        }
      }}
    >
      <style>{`
            /* PropertyPreview light modal design, isolated to the homepage cards. */
            .pb-card-lead-modal {
              --pb-card-lead-green: #103e2d;
              --pb-card-lead-gold: #9b742e;
              --pb-card-lead-muted: #536259;
              --pb-card-lead-line: #e0dcd2;
              position: fixed; inset: auto;
              top: calc(var(--pb-card-lead-top, 0px) + var(--pb-card-lead-vh, 100dvh) / 2);
              left: calc(var(--pb-card-lead-left, 0px) + var(--pb-card-lead-vw, 100vw) / 2);
              transform: translate(-50%, -50%);
              width: min(456px, calc(var(--pb-card-lead-vw, 100vw) - 24px));
              max-width: none; max-height: none; height: max-content; margin: 0;
              padding: 0; overflow: hidden; box-sizing: border-box; color-scheme: light;
              border: 1px solid #e6dcc7; border-radius: 22px;
              color: var(--pb-card-lead-green); background: #fffefa;
              box-shadow: 0 24px 80px rgba(8,25,18,.28), 0 3px 12px rgba(8,25,18,.10);
              font-family: Inter, sans-serif;
            }
            .pb-card-lead-modal::backdrop {
              background: rgba(8,22,17,.60);
              backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);
            }
            .pb-card-lead-modal *, .pb-card-lead-modal *::before, .pb-card-lead-modal *::after { box-sizing: border-box; }
            .pb-card-lead-content { position: relative; background: #fffefa; }
            .pb-card-lead-header {
              padding: 20px 24px 14px; border-bottom: 1px solid #e6dfd1;
              background: linear-gradient(120deg,#f8f3e8 0%,#fffefa 63%,#f3f7ef 100%);
            }
            .pb-card-lead-close {
              position:absolute; z-index:2; top:15px; right:17px; width:34px; height:34px;
              display:grid; place-items:center; border:1px solid #dcded3; border-radius:50%;
              background:#fffefa; color:#52665b; cursor:pointer;
              transition:color .2s, background-color .2s, border-color .2s;
            }
            .pb-card-lead-close:hover { color:#103e2d; background:#edf2e9; border-color:#bfcfbe; }
            .pb-card-lead-eyebrow {
              display:flex; align-items:center; gap:8px; padding-right:40px;
              color:#8c692b; font-size:10px; font-weight:700; letter-spacing:1.8px;
              text-transform:uppercase; line-height:1.3; margin:0 0 8px;
            }
            .pb-card-lead-eyebrow::before { content:""; width:25px; height:2px; flex-shrink:0; background:#b38e4a; border-radius:2px; }
            .pb-card-lead-title {
              margin:0; padding-right:28px; font-family:"Cormorant Garamond",Georgia,"Times New Roman",serif;
              font-size:33px; font-weight:600; line-height:1.06; letter-spacing:-1.05px; color:#103e2d;
            }
            .pb-card-lead-project {
              margin:6px 0 0; font-size:13px; font-weight:600; line-height:1.35; color:#83612c;
              overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
            }
            .pb-card-lead-description { margin:4px 0 0; font-size:12px; color:var(--pb-card-lead-muted); line-height:1.4; }
            .pb-card-lead-form { padding:14px 24px 16px; display:grid; gap:9px; }
            .pb-card-lead-fields { display:grid; gap:8px; min-width:0; }
            .pb-card-lead-label {
              display:block; margin:0 0 4px; font-size:11px; line-height:1.2;
              letter-spacing:0; text-transform:none; font-weight:600; color:#314b3c;
            }
            .pb-card-lead-input, .pb-card-lead-phone {
              display:block; width:100%; height:41px; border:1px solid #dcded4; background:#fff;
              border-radius:10px; color:#173e31; font:inherit; font-size:14px;
              outline:none; transition:border-color .2s, box-shadow .2s, background-color .2s;
            }
            .pb-card-lead-input { padding:0 12px; }
            .pb-card-lead-input::placeholder, .pb-card-lead-phone input::placeholder { color:#737e76; }
            .pb-card-lead-input:hover, .pb-card-lead-phone:hover { border-color:#a8b8a9; }
            .pb-card-lead-input:focus, .pb-card-lead-phone:focus-within {
              border-color:#648972; box-shadow:0 0 0 3px rgba(16,62,45,.10);
            }
            .pb-card-lead-phone { display:flex; align-items:center; overflow:hidden; }
            .pb-card-lead-phone > span {
              height:100%; padding:0 11px; display:flex; align-items:center; gap:5px; flex-shrink:0;
              color:#344c3e; border-right:1px solid #e3e4dc; background:#f4f7f1; font-size:13px; font-weight:600;
            }
            .pb-card-lead-phone input {
              width:100%; min-width:0; height:100%; outline:none; border:0; background:transparent;
              color:#173e31; font:inherit; padding:0 11px;
            }
            .pb-card-lead-modal button:focus-visible, .pb-card-lead-modal a:focus-visible {
              outline:2px solid #8d713c; outline-offset:2px;
            }
            .pb-card-lead-notice { margin:0; font-size:10px; line-height:1.35; text-align:center; color:#536259; }
            .pb-card-lead-error { margin:0; color:#a43831; font-size:11px; line-height:1.35; overflow-wrap:anywhere; }
            .pb-card-lead-submit {
              width:100%; min-height:44px; border:1px solid #103e2d; border-radius:10px;
              display:flex; gap:9px; align-items:center; justify-content:center; padding:9px 12px;
              color:#fff; background:linear-gradient(105deg,#103e2d,#21543e);
              font-size:13px; font-weight:600; line-height:1.3; letter-spacing:.05px;
              text-transform:none; cursor:pointer; box-shadow:0 5px 14px rgba(16,62,45,.18);
              text-decoration:none; transition:background .2s, box-shadow .2s, transform .2s;
            }
            .pb-card-lead-secondary { background:#fff; border-color:#bdcabb; color:#103e2d; box-shadow:none; }
            .pb-card-lead-submit svg { flex-shrink:0; color:#e4c67f; }
            .pb-card-lead-submit:hover:not(:disabled) { background:linear-gradient(105deg,#174c38,#2a644b); box-shadow:0 7px 16px rgba(16,62,45,.23); }
            .pb-card-lead-secondary:hover:not(:disabled) { background:#edf3e9; box-shadow:none; }
            .pb-card-lead-submit:active:not(:disabled) { transform:translateY(1px); }
            .pb-card-lead-modal button:disabled { opacity:.55; cursor:wait; }
            .pb-card-lead-contact { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:8px; font-size:12px; line-height:1.2; }
            .pb-card-lead-contact a {
              min-height:34px; padding:6px; border:1px solid #dce2d8; border-radius:9px; background:#fff;
              color:#315a43; font-weight:600; text-decoration:none; display:flex; justify-content:center;
              align-items:center; gap:6px; transition:border-color .2s, background-color .2s;
            }
            .pb-card-lead-contact a:hover { color:#103e2d; background:#eff5ec; border-color:#adc2ad; }
            .pb-card-lead-success { display:grid; justify-items:center; gap:13px; padding:44px 24px 23px; text-align:center; }
            .pb-card-lead-success .pb-card-lead-title { padding:0; }
            .pb-card-lead-success-icon {
              width:49px; height:49px; display:grid; place-items:center;
              border:1px solid #d9cbb0; border-radius:50%; color:#103e2d; background:#f4eedf;
            }
            .pb-card-lead-success .pb-card-lead-project { width:100%; }
            .pb-card-lead-actions { display:flex; gap:8px; align-items:center; }
            @media (max-width: 480px) {
              .pb-card-lead-header { padding:16px 18px 11px; }
              .pb-card-lead-form { padding:12px 18px 14px; }
              .pb-card-lead-title { font-size:30px; }
              .pb-card-lead-input, .pb-card-lead-phone { font-size:16px; }
            }
            /* Compact single-step mode prevents internal scrolling on short screens. */
            .pb-card-lead-modal[data-short="true"] .pb-card-lead-header { padding:11px 17px 8px; }
            .pb-card-lead-modal[data-short="true"] .pb-card-lead-close { top:9px; right:11px; width:29px; height:29px; }
            .pb-card-lead-modal[data-short="true"] .pb-card-lead-eyebrow { margin-bottom:5px; letter-spacing:1.3px; font-size:9px; }
            .pb-card-lead-modal[data-short="true"] .pb-card-lead-title { font-size:25px; letter-spacing:-.6px; }
            .pb-card-lead-modal[data-short="true"] .pb-card-lead-project { margin-top:4px; font-size:11px; }
            .pb-card-lead-modal[data-short="true"] .pb-card-lead-description { display:none; }
            .pb-card-lead-modal[data-short="true"] .pb-card-lead-form { padding:9px 17px 11px; gap:7px; }
            .pb-card-lead-modal[data-short="true"] .pb-card-lead-fields { gap:6px; }
            .pb-card-lead-modal[data-short="true"] .pb-card-lead-label { margin-bottom:3px; font-size:10px; }
            .pb-card-lead-modal[data-short="true"] .pb-card-lead-input, .pb-card-lead-modal[data-short="true"] .pb-card-lead-phone { height:36px; }
            .pb-card-lead-modal[data-short="true"] .pb-card-lead-submit { min-height:37px; }
            .pb-card-lead-modal[data-short="true"] .pb-card-lead-contact { display:none; }
            .pb-card-lead-modal[data-short="true"] .pb-card-lead-success { padding:30px 17px 12px; gap:7px; }
            .pb-card-lead-modal[data-short="true"] .pb-card-lead-success-icon { width:36px; height:36px; }
            .pb-card-lead-modal[data-short="true"] .pb-card-lead-success .pb-card-lead-description { display:block; }
            /* Very short keyboard/landscape view: only essential controls. */
            .pb-card-lead-modal[data-tiny="true"] .pb-card-lead-eyebrow,
            .pb-card-lead-modal[data-tiny="true"] .pb-card-lead-header .pb-card-lead-project { display:none; }
            .pb-card-lead-modal[data-tiny="true"] .pb-card-lead-header { padding:8px 16px; }
            .pb-card-lead-modal[data-tiny="true"] .pb-card-lead-title { font-size:22px; }
            .pb-card-lead-modal[data-tiny="true"] .pb-card-lead-form { padding:7px 16px 9px; gap:6px; }
            .pb-card-lead-modal[data-tiny="true"] .pb-card-lead-input,
            .pb-card-lead-modal[data-tiny="true"] .pb-card-lead-phone { height:34px; }
            @media (min-width: 440px) {
              .pb-card-lead-modal[data-tiny="true"] .pb-card-lead-fields {
                grid-template-columns:minmax(0,1fr) minmax(0,1fr);
              }
            }
            .pb-card-lead-modal[data-tiny="true"] .pb-card-lead-success-icon { display:none; }
            .pb-card-lead-modal[data-tiny="true"] .pb-card-lead-success { padding-top:14px; }
            @media (prefers-reduced-motion: reduce) {
              .pb-card-lead-modal *, .pb-card-lead-modal *::before, .pb-card-lead-modal *::after { transition:none !important; }
            }
            .pb-card-lead-modal[data-tiny="true"] .pb-card-lead-title { padding-right:26px; }
      `}</style>

      <motion.div
        className="pb-card-lead-content"
        initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <button
          ref={closeRef}
          type="button"
          className="pb-card-lead-close"
          aria-label="Close property enquiry"
          disabled={submitting}
          onClick={handleClose}
        >
          <X size={17} aria-hidden="true" />
        </button>

        {submitted ? (
          <div className="pb-card-lead-success">
            <div className="pb-card-lead-success-icon">
              <Check size={25} aria-hidden="true" />
            </div>
            <h2
              ref={successRef}
              tabIndex={-1}
              id={titleId}
              className="pb-card-lead-title"
            >
              Thank You!
            </h2>
            <p id={descriptionId} className="pb-card-lead-description">
              {isBrochure
                ? brochureUrl
                  ? "Your brochure request is confirmed. Open the brochure below."
                  : "Our property advisor will contact you and share the brochure shortly."
                : "Your enquiry has been received. Our property advisor will contact you shortly."}
            </p>

            <p className="pb-card-lead-project" title={propertyTitle}>
              {propertyTitle}
            </p>

            {isBrochure && brochureUrl && (
              <a
                href={brochureUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pb-card-lead-submit"
              >
                <Download size={16} aria-hidden="true" />
                Open / Download Brochure
              </a>
            )}

            <button
              type="button"
              onClick={handleClose}
              className="pb-card-lead-submit pb-card-lead-secondary"
            >
              Continue Exploring
            </button>
          </div>
        ) : (
          <>
            <header className="pb-card-lead-header">
              <p className="pb-card-lead-eyebrow">Private Access</p>
              <h2 id={titleId} className="pb-card-lead-title">
                {isBrochure ? "Download Brochure" : "Property Enquiry"}
              </h2>
              <p className="pb-card-lead-project" title={propertyTitle}>
                {propertyTitle}
              </p>
              <p id={descriptionId} className="pb-card-lead-description">
                {isBrochure
                  ? "Get access to the brochure, pricing and floor plans."
                  : "Speak with our property advisor for personalised guidance."}
              </p>
            </header>

            <form
              className="pb-card-lead-form"
              onSubmit={handleSubmit}
              noValidate
              aria-busy={submitting}
            >
              <div className="pb-card-lead-fields">
                <div>
                  <label htmlFor={nameId} className="pb-card-lead-label">
                    Full Name
                  </label>
                  <input
                    id={nameId}
                    name="name"
                    className="pb-card-lead-input"
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={120}
                    placeholder="Enter your full name"
                    value={leadName}
                    disabled={submitting}
                    onChange={(event) => {
                      setLeadName(event.target.value);
                      setLeadError("");
                    }}
                  />
                </div>

                <div>
                  <label htmlFor={phoneId} className="pb-card-lead-label">
                    Mobile Number
                  </label>
                  <div className="pb-card-lead-phone">
                    <span>
                      <span aria-hidden="true">🇮🇳</span> +91
                    </span>
                    <input
                      id={phoneId}
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel-national"
                      required
                      placeholder="Enter mobile number"
                      value={leadPhone}
                      disabled={submitting}
                      onChange={(event) => {
                        setLeadPhone(
                          normalizeMobilePhone(event.target.value).slice(0, 15)
                        );
                        setLeadError("");
                      }}
                    />
                  </div>
                </div>
              </div>

              {leadError && (
                <p role="alert" className="pb-card-lead-error">
                  {leadError}
                </p>
              )}

              <div className="pb-card-lead-actions">
                <button
                  type="submit"
                  className="pb-card-lead-submit"
                  disabled={submitting}
                  aria-describedby={noticeId}
                >
                  {submitting
                    ? "Processing..."
                    : isBrochure
                      ? "Download Brochure"
                      : "Request Consultation"}
                  {!submitting && (
                    isBrochure
                      ? <Download size={16} aria-hidden="true" />
                      : <ArrowRight size={16} aria-hidden="true" />
                  )}
                </button>
              </div>

              <p id={noticeId} className="pb-card-lead-notice">
                By submitting, you agree to be contacted about this enquiry.
              </p>

              <div className="pb-card-lead-contact">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={13} aria-hidden="true" />
                  WhatsApp
                </a>
                <a href={`tel:${CONTACT_PHONE}`}>
                  <Phone size={13} aria-hidden="true" />
                  Call +91 9090-106-101
                </a>
              </div>
            </form>
          </>
        )}
      </motion.div>
    </dialog>
  );
}
