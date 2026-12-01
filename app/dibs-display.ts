export function splitDisplayName(value: string) {
  const match = /\s*((?:\s*\([^()]*\))+)$/.exec(value);
  if (!match) return { title: value, note: "" };
  const title = value.slice(0, match.index).trim();
  const note = [...match[1].matchAll(/\(([^()]*)\)/g)].map((part) => part[1]).join(" · ");
  return { title: title || value, note };
}

export function showPriceGuide() {
  const guide = document.getElementById("dibs-prices");
  if (guide instanceof HTMLDialogElement && !guide.open) guide.showModal();
}
