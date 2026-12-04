import { availableStayDates, containsStay, nightsIn, rangeLabel, stayTotal } from "./dates.mjs";
import { amenities, emptyResponse, groupSize, neighborhoods, sleepingOptions } from "./data.mjs";

export const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
export const labelForArea = (id) => neighborhoods.find((area) => area.id === id)?.label;
export const labelForAmenity = (id) => amenities.find((amenity) => amenity.id === id)?.label;

function getTravelerResult(listing, price, person, sleepFits, timing) {
  const requirements = [...timing];
  const preferences = [];
  if (person.budget !== null) {
    requirements.push({ met: price <= person.budget, label: "Budget", summary: `Over the ${usd.format(person.budget)} budget`, detail: `${usd.format(price)} per person · ${usd.format(person.budget)} max` });
  }
  for (const amenity of person.amenities) {
    const met = listing.amenities.includes(amenity);
    const category = person.mustHave.includes(amenity) ? requirements : preferences;
    const option = amenities.find(item => item.id === amenity);
    category.push({ met, phrase: option.phrase, label: option.label, detail: met ? "Included" : "Unavailable at this stay" });
  }
  for (const arrangement of person.sleep) {
    const isMinimum = person.mustHave.includes(arrangement);
    const category = isMinimum ? requirements : preferences;
    const flexible = isMinimum && arrangement === "share";
    const fits = flexible || sleepFits[arrangement];
    const option = sleepingOptions.find(item => item.id === arrangement);
    category.push({
      met: fits, phrase: option.phrase,
      label: flexible ? "Can share a bed" : arrangement === "share" ? "Share a bed" : option.label,
      detail: flexible ? "Any bed arrangement works" : fits ? "Fits the group’s sleeping layout" : "Unavailable with this sleeping layout",
    });
  }
  if (person.areas.length) {
    const met = person.areas.includes(listing.area);
    const category = person.mustHave.includes("areas") ? requirements : preferences;
    category.push({ met, phrase: person.areas.map(labelForArea).join(" or "), label: "Neighborhood", detail: `${labelForArea(listing.area)} · selected ${person.areas.map(labelForArea).join(" or ")}` });
  }
  return {
    person, requirements, preferences,
    matched: requirements.every((item) => item.met),
    unmet: requirements.filter((item) => !item.met).length,
    preferred: preferences.filter((item) => item.met).length,
  };
}

export function scoreListing(listing, range, responses) {
  const total = stayTotal(listing, range);
  if (total === null) return null;

  const length = nightsIn(range);
  const timing = responses.map(person => {
    const issues = [];
    if (person.dates.length && !person.dates.some(window => containsStay(window, range))) {
      issues.push({ met: false, label: "Travel dates", summary: "Dates don’t work", detail: person.dates.map(rangeLabel).join(" or ") });
    }
    if (person.maxNights && length > person.maxNights) {
      const wanted = `${person.maxNights} ${person.maxNights === 1 ? "night" : "nights"}`;
      issues.push({ met: false, label: "Trip length", summary: `Can stay up to ${wanted}`, detail: `${length}-night stay · maximum ${wanted}` });
    }
    return issues;
  });
  const price = total / groupSize;
  const travelers = [...responses, ...Array(groupSize - responses.length).fill(emptyResponse)];
  const beds = listing.rooms.flatMap((room, roomIndex) => room.map((capacity) => ({ roomIndex, capacity, guests: 0 })));
  const rooms = listing.rooms.map(() => 0);
  const placements = [];
  let best;

  // Try the small set of possible bed assignments so people cannot count the same private room twice.
  function assign() {
    const index = placements.length;
    if (index === travelers.length) {
      const people = responses.map((person, travelerIndex) => {
        const bed = placements[travelerIndex];
        const fits = { room: rooms[bed.roomIndex] === 1, bed: bed.guests === 1, share: bed.guests > 1 };
        return getTravelerResult(listing, price, person, fits, timing[travelerIndex]);
      });
      const matched = people.filter((person) => person.matched).length;
      const preferred = people.reduce((sum, person) => sum + person.preferred, 0);
      const unmet = people.reduce((sum, person) => sum + person.unmet, 0);
      if (!best || matched > best.matched ||
          (matched === best.matched && (preferred > best.preferred || (preferred === best.preferred && unmet < best.unmet)))) {
        best = { matched, preferred, unmet, people, total, price, range };
      }
      return;
    }
    for (const bed of beds) {
      if (bed.guests >= bed.capacity) continue;
      bed.guests++;
      rooms[bed.roomIndex]++;
      placements.push(bed);
      assign();
      placements.pop();
      rooms[bed.roomIndex]--;
      bed.guests--;
    }
  }
  assign();
  return best ?? null;
}

function compareScores(a, b) {
  return (b?.matched ?? -1) - (a?.matched ?? -1) ||
    (b?.preferred ?? 0) - (a?.preferred ?? 0) ||
    (a?.price ?? Infinity) - (b?.price ?? Infinity);
}

function compareDiscoverDates(a, b) {
  return nightsIn(b.range) - nightsIn(a.range) || compareScores(a, b);
}

function listingResult(listing, { dateFilter, groupWindows, responses, maxNights, savedDates }) {
  if (savedDates) {
    const dates = savedDates[listing.id] ?? availableStayDates(listing)[0];
    if (!dates || (dateFilter && !containsStay(dateFilter, dates))) return null;
    const score = scoreListing(listing, dates, responses);
    return { listing, score, options: [dates], dates };
  }

  // Each Discover option must qualify at its own dates and price.
  const qualified = availableStayDates(listing, groupWindows, maxNights)
    .filter(dates => !dateFilter || containsStay(dateFilter, dates))
    .map(range => scoreListing(listing, range, responses))
    .filter(score => score?.matched === responses.length)
    .sort(compareDiscoverDates);
  const score = qualified[0];
  return score ? { listing, score, options: qualified.map(option => option.range), dates: score.range } : null;
}

export function rankListings(listings, criteria) {
  const compare = criteria.savedDates ? compareScores : compareDiscoverDates;
  return listings.map(listing => listingResult(listing, criteria))
    .filter(Boolean)
    .sort((a, b) => compare(a.score, b.score));
}
