export function affordableBoxes(balance, boxPrice) {
  if (!Number.isFinite(balance) || balance < 0 || !Number.isFinite(boxPrice) || boxPrice < 0.01) throw new Error("Enter a valid balance and a box price greater than zero.");
  return Math.floor((Math.round(balance * 100) + 0.00001) / Math.round(boxPrice * 100));
}
const form = typeof document === "undefined" ? null : document.querySelector("#fsa-form");
if (form) form.addEventListener("submit", event => {
  event.preventDefault();
  const result = document.querySelector("#fsa-result"), error = document.querySelector("#fsa-error");
  result.hidden = error.hidden = true;
  try {
    if (!form.reportValidity()) return;
    const count = affordableBoxes(Number(form.querySelector("#balance").value), Number(form.querySelector("#box-price").value));
    result.textContent = "Your balance could cover " + count + (count === 1 ? " box" : " boxes") + " at that price, before other charges or plan restrictions.";
    result.hidden = false;
  } catch (e) {error.textContent = e.message; error.hidden = false;}
});
