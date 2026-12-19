"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, MessageCircle, Phone, X } from "lucide-react";

const CONTACT_PHONE = "+919090106101";
const WHATSAPP_URL =
  "https://wa.me/919090106101?text=" +
  encodeURIComponent(
    "Hi Property Bouquet, I would like to request a private property consultation."
  );

const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
];

// Same Indian mobile-number normalization as PropertyPreview.
function normalizeConsultationPhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.length === 12 && digits.startsWith("91")
    ? digits.slice(2)
    : digits;
}

// Keep the original Navbar consultation lead classification.
// Include the page and campaign context supported by the lead controller.
function buildConsultationPayload(name, phone, currentUrl, pageTitle) {
  const url = new URL(currentUrl);
  const campaign = {};

  for (const key of UTM_KEYS) {
    const value = url.searchParams.get(key);
    if (value) campaign[key] = value.slice(0, 200);
  }

  return {
    name,
    phone,
    property: "General Consultation",
    source: "Private Consultation",
    leadType: "Private Consultation",
    countryCode: "+91",
    consent: true,
    consentMethod: "form_submission",
    enquiryIntent: "consultation",
    pageUrl: url.origin + url.pathname,
    pagePath: url.pathname,
    pageTitle: String(pageTitle || "").slice(0, 500),
    ...campaign,
  };
}

