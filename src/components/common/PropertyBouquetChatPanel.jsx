"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  BadgeCheck,
  Building2,
  Check,
  CircleStop,
  Clock3,
  GitCompare,
  Headset,
  Loader2,
  Mail,
  MapPin,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
const apiUrl = (path) => `${API_BASE_URL}${path}`;

const CHAT_ENDPOINT = "/api/assistant/chat";
const PROPERTIES_ENDPOINT = "/api/properties";
const LEAD_ENDPOINT = "/api/leads";
const MAX_MESSAGE_LENGTH = 2500;
const MAX_ASSISTANT_MESSAGE_LENGTH = 10000;
const MAX_RESPONSES = 10;
const SESSION_WINDOW_MS = 24 * 60 * 60 * 1000;
const CHAT_SESSION_STORAGE_KEY = "pb_assistant_visitor_session_v3";
const CHAT_GUEST_SCOPE_KEY = "pb_assistant_guest_scope_v1";
const CHAT_CONVERSATION_STORAGE_PREFIX = "pb_assistant_conversation_v3";
const MAX_SAVED_MESSAGES = 80;
const CONVERSATION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const WELCOME_MESSAGE =
  "Welcome to Property Bouquet. I’m your AI property assistant. Tell me what you’re looking for and I’ll help narrow down relevant published projects, explain the trade-offs, and connect you with an advisor when needed. Start with a few preferences below, or ask me anything.";

const POSITIVE_CONFIRMATION =
  /^(?:yes|yes please|yeah|yep|sure|okay|ok|please|go ahead|that would be great|please do|arrange it|do that|sounds good|haan|han|ji haan|jee haan|bilkul|theek hai|thik hai|kar do|kar dijiye|haan kar do|haan please|हाँ|हां|जी|बिल्कुल|ठीक है|कर दीजिए|कर दो)[.! ]*$/iu;
const DIRECT_CALL_REQUEST =
  /\b(call me|give me a call|callback|call back|request (?:an? )?(?:expert )?call|arrange (?:an? )?(?:expert )?call|schedule (?:an? )?(?:expert )?call|book (?:an? )?(?:expert )?call|speak to (?:an? )?(?:expert|advisor|agent|consultant)|talk to (?:an? )?(?:expert|advisor|agent|consultant)|connect me (?:with|to) (?:an? )?(?:expert|advisor|agent|consultant)|have someone call)\b|\b(?:arrange|schedule|book|request|organise|organize)\s+(?:an?\s+)?(?:advisor|expert|consultant|sales team|property team)\s+(?:call|callback|visit)\b|\b(?:advisor|expert|sales team|property team|consultant)\s+(?:se|ko)\s+(?:baat|connect|call)\b|\b(?:mujhe|humko|hume|mere liye)\s+(?:advisor|expert|team|consultant)\s+(?:se\s+)?(?:baat|call|connect)\b|\b(?:baat|call|phone|contact)\s+(?:karwa|kara|kar)\s*(?:do|dijiye|dena)?\b|\b(?:call|phone)\s+kar(?:\s+do|\s+dijiye|wa\s+do)?\b|\b(?:advisor|expert|consultant)\s+chahiye\b|(?:मुझे|हम|मेरे लिए).{0,35}(?:सलाहकार|एडवाइजर|एडवाइज़र|एक्सपर्ट|कॉल|फोन).{0,35}(?:बात|कर|चाहिए|जोड़)|(?:सलाहकार|एडवाइजर|एडवाइज़र|एक्सपर्ट).{0,35}(?:से बात|से जोड़|कॉल कर|चाहिए)/iu;
const NEGATIVE_CALL_REQUEST =
  /\b(?:don't|do not|dont|no|not now|maybe later|not interested)\b.{0,35}\b(?:call|callback|advisor|expert|phone)\b|\b(?:call|callback|advisor|expert|phone)\b.{0,35}\b(?:nahi|mat|baad mein|baad me)\b|\b(?:abhi nahi|baad mein|baad me|mat karo|mat karna)\b.{0,35}\b(?:call|phone|advisor|expert|callback)\b|(?:कॉल|फोन|सलाहकार|एडवाइजर|एडवाइज़र|एक्सपर्ट).{0,35}(?:नहीं|मत|बाद में)|(?:अभी नहीं|बाद में|मत कीजिए).{0,35}(?:कॉल|फोन|सलाहकार|एडवाइजर)/iu;
const CALL_OFFER =
  /\b(?:would you like|shall i|should i|can i|may i|want me to).{0,85}\b(?:arrange|schedule|book|request|organise|organize|connect|have|ask).{0,60}\b(?:an? )?(?:expert|advisor|property|sales)? ?(?:call|callback|team|specialist|advisor)\b|\b(?:i can|i'd be happy to|let me).{0,45}\b(?:arrange|schedule|book|request)\b.{0,45}\b(?:an? )?(?:expert )?(?:call|callback)\b|\b(?:kya main|main aapke liye).{0,90}\b(?:advisor|expert|team|consultant).{0,70}\b(?:call|connect|baat|arrange|karwa)\b|(?:क्या मैं|क्या आप चाहेंगे).{0,100}(?:सलाहकार|एडवाइजर|एडवाइज़र|एक्सपर्ट|टीम|advisor|expert|consultant).{0,70}(?:कॉल|call|बात|जोड़|कनेक्ट|व्यवस्था|arrange|connect)/iu;

const memoryVisitorSessions = new Map();

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function createVisitorUuid() {
  if (typeof window !== "undefined" && window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (character) => {
    const random = Math.floor(Math.random() * 16);
    const value = character === "x" ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

function decodeJwtPayload(token) {
  try {
    const payload = String(token || "").split(".")[1];
    if (!payload) return null;
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    return JSON.parse(window.atob(padded));
  } catch {
    return null;
  }
}

// Use the signed-in account ID as the browser storage namespace. The decoded
// payload is only used to choose a local key; the backend verifies the token.
function getCurrentUserScope() {
  if (typeof window === "undefined") return "guest:server";
  try {
    const token = window.localStorage.getItem("token");
    const payload = token ? decodeJwtPayload(token) : null;
    const userId = payload?.id || payload?._id || payload?.userId || payload?.sub;
    if (userId && /^[a-f0-9]{12,}$/i.test(String(userId))) return `user:${String(userId)}`;

    let guestScope = window.localStorage.getItem(CHAT_GUEST_SCOPE_KEY);
    if (!guestScope || !/^[a-f0-9-]{36}$/i.test(guestScope)) {
      guestScope = createVisitorUuid();
      window.localStorage.setItem(CHAT_GUEST_SCOPE_KEY, guestScope);
    }
    return `guest:${guestScope}`;
  } catch {
    return "guest:private-browser";
  }
}

function getSessionStorageKey(scope = getCurrentUserScope()) {
  return `${CHAT_SESSION_STORAGE_KEY}:${scope}`;
}

function getConversationStorageKey(scope = getCurrentUserScope()) {
  return `${CHAT_CONVERSATION_STORAGE_PREFIX}:${scope}`;
}

function sanitizeSavedMessages(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => item && ["user", "assistant"].includes(item.role) && typeof item.text === "string")
    .slice(-MAX_SAVED_MESSAGES)
    .map((item) => ({
      id: typeof item.id === "string" ? item.id : makeId(),
      role: item.role,
      text: item.text.slice(0, item.role === "user" ? MAX_MESSAGE_LENGTH : MAX_ASSISTANT_MESSAGE_LENGTH),
    }));
}

function readLocalConversation(scope) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(getConversationStorageKey(scope));
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (!saved || !Number.isFinite(Number(saved.updatedAt))) return null;
    if (Date.now() - Number(saved.updatedAt) > CONVERSATION_TTL_MS) return null;
    return {
      ...saved,
      messages: sanitizeSavedMessages(saved.messages),
    };
  } catch {
    return null;
  }
}

function writeLocalConversation(scope, conversation) {
  if (typeof window === "undefined" || !scope) return;
  try {
    window.localStorage.setItem(
      getConversationStorageKey(scope),
      JSON.stringify({
        ...conversation,
        messages: sanitizeSavedMessages(conversation.messages),
        updatedAt: Date.now(),
      })
    );
  } catch (error) {
    console.warn("[Property Bouquet Chat] Local conversation backup could not be saved:", error?.message || error);
  }
}

function createVisitorSession() {
  const now = Date.now();
  return {
    id: createVisitorUuid(),
    createdAt: now,
    expiresAt: now + SESSION_WINDOW_MS,
    responsesUsed: 0,
    leadSubmitted: false,
  };
}

function getOrCreateVisitorSession(scope = getCurrentUserScope()) {
  const memorySession = memoryVisitorSessions.get(scope);
  if (typeof window === "undefined") {
    if (!memorySession || memorySession.expiresAt <= Date.now()) {
      const created = createVisitorSession();
      memoryVisitorSessions.set(scope, created);
      return created;
    }
    return memorySession;
  }

  try {
    const raw = window.localStorage.getItem(getSessionStorageKey(scope));
    if (raw) {
      const saved = JSON.parse(raw);
      const validId = typeof saved?.id === "string" && /^[a-f0-9-]{36}$/i.test(saved.id);
      const validExpiry = Number.isFinite(Number(saved?.expiresAt));

      if (validId && validExpiry && Number(saved.expiresAt) > Date.now()) {
        const session = {
          id: saved.id,
          createdAt: Number(saved.createdAt) || Date.now(),
          expiresAt: Number(saved.expiresAt),
          responsesUsed: Math.max(0, Math.min(MAX_RESPONSES, Number(saved.responsesUsed) || 0)),
          leadSubmitted: saved.leadSubmitted === true,
        };
        memoryVisitorSessions.set(scope, session);
        return session;
      }
    }

    // Quota identity rotates after 24 hours; the saved conversation is kept separately.
    const created = createVisitorSession();
    memoryVisitorSessions.set(scope, created);
    window.localStorage.setItem(getSessionStorageKey(scope), JSON.stringify(created));
    return created;
  } catch {
    if (!memoryVisitorSessions.get(scope) || memoryVisitorSessions.get(scope).expiresAt <= Date.now()) {
      memoryVisitorSessions.set(scope, createVisitorSession());
    }
    return memoryVisitorSessions.get(scope);
  }
}

function persistVisitorSession(session, changes = {}, scope = getCurrentUserScope()) {
  if (!session?.id) return session;
  const next = { ...session, ...changes };
  memoryVisitorSessions.set(scope, next);
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(getSessionStorageKey(scope), JSON.stringify(next));
    }
  } catch {
    // Keep the session in memory when browser storage is unavailable.
  }
  return next;
}

function getAssistantAuthHeaders(extra = {}) {
  const headers = { ...extra };
  if (typeof window !== "undefined") {
    try {
      const token = window.localStorage.getItem("token");
      if (token) headers.Authorization = `Bearer ${token}`;
    } catch {
      // Guest conversations use the browser backup when auth storage is unavailable.
    }
  }
  return headers;
}

