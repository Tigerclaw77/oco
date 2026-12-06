// Purchase estimates only. Replacement schedules come from the user's prescription.
export function addDays(date, days) {
  const result = new Date(date + "T12:00:00Z");
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

export function addMonths(date, months) {
  const [year, month, day] = date.split("-").map(Number);
  const target = new Date(Date.UTC(year, month - 1 + months, 1, 12));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0, 12)).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));
  return target.toISOString().slice(0, 10);
}

export function lensesNeeded(schedule, horizon, daysPerWeek = 7, start = "") {
  if (!Number.isInteger(horizon) || horizon < 1 || !Number.isInteger(daysPerWeek) || daysPerWeek < 1 || daysPerWeek > 7) throw new Error("Choose a valid planning period and wear frequency.");
  if (schedule === "daily") return Math.ceil(horizon * daysPerWeek / 7);
  if (schedule === "biweekly") return Math.ceil(horizon / 14);
  if (schedule === "fourweek") return Math.ceil(horizon / 28);
  if (schedule === "thirtyday") return Math.ceil(horizon / 30);
  if (schedule === "monthly") {
    if (!start) return Math.ceil(horizon * 12 / 365);
    const end = addDays(start, horizon);
    let count = 0;
    while (addMonths(start, count) < end) count++;
    return count;
  }
  throw new Error("Choose a replacement schedule.");
}

export function calculatePlan({schedule, horizon, daysPerWeek, odPack, osPack, odPrice, osPrice, samePrescription = false, start = "", leadDays = 14}) {
  const needed = lensesNeeded(schedule, horizon, daysPerWeek, start);
  for (const pack of [odPack, osPack]) if (!Number.isInteger(pack) || pack < 1 || pack > 365) throw new Error("Enter a whole-number pack size from 1 to 365 for each eye.");
  for (const price of [odPrice, osPrice]) if (price !== null && (!Number.isFinite(price) || price < 0 || price > 10000)) throw new Error("Enter valid nonnegative prices, or leave both prices blank.");
  if ((odPrice === null) !== (osPrice === null)) throw new Error("Enter a price for both eyes to calculate cost, or leave both blank.");
  if (samePrescription && (odPack !== osPack || odPrice !== osPrice)) throw new Error("For pooled boxes, enter the same pack size and box price for both eyes.");
  if (!Number.isInteger(leadDays) || leadDays < 0 || leadDays > 90) throw new Error("Choose a valid reorder lead time.");
  const odBoxes = Math.ceil(needed / odPack), osBoxes = Math.ceil(needed / osPack);
  const totalBoxes = samePrescription ? Math.ceil(needed * 2 / odPack) : odBoxes + osBoxes;
  const totalCost = odPrice === null ? null : Math.round((samePrescription ? totalBoxes * odPrice : odBoxes * odPrice + osBoxes * osPrice) * 100) / 100;
  let depletion = null, reorder = null;
  if (start) {
    const capacity = samePrescription ? Math.floor(totalBoxes * odPack / 2) : Math.min(odBoxes * odPack, osBoxes * osPack);
    if (schedule === "daily") depletion = addDays(start, Math.floor(capacity * 7 / daysPerWeek));
    if (schedule === "biweekly") depletion = addDays(start, capacity * 14);
    if (schedule === "fourweek") depletion = addDays(start, capacity * 28);
    if (schedule === "thirtyday") depletion = addDays(start, capacity * 30);
    if (schedule === "monthly") depletion = addMonths(start, capacity);
    reorder = addDays(depletion, -leadDays);
  }
  return {needed, odBoxes, osBoxes, totalBoxes, totalCost,
    costPerCalendarDay: totalCost === null ? null : totalCost / horizon,
    costPerWearDay: totalCost === null ? null : totalCost / (schedule === "daily" ? needed : Math.ceil(horizon * daysPerWeek / 7)),
    depletion, reorder};
}

