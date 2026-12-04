const wholeDollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const dollarsAndCents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function splitMoney(cents) {
  return (cents % 100 === 0 ? wholeDollars : dollarsAndCents).format(cents / 100);
}

export function parseSplitAmount(value) {
  const text = value.trim();
  if (!text) return 0;
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(text)) return null;
  const [dollars, cents = ""] = text.split(".");
  const amount = Number(dollars) * 100 + Number(cents.padEnd(2, "0"));
  return Number.isSafeInteger(amount) ? amount : null;
}

// Award spare cents to the largest fractional remainders, in roster order for ties.
export function allocateCents(total, weights) {
  const weightTotal = weights.reduce((sum, weight) => sum + weight, 0);
  if (!weightTotal) return [];
  const shares = weights.map(weight => Math.floor(total * weight / weightTotal));
  const order = weights.map((weight, index) => ({ index, remainder: total * weight % weightTotal }))
    .sort((a, b) => b.remainder - a.remainder);
  const left = total - shares.reduce((sum, share) => sum + share, 0);
  for (const { index } of order.slice(0, left)) shares[index]++;
  return shares;
}

export function demoPriceDetails(total) {
  const cents = allocateCents(total, [78, 8, 6, 8]);
  return ["Lodging", "Cleaning fee", "Service fee", "Taxes"].map((label, index) => [label, cents[index]]);
}

export const roomCapacity = beds => beds.reduce((sum, capacity) => sum + capacity, 0);

export function roomForPayer(rooms, assignments) {
  const occupancy = rooms.map((_, index) => assignments.filter(room => room === index).length);
  const empty = occupancy.indexOf(0);
  return empty >= 0 ? empty : rooms.findIndex((beds, index) => occupancy[index] < roomCapacity(beds));
}

export function customPercentWeights(payers, percentages) {
  return payers.map(name => {
    const text = percentages[name]?.trim();
    if (!text) return null;
    const weight = parseSplitAmount(text);
    return weight !== null && weight <= 10000 ? weight : null;
  });
}

export function splitShares(total, rooms, { method, payers, assignments, amounts, percentages }) {
  if (method === "custom" && percentages && !amounts) {
    const weights = customPercentWeights(payers, percentages);
    const sum = weights.reduce((totalWeight, weight) => totalWeight + (weight ?? 0), 0);
    const unassigned = Math.max(0, 10000 - sum);
    const allocated = allocateCents(Math.round(total * Math.max(1, sum / 10000)), [...weights.map(weight => weight ?? 0), unassigned]);
    return weights.map((weight, index) => weight === null ? null : allocated[index]);
  }
  if (method === "custom") {
    return payers.map(name => {
      const amount = parseSplitAmount(amounts?.[name] ?? "");
      return amount !== null && amount <= total ? amount : null;
    });
  }
  if (method === "even") return allocateCents(total, payers.map(() => 1));

  const occupied = rooms.map((beds, index) => ({
    capacity: roomCapacity(beds),
    payers: payers.filter(name => assignments[name] === index),
  })).filter(room => room.payers.length);
  if (occupied.some(room => room.payers.length > room.capacity) ||
      occupied.reduce((count, room) => count + room.payers.length, 0) !== payers.length) return null;

  const roomCosts = allocateCents(total, occupied.map(room => room.capacity));
  const byName = new Map();
  occupied.forEach((room, index) => {
    const shares = allocateCents(roomCosts[index], room.payers.map(() => 1));
    room.payers.forEach((name, payerIndex) => byName.set(name, shares[payerIndex]));
  });
  return payers.map(name => byName.get(name));
}