function extractContactDetails(history) {
  const userMessages = (history || []).filter((item) => item?.role === "user");
  let phone = "";
  let name = "";

  for (const item of [...userMessages].reverse()) {
    const value = String(item.text || item.content || "");
    const phoneMatch = value.match(/(?:\+?91[\s().-]*)?([6-9](?:[\s().-]*\d){9})(?!\d)/);
    if (!phone && phoneMatch) phone = phoneMatch[1].replace(/\D/g, "");

    if (!name) {
      const nameMatch = value.match(/(?:my name is|i am|i'm|this is|name\s*[:=-]|mera naam(?: hai)?|mera name(?: hai)?)\s+([\p{L}\p{M}][\p{L}\p{M} .'-]{1,49})/iu);
      let candidate = nameMatch?.[1] || "";
      if (!candidate && phoneMatch) {
        candidate = value.slice(0, phoneMatch.index)
          .replace(/^(?:hi|hello)\s+/i, "")
          .replace(/^[,;:\s-]+|[,;:\s-]+$/g, "");
      }
      candidate = candidate
        .split(/\b(?:and|aur|my|i|phone|number|mobile|no|call|contact)\b/i)[0]
        .trim()
        .replace(/\s+(?:hai|hoon|hun|is)$/iu, "")
        .replace(/^[,;:\s-]+|[.,;:\s-]+$/g, "");
      const nonNameOpening = /^(?:interested|looking|searching|planning|considering|from|based|here|happy|unable|currently|seeking|thinking|going|ready|exploring|visiting|new|a|an|the)\b/i;
      if (nonNameOpening.test(candidate)) candidate = "";
      if (candidate.length >= 2 && candidate.length <= 50 && /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u.test(candidate)) {
        name = candidate;
      }
    }
  }

  return { name, phone };
}

function deriveLeadInterest(history) {
  const userMessages = (history || [])
    .filter((item) => item?.role === "user" && typeof item.text === "string")
    .map((item) => item.text
      .replace(/\b[6-9](?:[\s().-]*\d){9}\b/g, "[mobile number]")
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]")
      .trim())
    .filter(Boolean)
    .slice(-4);

  return userMessages.join(" | ").slice(0, 450);
}

function formatMoney(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return "Not available in listing";
  if (number >= 10000000) return `₹${(number / 10000000).toFixed(2)} Cr`;
  if (number >= 100000) return `₹${(number / 100000).toFixed(2)} L`;
  return `₹${number.toLocaleString("en-IN")}`;
}

function getPropertyTitle(property) {
  return property?.coreDetails?.title || property?.title || property?.projectName || "Untitled project";
}

function getDeveloperName(property) {
  const developer = property?.coreDetails?.developerRef;
  return property?.coreDetails?.developerName || (typeof developer === "object" ? developer?.name : "") || "Not available in listing";
}

function getLocationName(property) {
  const location = property?.locationData?.locationRef;
  return property?.locationData?.locationName || property?.locationData?.customLocation || (typeof location === "object" ? location?.name : "") || property?.locationData?.address || "Not available in listing";
}

function getPriceLabel(property) {
  const core = property?.coreDetails || {};
  if (core.priceOnRequest) return "Price on request";
  const low = Number(core.startingPrice);
  const high = Number(core.maxPrice);
  if (Number.isFinite(low) && low > 0 && Number.isFinite(high) && high > 0 && high > low) {
    return `${formatMoney(low)} – ${formatMoney(high)}`;
  }
  if (Number.isFinite(low) && low > 0) return `${formatMoney(low)} onwards`;
  return "Not available in listing";
}

function getConfigurations(property) {
  const configs = Array.isArray(property?.unitConfigurations) ? property.unitConfigurations : [];
  const plots = Array.isArray(property?.gatedContent?.plotConfigurations) ? property.gatedContent.plotConfigurations : [];
  const values = [
    ...configs.map((item) => [item?.unitType, item?.area, item?.price].filter(Boolean).join(" · ")),
    ...plots.map((item) => [item?.plotType, item?.plotArea, item?.price].filter(Boolean).join(" · ")),
  ].filter(Boolean);
  return values.length ? values.join("; ") : "Not available in listing";
}

function getAmenities(property) {
  const amenities = Array.isArray(property?.overview?.amenities) ? property.overview.amenities : [];
  const values = amenities.map((item) => item?.heading || item?.title).filter(Boolean);
  return values.length ? values.slice(0, 8).join(", ") : "Not available in listing";
}

function isPublicProperty(property) {
  const status = String(property?.status ?? "").toLowerCase();
  return status === "published" && property?.isActive !== false && property?.isDeleted !== true;
}

function getComparisonRows(properties) {
  const metric = (property, getter) => getter(property) || "Not available in listing";
  return [
    { label: "Developer", values: properties.map((p) => metric(p, getDeveloperName)) },
    { label: "Location", values: properties.map((p) => metric(p, getLocationName)) },
    { label: "Category", values: properties.map((p) => p?.categoryData?.categoryName || "Not available in listing") },
    { label: "Starting price", values: properties.map(getPriceLabel) },
    { label: "Configurations", values: properties.map(getConfigurations) },
    { label: "Project status", values: properties.map((p) => p?.heroSection?.propertyStatus || p?.keyMetrics?.status || "Not available in listing") },
    { label: "Land area", values: properties.map((p) => p?.keyMetrics?.landArea || "Not available in listing") },
    { label: "Possession", values: properties.map((p) => p?.keyMetrics?.possession || "Not available in listing") },
    { label: "Units", values: properties.map((p) => p?.keyMetrics?.totalUnits ? String(p.keyMetrics.totalUnits) : "Not available in listing") },
    { label: "Towers", values: properties.map((p) => p?.keyMetrics?.totalTowers ? String(p.keyMetrics.totalTowers) : "Not available in listing") },
    { label: "RERA", values: properties.map((p) => p?.keyMetrics?.reraNumber || "Not available in listing") },
    { label: "Amenities", values: properties.map(getAmenities) },
  ];
}

async function fetchPublishedProperties() {
  const response = await fetch(apiUrl(PROPERTIES_ENDPOINT), {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "same-origin",
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data?.success === false) {
    throw new Error(data?.message || `Unable to load properties (${response.status}).`);
  }
  const list = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : Array.isArray(data?.properties) ? data.properties : [];
  return list.filter(isPublicProperty).sort((a, b) => getPropertyTitle(a).localeCompare(getPropertyTitle(b)));
}

async function postAssistantLead(details) {
  const cleanName = String(details?.name || "").trim();
  const digits = String(details?.phone || "").replace(/\D/g, "");
  const cleanEmail = String(details?.email || "").trim();
  const interest = String(details?.interest || "").trim();

  if (!cleanName) throw new Error("Please enter your name.");
  if (!/^[6-9]\d{9}$/.test(digits)) {
    throw new Error("Please enter a valid 10-digit Indian mobile number.");
  }
  if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error("Please enter a valid email address or leave it blank.");
  }

  const payload = {
    name: cleanName,
    phone: digits,
    email: cleanEmail,
    property: interest || "Property Bouquet Assistant - General Enquiry",
    source: "Website - Floating Contact Widget",
    leadType: "Private Consultation",
    pageUrl: window.location.href,
    pagePath: window.location.pathname,
    pageTitle: document.title || "Property Bouquet",
  };

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 20000);

  let response;
  try {
    response = await fetch(apiUrl(LEAD_ENDPOINT), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      credentials: API_BASE_URL ? "include" : "same-origin",
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch (fetchError) {
    if (fetchError?.name === "AbortError") {
      throw new Error("The enquiry request timed out. Please try submitting again.");
    }
    throw new Error("We could not connect to the enquiry server. Please check your connection and try again.");
  } finally {
    window.clearTimeout(timeoutId);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data?.success !== true) {
    const detail = data?.message || data?.error;
    throw new Error(detail || `Lead submission failed (${response.status}). Please try again.`);
  }
  return { data, cleanName, digits };
}

function leadReceiptMessage(data, cleanName, digits) {
  const leadReference = data?.data?._id ? ` Reference: ${String(data.data._id).slice(-8)}.` : "";
  return data?.duplicate
    ? `Thank you, ${cleanName}. We have already received a recent enquiry from this number and our team can follow up on your request.`
    : `Thank you, ${cleanName}. Your enquiry has been successfully submitted to Property Bouquet. Our team can follow up on +91 ******${digits.slice(-4)}.${leadReference}`;
}

async function readSseStream(response, onDelta) {
  if (!response.body) throw new Error("The assistant did not return a response stream. Please try again.");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let receivedText = false;

  const processBlock = (block) => {
    const data = block.split(/\r?\n/).filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trim()).join("\n");
    if (!data || data === "[DONE]") return;
    let event;
    try { event = JSON.parse(data); } catch { return; }
    if (event.type === "response.output_text.delta" && typeof event.delta === "string") {
      receivedText = true;
      onDelta(event.delta);
      return;
    }
    if (event.type === "error" || event.type === "response.failed") {
      throw new Error(event.message || event.error?.message || event.response?.error?.message || "The assistant could not complete this response.");
    }
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop() || "";
      blocks.forEach(processBlock);
    }
    buffer += decoder.decode();
    if (buffer.trim()) processBlock(buffer);
  } finally {
    reader.releaseLock();
  }
  if (!receivedText) throw new Error("The assistant returned an empty response. Please try again.");
}

function prepareAssistantMessages(history) {
  const source = (Array.isArray(history) ? history : []).slice(-12);
  const prepared = [];
  const maxTotal = 28000;
  let total = 0;

  // Keep the newest context first so long conversations do not exceed the
  // backend's request-size guard or cause every later message to fail.
  for (let index = source.length - 1; index >= 0; index -= 1) {
    const item = source[index];
    if (!item || !["user", "assistant"].includes(item.role)) continue;

    const messageLimit = item.role === "user"
      ? MAX_MESSAGE_LENGTH
      : MAX_ASSISTANT_MESSAGE_LENGTH;
    let content = String(item.text || "").trim().slice(0, messageLimit);
    if (!content) continue;

    const remaining = maxTotal - total;
    if (content.length > remaining) {
      // Never drop the latest user question; older context can be shortened.
      if (index === source.length - 1 && item.role === "user") {
        content = content.slice(-remaining);
      } else if (item.role === "assistant" && remaining >= 300) {
        content = content.slice(-remaining);
      } else {
        continue;
      }
    }

    if (!content) continue;
    prepared.push({ role: item.role, content });
    total += content.length;
    if (total >= maxTotal) break;
  }

  return prepared.reverse();
}

