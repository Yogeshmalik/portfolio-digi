// Local wall time, including daylight-saving changes. A manual choice
// expires at the next 07:00 or 19:00, even after a reload.
export function schedule(now) {
  const hour = now.getHours();
  const light = hour >= 7 && hour < 19;
  const next = new Date(now);
  next.setHours(hour < 7 ? 7 : light ? 19 : 31, 0, 0, 0);
  return { theme: light ? "light" : "dark", until: next.getTime() };
}

export function resolveTheme(now, choice) {
  const current = schedule(now);
  return choice?.until === current.until &&
    ["light", "dark"].includes(choice.theme)
    ? choice.theme
    : current.theme;
}
