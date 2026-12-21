// Default settings. Used for any key that is missing from storage.
// true = show the feature, false = hide it.
const defaultSettings = {
  storedBefore: true,
  comments: true,
  thumbnails: false,
  videoTime: true,
  videoWatched: true,
  sidebar: false,
  preview: false,
  nextvideos: true, // currently unused, see note in buildCSS()
  endvideos: false,
  fullscreenGrid: false,
  homepage: false,
  subs: true,
  shorts: false,
  coreNav: true,
  // explore: false,
  newnessDot: true,
};

let settings = { ...defaultSettings };
let customStyles;

function createStyle() {
  customStyles = document.createElement("style");
  customStyles.id = "LessAddictiveStyle";
  document.documentElement.appendChild(customStyles);
}

/*
Builds the full stylesheet from the current settings.

Each selector gets its own rule on purpose: if a browser does not understand
one selector (for example :has() on an old version), only that rule is
dropped instead of a whole comma-separated list.

Where possible, selectors target element tags (ytd-comments) rather than
YouTube's generated classes (.ytd-comments), because the classes change
whenever YouTube rebuilds a component.
*/
function buildCSS() {
  let css = "";
  const hide = (...selectors) => {
    for (const selector of selectors) {
      css += selector + " { display: none !important; }\n";
    }
  };

  // Thumbnails
  if (!settings.thumbnails) {
    hide(
      // 2025+: regular video thumbnails, but NOT animated previews
      ".ytThumbnailViewModelImage .ytCoreImageHost",
      // search result thumbnails
      "ytd-video-renderer .ytCoreImageHost.ytCoreImageContentModeScaleAspectFill",
      // older structure (a#thumbnail > yt-image)
      "a#thumbnail > yt-image .ytCoreImageHost",
      // Shorts thumbnails
      ".shortsLockupViewModelHostThumbnail",
      // legacy thumbnails, scoped so avatars and banners are not affected
      "ytd-thumbnail .yt-core-image",
      "a#thumbnail .yt-core-image",
      ".thumbnail-container > yt-img-shadow"
    );
  }

  // Video previews on hover
  if (!settings.preview) {
    hide(
      // The floating inline player that appears on hover. Hide its outer
      // wrapper, not just ytd-video-preview inside it: the wrapper is
      // positioned over the thumbnail and would otherwise stay there,
      // invisible, and swallow clicks.
      "ytd-video-preview-loader",
      "ytd-app > #video-preview",
      // older thumbnail hover overlays
      "ytd-thumbnail #mouseover-overlay",
      "ytd-thumbnail #hover-overlays",
      // 2025+: animated preview on hover
      "animated-thumbnail-overlay-view-model"
    );
  }

  // Video length badge (for example 3:15)
  if (!settings.videoTime) {
    hide(
      "yt-thumbnail-badge-view-model",
      "ytd-thumbnail-overlay-time-status-renderer" // legacy
    );
  }

  // Red "watched" progress bar under thumbnails
  if (!settings.videoWatched) {
    hide(
      ".ytThumbnailOverlayProgressBarHostWatchedProgressBar",
      ".ytThumbnailOverlayProgressBarHostUseLegacyBar",
      "ytd-thumbnail-overlay-resume-playback-renderer" // legacy
    );
  }

  // Hiding thumbnails could also hide the length badge and the progress bar
  // on the legacy layout, so force their container visible when either is on.
  if (settings.videoTime || settings.videoWatched) {
    css += "ytd-thumbnail #overlays { display: block !important; }\n";
  }

  // Comments
  if (!settings.comments) {
    hide("ytd-comments");
  }

  // Related videos right-side of the player
  if (!settings.sidebar) {
    hide("ytd-watch-next-secondary-results-renderer", "#related");
  }

  // Suggested videos overlaid near the end of a video
  // settings.nextvideos is not applied at the moment. The old rule was:
  //   .ytp-ce-video, .ytp-ce-channel

  // Videos shown when a video ends
  if (!settings.endvideos) {
    hide(
      ".ytp-endscreen-content", // pre 2025
      // 2025: the grid at the end of a video (not in fullscreen grid mode)
      ".html5-video-player.ended-mode .ytp-fullscreen-grid-stills-container"
    );
  }

  // Fullscreen video grid (only when the button was pressed)
  if (!settings.fullscreenGrid) {
    hide(
      ".html5-video-player.ytp-fullscreen-grid-active:not(.ended-mode) .ytp-fullscreen-grid-stills-container"
    );
  }

  // Home page videos
  if (!settings.homepage) {
    hide('ytd-browse[page-subtype="home"] ytd-rich-grid-renderer > #contents');
  }

  // Subscriptions page videos
  if (!settings.subs) {
    hide('ytd-browse[page-subtype="subscriptions"] ytd-rich-grid-renderer > #contents');
  }

  // Shorts
  if (!settings.shorts) {
    hide(
      // Shorts shelf on the home and subscriptions pages (other shelves stay)
      'ytd-rich-section-renderer:has(a[href^="/shorts/"])',
      "ytd-rich-shelf-renderer[is-shorts]",
      // Shorts shelf in search results and on watch pages
      "ytd-reel-shelf-renderer",
      // Shorts in the sidebars
      '[aria-label="Shorts"]',
      '[title="Shorts"]',
      'ytd-guide-entry-renderer:has(a[href^="/shorts"])',
      'ytd-mini-guide-entry-renderer:has(a[href^="/shorts"])',
      // Shorts tab on channel pages.
      'yt-tab-shape[tab-title="Shorts"]',
      // Shorts shelf in search results
      'grid-shelf-view-model:has(a[href^="/shorts/"])'
    );
  }

  // Core navigation: the entire left sidebar
  if (!settings.coreNav) {
    hide(
      // full sidebar (expanded, or sliding over the page)
      "tp-yt-app-drawer#guide",
      // collapsed icon-only sidebar
      "ytd-mini-guide-renderer",
      // the menu button that opens the sidebar
      "ytd-masthead #guide-button"
    );
    // Reclaim the space YouTube reserves for the sidebar.
    css += "ytd-page-manager { margin-left: 0 !important; }\n";
  }

  // Explore (post 2026 update)
  /*
  if (!settings.explore) {
    // Explore entries on the mini sidebar
    hide('[aria-label="Explore"]', '[title="Explore"]');
 
    // The Explore section of the full sidebar, wherever it sits. It is
    // recognised by links only Explore has. Several are listed so it still
    // matches if YouTube drops one of them.
    const exploreLinks = [
      'a[href="/gaming"]',
      'a[href^="/feed/storefront"]',
      'a[href^="/feed/news_destination"]',
      'a[href^="/feed/trending"]',
    ];
    // Never hide a section that also holds core navigation or YouTube's own
    // products. In the Dec 2026 sidebar layout, "Movies & TV" moved next to
    // those, and matching on it alone removed far more than Explore.
    const notExplore = [
      'a[href="/"]',
      'a[href^="/feed/subscriptions"]',
      'a[href^="/feed/history"]',
      'a[href^="/feed/you"]',
      'a[href*="music.youtube.com"]',
      'a[href*="youtubekids.com"]',
      'a[href*="tv.youtube.com"]',
    ]
      .map((link) => ":not(:has(" + link + "))")
      .join("");
    for (const link of exploreLinks) {
      hide("ytd-guide-section-renderer:has(" + link + ")" + notExplore);
    }
  }
*/
  // Blue "new content" dot in the sidebar
  if (!settings.newnessDot) {
    hide("ytd-guide-entry-renderer[line-end-style=dot] #newness-dot");
  }

  return css;
}

// Keeps the style element last in the page. When one of our rules ties with
// a YouTube rule (same importance and specificity), the later one wins.
function makeSureStyleIsLast() {
  if (customStyles === undefined) {
    return;
  }
  if (document.documentElement.lastElementChild !== customStyles) {
    document.documentElement.appendChild(customStyles);
  }
}

function applyCSS() {
  if (customStyles === undefined) {
    return;
  }
  customStyles.textContent = buildCSS();
}

/*
Reads settings from storage and applies them. Stored values are merged over
the defaults, so a key added in a newer version of the extension gets its
default value instead of being treated as "hide".
*/
function loadSettings() {
  return browser.storage.local.get().then((stored) => {
    settings = { ...defaultSettings, ...stored };
    applyCSS();
  }, onError);
}

function onError(e) {
  console.error(e);
}

// Re-apply when the user changes an option.
browser.storage.onChanged.addListener((changes, namespace) => {
  if (namespace !== "local") {
    return;
  }
  loadSettings();
});

createStyle();
loadSettings();
setInterval(makeSureStyleIsLast, 2000);