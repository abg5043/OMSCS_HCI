const formatter = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
export const defaultMonth = "2027-03";
export const isoDay = date => date.toISOString().slice(0, 10);
export const utcDay = day => new Date(day + "T00:00:00Z");
export const nightsIn = ({ start, end }) => (utcDay(end) - utcDay(start)) / 86400000;
const addNights = (day, nights) => isoDay(new Date(utcDay(day).getTime() + nights * 86400000));
export const completeRange = range => Boolean(range?.start && range.end && range.start < range.end);
export const containsStay = (window, stay) => window.start <= stay.start && stay.end <= window.end;

export function rangeLabel({ start, end }) {
  const first = utcDay(start), last = utcDay(end);
  if (start.slice(0, 4) !== end.slice(0, 4)) return first.toLocaleDateString("en-US", {timeZone:"UTC"}) + " – " + last.toLocaleDateString("en-US", {timeZone:"UTC"});
  return formatter.format(first) + "–" + (start.slice(0, 7) === end.slice(0, 7) ? last.getUTCDate() : formatter.format(last));
}

export const legacyWindows = Object.fromEntries([12, 19, 26].map(day => [
  "mar" + day, { start: "2027-03-" + day, end: "2027-03-" + (day + 2) },
]));

const rateWindows = {
  ...legacyWindows,
  mar18Three: { start: "2027-03-18", end: "2027-03-21" },
  mar25Three: { start: "2027-03-25", end: "2027-03-28" },
  mar25Four: { start: "2027-03-25", end: "2027-03-29" },
};

function intersectDates(a, b) {
  return {
    start: a.start > b.start ? a.start : b.start,
    end: a.end < b.end ? a.end : b.end,
  };
}

export function sharedTravelWindows(responses, requested) {
  let windows = [requested ?? { start: "0001-01-01", end: "9999-12-31" }];
  for (const { dates } of responses) {
    if (!dates.length) continue;
    windows = windows.flatMap(window => dates.map(date => intersectDates(window, date)).filter(completeRange));
  }
  return windows;
}

export function sharedMaxNights(responses) {
  const limits = responses.map(person => person.maxNights).filter(Number.isSafeInteger);
  return limits.length ? Math.min(...limits) : null;
}

export function availableStayDates(listing, windows = null, maxNights = null) {
  const dates = Object.keys(listing.rate).map(id => rateWindows[id]);
  const bookable = windows ? windows.flatMap(window => dates.map(date => intersectDates(window, date))) : dates;
  const options = new Map();
  for (const range of bookable.filter(completeRange)) {
    if (maxNights === null) {
      options.set(range.start + "/" + range.end, range);
      continue;
    }
    const available = nightsIn(range);
    for (let length = 1; length <= Math.min(available, maxNights); length++) {
      const lastStart = available - length;
      for (let offset = 0; offset <= lastStart; offset++) {
        const start = addNights(range.start, offset);
        const end = addNights(start, length);
        options.set(start + "/" + end, { start, end });
      }
    }
  }
  return [...options.values()].sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end));
}

// A listing's recorded rates define which nights are available.
export function stayTotal(listing, range) {
  if (!completeRange(range)) return null;
  let coveredNights = 0;
  let total = 0;
  for (const [id, rate] of Object.entries(listing.rate)) {
    const dates = rateWindows[id];
    const overlap = intersectDates(dates, range);
    if (!completeRange(overlap)) continue;
    const nights = nightsIn(overlap);
    coveredNights += nights;
    total += rate * nights / nightsIn(dates);
  }
  return coveredNights === nightsIn(range) ? total : null;
}

// Travel windows that share an endpoint allow one continuous stay.
export function mergeWindows(windows) {
  const sorted = windows.filter(completeRange).sort((a, b) => a.start.localeCompare(b.start));
  const merged = [];
  for (const range of sorted) {
    const last = merged.at(-1);
    if (last && range.start <= last.end) {
      if (range.end > last.end) last.end = range.end;
    } else merged.push({ ...range });
  }
  return merged;
}

export function removeWindow(windows, removed) {
  return windows.flatMap(range => {
    if (range.end <= removed.start || range.start >= removed.end) return [range];
    return [{ start: range.start, end: removed.start }, { start: removed.end, end: range.end }].filter(completeRange);
  });
}
