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
/*                                                                             */
/*  CSS hides them visually but they still occupy space and can confuse        */
/*  YouTube's own JS.  This observer physically removes them so the feed       */
/*  collapses cleanly.                                                          */

const SHELF_SELECTORS = [
  "ytd-reel-shelf-renderer",
  "ytd-rich-shelf-renderer",
  "ytd-rich-section-renderer",
];

const ITEM_SELECTORS = [
  "ytm-shorts-lockup-view-model-v2",
  "ytm-shorts-lockup-view-model",
  "ytd-reel-item-renderer",
];

function isShortsShelf(el) {
  if (el.tagName === "YTD-REEL-SHELF-RENDERER") return true;

  if (
    el.tagName === "YTD-RICH-SHELF-RENDERER" ||
    el.tagName === "YTD-RICH-SECTION-RENDERER"
  ) {
    return (
      el.querySelector(
        "ytm-shorts-lockup-view-model, ytm-shorts-lockup-view-model-v2, a[href^='/shorts/']"
      ) !== null
    );
  }

  return false;
}

function isShortsItem(el) {
  const tag = el.tagName;
  return (
    tag === "YTM-SHORTS-LOCKUP-VIEW-MODEL-V2" ||
    tag === "YTM-SHORTS-LOCKUP-VIEW-MODEL" ||
    tag === "YTD-REEL-ITEM-RENDERER"
  );
}

function removeElement(el) {
  if (el && el.parentNode) {
    el.parentNode.removeChild(el);
  }
}

function sweepShorts() {
  /* Remove Shorts shelves */
  SHELF_SELECTORS.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el) => {
      if (isShortsShelf(el)) removeElement(el);
    });
  });

  /* Remove individual Short item cards */
  ITEM_SELECTORS.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el) => {
      /* Walk up to the containing rich-item if present */
      const wrapper = el.closest(
        "ytd-rich-item-renderer, ytd-reel-item-renderer"
      );
      removeElement(wrapper || el);
    });
  });

  /* Remove rich-items whose only content is a Shorts link */
  document.querySelectorAll("ytd-rich-item-renderer").forEach((el) => {
    if (
      el.querySelector(
        "ytm-shorts-lockup-view-model, ytm-shorts-lockup-view-model-v2, a.reel-item-endpoint"
      )
    ) {
      removeElement(el);
    }
  });
}

/* Run once on script injection */
sweepShorts();

/* Watch for YouTube's dynamic content loads */
const observer = new MutationObserver((mutations) => {
  let shouldSweep = false;

  for (const mutation of mutations) {
    for (const node of mutation.addedNodes) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        shouldSweep = true;
        break;
      }
    }
    if (shouldSweep) break;
  }

  if (shouldSweep) sweepShorts();
});

observer.observe(document.documentElement, {
  childList: true,
  subtree: true,
});

/* Also sweep on YouTube SPA navigations */
document.addEventListener("yt-navigate-finish", sweepShorts);
