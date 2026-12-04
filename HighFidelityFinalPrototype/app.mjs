import { mergeWindows, removeWindow, availableStayDates, completeRange, containsStay, defaultMonth, isoDay, nightsIn, rangeLabel, sharedTravelWindows, sharedMaxNights, utcDay, stayTotal, legacyWindows } from "./dates.mjs";
import {
  amenities, emptyResponse, groupSize, initialSaved, initialSavedBy, listings, neighborhoods, sleepingOptions, starterResponses, upgradeResponse,
} from "./data.mjs";
import { labelForArea, rankListings, scoreListing, usd } from "./match.mjs";
import { allocateCents, customPercentWeights, demoPriceDetails, roomCapacity, roomForPayer, splitMoney, splitShares } from "./split.mjs";

const shape = {
  back: '<path d="m14.5 5-7 7 7 7"/>',
  grip: '<circle cx="9" cy="5" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="19" r="1"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
  door: '<path d="M5 21V3h14v18M8 21V5l8 2v14M13 13h.01M3 21h18"/>',
  doubleBed: '<path d="M3 19v-8h18v8M4 11V5h16v6M6 11V8h5v3m2 0V8h5v3M3 16h18"/>',
  snow: '<path d="M12 2v20M3.4 7l17.2 10M3.4 17 20.6 7M9 4l3 3 3-3M9 20l3-3 3 3"/>',
  tv: '<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8m-4-3v3"/>',
  paw: '<path d="M7 15q5-9 10 0c4 6-2 6-5 4-4 2-9 2-5-4Z"/><ellipse cx="5" cy="10" rx="2" ry="3"/><ellipse cx="10" cy="6" rx="2" ry="3"/><ellipse cx="16" cy="6" rx="2" ry="3"/><ellipse cx="20" cy="11" rx="2" ry="3"/>',
  coffee: '<path d="M3 8h13v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6Zm13 1h2a3 3 0 0 1 0 6h-2M3 22h16M7 3v2m5-2v2"/>',
  share: '<path d="M12 15V3m-4 4 4-4 4 4M6 11H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1"/>',
  pin: '<path d="M20 10c0 5-8 11-8 11s-8-6-8-11a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  split: '<path d="M5 5v14m7-14v14m7-14v14M3 8h4m3 8h4m3-6h4"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/><circle cx="9" cy="7" r="4"/>',
  heart: '<path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 1 0-7.8 7.8l1 1 7.8 7.3 7.8-7.3 1-1a5.5 5.5 0 0 0 0-7.8Z"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18m-13 6h2m4 0h2"/>',
  warning: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 4h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  wifi: '<path d="M3 9a14 14 0 0 1 18 0m-15 3a9 9 0 0 1 12 0m-9 3a4.5 4.5 0 0 1 6 0m-3 3h.01"/>',
  car: '<path d="m5 10 2-5h10l2 5m-16 6v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4H3Zm2 0v3m14-3v3M7 13h.01m10 0h.01"/>',
  kitchen: '<path d="M5 3v6a3 3 0 0 0 6 0V3m-3 0v18m11 0V3c-2 1-4 4-4 8v2h4"/>',
  laundry: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="13" r="4"/><path d="M7 6h.01m3 0h.01"/>',
  desk: '<path d="M3 12h18v3H3zm2 3v5m14-5v5m-9-8V5h8v7"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2m-7-3 1.5-1.5m11-11L19 5M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19"/>',
  bed: '<path d="M3 18V8m18 10v-5a2 2 0 0 0-2-2H3m0 5h18M6 11V8h5v3"/>',
  link: '<path d="M10 13a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-2 2m3 5a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l2-2"/>',
};