const form = typeof document === "undefined" ? null : document.querySelector("#supply-form");
if (form) {
  const money = n => new Intl.NumberFormat("en-US", {style: "currency", currency: "USD"}).format(n);
  const dateLabel = iso => new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", {timeZone: "UTC", year: "numeric", month: "long", day: "numeric"});
  const getPrice = input => input.value.trim() === "" ? null : Number(input.value);
  const updateHint = () => {
    const schedule = form.elements.schedule.value;
    document.querySelector("#days-hint").textContent = schedule === "daily"
      ? "Daily lenses use one fresh lens per worn day, per eye."
      : "Wear frequency affects cost per worn day only. Reusable lenses are replaced on their prescribed calendar schedule.";
  };
  form.addEventListener("change", updateHint);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const error = document.querySelector("#form-error");
    const results = document.querySelector("#results");
    error.hidden = true;
    results.hidden = true;
    try {
      const start = form.elements.start.value;
      if (start && (!/^\d{4}-\d{2}-\d{2}$/.test(start) || Number.isNaN(Date.parse(start)))) throw new Error("Enter a valid first day of supply.");
      const schedule = form.elements.schedule.value;
      const horizon = Number(form.elements.horizon.value);
      const daysPerWeek = Number(form.elements.days.value);
      const odPack = Number(form.elements.odPack.value), osPack = Number(form.elements.osPack.value);
      const odPrice = getPrice(form.elements.odPrice), osPrice = getPrice(form.elements.osPrice);
      const samePrescription = document.querySelector("#same-prescription").checked;
      const plan = calculatePlan({schedule, horizon, daysPerWeek, odPack, osPack, odPrice, osPrice, samePrescription, start, leadDays: Number(form.elements.buffer.value)});
      const set = (id, value) => {document.getElementById(id).textContent = value;};
      set("od-boxes", plan.odBoxes + (plan.odBoxes === 1 ? " box" : " boxes") + (samePrescription ? "*" : ""));
      set("os-boxes", plan.osBoxes + (plan.osBoxes === 1 ? " box" : " boxes") + (samePrescription ? "*" : ""));
      set("total-boxes", plan.totalBoxes + " boxes" + (samePrescription ? " pooled" : ""));
      set("od-detail", plan.needed + " lenses needed ÷ " + odPack + " per box");
      set("os-detail", plan.needed + " lenses needed ÷ " + osPack + " per box");
      set("purchase-cost", plan.totalCost === null ? "Add both box prices for cost" : money(plan.totalCost) + " estimated purchase");
      set("cost-detail", plan.totalCost === null ? "" : "Purchased boxes average " + money(plan.costPerCalendarDay) + " per calendar day" + (daysPerWeek < 7 ? " or " + money(plan.costPerWearDay) + " per estimated worn day" : "") + " over this planning period, before tax, shipping, rebates, insurance, or reusable-lens care supplies.");
      set("reorder-detail", !start ? "Add a first day of supply to estimate your reorder date." : "Estimated earliest eye to run out: " + dateLabel(plan.depletion) + ". Reorder by about " + dateLabel(plan.reorder) + " with your chosen lead time.");
      set("assumptions", (samePrescription ? "*Eye counts show what each eye would need if bought separately. The total pools identical prescribed lenses, which can reduce the purchase by one box. " : "") + (schedule === "daily"
        ? "Daily use is rounded up from " + daysPerWeek + " worn days per week. The run-out date uses an average weekly pace; actual wear days can shift it."
        : (schedule === "monthly" ? "Calendar-month replacements are counted from the first day of supply." : schedule === "fourweek" ? "Four-week replacements are counted every 28 calendar days." : schedule === "thirtyday" ? "Thirty-day replacements are counted every 30 calendar days." : "Two-week replacements are counted every 14 calendar days.") + " Wearing fewer days does not extend the prescribed replacement interval."));
      results.hidden = false;
      results.scrollIntoView({behavior: "smooth", block: "start"});
    } catch (e) { error.textContent = e.message; error.hidden = false; }
  });
}
