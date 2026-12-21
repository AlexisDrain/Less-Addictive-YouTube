// Default settings. Used for any key that is missing from storage.
// Keep this list identical to the one in the content script.
const defaultSettings = {
  storedBefore: true,
  comments: true,
  thumbnails: false,
  videoTime: true,
  videoWatched: true,
  sidebar: false,
  preview: false,
  nextvideos: true, // no checkbox at the moment, so this value is kept as is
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

// Every checkbox is matched to its setting by its data-type attribute, so a
// new option only needs a checkbox in options.html and a default above.
function getCheckboxes() {
  return document.querySelectorAll(".data-types [type=checkbox][data-type]");
}

/*
Store the currently selected settings using browser.storage.local.
Settings without a checkbox on the page keep their current value.
*/
function storeSettings() {
  for (const item of getCheckboxes()) {
    settings[item.dataset.type] = item.checked;
  }
  settings.storedBefore = true;
  browser.storage.local.set(settings).catch(onError);
}

/*
Update the options UI with the values retrieved from storage. Stored values
are merged over the defaults, so a setting added in a newer version shows
its default instead of appearing unchecked.
*/
function updateUI(storedSettings) {
  settings = { ...defaultSettings, ...storedSettings };
  for (const item of getCheckboxes()) {
    item.checked = Boolean(settings[item.dataset.type]);
  }
}

function onError(e) {
  console.error(e);
}

/*
On opening the options page, fetch stored settings and update the UI with
them. Changes are only saved once the checkboxes show the real values.
*/
browser.storage.local.get().then((storedSettings) => {
  updateUI(storedSettings);
  document.querySelector(".data-types").addEventListener("change", storeSettings);
}, onError);