const icon = (name, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shape[name]}</svg>`;
const main = document.querySelector("#main");
const sheet = document.querySelector("#sheet");
const notice = document.querySelector("#notice");
const resetButton = document.querySelector(".reset-demo");
const storageKey = "weekender-seattle-high-fidelity-v1";
const defaults = {
  response: null, saved: initialSaved, savedDates: {}, savedBy: {}, votes: {}, notes: {}, ranking: [], splits: {}, tripDates: null,
};
const travelers = [...starterResponses, emptyResponse];
const splitMethods = { even: "Split evenly", room: "By room", custom: "Custom" };
const splitNames = new Intl.ListFormat("en-US", { style: "long", type: "conjunction" });
const splitPercent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 });
const savedSortOptions = {
  match: { asc: "Works for fewest travelers", desc: "Works for most travelers", defaultDirection: "desc" },
  votes: { asc: "Fewest yes votes", desc: "Most yes votes", defaultDirection: "desc" },
  total: { asc: "Lowest total", desc: "Highest total", defaultDirection: "asc" },
  personal: { asc: "My ranking", desc: "My ranking (reversed)", defaultDirection: "asc" },
};
let state = readState();
let activeTab = "saved";
let contributor = "";
let savedSort = "match";
let savedDirection = savedSortOptions.match.defaultDirection;
let rankingDraft;
let rankDrag;
let splitDraft;
let draft;
let step = 0;
let previousFocus;
let afterClose;
let noticeTimer;



function readState() {
  try {
    const saved = { ...structuredClone(defaults), ...JSON.parse(localStorage.getItem(storageKey)) };
    if (saved.response) saved.response = upgradeResponse(saved.response);
    if (!saved.tripDates && saved.weekend) saved.tripDates = legacyWindows[saved.weekend] ?? null;
    delete saved.weekend;
    delete saved.showMatches;
    return saved;
  } catch {
    return structuredClone(defaults);
  }
}

function storeState() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // Changes remain available for the current visit when storage is blocked.
  }
}

function flash(message) {
  window.clearTimeout(noticeTimer);
  notice.textContent = message;
  notice.classList.add("visible");
  noticeTimer = window.setTimeout(() => notice.classList.remove("visible"), 2500);
}

function trip() {
  const responses = state.response ? [...starterResponses, state.response] : starterResponses;
  const groupWindows = sharedTravelWindows(responses);
  return { responses, groupWindows, maxNights: sharedMaxNights(responses) };
}

function savedBy(id) {
  return state.savedBy[id] ?? initialSavedBy[id] ?? "You";
}

function matchesContributor(id) {
  return !contributor || savedBy(id) === contributor;
}

function yesVotes(listing) {
  return Object.values(listing.groupVotes ?? {}).filter(vote => vote === "up").length + Number(state.votes[listing.id] === "up");
}

function savedRowsInOrder(rows) {
  const rank = new Map(state.ranking.map((id, index) => [id, index]));
  const values = {
    match: row => row.score?.matched,
    votes: row => yesVotes(row.listing),
    total: row => row.score?.total ?? stayTotal(row.listing, row.dates),
    personal: row => rank.get(row.listing.id),
  };
  const value = values[savedSort];
  const direction = savedDirection === "asc" ? 1 : -1;
  return rows.sort((a, b) => {
    const first = value(a), second = value(b);
    if (first == null) return second == null ? 0 : 1;
    if (second == null) return -1;
    return direction * (first - second);
  });
}

function stayRows(tab, dateFilter, preferences = trip()) {
  const onSaved = tab === "saved";
  const candidates = listings.filter(({ id }) => onSaved
    ? state.saved.includes(id) && matchesContributor(id)
    : !state.saved.includes(id));
  return rankListings(candidates, {
    ...preferences, dateFilter, savedDates: onSaved ? state.savedDates : null,
  });
}

function findStayRow(id) {
  const tab = state.saved.includes(id) ? "saved" : "discover";
  return stayRows(tab, state.tripDates).find(({ listing }) => listing.id === id);
}

function avatar(person, size = "") {
  if (starterResponses.some((traveler) => traveler.name === person.name)) {
    return `<img class="avatar ${size}" src="./assets/${person.name.toLowerCase()}.jpg" alt="">`;
  }
  return `<span class="avatar ${person.color} ${size}" aria-hidden="true">${person.initials}</span>`;
}

function renderPage(focus) {
  const preferences = trip();
  const { responses, maxNights } = preferences;
  const allAnswered = Boolean(state.response);
  const hasGroupDates = sharedTravelWindows(responses, state.tripDates).length > 0;
  const onSaved = activeTab === "saved";
  const rows = stayRows(activeTab, state.tripDates, preferences);
  if (onSaved) savedRowsInOrder(rows);
  resetButton.hidden = JSON.stringify(state) === JSON.stringify(defaults);

  main.innerHTML = `
    <div class="wishlist-header">
      <section class="trip-heading" aria-labelledby="trip-title">
        <h1 id="trip-title">Seattle weekend</h1>
        <div class="trip-meta">
          <button data-action="trip-dates" class="trip-facts">Filter by dates${state.tripDates ? " · " + rangeLabel(state.tripDates) : ""}</button>
          <span class="stay-meta">${groupSize} guests</span>
          <button data-action="trip" class="avatar-stack group-avatars" aria-label="View the four travelers">${responses.map((person) => avatar(person)).join("")}${allAnswered ? "" : '<span class="avatar waiting" aria-hidden="true">Y</span>'}</button>
        </div>
      </section>
      <section class="group-panel${allAnswered ? "" : " response-pending"}" aria-labelledby="planner-title">
        <div class="group-copy">
          <h2 id="planner-title"${allAnswered ? ' class="screen-reader-only"' : ""}>${allAnswered ? "Group preferences" : "Your response is missing"}</h2>
          <p class="group-status">${responses.length} of ${groupSize} travelers responded</p>
        </div>
        <button class="button button-primary" data-action="quiz">${allAnswered ? "Edit my preferences" : "Add my preferences"}</button>
      </section>
    </div>

    <section class="stays-section" aria-labelledby="stays-title">
      <div class="stays-heading">
        <div>
          <h2 id="stays-title" tabindex="-1">${onSaved ? "Saved stays" : "Discover more stays"}</h2>
          <p>${rows.length} ${rows.length === 1 ? "place" : "places"}${!onSaved && rows.length > 1 && rows.some(row => row.score) ? " · Ranked by group match" : ""}</p>
        </div>
        <div class="view-switch" aria-label="Stays to show">
          <button data-action="tab" data-id="saved" aria-pressed="${activeTab === "saved"}">Saved</button>
          <button data-action="tab" data-id="discover" aria-pressed="${activeTab === "discover"}">Discover</button>
        </div>
      </div>
      ${onSaved && state.saved.length ? savedControls() : ""}
      ${!hasGroupDates ? `<div class="date-conflict" role="status">
        <p>These dates don’t work for everyone.</p>
        ${state.response ? '<button class="button button-outline button-small" data-action="edit-dates">Edit my travel dates</button>' : ""}
      </div>` : ""}
      ${rows.length ? `<div class="stays-grid">${rows.map(listingCard).join("")}</div>` : emptyState(state.saved.some(matchesContributor), maxNights)}
    </section>`;

  if (focus) {
    const button = [...main.querySelectorAll("[data-action]")].find((element) => element.dataset.action === focus.action &&
      element.dataset.id === focus.id && element.dataset.value === focus.value);
    (button ?? main.querySelector("#stays-title")).focus({ preventScroll: true });
  }
}

function savedControls() {
  const contributorLabel = contributor === "You" ? "Added by you" : contributor ? `Added by ${contributor}` : "Added by";
  const sort = savedSortOptions[savedSort];
  const sortLabel = sort[savedDirection];
  const choices = Object.entries(savedSortOptions).map(([id, option]) => [
    id, option[id === savedSort ? savedDirection : option.defaultDirection],
  ]);
  const order = `<div class="sort-direction" role="group" aria-label="Sort order">
    <span>Order</span>
    <button type="button" data-action="sort-direction" data-value="asc" aria-label="Ascending" title="Ascending" aria-pressed="${savedDirection === "asc"}">↑</button>
    <button type="button" data-action="sort-direction" data-value="desc" aria-label="Descending" title="Descending" aria-pressed="${savedDirection === "desc"}">↓</button>
  </div>`;
  return `<div class="saved-controls">
    <div class="saved-filters">
      ${savedFilter({
        action: "filter-contributor", selectionAction: "choose-contributor", label: contributorLabel,
        accessibleLabel: contributor ? contributorLabel : "Added by everyone",
        choices: [["", "Everyone"], ...travelers.map(({ name }) => [name, name])], selected: contributor,
      })}
      ${savedFilter({
        action: "sort-saved", selectionAction: "choose-sort", label: sortLabel,
        accessibleLabel: `Sort by. Current order: ${sortLabel}`, choices, selected: savedSort, footer: order,
      })}
    </div>
    <button type="button" class="button button-outline saved-control" data-action="rank-stays" aria-haspopup="dialog">${icon("grip", 15)}<span>Rank my stays</span></button>
  </div>`;
}

function savedFilter({ action, selectionAction, label, accessibleLabel, choices, selected, footer = "" }) {
  return `<details class="saved-filter-group" name="saved-filter">
    <summary class="button button-outline saved-control saved-filter" data-action="${action}" aria-label="${accessibleLabel}">
      ${label} ${icon("chevron", 14)}
    </summary>
    <div class="saved-options">
      ${choices.map(([value, name]) => `<button type="button" class="saved-option" data-action="${selectionAction}" data-value="${value}" aria-pressed="${selected === value}">
        ${name}${selected === value ? icon("check", 16) : ""}
      </button>`).join("")}
      ${footer}
    </div>
  </details>`;
}

function emptyState(savedExcludedByDates, maxNights) {
  if (activeTab === "saved" && savedExcludedByDates) {
    return '<div class="empty-state"><h3>No saved stays available for these dates</h3><p>Change or clear the date filter to see more stays.</p></div>';
  }
  if (activeTab === "saved" && contributor && state.saved.length) {
    const heading = contributor === "You" ? "You haven’t saved any stays" : `No stays saved by ${contributor}`;
    return `<div class="empty-state"><h3>${heading}</h3><button class="button button-outline button-small" data-action="clear-contributor">Show everyone’s stays</button></div>`;
  }
  if (activeTab === "discover" && maxNights && state.response) {
    return '<div class="empty-state"><h3>No new stays match the group</h3><button class="button button-outline button-small" data-action="edit-length">Edit trip length</button></div>';
  }
  return activeTab === "saved"
    ? '<div class="empty-state"><h3>No saved stays</h3><p>Save a place to compare it with the group.</p></div>'
    : '<div class="empty-state"><h3>No new stays match the group</h3><p>Discover requires every traveler’s must-haves and shared dates.</p></div>';
}

function listingCard({ listing, dates, options, score }, index) {
  const isSaved = state.saved.includes(listing.id);
  const contributor = isSaved && travelers.find(person => person.name === savedBy(listing.id));
  const displayTotal = score?.total ?? stayTotal(listing, dates);
  const otherDates = isSaved ? [] : options.filter(option => option.start !== dates.start || option.end !== dates.end);
  const beds = listing.rooms.reduce((count, room) => count + room.length, 0);

  return `<article class="stay-card">
    <div class="stay-photo-wrap">
      <button class="stay-photo" data-action="detail" data-id="${listing.id}" aria-label="View ${listing.name}">
        <img src="./assets/${listing.id}.jpg" alt="${listing.photo}" loading="${index < 3 ? "eager" : "lazy"}" width="1000" height="710">
      </button>
      ${contributor ? `<span class="saved-avatar" title="Saved by ${contributor.name === "You" ? "you" : contributor.name}">
        ${avatar(contributor)}<span class="screen-reader-only">Saved by </span><span>${contributor.name}</span>
      </span>` : ""}
      <button class="save-stay ${isSaved ? "is-saved" : ""}" data-action="save" data-id="${listing.id}" aria-pressed="${isSaved}" aria-label="${isSaved ? "Remove" : "Save"} ${listing.name} ${isSaved ? "from" : "to"} wishlist">${icon("heart", 19)}</button>
    </div>
    <div class="stay-content">
      <div class="stay-topline">
        <h3><button class="stay-title" data-action="detail" data-id="${listing.id}">${listing.type.replace("Entire ", "").replace(/^./, letter => letter.toUpperCase())} in ${labelForArea(listing.area)}</button></h3>
        <span class="rating" aria-label="Rated ${listing.rating} out of five">★ ${listing.rating}</span>
      </div>
      <p class="stay-meta"><button class="listing-name" data-action="detail" data-id="${listing.id}">${listing.name}</button></p>
      <p class="stay-meta">${beds} beds · ${listing.rooms.length} bedrooms</p>
      <p class="stay-meta stay-dates">${rangeLabel(dates)}</p>
      <div class="price-row">
        <p class="stay-price">${priceText(displayTotal, dates)}</p>
        ${isSaved && displayTotal > 0 ? splitCardButton(listing, dates, Math.round(displayTotal * 100)) : ""}
        ${otherDates.length ? `<button type="button" class="button button-outline button-small date-options-button" data-action="toggle-date-options" aria-controls="date-options-${listing.id}" aria-expanded="false">${icon("calendar", 17)}<span>Other dates</span>${icon("chevron", 14)}</button>` : ""}
      </div>
      ${otherDates.length ? `<ul class="other-dates" id="date-options-${listing.id}" hidden>${otherDates.map(option => `<li>${rangeLabel(option)} · ${priceText(stayTotal(listing, option), option)}</li>`).join("")}</ul>` : ""}
      ${score ? matchAccordion(score, listing.id) : ""}
      ${isSaved ? savedFeedback(listing) : ""}
    </div>
  </article>`;
}

const escapeNote = text => text.replace(/[&<>]/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[character]);

function savedFeedback(listing) {
  const { id, name, comments } = listing;
  const vote = state.votes[id];
  const votes = { ...listing.groupVotes, You: vote };
  const byTraveler = travelers.filter(person => votes[person.name]);
  const yes = yesVotes(listing);
  const notes = [...comments, ...(state.notes[id] ?? []).map(note => ["You", note])];
  return `<div class="feedback-panel" data-feedback="${id}">
    <div class="feedback-bar">
      <details class="vote-detail" id="votes-${id}">
        <summary aria-label="Group votes for ${name} · ${yes} yes · ${byTraveler.length - yes} no">${yes} yes · ${byTraveler.length - yes} no ${icon("chevron", 14)}</summary>
        <ul class="named-votes">${byTraveler.length ? byTraveler.map(person => `<li>${avatar(person)}<span>${person.name}</span><strong>${votes[person.name] === "up" ? "Yes" : "No"}</strong></li>`).join("") : "<li>No votes yet</li>"}</ul>
      </details>
      <div class="votes" role="group" aria-label="Cast a vote for ${name}">
        <button type="button" data-action="vote" data-id="${id}" data-value="up" aria-label="Vote yes for ${name}" aria-pressed="${vote === "up"}"><span aria-hidden="true">👍</span></button>
        <button type="button" data-action="vote" data-id="${id}" data-value="down" aria-label="Vote no for ${name}" aria-pressed="${vote === "down"}"><span aria-hidden="true">👎</span></button>
      </div>
    </div>
    <div class="notes-bar">
      <span>${notes.length} ${notes.length === 1 ? "comment" : "comments"}</span>
      <button type="button" class="add-note" data-action="add-note" data-id="${id}">Add comment</button>
    </div>
    ${notes.map(([author, note]) => `<div class="stay-note">${avatar(travelers.find(person => person.name === author))}<div><strong>${author}</strong><p>${escapeNote(note)}</p></div></div>`).join("")}
  </div>`;
}

function showAddNote(listing) {
  openSheet(`${sheetHeader("Add a comment")}
    <form id="stay-note-form" data-id="${listing.id}">
      <div class="sheet-body">
        <label class="input-label" for="stay-note-text">${listing.name}</label>
        <textarea id="stay-note-text" name="note" rows="3" maxlength="280" required></textarea>
      </div>
      <div class="sheet-footer question-actions">
        <button class="button button-outline" type="button" data-action="close">Cancel</button>
        <button class="button button-primary" type="submit" disabled>Post comment</button>
      </div>
    </form>`);
}

function showRanking() {
  openSheet(`${sheetHeader("Rank my stays")}
    <div class="sheet-body ranking-editor">
      <p class="ranking-hint">Drag stays into your preferred order.</p>
      <ol class="personal-ranking">${rankingRows()}</ol>
    </div>
    <div class="sheet-footer question-actions ranking-footer">
      <button type="button" class="button button-outline" data-action="close">Cancel</button>
      <button type="button" class="button button-primary" data-action="save-ranking">Save my ranking</button>
    </div>`);
}

function rankingRows() {
  return rankingDraft.map((id, index) => {
    const { name } = listings.find(listing => listing.id === id);
    return `<li data-rank-id="${id}">
      <span class="rank-grip" data-rank-handle title="Drag to reorder" aria-hidden="true">${icon("grip", 18)}</span>
      <span class="rank-preview">
        <img src="./assets/${id}.jpg" alt="" width="52" height="46">
        <span class="rank-position">${index + 1}</span>
      </span>
      <span class="rank-name">${name}</span>
      <div class="rank-actions">
        <button class="round-nav rank-move-up" type="button" data-action="move-rank" data-id="${id}" data-value="-1" aria-label="Move ${name} up" ${index === 0 ? "disabled" : ""}>${icon("chevron", 16)}</button>
        <button class="round-nav" type="button" data-action="move-rank" data-id="${id}" data-value="1" aria-label="Move ${name} down" ${index === rankingDraft.length - 1 ? "disabled" : ""}>${icon("chevron", 16)}</button>
      </div>
    </li>`;
  }).join("");
}

function refreshRanking(focusId, direction) {
  sheet.querySelector(".personal-ranking").innerHTML = rankingRows();
  const selector = `[data-action="move-rank"][data-id="${focusId}"]`;
  (sheet.querySelector(`${selector}[data-value="${direction}"]:enabled`) ?? sheet.querySelector(`${selector}:enabled`))?.focus({ preventScroll: true });
}

function updateRankingDrag() {
  const { row, rows, scroller, pointerY, startY, startScroll, startTop, height } = rankDrag;
  const list = row.parentElement.getBoundingClientRect();
  const currentTop = startTop - (scroller.scrollTop - startScroll);
  const targetTop = Math.max(list.top, Math.min(list.bottom - height, startTop + pointerY - startY));
  row.style.setProperty("--rank-offset", `${targetTop - currentTop}px`);
  const next = rows.findIndex(item => {
    const rect = item.getBoundingClientRect();
    return pointerY < rect.top + rect.height / 2;
  });

  if (rankDrag.marker) delete rankDrag.marker.dataset.rankDrop;
  rankDrag.index = next === -1 ? rows.length : next;
  rankDrag.marker = next === -1 ? rows.at(-1) : rows[next];
  if (rankDrag.marker) rankDrag.marker.dataset.rankDrop = next === -1 ? "after" : "before";
}

function scrollRankingDrag() {
  const { row, scroller, pointerY } = rankDrag;
  const edge = 42;
  const list = row.parentElement.getBoundingClientRect();
  const bounds = scroller.getBoundingClientRect();
  const actions = sheet.querySelector(".ranking-footer").getBoundingClientRect();
  const bottom = Math.min(bounds.bottom, actions.top);
  const before = scroller.scrollTop;
  if (pointerY < bounds.top + edge && list.top < bounds.top) scroller.scrollTop -= 7;
  else if (pointerY > bottom - edge && list.bottom > bottom) scroller.scrollTop += 7;
  if (scroller.scrollTop !== before) updateRankingDrag();
  rankDrag.frame = requestAnimationFrame(scrollRankingDrag);
}

function finishRankingDrag(commit) {
  if (!rankDrag) return;
  const { handle, pointerId, row, marker, frame, index } = rankDrag;
  rankDrag = null;
  if (frame !== undefined) cancelAnimationFrame(frame);
  if (handle.hasPointerCapture(pointerId)) handle.releasePointerCapture(pointerId);
  row.classList.remove("is-dragging");
  row.style.removeProperty("--rank-offset");
  if (marker) delete marker.dataset.rankDrop;
  if (!commit || index === undefined) return;
  const id = row.dataset.rankId;
  const previous = rankingDraft.indexOf(id);
  if (index === previous) return;
  rankingDraft.splice(previous, 1);
  rankingDraft.splice(index, 0, id);
  refreshRanking(id, index > previous ? 1 : -1);
}

sheet.addEventListener("pointerdown", event => {
  const handle = event.target.closest("[data-rank-handle]");
  if (!handle || event.button !== 0 || rankDrag || rankingDraft.length < 2) return;
  const row = handle.closest("[data-rank-id]");
  const { top: startTop, height } = row.getBoundingClientRect();
  const scroller = sheet;
  handle.setPointerCapture(event.pointerId);
  rankDrag = {
    handle, row, scroller, pointerId: event.pointerId, startY: event.clientY, pointerY: event.clientY,
    startTop, height, startScroll: scroller.scrollTop, rows: [...row.parentElement.children].filter(item => item !== row),
  };
});

sheet.addEventListener("pointermove", event => {
  if (rankDrag?.pointerId !== event.pointerId) return;
  if (rankDrag.frame === undefined) {
    if (Math.abs(event.clientY - rankDrag.startY) < 5) return;
    rankDrag.row.classList.add("is-dragging");
    rankDrag.frame = requestAnimationFrame(scrollRankingDrag);
  }
  rankDrag.pointerY = event.clientY;
  updateRankingDrag();
});

sheet.addEventListener("pointerup", event => {
  if (rankDrag?.pointerId === event.pointerId) finishRankingDrag(true);
});

for (const type of ["pointercancel", "lostpointercapture"]) {
  sheet.addEventListener(type, event => {
    if (rankDrag?.pointerId === event.pointerId) finishRankingDrag(false);
  });
}

function priceText(total, range) {
  if (total === null) return "Unavailable for these dates";
  const nights = nightsIn(range);
  return `<strong>${splitMoney(Math.round(total * 100))}</strong> total for ${nights} ${nights === 1 ? "night" : "nights"}`;
}

function openSheet(content, focusHeading = true) {
  if (!sheet.open) {
    previousFocus = document.activeElement;
    sheet.showModal();
    document.body.classList.add("modal-open");
  }
  sheet.innerHTML = content;
  if (focusHeading) { sheet.scrollTop = 0; sheet.querySelector("#sheet-title").focus({preventScroll:true}); }
}

function sheetHeader(title, progress = "") {
  return `<header class="sheet-header">
    ${progress ? `<div class="quiz-toolbar">${step > 0 ? '<button class="round-nav" type="button" aria-label="Back" data-action="back">' + icon("back") + '</button>' : ""}<span class="step-label">${progress}</span></div>` : ""}
    <button class="close-button" type="button" aria-label="Close" data-action="close">${icon("close", 21)}</button>
    <h2 id="sheet-title" tabindex="-1">${title}</h2>
  </header>`;
}

const steps = [
  { key: "dates", title: "Which dates work for you?" },
  { key: "areas", title: "Where would you like to stay?" },
  { key: "budget", title: "What’s your max budget?" },
  { key: "sleep", title: "What sleeping arrangement do you need?" },
  { key: "amenities", title: "What amenities would you prefer?" },
];

const dateKey = ({ start, end }) => start + "/" + end;
const groupDateChoices = rankDateChoices();

function rankDateChoices() {
  const ranges = new Map(listings.flatMap(listing => availableStayDates(listing)).map(range => [dateKey(range), range]));
  const ranked = [...ranges.values()].map(range => {
    const travelers = starterResponses.filter(person => !person.dates.length || person.dates.some(window => containsStay(window, range))).map(person => person.name);
    const stays = listings.filter(listing => scoreListing(listing, range, starterResponses)?.matched === starterResponses.length).length;
    return { range, travelers, stays };
  }).sort((a, b) => b.travelers.length - a.travelers.length || b.stays - a.stays || a.range.start.localeCompare(b.range.start));
  const choices = [];
  for (const option of ranked) {
    const overlaps = choices.some(({ range }) => range.start < option.range.end && option.range.start < range.end);
    if (overlaps) continue;
    choices.push(option);
    if (choices.length === 3) break;
  }
  return choices;
}

let calendarRange, calendarMonth, calendarContext;
let editingDateRange, editingOneAnswer, calendarWindows, calendarMaxNights;

function setCalendar(range, context) {
  calendarRange = { start: range?.start || "", end: range?.end || "" };
  calendarMonth = calendarRange.start.slice(0, 7) || defaultMonth;
  calendarContext = context;
}

function startQuiz(answerKey) {
  draft = structuredClone(state.response ?? emptyResponse);
  draft.neutral ??= [];
  draft.dates = mergeWindows(draft.dates);
  editingDateRange = false;
  editingOneAnswer = Boolean(answerKey);
  step = answerKey ? steps.findIndex(item => item.key === answerKey) : 0;
  drawQuiz();
}

function canContinue() {
  const key = steps[step].key;
  if (key === "budget") return Number.isInteger(draft.budget) && draft.budget > 0 && draft.budget <= 99999;
  if (key === "dates") return draft.dates.length > 0 || draft.maxNights !== null;
  if (key === "areas") return draft.areas.length > 0;
  if (key === "sleep") return sleepingOptions.some(({ id }) => draft.mustHave.includes(id));
  return draft.amenities.length > 0 || amenities.some(({ id }) => draft.neutral.includes(id));
}

function drawQuiz(focusSelector) {
  const question = steps[step];
  const submitLabel = editingOneAnswer || step === steps.length - 1 ? "See matches" : "Continue";
  const scrollOffset = focusSelector ? sheet.querySelector(".question-body")?.scrollTop : 0;
  openSheet(`${sheetHeader(editingDateRange ? "Your full availability" : question.title, editingOneAnswer ? "" : `Question ${step + 1} of ${steps.length}`)}
    <div class="step-track" aria-hidden="true">${steps.map((_, index) => `<span class="${index <= step ? "step-filled" : ""}"></span>`).join("")}</div>
    <form id="quiz" class="quiz-form">
      <div class="sheet-body question-body">${questionInput(question.key)}</div>
      <div class="sheet-footer question-actions">
        ${question.key === "dates" && editingDateRange
          ? `<button type="button" class="button button-outline" data-action="close-date-calendar">Cancel</button>
             <button type="button" class="button button-primary" data-action="save-availability" ${canSaveAvailability() ? "" : "disabled"}>Save availability</button>`
          : `${question.key === "sleep" ? "" : '<button type="button" class="button button-outline skip-question" data-action="skip">No preference</button>'}
             <button class="button button-primary" type="submit" data-action="continue-quiz" ${canContinue() ? "" : "disabled"}>${submitLabel}</button>`}
      </div>
    </form>`, !focusSelector);
  if (scrollOffset) sheet.querySelector(".question-body").scrollTop = scrollOffset;
  if (focusSelector) sheet.querySelector(focusSelector)?.focus({ preventScroll: true });
}

function questionInput(key) {
  if (key === "budget") return `
    <label for="budget" class="input-label">Maximum per person</label>
    <div class="budget-input"><span aria-hidden="true">$</span><input id="budget" name="budget" type="number" inputmode="numeric" min="1" max="99999" step="1" required placeholder="250" value="${draft.budget ?? ""}"><span>USD</span></div>`;

  if (key === "sleep") return `
    <p class="date-selection-hint" id="sleep-hint">Choose the option you're most comfortable with.</p>
    <fieldset class="option-list sleep-options" aria-describedby="sleep-hint">
      <legend class="screen-reader-only">Minimum sleeping arrangement</legend>
      ${sleepingOptions.map(({ id, icon: optionIcon, label }) => `
        <label class="choice sleep-choice">
          <span class="choice-icon">${icon(optionIcon, 24)}</span>
          <span class="choice-copy"><strong>${label}</strong></span>
          <input type="radio" name="sleep-minimum" value="${id}" ${draft.mustHave.includes(id) ? "checked" : ""}>
        </label>`).join("")}
    </fieldset>`;
  if (key === "amenities") {
    return `<div class="priority-rows">${amenities.map(item => {
      let level = "none";
      if (draft.amenities.includes(item.id)) level = draft.mustHave.includes(item.id) ? "must" : "prefer";
      return `<fieldset class="priority-row"><legend>${icon(item.icon, 22)} ${item.label}</legend><div class="segments">
      ${[["must","Must have"],["prefer","Preferred"],["none","No preference"]].map(([value, label]) =>
        `<label><input type="radio" name="${item.id}" value="${value}" data-ranking="amenities" ${level === value ? "checked" : ""}><span>${label}</span></label>`).join("")}
      </div></fieldset>`;
    }).join("")}</div>`;
  }
  if (key === "areas") return `
    <div class="neighborhood-map" role="group" aria-label="Seattle neighborhoods">
      <img src="./assets/seattle-map.webp" alt="" width="562" height="605">
      ${neighborhoods.map(area => `<button type="button" class="map-marker" style="--x:${area.x}%;--y:${area.y}%" data-action="area" data-id="${area.id}" aria-pressed="${draft.areas.includes(area.id)}">${area.label}</button>`).join("")}
      <a class="map-credit" href="https://www.arcgis.com/home/item.html?id=30e5fe3149c34df1ba922e6f5bbf808f" target="_blank" rel="noopener noreferrer">Esri, USGS &amp; contributors</a>
    </div>
    ${draft.areas.length ? `<fieldset class="area-priority">
      <legend class="screen-reader-only">Location flexibility</legend>
      <label><input type="radio" name="area-priority" value="prefer" ${draft.mustHave.includes("areas") ? "" : "checked"}>
        <span>${icon("compass", 18)} Prefer these areas</span></label>
      <label><input type="radio" name="area-priority" value="must" ${draft.mustHave.includes("areas") ? "checked" : ""}>
        <span>${icon("pin", 18)} Stay in these areas</span></label>
    </fieldset>` : ""}`;
  if (editingDateRange) return `
    <p class="calendar-hint" aria-live="polite">${calendarRange.start ? "Now tap the last day you’re free." : "Tap the first and last day you’re free."}</p>
    ${calendar()}
    <div class="window-chips" aria-label="Selected travel windows">${calendarWindows.map(range => `
      <button type="button" data-action="remove-window" data-id="${dateKey(range)}" aria-label="Remove ${rangeLabel(range)}">${rangeLabel(range)} ${icon("close", 15)}</button>`).join("")}</div>
    <div class="availability-length">
      <label for="maxNights" class="input-label">Maximum nights (optional)</label>
      <div class="budget-input"><input id="maxNights" name="maxNights" type="number" inputmode="numeric" min="1" step="1" value="${calendarMaxNights}"></div>
    </div>`;

  const summary = draft.dates.map(rangeLabel);
  if (draft.maxNights) summary.push(`Up to ${draft.maxNights} ${draft.maxNights === 1 ? "night" : "nights"}`);
  return `<p class="date-selection-hint" id="date-selection-hint">Choose all that work.</p>
    <div class="option-list" role="group" aria-labelledby="date-selection-hint">
      ${groupDateChoices.map(({ range, travelers }) => {
        const selected = draft.dates.some(window => containsStay(window, range));
        const names = new Intl.ListFormat("en-US").format(travelers);
        const availability = travelers.length ? `${names} can ${travelers.length === starterResponses.length ? "all " : ""}go` : "No one else is available";
        return `<button type="button" class="choice date-choice" data-action="toggle-date-range" data-id="${dateKey(range)}" aria-pressed="${selected}">
          <span class="choice-copy"><strong>${shortDay.format(utcDay(range.start))} – ${shortDay.format(utcDay(range.end))}</strong><span>${availability}</span></span>
          <span class="choice-check" aria-hidden="true">${selected ? icon("check", 13) : ""}</span>
        </button>`;
      }).join("")}
    </div>
    <button type="button" class="button button-outline view-date-calendar" data-action="choose-dates">${icon("calendar", 18)} Optional: Set your full availability</button>
    ${summary.length ? `<p class="date-selection-hint" aria-live="polite">${summary.join(" · ")}</p>` : ""}`;
}

const shortDay = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
const dayName = new Intl.DateTimeFormat("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric",timeZone:"UTC"});
const monthName = new Intl.DateTimeFormat("en-US",{month:"long",year:"numeric",timeZone:"UTC"});
const savedDateMark = '<span class="availability-saved" aria-hidden="true"></span>';
const discoverDateMark = '<span class="availability-discover" aria-hidden="true"></span>';

function calendarAvailability(day, { current, outside }) {
  const faded = Boolean(outside && (day < calendarRange.start || day > calendarRange.end));
  const { saved, discover } = faded ? outside : current;
  const coversDay = ({ dates }) => dates.start <= day && day <= dates.end;
  const savedCount = saved.filter(coversDay).length;
  const discoverCount = discover.filter(coversDay).length;
  return {
    label: faded && (savedCount || discoverCount)
      ? `, outside selected dates with ${savedCount} Saved and ${discoverCount} Discover stays`
      : `, on ${savedCount} Saved and ${discoverCount} Discover cards`,
    marks: `<span class="day-availability" data-faded="${faded}">${savedCount ? savedDateMark : ""}${discoverCount ? discoverDateMark : ""}</span>`,
  };
}

function calendar(availabilityPreview = null) {
  const first = utcDay(calendarMonth + "-01");
  const count = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const {start, end} = calendarRange;
  const editingWindows = calendarContext === "quiz";
  const display = day => day ? utcDay(day).toLocaleDateString("en-US", {month:"short", day:"numeric", timeZone:"UTC"}) : "Add date";
  const days = Array.from({length:count}, (_, i) => {
    const day = calendarMonth + "-" + String(i + 1).padStart(2, "0");
    const availability = availabilityPreview ? calendarAvailability(day, availabilityPreview) : null;
    const inside = editingWindows ? calendarWindows.some(range => range.start < day && day < range.end) : day > start && day < end;
    const endpoint = day === start || day === end || (editingWindows && calendarWindows.some(range => range.start === day || range.end === day));
    return `<button type="button" class="day" data-action="day" data-id="${day}" aria-label="${dayName.format(utcDay(day))}${availability?.label ?? ""}" aria-pressed="${endpoint || (editingWindows && inside)}" data-endpoint="${endpoint}" data-inside="${inside}">
      ${i + 1}${availability?.marks ?? ""}</button>`;
  });
  return `<div class="calendar">
    ${editingWindows ? "" : `<div class="range-summary" aria-live="polite"><div><small>Earliest arrival</small><strong>${display(start)}</strong></div><div><small>Latest departure</small><strong>${display(end)}</strong></div></div>`}
    <div class="month-bar"><button class="round-nav" type="button" data-action="month" data-value="-1" aria-label="Previous month">${icon("back")}</button>
    <strong aria-live="polite">${monthName.format(first)}</strong><button class="round-nav forward" type="button" data-action="month" data-value="1" aria-label="Next month">${icon("back")}</button></div>
    <div class="month-grid">${["Su","Mo","Tu","We","Th","Fr","Sa"].map(day => `<span class="weekday">${day}</span>`).join("")}
    ${"<span></span>".repeat(first.getUTCDay())}${days.join("")}</div>
    ${availabilityPreview ? `<div class="calendar-legend"><span>${savedDateMark} Saved cards</span>
      <span>${discoverDateMark} Discover stays</span></div>` : ""}</div>`;
}

function drawTripDates(focusSelector) {
  const selected = completeRange(calendarRange);
  const range = selected ? calendarRange : null;
  const preferences = trip();
  const rowsFor = dateFilter => ({ saved: stayRows("saved", dateFilter, preferences), discover: stayRows("discover", dateFilter, preferences) });
  const current = rowsFor(range);
  const outside = selected ? rowsFor(null) : null;
  const count = current[activeTab].length;
  const buttonLabel = selected ? `Show ${count} ${count === 1 ? "stay" : "stays"}` : "Show stays";
  openSheet(`${sheetHeader("Filter by dates")}<div class="sheet-body"><p class="calendar-hint">Show stays that fit entirely within your travel window.</p>${calendar({ current, outside })}</div>
  <div class="sheet-footer question-actions"><button class="button button-outline" data-action="clear-dates">Clear dates</button>
  <button class="button button-primary" data-action="apply-dates" ${selected ? "" : "disabled"}>${buttonLabel}</button></div>`, !focusSelector);
  if (focusSelector) sheet.querySelector(focusSelector)?.focus({preventScroll:true});
}

function redrawCalendar(selector) {
  if (calendarContext === "quiz") drawQuiz(selector);
  else drawTripDates(selector);
}

function openAvailability() {
  setCalendar(null, "quiz");
  const date = draft.dates[0] ?? state.tripDates;
  if (date) calendarMonth = date.start.slice(0, 7);
  calendarWindows = mergeWindows(draft.dates);
  calendarMaxNights = draft.maxNights ?? "";
  editingDateRange = true;
  drawQuiz();
}

function canSaveAvailability() {
  const max = Number(calendarMaxNights);
  const validLength = calendarMaxNights === "" || (Number.isSafeInteger(max) && max > 0);
  return validLength && !calendarRange.start;
}

function advance(skip = false) {
  const key = steps[step].key;
  if (skip) {
    if (key === "amenities") {
      const ids = amenities.map(item => item.id);
      draft.mustHave = draft.mustHave.filter(id => !ids.includes(id));
      draft.neutral = draft.neutral.filter(id => !ids.includes(id));
    }
    if (key === "areas") draft.mustHave = draft.mustHave.filter(id => id !== "areas");
    if (key === "dates") draft.maxNights = null;
    draft[key] = structuredClone(emptyResponse[key]);
  } else if (!canContinue() || (key === "dates" && editingDateRange)) return;

  if (!editingOneAnswer && step < steps.length - 1) {
    step++;
    drawQuiz();
  } else {
    state.response = draft;
    showResults();
  }
}

function showResults() {
  activeTab = "discover";
  storeState();
  renderPage();
  afterClose = () => {
    const heading = main.querySelector("#stays-title");
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: "nearest", behavior: "instant" });
  };
  sheet.close();
}

const splitKey = (id, dates) => `${id}/${dateKey(dates)}`;

function splitCardButton(listing, dates, total) {
  const attrs = `type="button" data-action="split-cost" data-id="${listing.id}" aria-haspopup="dialog"`;
  const settings = state.splits[splitKey(listing.id, dates)];
  const shares = settings && splitShares(total, listing.rooms, settings);
  if (!shares || shares.includes(null) || shares.reduce((sum, amount) => sum + amount, 0) !== total) {
    return `<button ${attrs} class="button button-outline button-small split-cost-button">${icon("split", 16)}<span>Split cost</span></button>`;
  }

  const count = settings.payers.length;
  const payerLabel = `${count} ${count === 1 ? "payer" : "payers"}`;
  const method = settings.method === "even" ? "Evenly" : splitMethods[settings.method];
  const details = settings.method === "even" && shares.every(amount => amount === shares[0])
    ? `${method} · ${splitMoney(shares[0])} each` : `${method} · ${payerLabel}`;
  return `<button ${attrs} class="button button-outline split-cost-button saved-split-button" aria-label="View saved split for ${listing.name}. ${details}.">
    <span class="saved-split-status">${icon("check", 13)}<span>Split saved</span></span>
    ${splitBar(settings.payers, shares, total)}
    <span class="saved-split-meta">${details}</span>
  </button>`;
}

function openSplit(row) {
  const { listing, dates } = row;
  const key = splitKey(listing.id, dates);
  const total = Math.round(stayTotal(listing, dates) * 100);
  if (total <= 0) return;
  const saved = state.splits[key];
  const settings = saved ? structuredClone(saved) : {
    method: "even", payers: travelers.map(person => person.name), assignments: {},
  };
  splitDraft = { listing, dates, total, key, settings, showPrices: false, showPayers: false };
  assignSplitRooms();
  drawSplit(Boolean(saved) && splitAllocation().valid);
}

function assignSplitRooms() {
  const { listing, settings } = splitDraft;
  for (const name of settings.payers) {
    if (settings.assignments[name] != null && settings.assignments[name] >= 0) continue;
    const occupied = settings.payers.filter(payer => payer !== name).map(payer => settings.assignments[payer]);
    settings.assignments[name] = roomForPayer(listing.rooms, occupied);
  }
}

function splitAllocation() {
  const { total, listing, settings } = splitDraft;
  const shares = splitShares(total, listing.rooms, settings);
  const remaining = total - (shares ?? []).reduce((sum, amount) => sum + (amount ?? 0), 0);
  const weights = settings.method === "custom" && settings.percentages ? customPercentWeights(settings.payers, settings.percentages) : null;
  const percentRemaining = weights ? 10000 - weights.reduce((sum, weight) => sum + (weight ?? 0), 0) : null;
  const invalidPercentages = weights ? settings.payers.filter((_, index) => weights[index] === null) : [];
  const unassignedRooms = settings.method === "room" ? settings.payers.filter(name => !listing.rooms[settings.assignments[name]]) : [];
  return { shares, remaining, percentRemaining, invalidPercentages, unassignedRooms,
    valid: Boolean(shares && !shares.includes(null) && remaining === 0 && !percentRemaining && !invalidPercentages.length) };
}

function startCustomPercentages() {
  const { listing, settings, total } = splitDraft;
  if (settings.percentages) return;
  const current = splitAllocation();
  const weights = current.valid ? current.shares : splitShares(total, listing.rooms, { ...settings, method: "even" });
  const units = allocateCents(10000, weights);
  settings.percentages = Object.fromEntries(settings.payers.map((name, index) => [name, String(units[index] / 100)]));
  if (settings.method !== "custom" || !current.valid) delete settings.amounts;
}

function splitBar(payers, shares, scale) {
  return `<span class="split-bar" aria-hidden="true">${payers.map((name, index) => {
    const amount = shares?.[index];
    const color = travelers.findIndex(person => person.name === name);
    return amount ? `<span class="split-color-${color}" style="width:${amount / scale * 100}%"></span>` : "";
  }).join("")}</span>`;
}

function splitPreview({ shares, remaining }) {
  const { total, settings } = splitDraft;
  return splitBar(settings.payers, shares, Math.max(total, total - remaining));
}

function splitFeedback({ shares, percentRemaining, invalidPercentages, unassignedRooms, valid }) {
  let message = "";
  if (unassignedRooms.length) message = `Choose a room for ${splitNames.format(unassignedRooms)}.`;
  else if (!shares) message = "A room is full. Move a payer to a room with space.";
  else if (invalidPercentages.length) {
    const names = splitNames.format(invalidPercentages);
    const blank = invalidPercentages.every(name => !splitDraft.settings.percentages[name]?.trim());
    message = blank ? `Enter a percentage for ${names}. Use 0% if they owe nothing.`
      : `Enter a percentage from 0% to 100% for ${names}, with up to two decimal places.`;
  }
  else if (percentRemaining > 0) message = `Assign the remaining ${percentRemaining / 100}%. Shares must add up to 100%.`;
  else if (percentRemaining < 0) message = `${-percentRemaining / 100}% over. Bring the total back to 100%.`;
  else if (valid && percentRemaining === 0) message = "100% assigned";
  if (!message) return "";
  return valid ? `<p class="split-balance">${message}</p>`
    : `<p class="split-error">${icon("warning", 17)}<span>${message}</span></p>`;
}

function splitRoomLabel(beds, index) {
  return `Room ${index + 1} · sleeps ${roomCapacity(beds)}`;
}

function splitRoomOccupancy(name) {
  const { assignments, payers } = splitDraft.settings;
  const room = assignments[name];
  const roommates = payers.filter(payer => payer !== name && assignments[payer] === room)
    .map(payer => payer === "You" ? "you" : payer);
  return roommates.length ? `Sharing Room ${room + 1} with ${splitNames.format(roommates)}` : `Room ${room + 1} · no roommates`;
}

function splitRoomExplanation(shares, open) {
  const { listing, settings } = splitDraft;
  const rooms = shares ? listing.rooms.map((beds, room) => {
    const payers = settings.payers.filter(name => settings.assignments[name] === room);
    if (!payers.length) return "";
    const total = payers.reduce((sum, name) => sum + shares[settings.payers.indexOf(name)], 0);
    return `<div><dt>${splitRoomLabel(beds, room)}</dt><dd>${splitMoney(total)} · ${payers.length} ${payers.length === 1 ? "payer" : "payers"}</dd></div>`;
  }).join("") : "";
  return `<details class="split-room-math" ${open ? "open" : ""}>
    <summary><span>How it’s split</span> ${icon("chevron", 12)}</summary>
    <div class="split-room-explanation">
      <p>The total is divided among occupied rooms based on how many people each room sleeps. Roommates split their room’s cost evenly.</p>
      ${rooms ? `<dl>${rooms}</dl>` : ""}
    </div>
  </details>`;
}

function splitRoomPicker(name, invalid) {
  const { listing, settings } = splitDraft;
  const selected = settings.assignments[name];
  const label = invalid ? "Choose room" : splitRoomOccupancy(name);
  const occupancy = listing.rooms.map((_, index) => settings.payers.filter(payer => payer !== name && settings.assignments[payer] === index).length);
  return `<div class="split-room-picker">
    <button class="split-room-trigger" type="button" data-action="open-split-room" data-split-room="${name}" aria-controls="split-room-${name}" aria-expanded="false" aria-label="${name}’s room. ${label}" ${invalid ? 'aria-invalid="true" aria-describedby="split-feedback"' : ""}>${label} ${icon("chevron", 12)}</button>
    <div class="split-room-options" id="split-room-${name}" role="group" aria-label="Bedrooms for ${name}" hidden>
      ${listing.rooms.map((beds, index) => {
        const full = occupancy[index] >= roomCapacity(beds);
        return `<button type="button" data-action="split-room" data-id="${name}" data-value="${index}" aria-pressed="${selected === index}" ${full ? "disabled" : ""}>
          ${splitRoomLabel(beds, index)}${selected === index ? icon("check", 14) : full ? "<small>Full</small>" : ""}</button>`;
      }).join("")}
      ${selected >= 0 ? `<button type="button" data-action="split-room" data-id="${name}" data-value="-1" class="split-room-clear">Clear room</button>` : ""}
    </div>
  </div>`;
}

function closeSplitRoom(returnFocus = false) {
  if (!splitDraft) return false;
  const trigger = sheet.querySelector('.split-room-trigger[aria-expanded="true"]');
  if (!trigger) return false;
  trigger.setAttribute("aria-expanded", "false");
  const menu = document.getElementById(trigger.getAttribute("aria-controls"));
  menu.hidden = true;
  if (returnFocus) trigger.focus({ preventScroll: true });
  return true;
}

function toggleSplitRoom(trigger) {
  if (trigger.getAttribute("aria-expanded") === "true") {
    closeSplitRoom(true);
    return;
  }
  closeSplitRoom();
  const menu = document.getElementById(trigger.getAttribute("aria-controls"));
  const anchor = trigger.getBoundingClientRect();
  const bounds = sheet.getBoundingClientRect();
  trigger.setAttribute("aria-expanded", "true");
  menu.style.maxHeight = "";
  menu.hidden = false;
  const above = anchor.top - bounds.top - 10;
  const below = bounds.bottom - anchor.bottom - 10;
  const openAbove = menu.offsetHeight > below && above > below;
  menu.style.maxHeight = `${Math.max(0, openAbove ? above : below)}px`;
  menu.style.left = `${Math.max(bounds.left + 8, Math.min(anchor.left, bounds.right - menu.offsetWidth - 8))}px`;
  menu.style.top = `${openAbove ? anchor.top - menu.offsetHeight - 4 : anchor.bottom + 4}px`;
  (menu.querySelector('[aria-pressed="true"]') ?? menu.querySelector("button:enabled"))?.focus({ preventScroll: true });
}


function splitRows({ shares, invalidPercentages, unassignedRooms }, review) {
  const { settings, total } = splitDraft;
  return `<ul class="split-shares">${settings.payers.map((name, index) => {
    const person = travelers.find(traveler => traveler.name === name);
    const color = travelers.indexOf(person);
    const amount = shares?.[index];
    const roomLabel = settings.method === "room" && review ? `<small>${splitRoomOccupancy(name)}</small>` : "";
    const roomPicker = settings.method === "room" && !review ? splitRoomPicker(name, unassignedRooms.includes(name)) : "";
    const editingPercent = settings.method === "custom" && !review;
    const percentControl = editingPercent ? `<label class="split-percent-field">
      <span class="screen-reader-only">Percentage for ${name}</span>
      <input inputmode="decimal" type="text" maxlength="6" autocomplete="off" data-split-percent="${name}" aria-invalid="${invalidPercentages.includes(name)}" aria-describedby="split-feedback" value="${escapeNote(settings.percentages?.[name] ?? "").replace(/"/g, "&quot;")}"><span aria-hidden="true">%</span>
      </label>` : "";
    const percentageLabel = !editingPercent && amount != null ? `<small>${settings.method === "custom" && settings.percentages
      ? `${settings.percentages[name] || "0"}%`
      : splitPercent.format(amount / total)}</small>` : "";
    return `<li>
      <span class="split-share-avatar">${avatar(person)}<span class="split-dot split-color-${color}" aria-hidden="true"></span></span>
      <div class="split-share-person"><strong>${name}</strong>${roomLabel}${roomPicker}</div>
      <div class="split-share-amount${editingPercent ? " split-percentage-row" : ""}">${percentControl}<strong data-split-share>${amount == null ? "—" : splitMoney(amount)}</strong>${percentageLabel}</div>
    </li>`;
  }).join("")}</ul>`;
}

function drawSplit(review = false, focusSelector) {
  const { listing, dates, total, settings, showPrices, showPayers } = splitDraft;
  const allocation = splitAllocation();
  const scroll = focusSelector ? sheet.scrollTop : 0;
  const showRoomMath = focusSelector && sheet.querySelector(".split-room-math")?.open;
  const partySize = settings.payers.length;
  const subtitle = `${rangeLabel(dates)} · ${nightsIn(dates)} ${nightsIn(dates) === 1 ? "night" : "nights"}`;
  const payerLabel = `${partySize} ${partySize === 1 ? "payer" : "payers"}`;
  openSheet(`${sheetHeader(review ? "Cost split" : "Split cost")}
    <div class="sheet-body cost-split">
      <div class="split-stay">
        <img src="./assets/${listing.id}.jpg" alt="" width="52" height="48">
        <div><strong>${listing.name}</strong><small>${subtitle}</small></div>
        <button class="split-stay-total" type="button" data-action="split-prices" aria-label="${splitMoney(total)} estimated total. Price details" aria-controls="split-price-details" aria-expanded="${showPrices}">
          <strong>${splitMoney(total)}</strong><small>Price details ${icon("chevron", 12)}</small>
        </button>
      </div>
      <div class="split-prices" id="split-price-details" ${showPrices ? "" : "hidden"}>
        <p>Demo estimate</p>
        <dl>${demoPriceDetails(total).map(([label, amount]) => `<div><dt>${label}</dt><dd>${splitMoney(amount)}</dd></div>`).join("")}</dl>
      </div>
      ${review ? "" : `
        <fieldset class="split-methods"><legend class="screen-reader-only">Split method</legend>
          <div class="segments">${Object.entries(splitMethods).map(([method, label]) => `<label><input type="radio" name="split-method" value="${method}" ${settings.method === method ? "checked" : ""}><span>${label}</span></label>`).join("")}</div>
        </fieldset>`}
      <section class="split-breakdown" aria-labelledby="split-breakdown-title">
        <div class="split-breakdown-heading">
          <h3 id="split-breakdown-title">Each person’s share</h3>
          ${review ? `<span class="split-review-method">${splitMethods[settings.method]} · ${payerLabel}</span>`
          : `<button class="split-payers-trigger" type="button" data-action="split-payers" aria-controls="split-payer-details" aria-expanded="${showPayers}" aria-label="Edit payers · split among ${partySize} ${partySize === 1 ? "person" : "people"}">${payerLabel} <span>Edit</span> ${icon("chevron", 12)}</button>`}
        </div>
        ${review ? "" : `<fieldset class="split-payers" id="split-payer-details" ${showPayers ? "" : "hidden"}>
          <legend class="screen-reader-only">Choose who pays</legend>
          <div class="split-payer-list">${travelers.map(person => {
            const included = settings.payers.includes(person.name);
            return `<label class="split-payer"><input type="checkbox" data-split-payer="${person.name}" ${included ? "checked" : ""} ${included && partySize === 1 ? "disabled" : ""}>
              ${avatar(person)}<span>${person.name}</span><span class="split-check">${included ? icon("check", 12) : ""}</span></label>`;
          }).join("")}</div>
        </fieldset>`}
        <div id="split-preview">${splitPreview(allocation)}</div>
        ${review ? "" : `<div id="split-feedback" role="status" aria-atomic="true">${splitFeedback(allocation)}</div>`}
        ${splitRows(allocation, review)}
        ${settings.method === "room" ? splitRoomExplanation(allocation.shares, showRoomMath) : ""}
      </section>
    </div>
    <div class="sheet-footer split-footer">
      ${review ? `<button type="button" class="button button-outline" data-action="edit-split" aria-label="Edit split">Edit</button>
        <button type="button" class="button button-primary" data-action="close">Done</button>`
        : `<button type="button" class="button button-primary" data-action="save-split" aria-describedby="split-feedback" ${allocation.valid ? "" : "disabled"}>Save split</button>`}
    </div>`, !focusSelector);
  if (focusSelector) {
    sheet.scrollTop = scroll;
    sheet.querySelector(focusSelector)?.focus({ preventScroll: true });
  }
}

function updateSplitPreview() {
  const allocation = splitAllocation();
  sheet.querySelector("#split-preview").innerHTML = splitPreview(allocation);
  const feedback = sheet.querySelector("#split-feedback");
  const message = splitFeedback(allocation);
  if (feedback.innerHTML !== message) feedback.innerHTML = message;
  sheet.querySelectorAll("[data-split-percent]").forEach(field =>
    field.setAttribute("aria-invalid", String(allocation.invalidPercentages.includes(field.dataset.splitPercent))));
  sheet.querySelectorAll("[data-split-share]").forEach((field, index) => {
    const value = allocation.shares?.[index];
    field.textContent = value == null ? "—" : splitMoney(value);
  });
  sheet.querySelector('[data-action="save-split"]').disabled = !allocation.valid;
}

function showListing(listing) {
  openSheet(`${sheetHeader(listing.name)}
    <div class="sheet-body"><p>In Airbnb, this would open the full listing.</p></div>
    <div class="sheet-footer detail-footer"><button class="button button-primary" data-action="close">Back to wishlist</button></div>`);
}

function matchAccordion(score, listingId) {
  const responseCount = score.people.length;
  const pending = groupSize - responseCount;
  const allMatched = score.matched === responseCount;
  return `<details class="card-match">
    <summary class="match-pill ${allMatched ? "match-all" : ""}">
      ${icon(allMatched ? "check" : "users", 16)}<span>Works for ${allMatched ? responseCount : `${score.matched} of ${responseCount}`} travelers${pending ? ` · ${pending} hasn’t answered` : ""}</span>
      <span class="match-chevron">${icon("chevron", 15)}</span>
    </summary>
    <div class="match-travelers">
      ${score.people.map(result => travelerMatchRow(result, listingId)).join("")}
      ${pending ? `<div class="match-traveler-row">${avatar(emptyResponse)}<strong>You</strong><span class="match-status">Haven’t answered yet</span></div>` : ""}
    </div>
  </details>`;
}

function travelerMatchRow({ person, requirements, preferences }, listingId) {
  const missing = requirements.find(item => !item.met);
  const mismatch = missing ?? preferences.find(item => !item.met);
  const hasCriteria = requirements.length || preferences.length || person.dates.length || person.maxNights;
  let status = hasCriteria ? "Everything matches" : "No preferences set";
  if (mismatch) {
    const isYou = person.name === "You";
    const verb = missing ? (isYou ? "Need" : "Needs") : (isYou ? "Prefer" : "Prefers");
    status = mismatch.summary ?? `${verb} ${mismatch.phrase}`;
  }
  const tone = missing ? "result-missed" : mismatch || !hasCriteria ? "" : "result-met";
  const row = `${avatar(person)}<strong>${person.name}</strong><span class="match-status ${tone}">${status}</span>`;
  if (!requirements.length && !preferences.length) return `<div class="match-traveler-row">${row}</div>`;

  const mustHaves = [...requirements].sort((a, b) => Number(a.met) - Number(b.met));
  return `<details class="traveler-detail" name="travelers-${listingId}">
    <summary class="match-traveler-row">${row}<span class="match-chevron">${icon("chevron", 14)}</span></summary>
    <div class="traveler-breakdown">
      ${mustHaves.length ? `<h4>Must-haves</h4>${mustHaves.map(resultItem).join("")}` : ""}
      ${preferences.length ? `<h4>Preferences</h4>${preferences.map(resultItem).join("")}` : ""}
    </div>
  </details>`;
}

function resultItem(item) {
  return `<div class="result-item"><span class="${item.met ? "result-met" : "result-missed"}">${icon(item.met ? "check" : "close", 15)}<span class="screen-reader-only">${item.met ? "Met" : "Missed"}</span></span><div><strong>${item.label}</strong> <span>${item.detail}</span></div></div>`;
}

function showShare() {
  openSheet(`${sheetHeader("Share Seattle weekend")}
    <div class="sheet-body"><p class="sheet-intro">Send the link so someone else can try the Seattle demo. Each visitor starts with their own copy of the wishlist.</p>
      <label class="input-label" for="share-link">Wishlist link</label><input class="share-input" id="share-link" type="url" readonly>
    </div>
    <div class="sheet-footer detail-footer"><button class="button button-primary" data-action="copy">${icon("link", 18)}Copy link</button></div>`);
  sheet.querySelector("#share-link").value = location.origin + location.pathname;
}

async function copyLink() {
  const field = sheet.querySelector("#share-link");
  try {
    await navigator.clipboard.writeText(field.value);
    const button = sheet.querySelector('[data-action="copy"]');
    if (button) button.innerHTML = `${icon("check", 18)}Link copied`;
  } catch {
    field.focus();
    field.select();
  }
}

document.addEventListener("submit", (event) => {
  if (event.target.id === "stay-note-form") {
    event.preventDefault();
    const { id } = event.target.dataset;
    const note = String(new FormData(event.target).get("note") ?? "").trim();
    if (!state.saved.includes(id) || !note || note.length > 280) return;
    (state.notes[id] ??= []).push(note);
    storeState();
    renderPage();
    afterClose = () => main.querySelector(`[data-action="add-note"][data-id="${id}"]`)?.focus({ preventScroll: true });
    sheet.close();
    flash("Comment posted");
    return;
  }
  if (event.target.id !== "quiz") return;
  event.preventDefault();
  advance();
});

document.addEventListener("change", event => {
  const field = event.target;
  const { splitPayer } = field.dataset;
  if (!splitDraft || (!splitPayer && field.name !== "split-method")) return;
  const { settings } = splitDraft;

  if (splitPayer) {
    if (!field.checked && settings.payers.length === 1) {
      field.checked = true;
      return;
    }
    if (settings.percentages) delete settings.amounts;
    if (!field.checked) {
      delete settings.assignments[splitPayer];
      if (settings.amounts) delete settings.amounts[splitPayer];
      if (settings.percentages) delete settings.percentages[splitPayer];
    } else if (settings.percentages) settings.percentages[splitPayer] ??= "0";
    settings.payers = travelers.map(person => person.name).filter(name => name === splitPayer ? field.checked : settings.payers.includes(name));
    assignSplitRooms();
    drawSplit(false, `[data-split-payer="${splitPayer}"]`);
  } else {
    if (field.value === "custom") startCustomPercentages();
    settings.method = field.value;
    drawSplit(false, `[name="split-method"][value="${field.value}"]`);
  }
});

document.addEventListener("input", (event) => {
  const field = event.target;
  if (field.dataset?.splitPercent) {
    delete splitDraft.settings.amounts;
    splitDraft.settings.percentages[field.dataset.splitPercent] = field.value;
    updateSplitPreview();
    return;
  }
  if (field.id === "stay-note-text") {
    field.form.querySelector('[type="submit"]').disabled = !field.value.trim();
    return;
  }
  if (field.id === "budget") {
    draft.budget = field.value && field.validity.valid ? field.valueAsNumber : null;
  } else if (field.id === "maxNights") {
    calendarMaxNights = field.value;
    sheet.querySelector('[data-action="save-availability"]').disabled = !field.validity.valid || !canSaveAvailability();
    return;
  } else if (field.name === "sleep-minimum") {
    const isSleepOption = id => sleepingOptions.some(option => option.id === id);
    draft.sleep = [field.value];
    draft.mustHave = [...draft.mustHave.filter(id => !isSleepOption(id)), field.value];
    draft.neutral = draft.neutral.filter(id => !isSleepOption(id));
  } else if (field.dataset.ranking === "amenities") {
    const id = field.name;
    draft.amenities = draft.amenities.filter(item => item !== id);
    draft.mustHave = draft.mustHave.filter(item => item !== id);
    draft.neutral = draft.neutral.filter(item => item !== id);
    if (field.value === "none") draft.neutral.push(id);
    else draft.amenities.push(id);
    if (field.value === "must") draft.mustHave.push(id);
  } else if (field.name === "area-priority") {
    draft.mustHave = draft.mustHave.filter(item => item !== "areas");
    if (field.value === "must") draft.mustHave.push("areas");
  } else return;
  sheet.querySelector('[type="submit"]').disabled = !canContinue();
});

document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  if (rankDrag) {
    finishRankingDrag(false);
    event.preventDefault();
    return;
  }
  if (closeSplitRoom(true)) {
    event.preventDefault();
    return;
  }
  const filter = main.querySelector(".saved-filter-group[open]");
  if (!filter) return;
  filter.open = false;
  filter.querySelector("summary").focus();
  event.preventDefault();
});

document.addEventListener("click", (event) => {
  if (splitDraft && !event.target.closest(".split-room-picker")) closeSplitRoom();
  const openFilter = main.querySelector(".saved-filter-group[open]");
  if (openFilter && event.target.closest(".saved-filter-group") !== openFilter) openFilter.open = false;
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action, id, value } = button.dataset;
  switch (action) {
    case "overview":
      openSheet(`${sheetHeader("Wishlists")}<div class="sheet-body"><button class="overview-trip" data-action="close"><img src="./assets/capitol-hill.jpg" alt=""><span><strong>Seattle weekend</strong><small>${state.saved.length} saved stays</small></span></button></div>`);
      break;
    case "options":
      openSheet(`${sheetHeader("Wishlist options")}<div class="sheet-body wishlist-menu"><button class="button button-outline" data-action="share">Share wishlist</button><button class="button button-outline" data-action="trip">Trip details</button></div>`);
      break;
    case "trip":
      openSheet(`${sheetHeader("Trip details")}<div class="sheet-body"><p>Seattle, Washington · ${state.tripDates ? rangeLabel(state.tripDates) + " · " : ""}4 guests</p><div class="travelers-list">${[...starterResponses, state.response ?? emptyResponse].map(person => `<div>${avatar(person)}<strong>${person.name}</strong><span>${person.name === "You" && !state.response ? "Response pending" : "Responded"}</span></div>`).join("")}</div></div><div class="sheet-footer detail-footer"><button class="button button-primary" data-action="quiz">${state.response ? "Edit my preferences" : "Add my preferences"}</button></div>`);
      break;
    case "close": sheet.close(); break;
    case "quiz": startQuiz(); break;
    case "toggle-date-range": {
      const [start, end] = id.split("/");
      const choice = { start, end };
      draft.dates = draft.dates.some(window => containsStay(window, choice))
        ? removeWindow(draft.dates, choice)
        : mergeWindows([...draft.dates, choice]);
      drawQuiz(`[data-action="toggle-date-range"][data-id="${id}"]`);
      break;
    }
    case "choose-dates": openAvailability(); break;
    case "close-date-calendar":
      editingDateRange = false;
      drawQuiz('[data-action="choose-dates"]');
      break;
    case "save-availability": {
      if (!canSaveAvailability()) break;
      draft.maxNights = calendarMaxNights === "" ? null : Number(calendarMaxNights);
      draft.dates = calendarWindows;
      editingDateRange = false;
      drawQuiz('[data-action="choose-dates"]');
      break;
    }
    case "edit-dates": startQuiz("dates"); break;
    case "edit-length": startQuiz("dates"); openAvailability(); break;
    case "continue-quiz":
      event.preventDefault();
      advance();
      break;
    case "skip": advance(true); break;
    case "back": step--; drawQuiz(); break;
    case "area":
      draft.areas = draft.areas.includes(id) ? draft.areas.filter(item => item !== id) : [...draft.areas, id];
      if (!draft.areas.length) draft.mustHave = draft.mustHave.filter(item => item !== "areas");
      drawQuiz(`[data-action="area"][data-id="${id}"]`);
      break;
    case "trip-dates":
      setCalendar(state.tripDates, "trip");
      drawTripDates();
      break;
    case "month": {
      const month = utcDay(calendarMonth + "-01");
      month.setUTCMonth(month.getUTCMonth() + Number(value));
      calendarMonth = isoDay(month).slice(0,7);
      redrawCalendar(`[data-action="month"][data-value="${value}"]`);
      break;
    }
    case "remove-window":
      calendarWindows = calendarWindows.filter(range => dateKey(range) !== id);
      drawQuiz('[data-action="day"][aria-pressed="true"], [data-action="save-availability"]');
      break;
    case "day":
      if (calendarContext === "quiz") {
        const first = calendarRange.start;
        if (first && first !== id) {
          const range = first < id ? { start: first, end: id } : { start: id, end: first };
          calendarWindows = mergeWindows([...calendarWindows, range]);
        }
        calendarRange = { start: first ? "" : id, end: "" };
        redrawCalendar(`[data-action="day"][data-id="${id}"]`);
        break;
      }
      if (!calendarRange.start || calendarRange.end || id <= calendarRange.start) calendarRange = { start: id, end: "" };
      else calendarRange.end = id;
      redrawCalendar(`[data-action="day"][data-id="${id}"]`);
      break;
    case "clear-dates":
    case "apply-dates":
      if (action === "apply-dates" && !completeRange(calendarRange)) break;
      state.tripDates = action === "apply-dates" ? { ...calendarRange } : null;
      storeState();
      renderPage();
      afterClose = () => main.querySelector('[data-action="trip-dates"]').focus({ preventScroll: true });
      sheet.close();
      break;
    case "tab":
      activeTab = id;
      renderPage();
      main.querySelector("#stays-title").focus();
      break;
    case "toggle-date-options": {
      const dates = document.getElementById(button.getAttribute("aria-controls"));
      dates.hidden = !dates.hidden;
      button.setAttribute("aria-expanded", String(!dates.hidden));
      break;
    }
    case "split-cost": {
      const row = state.saved.includes(id) && findStayRow(id);
      if (row) openSplit(row);
      break;
    }
    case "split-prices": {
      splitDraft.showPrices = !splitDraft.showPrices;
      button.setAttribute("aria-expanded", String(splitDraft.showPrices));
      sheet.querySelector("#split-price-details").hidden = !splitDraft.showPrices;
      break;
    }
    case "split-payers": {
      splitDraft.showPayers = !splitDraft.showPayers;
      button.setAttribute("aria-expanded", String(splitDraft.showPayers));
      sheet.querySelector("#split-payer-details").hidden = !splitDraft.showPayers;
      break;
    }
    case "open-split-room":
      toggleSplitRoom(button);
      break;
    case "split-room":
      splitDraft.settings.assignments[id] = Number(value);
      drawSplit(false, `[data-split-room="${id}"]`);
      break;
    case "edit-split":
      if (splitDraft.settings.method === "custom") startCustomPercentages();
      drawSplit();
      break;
    case "save-split": {
      if (!splitAllocation().valid) break;
      state.splits[splitDraft.key] = structuredClone(splitDraft.settings);
      storeState();
      const listingId = splitDraft.listing.id;
      renderPage();
      afterClose = () => main.querySelector(`[data-action="split-cost"][data-id="${listingId}"]`)?.focus({ preventScroll: true });
      splitDraft.showPrices = false;
      splitDraft.showPayers = false;
      drawSplit(true);
      break;
    }
    case "detail": {
      const listing = listings.find(item => item.id === id);
      if (listing) showListing(listing);
      break;
    }
    case "save": {
      const wasSaved = state.saved.includes(id);
      if (wasSaved) {
        state.saved = state.saved.filter(item => item !== id);
        delete state.savedDates[id];
        state.ranking = state.ranking.filter(item => item !== id);
      } else {
        const row = findStayRow(id);
        if (!row) break;
        state.saved.push(id);
        state.savedDates[id] = row.dates;
        state.savedBy[id] = "You";
      }
      storeState();
      renderPage(button.dataset);
      flash(wasSaved ? "Removed from wishlist" : "Saved to wishlist");
      break;
    }
    case "choose-contributor":
    case "choose-sort": {
      const isSort = action === "choose-sort";
      if (isSort) {
        if (savedSort !== value) savedDirection = savedSortOptions[value].defaultDirection;
        savedSort = value;
      } else contributor = value;
      renderPage({ action: isSort ? "sort-saved" : "filter-contributor" });
      break;
    }
    case "sort-direction":
      savedDirection = value;
      renderPage({ action: "sort-saved" });
      break;
    case "clear-contributor":
      contributor = "";
      renderPage({ action: "filter-contributor" });
      break;
    case "add-note": {
      const listing = listings.find(item => item.id === id);
      if (listing && state.saved.includes(id)) showAddNote(listing);
      break;
    }
    case "rank-stays":
      rankingDraft = [...new Set([...state.ranking.filter(id => state.saved.includes(id)), ...state.saved])];
      showRanking();
      break;
    case "move-rank": {
      const index = rankingDraft.indexOf(id);
      const next = index + Number(value);
      if (index < 0 || next < 0 || next >= rankingDraft.length) break;
      [rankingDraft[index], rankingDraft[next]] = [rankingDraft[next], rankingDraft[index]];
      refreshRanking(id, value);
      break;
    }
    case "save-ranking":
      state.ranking = rankingDraft;
      savedSort = "personal";
      savedDirection = savedSortOptions.personal.defaultDirection;
      storeState();
      renderPage();
      afterClose = () => main.querySelector('[data-action="rank-stays"]')?.focus({ preventScroll: true });
      sheet.close();
      flash("Ranking saved");
      break;
    case "vote": {
      const wasOpen = main.querySelector(`#votes-${id}`)?.open;
      state.votes[id] = state.votes[id] === value ? null : value;
      storeState();
      renderPage(button.dataset);
      if (wasOpen) main.querySelector(`#votes-${id}`).open = true;
      break;
    }
    case "reset":
      state = structuredClone(defaults);
      rankingDraft = null;
      activeTab = "saved";
      contributor = "";
      savedSort = "match";
      savedDirection = savedSortOptions.match.defaultDirection;
      storeState();
      renderPage({ action: "quiz" });
      window.scrollTo({ top: 0, behavior: "instant" });
      flash("Demo reset");
      break;
    case "share": showShare(); break;
    case "copy": copyLink(); break;
  }
});

sheet.addEventListener("scroll", () => closeSplitRoom());
sheet.addEventListener("click", (event) => {
  if (event.target !== sheet) return;
  const rect = sheet.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) sheet.close();
});
sheet.addEventListener("close", () => {
  finishRankingDrag(false);
  rankingDraft = null;
  splitDraft = null;
  document.body.classList.remove("modal-open");
  if (afterClose) afterClose();
  else if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
  else main.querySelector("#stays-title")?.focus({ preventScroll: true });
  afterClose = null;
});

renderPage();