function formatResetTime(timestamp) {
  if (!timestamp) return "within 24 hours";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "within 24 hours";
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function AssistantMark({ size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M24 7v4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="24" cy="5.5" r="2.5" fill="#D9B875" />
      <rect x="10" y="12" width="28" height="25" rx="8" fill="#173B2B" stroke="#E9D6A8" strokeWidth="2" />
      <path d="M10 21H8.5A2.5 2.5 0 0 0 6 23.5v3A2.5 2.5 0 0 0 8.5 29H10M38 21h1.5a2.5 2.5 0 0 1 2.5 2.5v3a2.5 2.5 0 0 1-2.5 2.5H38" stroke="#D9B875" strokeWidth="2" strokeLinecap="round" />
      <circle cx="18.5" cy="23" r="2.1" fill="#F1D99F" />
      <circle cx="29.5" cy="23" r="2.1" fill="#F1D99F" />
      <path d="M18 29.5c1.6 1.7 3.6 2.5 6 2.5s4.4-.8 6-2.5" stroke="#F4E8CC" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function renderInline(rawText, keyPrefix, tone = "assistant") {
  // Some model responses escape Markdown characters. Normalise those first so
  // bold and italic formatting is rendered instead of showing the raw markers.
  const text = String(rawText ?? "").replace(/\\([*_`])/g, "$1");
  const tokenPattern = /(\*\*[\s\S]+?\*\*|__[\s\S]+?__|`[^`\n]+`|\*[^*\n]+\*|_[^_\n]+_|\[[^\]]+\]\(https?:\/\/[^)\s]+\)|https?:\/\/[^\s<>]+)/g;
  const parts = text.split(tokenPattern);
  const isUser = tone === "user";

  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    const markdownLink = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
    const rawUrl = part.match(/^https?:\/\/[^\s<>]+$/);

    if (markdownLink) {
      return (
        <a
          key={key}
          href={markdownLink[2]}
          target="_blank"
          rel="noopener noreferrer"
          className={`font-semibold underline underline-offset-2 ${
            isUser ? "text-[#F4DDAA] decoration-white/40 hover:text-white" : "text-[#98702C] decoration-[#C9A24D]/50 hover:text-[#173B2B]"
          }`}
        >
          {markdownLink[1]}
          <ArrowUpRight className="ml-0.5 inline-block" size={11} />
        </a>
      );
    }

    if (rawUrl) {
      const safeUrl = part.replace(/[.,!?;:)\]]+$/, "");
      const trailing = part.slice(safeUrl.length);
      return (
        <span key={key} className="contents">
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`break-all font-semibold underline underline-offset-2 ${
              isUser ? "text-[#F4DDAA] decoration-white/40 hover:text-white" : "text-[#98702C] decoration-[#C9A24D]/50 hover:text-[#173B2B]"
            }`}
          >
            {safeUrl}
          </a>
          {trailing}
        </span>
      );
    }

    if (
      (part.startsWith("**") && part.endsWith("**") && part.length > 4) ||
      (part.startsWith("__") && part.endsWith("__") && part.length > 4)
    ) {
      return (
        <strong key={key} className={`font-bold ${isUser ? "text-white" : "text-[#173B2B]"}`}>
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (
      (part.startsWith("*") && part.endsWith("*") && part.length > 2) ||
      (part.startsWith("_") && part.endsWith("_") && part.length > 2)
    ) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }

    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={key}
          className={`rounded px-1 py-0.5 font-mono text-[0.92em] ${
            isUser ? "bg-white/15 text-white" : "bg-[#F3F0E8] text-[#5B4928]"
          }`}
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    // Do not expose unmatched Markdown delimiters if a model response contains
    // an incomplete bold/italic marker. Plain text remains readable.
    const cleanPart = part.replace(/\\([*_`])/g, "$1").replace(/\*\*/g, "").replace(/__/g, "");
    return <span key={key}>{cleanPart}</span>;
  });
}

function MessageText({ text, tone = "assistant" }) {
  const lines = String(text ?? "").replace(/\r/g, "").split("\n");
  const blocks = [];
  let index = 0;
  let blockNumber = 0;

  const isTableRow = (line) => {
    const value = line.trim();
    return value.includes("|") && (value.startsWith("|") || value.endsWith("|"));
  };
  const isTableDivider = (line) =>
    /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
  const tableCells = (line) =>
    line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
  const isHeading = (line) => /^#{1,4}\s+/.test(line.trim());
  const isBullet = (line) => /^\s*[-*+]\s+/.test(line);
  const isNumbered = (line) => /^\s*\d+[.)]\s+/.test(line);
  const isQuote = (line) => /^\s*>\s?/.test(line);
  const isFence = (line) => /^\s*```/.test(line);
  const isRule = (line) => /^\s*(?:---+|___+|\*\s*\*\s*\*+)\s*$/.test(line);
  const startsBlock = (line, nextLine = "") =>
    isHeading(line) || isBullet(line) || isNumbered(line) || isQuote(line) ||
    isFence(line) || isRule(line) || (isTableRow(line) && isTableDivider(nextLine));

  while (index < lines.length) {
    const line = lines[index].trimEnd();
    const key = `block-${blockNumber++}`;

    if (!line.trim()) {
      index += 1;
      continue;
    }

    // Fenced code blocks are rendered as text, never as executable HTML.
    if (isFence(line)) {
      const language = line.trim().replace(/^```/, "").trim();
      index += 1;
      const codeLines = [];
      while (index < lines.length && !isFence(lines[index])) {
        codeLines.push(lines[index]);
        index += 1;
      }
      if (index < lines.length) index += 1;
      blocks.push(
        <pre key={key} className="my-2 max-w-full overflow-x-auto rounded-xl border border-[#E8E1D2] bg-[#F4F1E9] p-3 text-[10px] leading-relaxed text-[#39463C]">
          {language && <span className="mb-1 block text-[8px] font-semibold uppercase tracking-wider text-[#9A8253]">{language}</span>}
          <code className="whitespace-pre-wrap break-words font-mono">{codeLines.join("\n")}</code>
        </pre>
      );
      continue;
    }

    // Only treat pipe-separated content as a table when a Markdown divider
    // follows the header. This avoids turning ordinary sentences into tables.
    if (isTableRow(line) && index + 1 < lines.length && isTableDivider(lines[index + 1])) {
      const headers = tableCells(line);
      index += 2;
      const rows = [];
      while (index < lines.length && isTableRow(lines[index]) && lines[index].trim()) {
        rows.push(tableCells(lines[index]));
        index += 1;
      }
      blocks.push(
        <div key={key} className="my-2 max-w-full overflow-x-auto rounded-xl border border-[#E8E1D2]">
          <table className="w-full min-w-[290px] border-collapse text-left text-[10px] leading-relaxed">
            <thead className="bg-[#F4F0E5] text-[#314638]">
              <tr>
                {headers.map((cell, cellIndex) => (
                  <th key={cellIndex} className="border-b border-[#E3D8BD] px-2.5 py-2 font-bold">
                    {renderInline(cell, `${key}-head-${cellIndex}`, tone)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="odd:bg-white even:bg-[#FBFAF7]">
                  {headers.map((_, cellIndex) => (
                    <td key={cellIndex} className="border-b border-[#F0ECE3] px-2.5 py-2 align-top">
                      {renderInline(row[cellIndex] ?? "—", `${key}-row-${rowIndex}-${cellIndex}`, tone)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    const heading = line.trim().match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      const level = heading[1].length;
      const headingClass = level <= 2
        ? "pt-1 text-[12px] font-bold leading-snug text-[#173B2B]"
        : "pt-1 text-[11px] font-bold leading-snug text-[#314638]";
      blocks.push(
        <p key={key} className={headingClass}>
          {renderInline(heading[2], key, tone)}
        </p>
      );
      index += 1;
      continue;
    }

    if (isRule(line)) {
      blocks.push(<div key={key} className="my-2 h-px bg-[#EAE4D7]" />);
      index += 1;
      continue;
    }

    if (isQuote(line)) {
      const quoteLines = [];
      while (index < lines.length && isQuote(lines[index])) {
        quoteLines.push(lines[index].replace(/^\s*>\s?/, "").trim());
        index += 1;
      }
      blocks.push(
        <blockquote key={key} className="my-1 border-l-2 border-[#C9A24D] pl-3 text-[#647066]">
          {quoteLines.map((quoteLine, quoteIndex) => (
            <p key={quoteIndex}>{renderInline(quoteLine, `${key}-quote-${quoteIndex}`, tone)}</p>
          ))}
        </blockquote>
      );
      continue;
    }

    if (isBullet(line) || isNumbered(line)) {
      const ordered = isNumbered(line);
      const items = [];
      while (index < lines.length && (ordered ? isNumbered(lines[index]) : isBullet(lines[index]))) {
        const itemText = lines[index].trim().replace(ordered ? /^\d+[.)]\s+/ : /^[-*+]\s+/, "");
        items.push(itemText);
        index += 1;
      }
      const ListTag = ordered ? "ol" : "ul";
      blocks.push(
        <ListTag
          key={key}
          className={ordered ? "my-1.5 list-decimal space-y-1 pl-5 marker:font-semibold marker:text-[#98702C]" : "my-1.5 list-disc space-y-1 pl-5 marker:text-[#C49A4A]"}
        >
          {items.map((item, itemIndex) => (
            <li key={itemIndex} className="pl-0.5">
              {renderInline(item, `${key}-item-${itemIndex}`, tone)}
            </li>
          ))}
        </ListTag>
      );
      continue;
    }

    // Join wrapped lines in a paragraph while preserving intentional blank
    // lines as paragraph breaks.
    const paragraphLines = [line.trim()];
    index += 1;
    while (index < lines.length && lines[index].trim()) {
      const nextLine = lines[index].trim();
      const followingLine = index + 1 < lines.length ? lines[index + 1] : "";
      if (startsBlock(nextLine, followingLine)) break;
      paragraphLines.push(nextLine);
      index += 1;
    }
    blocks.push(
      <p key={key} className="leading-[1.7]">
        {renderInline(paragraphLines.join(" "), key, tone)}
      </p>
    );
  }

  return <div className="space-y-2 break-words">{blocks}</div>;
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2.5" aria-label="Assistant is responding">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D8C18B]/60 bg-[#F1E8D5] text-[#173B2B]">
        <AssistantMark size={21} />
      </div>
      <div className="rounded-[17px] rounded-bl-[5px] border border-[#EAE5D9] bg-white px-4 py-3 shadow-[0_4px_14px_rgba(26,43,33,0.05)]">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((dot) => (
            <motion.span
              key={dot}
              className="h-1.5 w-1.5 rounded-full bg-[#A88748]"
              animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 0.7, repeat: Infinity, delay: dot * 0.13 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function PropertyMatchStarter({ onSubmit, onBrowse, onCompare, onAdvisor }) {
  const [location, setLocation] = useState("Gurgaon / Gurugram");
  const [budget, setBudget] = useState("₹2–3 Cr");
  const [propertyType, setPropertyType] = useState("Any property type");
  const [purpose, setPurpose] = useState("End use");

  const selectClass = "h-10 w-full min-w-0 rounded-xl border border-[#E6E0D3] bg-white px-3 text-[11px] text-[#344438] outline-none transition focus:border-[#B99A59] focus:ring-2 focus:ring-[#C9A24D]/10";

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(
      `Help me shortlist Property Bouquet's currently published properties using these preferences:\n- Preferred location: ${location}\n- Budget: ${budget}\n- Property type: ${propertyType}\n- Purpose: ${purpose}\n\nUse only matching published inventory from the Property collection. Recommend up to three relevant projects with their actual listed location, starting price, configurations and possession where available. Explain why each matches and clearly mark missing details as not stated. If you need one essential detail to refine the shortlist, ask only one focused question.`
    );
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-4 ml-0 flex-none h-auto min-h-fit w-full min-w-0 self-stretch overflow-hidden rounded-2xl border border-[#DCD1B8] bg-white shadow-[0_8px_24px_rgba(23,42,28,0.055)] sm:ml-10 sm:w-[calc(100%-2.5rem)]"
      aria-label="Find a property matching your preferences"
    >
      <div className="flex items-center gap-3 border-b border-[#EEE9DE] bg-[linear-gradient(110deg,#FBF8EF,#FFFFFF)] px-4 py-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E4D4AC] bg-[#F5ECD7] text-[#82632D]"><SlidersHorizontal size={17} /></span>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-bold text-[#173B2B]">Build your property shortlist</p>
          <p className="mt-0.5 text-[10px] leading-relaxed text-[#80887C]">Choose a few preferences to get relevant published options.</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="space-y-3 p-3.5 sm:p-4">
        <div className="grid min-w-0 grid-cols-1 gap-3 min-[460px]:grid-cols-2">
          <label className="block min-w-0">
            <span className="mb-1.5 block text-[10px] font-semibold text-[#667267]">Preferred location</span>
            <select value={location} onChange={(event) => setLocation(event.target.value)} className={selectClass}>
              {[
                "Gurgaon / Gurugram", "Dwarka Expressway", "Golf Course Road", "Golf Course Extension Road", "SPR Road", "Sohna", "New Gurgaon", "Delhi NCR", "Noida", "Any location / flexible",
              ].map((value) => <option key={value}>{value}</option>)}
            </select>
          </label>
          <label className="block min-w-0">
            <span className="mb-1.5 block text-[10px] font-semibold text-[#667267]">Approximate budget</span>
            <select value={budget} onChange={(event) => setBudget(event.target.value)} className={selectClass}>
              {["Under ₹1 Cr", "₹1–2 Cr", "₹2–3 Cr", "₹3–5 Cr", "₹5–10 Cr", "₹10 Cr+", "Flexible / not decided"].map((value) => <option key={value}>{value}</option>)}
            </select>
          </label>
          <label className="block min-w-0">
            <span className="mb-1.5 block text-[10px] font-semibold text-[#667267]">Property type</span>
            <select value={propertyType} onChange={(event) => setPropertyType(event.target.value)} className={selectClass}>
              {["Any property type", "Apartments", "Independent floors", "Residential plots", "Villas / farmhouses", "Commercial property"].map((value) => <option key={value}>{value}</option>)}
            </select>
          </label>
          <label className="block min-w-0">
            <span className="mb-1.5 block text-[10px] font-semibold text-[#667267]">Your objective</span>
            <select value={purpose} onChange={(event) => setPurpose(event.target.value)} className={selectClass}>
              {["End use", "Investment", "Second home", "Still exploring"].map((value) => <option key={value}>{value}</option>)}
            </select>
          </label>
        </div>
        <button type="submit" className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[linear-gradient(145deg,#244A35_0%,#0E281B_100%)] px-4 text-[11px] font-bold text-[#F6E8C4] shadow-sm transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24D]">
          Find matching properties <ArrowUpRight size={14} />
        </button>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-[#F0ECE3] pt-3">
          <button type="button" onClick={onBrowse} className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#536557] transition hover:text-[#95702F]"><Building2 size={12} /> Browse all</button>
          <button type="button" onClick={onCompare} className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#536557] transition hover:text-[#95702F]"><GitCompare size={12} /> Compare projects</button>
          <button type="button" onClick={onAdvisor} className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#536557] transition hover:text-[#95702F]"><Headset size={12} /> Advisor call</button>
        </div>
      </form>
    </motion.section>
  );
}

function LeadCaptureCard({
  name,
  phone,
  email,
  interest,
  onNameChange,
  onPhoneChange,
  onEmailChange,
  onInterestChange,
  onSubmit,
  submitting,
  submitted,
  error,
  onDismiss,
  required = false,
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-4 ml-0 flex-none h-auto min-h-fit w-full max-w-full self-stretch overflow-hidden rounded-2xl border border-[#D8C69A] bg-white shadow-[0_12px_32px_rgba(31,47,36,0.10)] sm:ml-10 sm:w-[calc(100%-2.5rem)] sm:max-w-[340px]"
      aria-label="Request a property consultation"
    >
      <div className="flex items-center gap-3 border-b border-[#EEE7D8] bg-[linear-gradient(110deg,#FBF8EF,#FFFFFF)] px-4 py-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E4D4AC] bg-[#F5ECD7] text-[#785D2B]">
          <Headset size={19} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-[#173B2B]">Speak with a property advisor</p>
          <p className="mt-0.5 text-[10px] leading-relaxed text-[#7A8178]">Share your details and the team can follow up.</p>
        </div>
        {!submitted && !required && (
          <button type="button" onClick={onDismiss} className="rounded-full p-2 text-[#8B9088] transition hover:bg-[#F0EEE8] hover:text-[#36483B]" aria-label="Dismiss contact form">
            <X size={15} />
          </button>
        )}
      </div>
      {submitted ? (
        <div className="flex items-start gap-3 px-4 py-5">
          <BadgeCheck size={22} className="mt-0.5 shrink-0 text-[#23865A]" />
          <div>
            <p className="text-sm font-bold text-[#1C6847]">Enquiry received</p>
            <p className="mt-1 text-xs leading-relaxed text-[#5E6B61]">Your details have been saved. The Property Bouquet team can follow up with you.</p>
          </div>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-3.5 p-4">
          <div>
            <label htmlFor="pb-chat-lead-name" className="mb-1.5 block text-[11px] font-semibold text-[#536157]">Full name <span className="text-red-500">*</span></label>
            <input id="pb-chat-lead-name" type="text" value={name} onChange={(event) => onNameChange(event.target.value)} maxLength={150} autoComplete="name" placeholder="Enter your name" required disabled={submitting} className="h-11 w-full rounded-xl border border-[#E4E0D6] bg-[#FCFBF8] px-3.5 text-sm text-[#1D2E23] outline-none transition placeholder:text-[#A2A69E] focus:border-[#C9A24D] focus:bg-white focus:ring-2 focus:ring-[#C9A24D]/10 disabled:opacity-60" />
          </div>
          <div>
            <label htmlFor="pb-chat-lead-phone" className="mb-1.5 block text-[11px] font-semibold text-[#536157]">Mobile number <span className="text-red-500">*</span></label>
            <div className="flex h-11 overflow-hidden rounded-xl border border-[#E4E0D6] bg-[#FCFBF8] focus-within:border-[#C9A24D] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#C9A24D]/10">
              <span className="flex items-center border-r border-[#E4E0D6] px-3.5 text-xs font-semibold text-[#657367]">+91</span>
              <input id="pb-chat-lead-phone" type="tel" inputMode="numeric" pattern="[6-9][0-9]{9}" value={phone} onChange={(event) => onPhoneChange(event.target.value.replace(/\D/g, "").slice(0, 10))} maxLength={10} autoComplete="tel-national" placeholder="10-digit mobile number" required disabled={submitting} className="min-w-0 flex-1 bg-transparent px-3.5 text-sm text-[#1D2E23] outline-none placeholder:text-[#A2A69E] disabled:opacity-60" />
            </div>
          </div>
          <div>
            <label htmlFor="pb-chat-lead-email" className="mb-1.5 block text-[11px] font-semibold text-[#536157]">Email address <span className="font-normal text-[#92988F]">(optional)</span></label>
            <div className="relative">
              <Mail size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9AA397]" />
              <input id="pb-chat-lead-email" type="email" value={email} onChange={(event) => onEmailChange(event.target.value)} maxLength={254} autoComplete="email" placeholder="you@example.com" disabled={submitting} className="h-11 w-full rounded-xl border border-[#E4E0D6] bg-[#FCFBF8] pl-10 pr-3.5 text-sm text-[#1D2E23] outline-none transition placeholder:text-[#A2A69E] focus:border-[#C9A24D] focus:bg-white focus:ring-2 focus:ring-[#C9A24D]/10 disabled:opacity-60" />
            </div>
          </div>
          <div>
            <label htmlFor="pb-chat-lead-interest" className="mb-1.5 block text-[11px] font-semibold text-[#536157]">Project or location of interest <span className="font-normal text-[#92988F]">(optional)</span></label>
            <input id="pb-chat-lead-interest" type="text" value={interest} onChange={(event) => onInterestChange(event.target.value)} maxLength={500} placeholder="e.g. Golf Course Extension, 3 BHK" disabled={submitting} className="h-11 w-full rounded-xl border border-[#E4E0D6] bg-[#FCFBF8] px-3.5 text-sm text-[#1D2E23] outline-none transition placeholder:text-[#A2A69E] focus:border-[#C9A24D] focus:bg-white focus:ring-2 focus:ring-[#C9A24D]/10 disabled:opacity-60" />
          </div>
          {error && <p role="alert" className="rounded-xl border border-[#F0D2C8] bg-[#FFF3EF] px-3 py-2.5 text-xs leading-relaxed text-[#974B3D]">{error}</p>}
          <button type="submit" disabled={submitting || !name.trim() || !/^[6-9]\d{9}$/.test(phone)} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[linear-gradient(145deg,#244A35_0%,#0E281B_100%)] px-4 text-xs font-bold tracking-wide text-[#F6E8C4] shadow-[0_5px_14px_rgba(18,57,39,0.15)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45">
            {submitting ? <><Loader2 size={15} className="animate-spin" /> Submitting…</> : <>Submit enquiry <ArrowUpRight size={14} /></>}
          </button>
          <p className="text-center text-[9px] leading-relaxed text-[#92988F]">Your details are used to respond to this enquiry.</p>
        </form>
      )}
    </motion.section>
  );
}

function PropertyExplorer({
  mode,
  loading,
  error,
  properties,
  search,
  onSearchChange,
  selectedIds,
  onToggle,
  onCompare,
  showComparison,
  onCloseComparison,
  onCloseExplorer,
  onRetry,
  onAskAssistant,
  onRequestAdvisor,
}) {
  const filteredProperties = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return properties;
    return properties.filter((property) => {
      const haystack = [
        getPropertyTitle(property),
        getDeveloperName(property),
        getLocationName(property),
        property?.categoryData?.categoryName,
      ].join(" ").toLowerCase();
      return haystack.includes(query);
    });
  }, [properties, search]);

  const comparedProperties = properties.filter((property) => selectedIds.includes(String(property?._id || property?.id || getPropertyTitle(property))));
  const comparisonRows = getComparisonRows(comparedProperties);
  const isCompareMode = mode === "compare";

  return (
    <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-4 ml-0 min-w-0 w-full max-w-full overflow-hidden rounded-2xl border border-[#D9D0BC] bg-white shadow-[0_10px_30px_rgba(23,42,28,0.07)] sm:ml-10 sm:w-[calc(100%-2.5rem)]" aria-label={isCompareMode ? "Compare published projects" : "Explore published properties"}>
      <div className="flex items-start gap-3 border-b border-[#EEE9DE] bg-[linear-gradient(110deg,#FBF8EF,#FFFFFF)] px-4 py-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E4D4AC] bg-[#F5ECD7] text-[#785D2B]">
          {isCompareMode ? <GitCompare size={18} /> : <Building2 size={18} />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-[#173B2B]">{isCompareMode ? "Compare published projects" : "Explore published properties"}</p>
          <p className="mt-0.5 text-[10px] leading-relaxed text-[#798278]">{isCompareMode ? "Select two or three projects to compare the details available in the live inventory." : "Search current published inventory by project, developer or location."}</p>
        </div>
        <button type="button" onClick={onCloseExplorer} aria-label="Close property explorer" className="rounded-full p-2 text-[#7B857A] transition hover:bg-[#F1EEE6] hover:text-[#173B2B]"><X size={16} /></button>
      </div>

      <div className="space-y-3 p-3.5 sm:p-4">
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9AA397]" />
          <input value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search project, developer or location" aria-label="Search published properties" className="h-11 w-full rounded-xl border border-[#E5E0D4] bg-[#FBFAF7] pl-10 pr-3.5 text-xs text-[#26352B] outline-none transition placeholder:text-[#9AA397] focus:border-[#C9A24D] focus:bg-white focus:ring-2 focus:ring-[#C9A24D]/10" />
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#E5E0D4] px-4 py-8 text-xs text-[#718074]"><Loader2 size={16} className="animate-spin text-[#A78343]" /> Loading published properties…</div>
        ) : error ? (
          <div className="rounded-xl border border-[#F0D2C8] bg-[#FFF7F3] p-4">
            <p className="text-xs font-semibold text-[#874B3D]">Properties could not be loaded</p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#8F655B]">{error}</p>
            <button type="button" onClick={onRetry} className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#173B2B] underline underline-offset-2"><RotateCcw size={12} /> Try again</button>
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E5E0D4] px-4 py-7 text-center">
            <Building2 size={20} className="mx-auto text-[#B4A783]" />
            <p className="mt-2 text-xs font-semibold text-[#445548]">No matching published properties</p>
            <p className="mt-1 text-[10px] text-[#8C958B]">Try another project name, developer or location.</p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2 px-0.5">
              <p className="text-[10px] font-semibold uppercase tracking-[1.2px] text-[#8A8D7D]">{filteredProperties.length} {filteredProperties.length === 1 ? "property" : "properties"} found</p>
              <p className="text-[10px] text-[#8A8D7D]">{selectedIds.length}/3 selected</p>
            </div>
            <div className="max-h-[285px] space-y-2 overflow-y-auto pr-1">
              {filteredProperties.map((property) => {
                const id = String(property?._id || property?.id || getPropertyTitle(property));
                const selected = selectedIds.includes(id);
                const disabled = !selected && selectedIds.length >= 3;
                const imageUrl = property?.media?.heroImageUrl || property?.media?.gallery?.[0] || "";
                return (
                  <div key={id} className={`flex gap-3 rounded-xl border p-2.5 transition ${selected ? "border-[#B99A59] bg-[#FBF8EF]" : "border-[#EEEAE1] bg-white hover:border-[#D9C99F]"}`}>
                    <div className="h-[66px] w-[66px] shrink-0 overflow-hidden rounded-lg bg-[#F1EEE6]">
                      {imageUrl ? <img src={imageUrl} alt="" loading="lazy" className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center text-[#AE9D78]"><Building2 size={23} /></div>}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[#173B2B]">{getPropertyTitle(property)}</p>
                      <p className="mt-1 flex items-center gap-1 truncate text-[10px] text-[#788277]"><MapPin size={10} className="shrink-0" />{getLocationName(property)}</p>
                      <p className="mt-1 truncate text-[10px] font-semibold text-[#95702F]">{getPriceLabel(property)}</p>
                    </div>
                    <button type="button" disabled={disabled} onClick={() => onToggle(id)} aria-pressed={selected} className={`my-auto flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[10px] font-bold transition disabled:cursor-not-allowed disabled:opacity-35 ${selected ? "bg-[#173B2B] text-white" : "border border-[#DED6C5] bg-white text-[#5A655A] hover:border-[#B99A59] hover:text-[#173B2B]"}`}>
                      {selected ? <><Check size={12} /> Added</> : "Add"}
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}

        <div className="flex flex-col-reverse gap-2 border-t border-[#EEE9DE] pt-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[9px] leading-relaxed text-[#8A9288]">Only details present in published listings are compared. Missing details are marked as unavailable.</p>
          <button type="button" onClick={onCompare} disabled={selectedIds.length < 2 || loading} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[linear-gradient(145deg,#244A35_0%,#0E281B_100%)] px-4 text-[10px] font-bold text-[#F6E8C4] shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40">
            <GitCompare size={13} /> Compare {selectedIds.length ? `${selectedIds.length} selected` : "projects"}
          </button>
        </div>

        {showComparison && comparedProperties.length >= 2 && (
          <div className="overflow-hidden rounded-xl border border-[#DCD3C0]">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F6F3EA] px-3.5 py-3">
              <div>
                <p className="text-xs font-bold text-[#173B2B]">Project comparison</p>
                <p className="mt-0.5 text-[9px] text-[#7E867B]">Side-by-side facts from the published property records</p>
              </div>
              <button type="button" onClick={onCloseComparison} className="text-[10px] font-semibold text-[#84642F] underline underline-offset-2">Change selection</button>
            </div>
            <div className="max-w-full overflow-x-auto">
              <table className="w-full min-w-[620px] border-collapse text-left">
                <thead>
                  <tr className="bg-white">
                    <th className="sticky left-0 z-10 w-[125px] border-b border-[#EEE9DE] bg-[#FBFAF7] px-3 py-3 text-[9px] font-bold uppercase tracking-wide text-[#788277]">Details</th>
                    {comparedProperties.map((property) => <th key={String(property?._id || property?.id)} className="min-w-[180px] border-b border-[#EEE9DE] px-3 py-3 text-[11px] font-bold leading-snug text-[#173B2B]">{getPropertyTitle(property)}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map((row, rowIndex) => (
                    <tr key={row.label} className={rowIndex % 2 ? "bg-[#FCFBF8]" : "bg-white"}>
                      <th className="sticky left-0 z-10 border-b border-[#F0ECE3] bg-inherit px-3 py-2.5 text-[10px] font-semibold text-[#677368]">{row.label}</th>
                      {row.values.map((value, index) => <td key={`${row.label}-${index}`} className={`border-b border-[#F0ECE3] px-3 py-2.5 text-[10px] leading-relaxed ${value === "Not available in listing" ? "text-[#A2A69E]" : "text-[#314237]"}`}>{value}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col gap-2 border-t border-[#EEE9DE] bg-white p-3 sm:flex-row">
              <button type="button" onClick={() => onAskAssistant(comparedProperties)} className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-[#F4EBD7] px-3 text-[10px] font-bold text-[#6C5225] transition hover:bg-[#EEDFBF]"><Sparkles size={13} /> Explain these differences</button>
              <button type="button" onClick={() => onRequestAdvisor(comparedProperties.map(getPropertyTitle).join(", "))} className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-[#DCD5C7] bg-white px-3 text-[10px] font-bold text-[#405246] transition hover:border-[#B99A59]"><Headset size={13} /> Discuss with an advisor</button>
            </div>
          </div>
        )}
      </div>
    </motion.section>
  );
}

export default function PropertyBouquetChatPanel({ onClose }) {
  const [messages, setMessages] = useState([{ id: makeId(), role: "assistant", text: WELCOME_MESSAGE }]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const [lastFailedMessage, setLastFailedMessage] = useState("");
  const [awaitingCallConfirmation, setAwaitingCallConfirmation] = useState(false);

  const [leadFormOpen, setLeadFormOpen] = useState(false);
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadInterest, setLeadInterest] = useState("");
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const [leadError, setLeadError] = useState("");

  const [chatSessionId, setChatSessionId] = useState("");
  const [conversationId, setConversationId] = useState("");
  const [storageScope, setStorageScope] = useState("");
  const [conversationReady, setConversationReady] = useState(false);
  const [sessionExpiresAt, setSessionExpiresAt] = useState(0);
  const [responsesUsed, setResponsesUsed] = useState(0);
  const [chatLimitReached, setChatLimitReached] = useState(false);

  const [inventoryMode, setInventoryMode] = useState(null);
  const [properties, setProperties] = useState([]);
  const [propertiesLoading, setPropertiesLoading] = useState(false);
  const [propertiesError, setPropertiesError] = useState("");
  const [propertySearch, setPropertySearch] = useState("");
  const [selectedPropertyIds, setSelectedPropertyIds] = useState([]);
  const [showComparison, setShowComparison] = useState(false);

  const scrollAreaRef = useRef(null);
  const inputRef = useRef(null);
  const abortControllerRef = useRef(null);
  const activeRequestIdRef = useRef(null);
  const visitorSessionRef = useRef(null);
  const storageScopeRef = useRef("");
  const conversationSnapshotRef = useRef(null);
  const propertiesLoadedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const initialiseConversation = async () => {
      const scope = getCurrentUserScope();
      storageScopeRef.current = scope;
      setStorageScope(scope);

      const session = getOrCreateVisitorSession(scope);
      visitorSessionRef.current = session;
      setChatSessionId(session.id);
      setSessionExpiresAt(session.expiresAt);
      setResponsesUsed(session.responsesUsed);
      setChatLimitReached(session.responsesUsed >= MAX_RESPONSES);
      setLeadSubmitted(session.leadSubmitted);

      const cached = readLocalConversation(scope);
      const restoredConversationId = typeof cached?.conversationId === "string"
        ? cached.conversationId
        : createVisitorUuid();

      setConversationId(restoredConversationId);
      if (cached) {
        if (cached.messages?.length) setMessages(cached.messages);
        setAwaitingCallConfirmation(cached.awaitingCallConfirmation === true);
        setLeadSubmitted(cached.leadSubmitted === true || session.leadSubmitted);
        setLeadFormOpen(cached.leadFormOpen === true && !session.leadSubmitted);
        setLeadName(typeof cached.leadName === "string" ? cached.leadName : "");
        setLeadPhone(typeof cached.leadPhone === "string" ? cached.leadPhone : "");
        setLeadEmail(typeof cached.leadEmail === "string" ? cached.leadEmail : "");
        setLeadInterest(typeof cached.leadInterest === "string" ? cached.leadInterest : "");
        setInput(typeof cached.input === "string" ? cached.input.slice(0, MAX_MESSAGE_LENGTH) : "");
        setInventoryMode(cached.inventoryMode || null);
        setPropertySearch(typeof cached.propertySearch === "string" ? cached.propertySearch : "");
        setSelectedPropertyIds(Array.isArray(cached.selectedPropertyIds) ? cached.selectedPropertyIds.slice(0, 3) : []);
        setShowComparison(cached.showComparison === true);
      } else if (session.responsesUsed >= MAX_RESPONSES && !session.leadSubmitted) {
        setLeadFormOpen(true);
      }

      if (cancelled) return;
      setConversationReady(true);
      inputRef.current?.focus();
    };

    void initialiseConversation();

    return () => {
      cancelled = true;
      activeRequestIdRef.current = null;
      abortControllerRef.current?.abort();
    };
  }, []);

  // Save the complete working conversation in browser storage after every
  // state change. localStorage survives refreshes and same-domain redirects.
  useEffect(() => {
    if (!conversationReady || !storageScope) return undefined;

    const conversation = {
      conversationId,
      messages: sanitizeSavedMessages(messages),
      input,
      awaitingCallConfirmation,
      leadFormOpen,
      leadSubmitted,
      leadName,
      leadPhone,
      leadEmail,
      leadInterest,
      inventoryMode,
      propertySearch,
      selectedPropertyIds: selectedPropertyIds.slice(0, 3),
      showComparison,
      updatedAt: Date.now(),
    };

    conversationSnapshotRef.current = conversation;
    writeLocalConversation(storageScope, conversation);
  }, [
    conversationReady,
    storageScope,
    conversationId,
    messages,
    input,
    awaitingCallConfirmation,
    leadFormOpen,
    leadSubmitted,
    leadName,
    leadPhone,
    leadEmail,
    leadInterest,
    inventoryMode,
    propertySearch,
    selectedPropertyIds,
    showComparison,
  ]);

  // Flush the latest known snapshot when the tab is being hidden or unloaded.
  useEffect(() => {
    if (!conversationReady || !storageScope) return undefined;
    const flushConversation = () => {
      const snapshot = conversationSnapshotRef.current;
      if (snapshot) writeLocalConversation(storageScope, snapshot);
    };
    window.addEventListener("pagehide", flushConversation);
    window.addEventListener("beforeunload", flushConversation);
    return () => {
      window.removeEventListener("pagehide", flushConversation);
      window.removeEventListener("beforeunload", flushConversation);
    };
  }, [conversationReady, storageScope]);

  // Keep multiple open tabs for the same account in sync through local storage.
  useEffect(() => {
    if (!conversationReady || !storageScope) return undefined;
    const key = getConversationStorageKey(storageScope);
    const handleStorage = (event) => {
      if (event.key !== key || !event.newValue) return;
      try {
        const saved = JSON.parse(event.newValue);
        const savedMessages = sanitizeSavedMessages(saved.messages);
        if (savedMessages.length) setMessages(savedMessages);
        if (typeof saved.conversationId === "string") setConversationId(saved.conversationId);
        if (typeof saved.input === "string") setInput(saved.input.slice(0, MAX_MESSAGE_LENGTH));
        setAwaitingCallConfirmation(saved.awaitingCallConfirmation === true);
        setLeadFormOpen(saved.leadFormOpen === true && saved.leadSubmitted !== true);
        setLeadSubmitted(saved.leadSubmitted === true);
        setLeadName(typeof saved.leadName === "string" ? saved.leadName : "");
        setLeadPhone(typeof saved.leadPhone === "string" ? saved.leadPhone : "");
        setLeadEmail(typeof saved.leadEmail === "string" ? saved.leadEmail : "");
        setLeadInterest(typeof saved.leadInterest === "string" ? saved.leadInterest : "");
        setInventoryMode(saved.inventoryMode || null);
        setPropertySearch(typeof saved.propertySearch === "string" ? saved.propertySearch : "");
        setSelectedPropertyIds(Array.isArray(saved.selectedPropertyIds) ? saved.selectedPropertyIds.slice(0, 3) : []);
        setShowComparison(saved.showComparison === true);
      } catch {
        // Ignore malformed storage events.
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [conversationReady, storageScope]);

  useEffect(() => {
    const area = scrollAreaRef.current;
    if (area) area.scrollTo({ top: area.scrollHeight, behavior: "smooth" });
  }, [messages, isSending, error, leadFormOpen, leadSubmitted, leadError, inventoryMode, showComparison]);

  const refreshVisitorSession = useCallback(() => {
    const session = getOrCreateVisitorSession(storageScopeRef.current || getCurrentUserScope());
    if (visitorSessionRef.current?.id !== session.id) {
      visitorSessionRef.current = session;
      setChatSessionId(session.id);
      setSessionExpiresAt(session.expiresAt);
      setResponsesUsed(session.responsesUsed);
      setChatLimitReached(session.responsesUsed >= MAX_RESPONSES);
      setLeadSubmitted(session.leadSubmitted);
      setLeadFormOpen(session.responsesUsed >= MAX_RESPONSES && !session.leadSubmitted);
      setLeadError("");
    }
    return session;
  }, []);

  const updateSessionQuota = useCallback((session, nextCount, leadHasSubmitted) => {
    const updated = persistVisitorSession(session, {
      responsesUsed: Math.max(0, Math.min(MAX_RESPONSES, nextCount)),
      ...(typeof leadHasSubmitted === "boolean" ? { leadSubmitted: leadHasSubmitted } : {}),
    }, storageScopeRef.current || getCurrentUserScope());
    visitorSessionRef.current = updated;
    setResponsesUsed(updated.responsesUsed);
    setSessionExpiresAt(updated.expiresAt);
    setChatLimitReached(updated.responsesUsed >= MAX_RESPONSES);
    if (typeof leadHasSubmitted === "boolean") setLeadSubmitted(leadHasSubmitted);
    return updated;
  }, []);

  const stopResponse = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  const openLeadCapture = useCallback((history, options = {}) => {
    const inferredContact = extractContactDetails(history);
    const currentSession = visitorSessionRef.current;
    const alreadySubmittedAtLimit = Boolean(
      currentSession?.responsesUsed >= MAX_RESPONSES && currentSession?.leadSubmitted
    );

    // A visitor may request another consultation before the AI quota is used.
    // Reset the session's lead marker for this new form so it restores correctly.
    if (currentSession?.leadSubmitted && !alreadySubmittedAtLimit) {
      const updatedSession = persistVisitorSession(
        currentSession,
        { leadSubmitted: false },
        storageScopeRef.current || getCurrentUserScope()
      );
      visitorSessionRef.current = updatedSession;
    }

    setAwaitingCallConfirmation(false);
    setLeadFormOpen(true);
    setLeadName(options.name || inferredContact.name || "");
    setLeadPhone(options.phone || inferredContact.phone || "");
    setLeadEmail(options.email || "");
    setLeadInterest(options.interest || deriveLeadInterest(history));
    setLeadSubmitted(alreadySubmittedAtLimit);
    setLeadError("");
    setError("");
    setMessages([
      ...history,
      {
        id: makeId(),
        role: "assistant",
        text: options.message || "Certainly. Share your contact details below and the Property Bouquet team can follow up about your property requirement.",
      },
    ]);
  }, []);

  const submitLead = useCallback(async (event) => {
    event.preventDefault();
    if (leadSubmitting || leadSubmitted) return;
    setLeadSubmitting(true);
    setLeadError("");
    try {
      const result = await postAssistantLead({
        name: leadName,
        phone: leadPhone,
        email: leadEmail,
        interest: leadInterest,
      });
      setLeadSubmitted(true);
      updateSessionQuota(visitorSessionRef.current, visitorSessionRef.current?.responsesUsed || 0, true);
      setMessages((current) => [
        ...current,
        { id: makeId(), role: "assistant", text: leadReceiptMessage(result.data, result.cleanName, result.digits) },
      ]);
    } catch (submitError) {
      setLeadError(submitError?.message || "We could not submit your enquiry. Please try again.");
    } finally {
      setLeadSubmitting(false);
    }
  }, [leadEmail, leadInterest, leadName, leadPhone, leadSubmitted, leadSubmitting, updateSessionQuota]);

  const loadProperties = useCallback(async ({ force = false } = {}) => {
    if (propertiesLoading) return;
    if (propertiesLoadedRef.current && !force) return;
    propertiesLoadedRef.current = true;
    setPropertiesLoading(true);
    setPropertiesError("");
    try {
      const list = await fetchPublishedProperties();
      setProperties(list);
      if (!list.length) setPropertiesError("There are no published properties available in the public inventory right now.");
    } catch (loadError) {
      setPropertiesError(loadError?.message || "Could not load published properties. Please try again.");
    } finally {
      setPropertiesLoading(false);
    }
  }, [propertiesLoading]);

  // Re-fetch the live property list when an explorer/comparison panel was open
  // at the time the browser restored the saved conversation.
  useEffect(() => {
    if (conversationReady && inventoryMode && !propertiesLoadedRef.current) {
      void loadProperties();
    }
  }, [conversationReady, inventoryMode, loadProperties]);

  const openInventory = useCallback((mode) => {
    setInventoryMode(mode);
    setShowComparison(false);
    setPropertySearch("");
    void loadProperties();
  }, [loadProperties]);

  const startAssistantRequest = useCallback(async (history, assistantMessageId, visitorId) => {
    const requestId = makeId();
    const controller = new AbortController();
    activeRequestIdRef.current = requestId;
    abortControllerRef.current = controller;
    setIsSending(true);
    setError("");
    setAwaitingCallConfirmation(false);
    setInventoryMode(null);
    let streamedText = "";

    try {
      const response = await fetch(apiUrl(CHAT_ENDPOINT), {
        method: "POST",
        headers: getAssistantAuthHeaders({ "Content-Type": "application/json", Accept: "text/event-stream" }),
        credentials: "same-origin",
        body: JSON.stringify({
          visitorId,
          conversationId,
          messages: prepareAssistantMessages(history),
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let data = {};
        try { data = await response.json(); } catch { /* non-JSON error response */ }
        const requestError = new Error(data.error || data.message || `The assistant request failed (${response.status}).`);
        requestError.code = data.code || "";
        requestError.resetAt = data.resetAt || "";
        throw requestError;
      }

      await readSseStream(response, (delta) => {
        if (activeRequestIdRef.current !== requestId) return;
        streamedText += delta;
        setMessages((current) => current.map((message) => message.id === assistantMessageId ? { ...message, text: streamedText, streaming: true } : message));
      });

      if (activeRequestIdRef.current === requestId) {
        const currentSession = visitorSessionRef.current || getOrCreateVisitorSession(storageScopeRef.current || getCurrentUserScope());
        const headerValue = response.headers.get("X-Assistant-Responses-Used");
        const headerCount = headerValue !== null && headerValue !== "" ? Number(headerValue) : NaN;
        // Some deployments do not expose custom headers to the browser. In that case,
        // count each completed assistant response locally for the visitor's 24-hour window.
        // The server count is authoritative (it also keeps multiple tabs in sync).
        const nextCount = Number.isFinite(headerCount)
          ? headerCount
          : (currentSession.responsesUsed || 0) + 1;
        let updatedSession = updateSessionQuota(currentSession, nextCount);
        const serverResetAt = response.headers.get("X-Assistant-Responses-Reset-At");
        const serverWindowStart = response.headers.get("X-Assistant-Window-Started-At");
        if (serverResetAt && Number.isFinite(Date.parse(serverResetAt))) {
          updatedSession = persistVisitorSession(updatedSession, {
            expiresAt: Date.parse(serverResetAt),
            ...(serverWindowStart && Number.isFinite(Date.parse(serverWindowStart))
              ? { createdAt: Date.parse(serverWindowStart) }
              : {}),
          }, storageScopeRef.current || getCurrentUserScope());
          visitorSessionRef.current = updatedSession;
          setSessionExpiresAt(updatedSession.expiresAt);
        }
        const reachedLimit = updatedSession.responsesUsed >= MAX_RESPONSES;

        setMessages((current) => current.map((message) => {
          if (message.id !== assistantMessageId) return message;
          const quotaMessage = "\n\nYou've used all ten AI responses in this 24-hour session. You can still browse and compare published properties, or share your details for an advisor follow-up.";
          return { ...message, text: streamedText + (reachedLimit ? quotaMessage : ""), streaming: false };
        }));
        setLastFailedMessage("");
        setAwaitingCallConfirmation(!reachedLimit && CALL_OFFER.test(streamedText));

        if (reachedLimit) {
          setLeadFormOpen(!updatedSession.leadSubmitted);
          if (!updatedSession.leadSubmitted) {
            setLeadName("");
            setLeadPhone("");
            setLeadEmail("");
            setLeadInterest("");
            setLeadError("");
          }
        }
      }
    } catch (requestError) {
      if (activeRequestIdRef.current !== requestId) return;
      if (requestError?.name === "AbortError") {
        setMessages((current) => {
          const remaining = current.filter((message) => message.id !== assistantMessageId);
          return streamedText ? [...remaining, { id: assistantMessageId, role: "assistant", text: `${streamedText}\n\n(Response stopped.)` }] : remaining;
        });
      } else if (requestError?.code === "CHAT_LIMIT_REACHED") {
        const currentSession = visitorSessionRef.current || getOrCreateVisitorSession(storageScopeRef.current || getCurrentUserScope());
        let updated = updateSessionQuota(currentSession, MAX_RESPONSES);
        if (requestError?.resetAt && Number.isFinite(Date.parse(requestError.resetAt))) {
          updated = persistVisitorSession(updated, { expiresAt: Date.parse(requestError.resetAt) }, storageScopeRef.current || getCurrentUserScope());
          visitorSessionRef.current = updated;
          setSessionExpiresAt(updated.expiresAt);
        }
        const contact = extractContactDetails(history);
        setMessages(history);
        openLeadCapture(history, {
          ...contact,
          message: "You've used your ten assistant responses for this 24-hour session. Share your details below and the Property Bouquet team can continue helping you directly. You can still browse and compare published properties here.",
        });
        setChatLimitReached(true);
        if (!updated.leadSubmitted) setLeadFormOpen(true);
      } else {
        setMessages((current) => current.filter((message) => message.id !== assistantMessageId));
        setError(`${requestError?.message || "Something went wrong. Please try again."} You can also use the property explorer or request an advisor call below.`);
        const latestUserMessage = [...history].reverse().find((message) => message.role === "user");
        setLastFailedMessage(latestUserMessage?.text || "");
      }
    } finally {
      if (activeRequestIdRef.current === requestId) {
        activeRequestIdRef.current = null;
        abortControllerRef.current = null;
        setIsSending(false);
      }
    }
  }, [conversationId, openLeadCapture, updateSessionQuota]);

  const sendMessage = useCallback((rawText) => {
    const cleanText = String(rawText || "").trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!cleanText || isSending || leadSubmitting) return;

    const session = refreshVisitorSession();
    const userMessage = { id: makeId(), role: "user", text: cleanText };
    const history = [...messages, userMessage];

    setInput("");
    setError("");
    setLastFailedMessage("");
    setInventoryMode(null);

    if (session.responsesUsed >= MAX_RESPONSES) {
      setChatLimitReached(true);
      setMessages(history);
      const contact = extractContactDetails(history);
      openLeadCapture(history, {
        ...contact,
        message: "Your ten AI responses are used for this 24-hour session. I can still help you compare live listings or connect you with the property team. Share your details below for an advisor follow-up.",
      });
      return;
    }

    const contact = extractContactDetails(history);
    const currentContact = extractContactDetails([userMessage]);
    const previousAssistantText = [...messages].reverse().find((item) => item.role === "assistant")?.text || "";
    const assistantAskedForDetails = /name.{0,45}(mobile|phone|number)|(?:mobile|phone|number).{0,45}name|share.{0,45}(details|contact)/i.test(previousAssistantText);
    if (!currentContact.name && assistantAskedForDetails && /^[\p{L}\p{M}][\p{L}\p{M} .'-]{1,49}$/u.test(cleanText)) {
      currentContact.name = cleanText.trim();
    }

    const isNegative = NEGATIVE_CALL_REQUEST.test(cleanText);
    const isDirectCall = !isNegative && DIRECT_CALL_REQUEST.test(cleanText);
    const isPositive = POSITIVE_CONFIRMATION.test(cleanText);

    if (currentContact.phone || currentContact.name || (awaitingCallConfirmation && isPositive)) {
      openLeadCapture(history, {
        name: currentContact.name || contact.name || leadName,
        phone: currentContact.phone || contact.phone || leadPhone,
        message: "I can help arrange an advisor follow-up. Review your details below and submit the request when ready.",
      });
      return;
    }

    if (isDirectCall || (awaitingCallConfirmation && isPositive)) {
      openLeadCapture(history, contact);
      return;
    }

    if (isNegative) setAwaitingCallConfirmation(false);
    const assistantMessage = { id: makeId(), role: "assistant", text: "", streaming: true };
    setMessages([...history, assistantMessage]);
    const visitorId = session.id || chatSessionId || getOrCreateVisitorSession().id;
    if (!chatSessionId) setChatSessionId(visitorId);
    startAssistantRequest(history, assistantMessage.id, visitorId);
  }, [awaitingCallConfirmation, chatSessionId, isSending, leadName, leadPhone, leadSubmitting, messages, openLeadCapture, refreshVisitorSession, startAssistantRequest]);

  const retryLastMessage = useCallback(() => {
    if (isSending || !lastFailedMessage) return;
    const session = refreshVisitorSession();
    if (session.responsesUsed >= MAX_RESPONSES) {
      setChatLimitReached(true);
      setLeadFormOpen(true);
      return;
    }
    const lastUserIndex = messages.map((message) => message.role).lastIndexOf("user");
    if (lastUserIndex < 0) return;
    const history = messages.slice(0, lastUserIndex + 1);
    const assistantMessage = { id: makeId(), role: "assistant", text: "", streaming: true };
    setMessages([...history, assistantMessage]);
    setError("");
    startAssistantRequest(history, assistantMessage.id, session.id);
  }, [isSending, lastFailedMessage, messages, refreshVisitorSession, startAssistantRequest]);

  const resetChat = useCallback(() => {
    activeRequestIdRef.current = null;
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setConversationId(createVisitorUuid());
    setMessages([{ id: makeId(), role: "assistant", text: WELCOME_MESSAGE }]);
    setInput("");
    setIsSending(false);
    setError("");
    setLastFailedMessage("");
    setAwaitingCallConfirmation(false);
    setInventoryMode(null);
    setPropertySearch("");
    setSelectedPropertyIds([]);
    setShowComparison(false);
    if (responsesUsed < MAX_RESPONSES) {
      setLeadFormOpen(false);
      setLeadError("");
    } else if (!leadSubmitted) {
      setLeadFormOpen(true);
    }
    inputRef.current?.focus();
  }, [leadSubmitted, responsesUsed]);

  const togglePropertySelection = useCallback((id) => {
    setSelectedPropertyIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= 3) return current;
      return [...current, id];
    });
    setShowComparison(false);
  }, []);

  const askAssistantAboutComparison = useCallback((selectedProperties) => {
    const projectNames = selectedProperties.map(getPropertyTitle);
    setShowComparison(false);
    setInventoryMode(null);
    sendMessage(
      `Please compare these Property Bouquet published projects using their actual published database records: ${projectNames.join(", ")}. Compare location, developer, starting price, configurations and area, possession, RERA and amenities. Mark missing information as not stated. Then explain the practical trade-offs and which project better fits an end-use buyer versus an investor, without promising returns.`
    );
  }, [sendMessage]);

  const requestAdvisorForSelection = useCallback((interest) => {
    setInventoryMode(null);
    openLeadCapture(messages, { interest, message: "I can pass your shortlisted projects to the Property Bouquet team. Please add your contact details below." });
  }, [messages, openLeadCapture]);

  const showQuickActions = messages.length === 1 && messages[0].role === "assistant" && !inventoryMode;
  const remainingResponses = Math.max(0, MAX_RESPONSES - responsesUsed);

  return (
    <section
      aria-label="Property Bouquet AI assistant"
      className="box-border flex h-[min(680px,calc(100dvh-112px))] min-h-0 min-w-0 w-[min(400px,calc(100vw-28px))] max-w-[calc(100vw-28px)] flex-col overflow-hidden rounded-[22px] border border-[#D9CFB8] bg-[#F8F7F3] shadow-[0_22px_65px_rgba(3,16,10,0.24)] max-[640px]:h-[calc(100dvh-96px)] max-[640px]:w-[calc(100vw-20px)] max-[640px]:max-w-[calc(100vw-20px)] max-[640px]:rounded-[18px]"
      style={{ boxSizing: "border-box", width: "min(400px, calc(100vw - 28px))", maxWidth: "calc(100vw - 28px)", height: "min(680px, calc(100dvh - 112px))", maxHeight: "calc(100dvh - 96px)", minHeight: 0, minWidth: 0, marginLeft: "auto" }}
    >
      <header className="relative flex w-full min-w-0 shrink-0 items-center justify-between gap-2 overflow-hidden border-b border-[#D7BD82]/45 bg-[linear-gradient(115deg,#07140E_0%,#153B2B_56%,#0A1B12_100%)] px-4 py-3.5 text-white sm:px-4">
        <div className="pointer-events-none absolute -right-8 -top-14 h-36 w-36 rounded-full bg-[#C9A24D]/10 blur-2xl" />
        <div className="relative flex min-w-0 items-center gap-3">
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[15px] border border-[#E8D3A0]/55 bg-[linear-gradient(145deg,#E9D6A5_0%,#C69B48_100%)] text-[#173B2B] shadow-[0_5px_18px_rgba(0,0,0,0.22)]">
            <AssistantMark size={31} />
            <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-[2.5px] border-[#10271A] bg-[#18C987] shadow-[0_0_10px_rgba(24,201,135,0.5)]" />
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-[2px] text-[#D9B875]">PROPERTY BOUQUET</p>
            <h2 className="mt-0.5 truncate text-sm font-semibold tracking-[-0.2px] sm:text-[15px]">AI Property Assistant</h2>
            <p className="mt-1 flex items-center gap-1.5 text-[10px] font-medium text-white/65">
              <span className="h-1.5 w-1.5 rounded-full bg-[#35D69B] shadow-[0_0_7px_rgba(53,214,155,0.65)]" />
              {storageScope.startsWith("user:") ? "Your conversation is saved to your account" : "Property discovery · Buyer guidance"}
            </p>
          </div>
        </div>
        <div className="relative flex shrink-0 items-center gap-1">
          <button type="button" onClick={resetChat} aria-label="Start a new conversation" title="New conversation" className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/70 transition hover:border-[#D9B875]/45 hover:bg-white/10 hover:text-[#F0DCA9] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B875]"><RotateCcw size={16} /></button>
          <button type="button" onClick={onClose} aria-label="Close assistant" title="Close assistant" className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/75 transition hover:border-white/25 hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B875]"><X size={19} /></button>
        </div>
        <div className="absolute bottom-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-[#D9B875]/75 to-transparent" />
      </header>

      <div ref={scrollAreaRef} role="log" aria-live="polite" aria-relevant="additions text" aria-label="Chat messages" className="box-border flex min-h-0 min-w-0 w-full flex-1 flex-col overscroll-contain overflow-x-hidden overflow-y-auto bg-[radial-gradient(ellipse_at_top,rgba(224,211,180,0.18),transparent_58%),#F8F7F3] px-3 py-3.5 sm:px-3.5" style={{ scrollbarWidth: "thin", scrollbarColor: "#C8B98F transparent" }}>
        <div className="mb-3 flex items-center justify-center gap-2 text-[8px] font-semibold uppercase tracking-[1.5px] text-[#A49A82]"><span className="h-px w-7 bg-[#D8C99F]" />Your property search starts here<span className="h-px w-7 bg-[#D8C99F]" /></div>

        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <motion.div key={message.id} initial={{ opacity: 0, y: 8, scale: 0.99 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.2 }} className={`mb-3 flex min-w-0 w-full items-end gap-2.5 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
              {message.role === "assistant" && <div className="mb-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D8C18B]/60 bg-[#F0E8D6] text-[#173B2B] shadow-[0_3px_10px_rgba(23,59,43,0.07)]"><AssistantMark size={22} /></div>}
              <div className={`min-w-0 max-w-[calc(100%-42px)] break-words rounded-[17px] px-3.5 py-2.5 text-[12px] leading-[1.65] shadow-[0_4px_15px_rgba(23,38,28,0.055)] sm:max-w-[88%] sm:px-4 sm:text-[13px] ${message.role === "user" ? "rounded-br-[5px] border border-[#244C38] bg-[linear-gradient(145deg,#214A35_0%,#102E20_100%)] text-white" : "rounded-bl-[5px] border border-[#E9E3D6] bg-white text-[#26352B]"}`}>
                {message.text ? <MessageText text={message.text} tone={message.role === "user" ? "user" : "assistant"} /> : message.streaming ? <span className="text-[#9A8A68]">Thinking…</span> : null}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {showQuickActions && (
          <PropertyMatchStarter
            onSubmit={sendMessage}
            onBrowse={() => openInventory("browse")}
            onCompare={() => openInventory("compare")}
            onAdvisor={() => openLeadCapture(messages)}
          />
        )}

        {inventoryMode && (
          <PropertyExplorer
            mode={inventoryMode}
            loading={propertiesLoading}
            error={propertiesError}
            properties={properties}
            search={propertySearch}
            onSearchChange={setPropertySearch}
            selectedIds={selectedPropertyIds}
            onToggle={togglePropertySelection}
            onCompare={() => setShowComparison(true)}
            showComparison={showComparison}
            onCloseComparison={() => setShowComparison(false)}
            onCloseExplorer={() => { setInventoryMode(null); setShowComparison(false); }}
            onRetry={() => loadProperties({ force: true })}
            onAskAssistant={askAssistantAboutComparison}
            onRequestAdvisor={requestAdvisorForSelection}
          />
        )}

        {awaitingCallConfirmation && !leadFormOpen && !leadSubmitted && !chatLimitReached && (
          <div className="mb-3 ml-10 flex flex-wrap gap-2">
            <button type="button" onClick={() => openLeadCapture(messages)} className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A24D] bg-[#F7EEDB] px-3.5 py-2 text-[10px] font-bold text-[#684E20] transition hover:bg-[#F0E2C4]"><Headset size={12} /> Yes, request a call</button>
            <button type="button" onClick={() => setAwaitingCallConfirmation(false)} className="rounded-full border border-[#E2DED3] bg-white px-3.5 py-2 text-[10px] font-semibold text-[#667168] transition hover:bg-[#F7F6F2]">Not now</button>
          </div>
        )}

        {leadFormOpen && (
          <LeadCaptureCard
            name={leadName}
            phone={leadPhone}
            email={leadEmail}
            interest={leadInterest}
            onNameChange={setLeadName}
            onPhoneChange={setLeadPhone}
            onEmailChange={setLeadEmail}
            onInterestChange={setLeadInterest}
            onSubmit={submitLead}
            submitting={leadSubmitting}
            submitted={leadSubmitted}
            error={leadError}
            required={chatLimitReached}
            onDismiss={() => setLeadFormOpen(false)}
          />
        )}

        {isSending && <div className="mb-3"><TypingIndicator /></div>}

        {error && (
          <div role="alert" className="mb-3 ml-10 rounded-[14px] border border-[#E5C5B8] bg-[#FFF5F1] px-3.5 py-3 text-[11px] leading-relaxed text-[#874B3D]">
            <p>{error}</p>
            <div className="mt-2 flex flex-wrap gap-3">
              {lastFailedMessage && <button type="button" onClick={retryLastMessage} className="inline-flex items-center gap-1.5 font-bold text-[#173B2B] underline underline-offset-2 hover:text-[#9A742F]"><RotateCcw size={11} /> Try again</button>}
              <button type="button" onClick={() => openInventory("browse")} className="inline-flex items-center gap-1.5 font-bold text-[#173B2B] underline underline-offset-2"><Building2 size={11} /> Browse properties</button>
            </div>
          </div>
        )}

        {chatLimitReached && !leadFormOpen && !leadSubmitted && (
          <div className="mb-3 ml-10 rounded-xl border border-[#D9C99F] bg-[#FBF7EC] px-3.5 py-3">
            <p className="text-[11px] font-bold text-[#624B23]">You've reached the ten-response limit</p>
            <p className="mt-1 text-[10px] leading-relaxed text-[#85734D]">Your ten responses renew after this 24-hour visitor session. You can still compare live projects or request an advisor call.</p>
            <button type="button" onClick={() => openLeadCapture(messages)} className="mt-2 text-[10px] font-bold text-[#173B2B] underline underline-offset-2">Request advisor follow-up</button>
          </div>
        )}
      </div>

      <footer className="box-border w-full min-w-0 shrink-0 overflow-hidden border-t border-[#E7E0D2] bg-white px-3.5 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 sm:px-3.5">
        <form onSubmit={(event) => { event.preventDefault(); sendMessage(input); }} className="flex w-full min-w-0 items-center gap-2 overflow-hidden rounded-2xl border border-[#DED8C9] bg-[#F8F7F3] p-1.5 pl-3.5 shadow-[inset_0_1px_2px_rgba(30,40,30,0.035)] transition focus-within:border-[#C9A24D] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#C9A24D]/10">
          <label htmlFor="property-bouquet-chat-input" className="sr-only">Type your property question</label>
          <input id="property-bouquet-chat-input" ref={inputRef} value={input} onChange={(event) => setInput(event.target.value)} placeholder={chatLimitReached ? (leadSubmitted ? "Your enquiry is with our team" : "Request an advisor to continue") : "Ask about projects, prices, locations…"} maxLength={MAX_MESSAGE_LENGTH} autoComplete="off" disabled={isSending || leadSubmitting || (chatLimitReached && leadSubmitted)} className="h-10 min-w-0 flex-1 bg-transparent text-[12px] text-[#1C2921] outline-none placeholder:text-[#9AA097] disabled:opacity-60 sm:text-[13px]" />
          {isSending ? (
            <button type="button" onClick={stopResponse} aria-label="Stop response" title="Stop response" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F2EBDD] text-[#795D2B] transition hover:bg-[#E8D8B8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24D]"><CircleStop size={18} /></button>
          ) : (
            <button type="submit" disabled={!input.trim() || leadSubmitting || (chatLimitReached && leadSubmitted)} aria-label="Send message" title="Send message" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(145deg,#244A35_0%,#0E281B_100%)] text-[#F6E8C4] shadow-[0_4px_12px_rgba(18,57,39,0.2)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-[#E5E6E1] disabled:text-[#A9AEA7] disabled:shadow-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24D]"><Send size={16} /></button>
          )}
        </form>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[9px] text-[#92988F]">
          <span className="inline-flex items-center gap-1.5"><ShieldCheck size={11} className="text-[#A78B50]" />Private property assistance</span>
          <span className="inline-flex items-center gap-1.5 tabular-nums"><Clock3 size={11} className="text-[#A78B50]" />{responsesUsed}/{MAX_RESPONSES} AI responses · resets {formatResetTime(sessionExpiresAt)}</span>
        </div>
        <div className="mt-1.5 flex gap-1" aria-label={`${remainingResponses} AI responses remaining`}>
          {Array.from({ length: MAX_RESPONSES }).map((_, index) => <span key={index} className={`h-1 flex-1 rounded-full ${index < responsesUsed ? "bg-[#B99651]" : "bg-[#EAE6DC]"}`} />)}
        </div>
      </footer>
    </section>
  );
}
