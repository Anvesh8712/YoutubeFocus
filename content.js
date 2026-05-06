"use strict";

/* ── Redirect away from the /shorts/ full-page experience ───────────────── */
function redirectIfShorts() {
  if (window.location.pathname.startsWith("/shorts")) {
    window.location.replace("/");
  }
}

redirectIfShorts();
document.addEventListener("yt-navigate-finish", redirectIfShorts);

/* ── Actively remove Shorts elements from the DOM ───────────────────────── */

function removeElement(el) {
  if (el && el.parentNode) {
    el.parentNode.removeChild(el);
  }
}

function isShortsThumbnail(el) {
  /* Check the thumbnail overlay badge for SHORTS style */
  if (el.querySelector('ytd-thumbnail-overlay-time-status-renderer[overlay-style="SHORTS"]')) {
    return true;
  }
  /* Check thumbnail link href */
  const thumbLink = el.querySelector("a#thumbnail");
  if (thumbLink && thumbLink.getAttribute("href") && thumbLink.getAttribute("href").startsWith("/shorts/")) {
    return true;
  }
  /* Check title link href */
  const titleLink = el.querySelector("a#video-title");
  if (titleLink && titleLink.getAttribute("href") && titleLink.getAttribute("href").startsWith("/shorts/")) {
    return true;
  }
  /* Check aria-label containing "play Short" */
  const titleEl = el.querySelector("a#video-title[aria-label*='play Short']");
  if (titleEl) {
    return true;
  }
  return false;
}

function sweepShorts() {
  /* ── Remove Shorts shelves ──────────────────────────────────────────── */
  document.querySelectorAll("ytd-reel-shelf-renderer").forEach(removeElement);

  document.querySelectorAll("ytd-rich-shelf-renderer").forEach((el) => {
    if (el.querySelector("ytm-shorts-lockup-view-model, ytm-shorts-lockup-view-model-v2, a[href^='/shorts/']")) {
      removeElement(el);
    }
  });

  document.querySelectorAll("ytd-rich-section-renderer").forEach((el) => {
    if (el.querySelector("ytd-reel-shelf-renderer, ytm-shorts-lockup-view-model, ytm-shorts-lockup-view-model-v2")) {
      removeElement(el);
    }
  });

  /* ── Remove individual Short item cards ─────────────────────────────── */
  document.querySelectorAll(
    "ytm-shorts-lockup-view-model-v2, ytm-shorts-lockup-view-model, ytd-reel-item-renderer"
  ).forEach((el) => {
    const wrapper = el.closest("ytd-rich-item-renderer, ytd-reel-item-renderer");
    removeElement(wrapper || el);
  });

  /* ── Remove rich-items whose only content is a Shorts link ──────────── */
  document.querySelectorAll("ytd-rich-item-renderer").forEach((el) => {
    if (el.querySelector("ytm-shorts-lockup-view-model, ytm-shorts-lockup-view-model-v2, a.reel-item-endpoint")) {
      removeElement(el);
    }
  });

  /* ── Remove search-result and feed video cards that are Shorts ───────── */
  document.querySelectorAll("ytd-video-renderer, ytd-compact-video-renderer, ytd-grid-video-renderer").forEach((el) => {
    if (isShortsThumbnail(el)) {
      removeElement(el);
    }
  });

  /* ── Remove the "Shorts" filter chip in search results ──────────────── */
  document.querySelectorAll("yt-chip-cloud-chip-renderer").forEach((el) => {
    /* Look for a button/div inside that has only "Shorts" as its text */
    const chipBtn = el.querySelector("button[role='tab']");
    if (chipBtn) {
      const text = chipBtn.textContent.replace(/\s+/g, "").trim();
      if (text === "Shorts") {
        removeElement(el);
        return;
      }
    }
    /* Fallback: check full element text */
    const text = el.textContent.replace(/\s+/g, "").trim();
    if (text === "Shorts") {
      removeElement(el);
    }
  });

  /* ── Remove sidebar Shorts guide entries ────────────────────────────── */
  document.querySelectorAll("ytd-guide-entry-renderer, ytd-mini-guide-entry-renderer").forEach((el) => {
    const link = el.querySelector("a");
    if (link && (link.getAttribute("title") === "Shorts" || link.getAttribute("href") === "/shorts" || (link.getAttribute("href") || "").startsWith("/shorts/"))) {
      removeElement(el);
    }
  });
}

/* ── Run once immediately ────────────────────────────────────────────────── */
sweepShorts();

/* ── Debounced sweep to avoid hammering on rapid DOM mutations ───────────── */
let sweepTimer = null;
function scheduleSweep() {
  if (sweepTimer) return;
  sweepTimer = setTimeout(() => {
    sweepTimer = null;
    sweepShorts();
  }, 50);
}

/* ── Watch for YouTube's dynamic content loads ───────────────────────────── */
const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    for (const node of mutation.addedNodes) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        scheduleSweep();
        return;
      }
    }
  }
});

observer.observe(document.documentElement, {
  childList: true,
  subtree: true,
});

/* ── Sweep on YouTube SPA navigations and run an extra delayed pass ──────── */
document.addEventListener("yt-navigate-finish", () => {
  sweepShorts();
  /* Extra pass after YouTube finishes rendering search results */
  setTimeout(sweepShorts, 300);
  setTimeout(sweepShorts, 800);
});