export default function NavbarConsultationModal({ open, onClose }) {
  const id = useId();
  const titleId = `${id}-consultation-title`;
  const descriptionId = `${id}-consultation-description`;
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

  // Support both the existing conditionally mounted HomePageClient and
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

      dialog.style.setProperty("--pb-consult-vh", height + "px");
      dialog.style.setProperty("--pb-consult-vw", width + "px");
      dialog.style.setProperty("--pb-consult-top", (viewport?.offsetTop || 0) + "px");
      dialog.style.setProperty("--pb-consult-left", (viewport?.offsetLeft || 0) + "px");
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
    const phone = normalizeConsultationPhone(leadPhone);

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
          buildConsultationPayload(
            name,
            phone,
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
            : "Unable to submit your consultation request. Please try again."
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

  // The portal avoids clipping by the homepage or fixed navbar wrappers.
  return createPortal(
    <dialog
      ref={dialogRef}
      className="pb-consult-modal"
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
            /* PropertyPreview light consultation design, isolated to the navbar modal. */
            .pb-consult-modal {
              --pb-consult-green: #103e2d;
              --pb-consult-gold: #9b742e;
              --pb-consult-muted: #536259;
              --pb-consult-line: #e0dcd2;
              position: fixed; inset: auto;
              top: calc(var(--pb-consult-top, 0px) + var(--pb-consult-vh, 100dvh) / 2);
              left: calc(var(--pb-consult-left, 0px) + var(--pb-consult-vw, 100vw) / 2);
              transform: translate(-50%, -50%);
              width: min(456px, calc(var(--pb-consult-vw, 100vw) - 24px));
              max-width: none; max-height: none; height: max-content; margin: 0;
              padding: 0; overflow: hidden; box-sizing: border-box; color-scheme: light;
              border: 1px solid #e6dcc7; border-radius: 22px;
              color: var(--pb-consult-green); background: #fffefa;
              box-shadow: 0 24px 80px rgba(8,25,18,.28), 0 3px 12px rgba(8,25,18,.10);
              font-family: Inter, sans-serif;
            }
            .pb-consult-modal::backdrop {
              background: rgba(8,22,17,.60);
              backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);
            }
            .pb-consult-modal *, .pb-consult-modal *::before, .pb-consult-modal *::after { box-sizing: border-box; }
            .pb-consult-content { position: relative; background: #fffefa; }
            .pb-consult-header {
              padding: 20px 24px 14px; border-bottom: 1px solid #e6dfd1;
              background: linear-gradient(120deg,#f8f3e8 0%,#fffefa 63%,#f3f7ef 100%);
            }
            .pb-consult-close {
              position:absolute; z-index:2; top:15px; right:17px; width:34px; height:34px;
              display:grid; place-items:center; border:1px solid #dcded3; border-radius:50%;
              background:#fffefa; color:#52665b; cursor:pointer;
              transition:color .2s, background-color .2s, border-color .2s;
            }
            .pb-consult-close:hover { color:#103e2d; background:#edf2e9; border-color:#bfcfbe; }
            .pb-consult-eyebrow {
              display:flex; align-items:center; gap:8px; padding-right:40px;
              color:#8c692b; font-size:10px; font-weight:700; letter-spacing:1.8px;
              text-transform:uppercase; line-height:1.3; margin:0 0 8px;
            }
            .pb-consult-eyebrow::before { content:""; width:25px; height:2px; flex-shrink:0; background:#b38e4a; border-radius:2px; }
            .pb-consult-title {
              margin:0; padding-right:28px; font-family:"Cormorant Garamond",Georgia,"Times New Roman",serif;
              font-size:33px; font-weight:600; line-height:1.06; letter-spacing:-1.05px; color:#103e2d;
            }
            .pb-consult-project {
              margin:6px 0 0; font-size:13px; font-weight:600; line-height:1.35; color:#83612c;
              overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
            }
            .pb-consult-description { margin:4px 0 0; font-size:12px; color:var(--pb-consult-muted); line-height:1.4; }
            .pb-consult-form { padding:14px 24px 16px; display:grid; gap:9px; }
            .pb-consult-fields { display:grid; gap:8px; min-width:0; }
            .pb-consult-label {
              display:block; margin:0 0 4px; font-size:11px; line-height:1.2;
              letter-spacing:0; text-transform:none; font-weight:600; color:#314b3c;
            }
            .pb-consult-input, .pb-consult-phone {
              display:block; width:100%; height:41px; border:1px solid #dcded4; background:#fff;
              border-radius:10px; color:#173e31; font:inherit; font-size:14px;
              outline:none; transition:border-color .2s, box-shadow .2s, background-color .2s;
            }
            .pb-consult-input { padding:0 12px; }
            .pb-consult-input::placeholder, .pb-consult-phone input::placeholder { color:#737e76; }
            .pb-consult-input:hover, .pb-consult-phone:hover { border-color:#a8b8a9; }
            .pb-consult-input:focus, .pb-consult-phone:focus-within {
              border-color:#648972; box-shadow:0 0 0 3px rgba(16,62,45,.10);
            }
            .pb-consult-phone { display:flex; align-items:center; overflow:hidden; }
            .pb-consult-phone > span {
              height:100%; padding:0 11px; display:flex; align-items:center; gap:5px; flex-shrink:0;
              color:#344c3e; border-right:1px solid #e3e4dc; background:#f4f7f1; font-size:13px; font-weight:600;
            }
            .pb-consult-phone input {
              width:100%; min-width:0; height:100%; outline:none; border:0; background:transparent;
              color:#173e31; font:inherit; padding:0 11px;
            }
            .pb-consult-modal button:focus-visible, .pb-consult-modal a:focus-visible {
              outline:2px solid #8d713c; outline-offset:2px;
            }
            .pb-consult-notice { margin:0; font-size:10px; line-height:1.35; text-align:center; color:#536259; }
            .pb-consult-error { margin:0; color:#a43831; font-size:11px; line-height:1.35; overflow-wrap:anywhere; }
            .pb-consult-submit {
              width:100%; min-height:44px; border:1px solid #103e2d; border-radius:10px;
              display:flex; gap:9px; align-items:center; justify-content:center; padding:9px 12px;
              color:#fff; background:linear-gradient(105deg,#103e2d,#21543e);
              font-size:13px; font-weight:600; line-height:1.3; letter-spacing:.05px;
              text-transform:none; cursor:pointer; box-shadow:0 5px 14px rgba(16,62,45,.18);
              text-decoration:none; transition:background .2s, box-shadow .2s, transform .2s;
            }
            .pb-consult-secondary { background:#fff; border-color:#bdcabb; color:#103e2d; box-shadow:none; }
            .pb-consult-secondary:hover:not(:disabled) { background:#edf3e9; box-shadow:none; }
            .pb-consult-submit svg { flex-shrink:0; color:#e4c67f; }
            .pb-consult-submit:hover:not(:disabled) { background:linear-gradient(105deg,#174c38,#2a644b); box-shadow:0 7px 16px rgba(16,62,45,.23); }
            .pb-consult-submit:active:not(:disabled) { transform:translateY(1px); }
            .pb-consult-modal button:disabled { opacity:.55; cursor:wait; }
            .pb-consult-contact { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:8px; font-size:12px; line-height:1.2; }
            .pb-consult-contact a {
              min-height:34px; padding:6px; border:1px solid #dce2d8; border-radius:9px; background:#fff;
              color:#315a43; font-weight:600; text-decoration:none; display:flex; justify-content:center;
              align-items:center; gap:6px; transition:border-color .2s, background-color .2s;
            }
            .pb-consult-contact a:hover { color:#103e2d; background:#eff5ec; border-color:#adc2ad; }
            .pb-consult-success { display:grid; justify-items:center; gap:13px; padding:44px 24px 23px; text-align:center; }
            .pb-consult-success .pb-consult-title { padding:0; }
            .pb-consult-success-icon {
              width:49px; height:49px; display:grid; place-items:center;
              border:1px solid #d9cbb0; border-radius:50%; color:#103e2d; background:#f4eedf;
            }
            .pb-consult-success .pb-consult-project { width:100%; }
            .pb-consult-actions { display:flex; gap:8px; align-items:center; }
            @media (max-width: 480px) {
              .pb-consult-header { padding:16px 18px 11px; }
              .pb-consult-form { padding:12px 18px 14px; }
              .pb-consult-title { font-size:30px; }
              .pb-consult-input, .pb-consult-phone { font-size:16px; }
            }
            /* Compact single-step mode prevents internal scrolling on short screens. */
            .pb-consult-modal[data-short="true"] .pb-consult-header { padding:11px 17px 8px; }
            .pb-consult-modal[data-short="true"] .pb-consult-close { top:9px; right:11px; width:29px; height:29px; }
            .pb-consult-modal[data-short="true"] .pb-consult-eyebrow { margin-bottom:5px; letter-spacing:1.3px; font-size:9px; }
            .pb-consult-modal[data-short="true"] .pb-consult-title { font-size:25px; letter-spacing:-.6px; }
            .pb-consult-modal[data-short="true"] .pb-consult-project { margin-top:4px; font-size:11px; }
            .pb-consult-modal[data-short="true"] .pb-consult-description { display:none; }
            .pb-consult-modal[data-short="true"] .pb-consult-form { padding:9px 17px 11px; gap:7px; }
            .pb-consult-modal[data-short="true"] .pb-consult-fields { gap:6px; }
            .pb-consult-modal[data-short="true"] .pb-consult-label { margin-bottom:3px; font-size:10px; }
            .pb-consult-modal[data-short="true"] .pb-consult-input, .pb-consult-modal[data-short="true"] .pb-consult-phone { height:36px; }
            .pb-consult-modal[data-short="true"] .pb-consult-submit { min-height:37px; }
            .pb-consult-modal[data-short="true"] .pb-consult-contact { display:none; }
            .pb-consult-modal[data-short="true"] .pb-consult-success { padding:30px 17px 12px; gap:7px; }
            .pb-consult-modal[data-short="true"] .pb-consult-success-icon { width:36px; height:36px; }
            .pb-consult-modal[data-short="true"] .pb-consult-success .pb-consult-description { display:block; }
            /* Very short keyboard/landscape view: only essential controls. */
            .pb-consult-modal[data-tiny="true"] .pb-consult-eyebrow,
            .pb-consult-modal[data-tiny="true"] .pb-consult-header .pb-consult-project { display:none; }
            .pb-consult-modal[data-tiny="true"] .pb-consult-header { padding:8px 16px; }
            .pb-consult-modal[data-tiny="true"] .pb-consult-title { font-size:22px; }
            .pb-consult-modal[data-tiny="true"] .pb-consult-form { padding:7px 16px 9px; gap:6px; }
            .pb-consult-modal[data-tiny="true"] .pb-consult-input,
            .pb-consult-modal[data-tiny="true"] .pb-consult-phone { height:34px; }
            @media (min-width: 440px) {
              .pb-consult-modal[data-tiny="true"] .pb-consult-fields {
                grid-template-columns:minmax(0,1fr) minmax(0,1fr);
              }
            }
            .pb-consult-modal[data-tiny="true"] .pb-consult-success-icon { display:none; }
            .pb-consult-modal[data-tiny="true"] .pb-consult-success { padding-top:14px; }
            @media (prefers-reduced-motion: reduce) {
              .pb-consult-modal *, .pb-consult-modal *::before, .pb-consult-modal *::after { transition:none !important; }
            }
            .pb-consult-modal[data-short="true"] .pb-consult-contact { display:none; }
            .pb-consult-modal[data-tiny="true"] .pb-consult-title { padding-right:26px; }
      `}</style>

      <motion.div
        className="pb-consult-content"
        initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <button
          ref={closeRef}
          type="button"
          className="pb-consult-close"
          aria-label="Close consultation"
          disabled={submitting}
          onClick={handleClose}
        >
          <X size={17} aria-hidden="true" />
        </button>

        {submitted ? (
          <div className="pb-consult-success">
            <div className="pb-consult-success-icon">
              <Check size={25} aria-hidden="true" />
            </div>
            <h2
              ref={successRef}
              tabIndex={-1}
              id={titleId}
              className="pb-consult-title"
            >
              Thank You!
            </h2>
            <p id={descriptionId} className="pb-consult-description">
              Your consultation request has been received. Our property
              advisor will contact you shortly.
            </p>

            <button
              type="button"
              onClick={handleClose}
              className="pb-consult-submit pb-consult-secondary"
            >
              Continue Exploring
            </button>
          </div>
        ) : (
          <>
            <header className="pb-consult-header">
              <p className="pb-consult-eyebrow">Private Access</p>
              <h2 id={titleId} className="pb-consult-title">
                Private Consultation
              </h2>
              <p id={descriptionId} className="pb-consult-description">
                Speak with our property advisor for personalised guidance.
              </p>
            </header>

            <form
              className="pb-consult-form"
              onSubmit={handleSubmit}
              noValidate
              aria-busy={submitting}
            >
              <div className="pb-consult-fields">
                <div>
                  <label htmlFor={nameId} className="pb-consult-label">
                    Full Name
                  </label>
                  <input
                    id={nameId}
                    name="name"
                    className="pb-consult-input"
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
                  <label htmlFor={phoneId} className="pb-consult-label">
                    Mobile Number
                  </label>
                  <div className="pb-consult-phone">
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
                          normalizeConsultationPhone(event.target.value).slice(0, 15)
                        );
                        setLeadError("");
                      }}
                    />
                  </div>
                </div>
              </div>

              {leadError && (
                <p role="alert" className="pb-consult-error">
                  {leadError}
                </p>
              )}

              <div className="pb-consult-actions">
                <button
                  type="submit"
                  className="pb-consult-submit"
                  disabled={submitting}
                  aria-describedby={noticeId}
                >
                  {submitting ? "Processing..." : "Request Consultation"}
                  {!submitting && <ArrowRight size={16} aria-hidden="true" />}
                </button>
              </div>

              <p id={noticeId} className="pb-consult-notice">
                By submitting, you agree to be contacted about this enquiry.
              </p>

              <div className="pb-consult-contact">
                <a
                  href={WHATSAPP_URL}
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
    </dialog>,
    document.body
  );
}
