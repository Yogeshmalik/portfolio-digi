// Travel boundaries lie halfway between successive section scroll positions.
// Use a small dead band so trackpad jitter cannot reverse a flight.
export function destination(stops, scroll, current, max) {
  if (scroll < 2) return 0;
  if (scroll >= max - 2) return stops.length - 1;
  let index = current;
  while (
    index < stops.length - 1 &&
    scroll >= (stops[index] + stops[index + 1]) / 2
  )
    index++;
  while (index > 0 && scroll < (stops[index - 1] + stops[index]) / 2 - 12)
    index--;
  return index;
}

// Ease into a back view, hold it through the climb, then face the reader.
export function turnForFlight(progress, upward, initial = 0) {
  const ease = (n) => {
    const x = Math.min(1, Math.max(0, n));
    return x * x * (3 - 2 * x);
  };
  const target = upward ? Math.PI : 0;
  return (
    (initial + (target - initial) * ease(progress / 0.28)) *
    ease((1 - progress) / 0.28)
  );
}

export const sections = [
  "home",
  "work",
  "experience",
  "skills",
  "about",
  "contact",
];
export function follow(button, scene, enabled, arrive) {
  const stage = document.querySelector(".stage");
  const slots = [
    stage,
    ...sections
      .slice(1)
      .map((id) => document.querySelector("#" + id + " .landing")),
  ];
  const regions = [
    document.querySelector(".heroScene"),
    ...sections.slice(1).map((id) => document.getElementById(id)),
  ];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let stops,
    targets,
    max,
    size,
    current = 0,
    frame = 0,
    invalid = true,
    first = true,
    trip = null,
    count = 0,
    position;
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  const measure = () => {
    invalid = true;
    wake();
  };
  function layout() {
    invalid = false;
    max = document.documentElement.scrollHeight - innerHeight;
    const top = scrollY;
    const home = stage.getBoundingClientRect();
    size = home.width;
    stops = regions.map((el, i) =>
      i ? Math.min(max, el.getBoundingClientRect().top + top - 76) : 0,
    );
    targets = slots.map((slot, i) => {
      const r = slot.getBoundingClientRect();
      return {
        x: r.left + r.width / 2,
        y: r.top + top + r.height / 2,
        scale: i ? 1 / 3 : 1,
      };
    });
    button.style.width = size + "px";
  }
  function update(now) {
    frame = 0;
    if (invalid) layout();
    const next = enabled.current
      ? destination(stops, scrollY, current, max)
      : 0;
    const changed = next !== current;
    if (!changed && !trip && !first && position === targets[current]) {
      scene.current?.flight?.(0, 0, current);
      return;
    }
    if (changed) {
      const origin = position;
      const upward = next < current;
      current = next;
      arrive(current);
      if (!first && !reduce.matches && origin) {
        const dx = targets[current].x - origin.x;
        trip = {
          start: now,
          upward,
          initialTurn: trip?.turn || 0,
          origin: {
            ...origin,
            y: Math.max(
              -size * origin.scale * 0.35,
              Math.min(
                innerHeight + size * origin.scale * 0.35,
                origin.y - scrollY,
              ),
            ),
          },
          duration: current === 0 ? 920 : 790,
          sign: dx < 0 ? -1 : 1,
          roll: ++count % 4 === 0 && current !== 0,
          lift: trip?.lift || 0,
          angle: (trip?.angleNow || 0) % 360,
          bank: trip?.bankNow || 0,
        };
        button.classList.add("inAir");
      }
    }
    first = false;
    const goal = targets[current];
    let tilt = 0,
      lift = 0,
      roll = 0;
    position = goal;
    if (trip) {
      const t = reduce.matches
        ? 1
        : Math.min(1, (now - trip.start) / trip.duration);
      trip.turn = turnForFlight(t, trip.upward, trip.initialTurn);
      const k = t * t * (3 - 2 * t);
      const from = trip.origin;
      const arc = Math.sin(Math.PI * t);
      lift = Math.max(0.0001, trip.lift * (1 - k), arc ** 1.4);
      position = {
        x: from.x + (goal.x - from.x) * k,
        y:
          (from.y + scrollY) * (1 - k) +
          goal.y * k -
          arc * Math.min(86, innerHeight * 0.09),
        scale: from.scale + (goal.scale - from.scale) * k,
      };
      tilt = trip.bank * (1 - k) + trip.sign * arc ** 1.4;
      roll = trip.angle * (1 - k) + (trip.roll ? 360 * k : 0);
      trip.angleNow = roll;
      trip.bankNow = tilt;
      button.style.setProperty("--gust", String(lift));
      if (t === 1) {
        lift = 0;
        tilt = 0;
        trip = null;
        button.classList.remove("inAir");
        position = goal;
      } else wake();
    }
    scene.current?.flight?.(lift, tilt, current, trip?.turn || 0);
    button.style.transform =
      "translate3d(" +
      position.x +
      "px," +
      position.y +
      "px,0) translate(-50%,-50%) scale(" +
      position.scale +
      ") rotate(" +
      (tilt * 44 + roll) +
      "deg)";
    if (first || button.dataset.place !== sections[current])
      button.dataset.place = sections[current];
  }
  const observer = new ResizeObserver(measure);
  for (const el of [...regions, ...slots, document.body]) observer.observe(el);
  window.addEventListener("resize", measure);
  window.addEventListener("scroll", wake, { passive: true });
  reduce.addEventListener("change", wake);
  wake();
  return {
    wake,
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", wake);
      reduce.removeEventListener("change", wake);
    },
  };
}
