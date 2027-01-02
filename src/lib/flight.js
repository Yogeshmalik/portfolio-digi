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

// Ordinary upward flights turn through a back view; the hero return uses a side-on landing turn.
export function turnForFlight(
  progress,
  upward,
  initial = 0,
  profile = 0,
  rocketLanding = false,
) {
  if (!upward)
    return initial * (1 - ease(progress / 0.22)) + (profile * Math.PI) / 2;
  if (rocketLanding) {
    // Hold a readable side/three-quarter view through the approach, then
    // settle into a calm, slightly turned pose instead of spinning away.
    const side = profile || (initial < 0 ? -0.96 : 0.96);
    const flightAngle = initial + (side - initial) * ease(progress / 0.3);
    const landingAngle = side * 0.24;
    return (
      flightAngle +
      (landingAngle - flightAngle) * ease((progress - 0.72) / 0.24)
    );
  }
  const target = initial < 0 ? -Math.PI : Math.PI;
  return (
    (initial + (target - initial) * ease(progress / 0.28)) *
    ease((1 - progress) / 0.28)
  );
}

const ease = (p) => {
  const t = Math.min(1, Math.max(0, p));
  return t * t * (3 - 2 * t);
};

// Project the flight path onto the page. Depth changes the apparent size;
// the return to home instead reserves its final descent for a rocket landing.
export function flightPose(
  t,
  from,
  to,
  width,
  height,
  upward,
  rocketLanding = false,
) {
  const dx = to.x - from.x;
  if (upward && rocketLanding) {
    // Return to the hero in three clear beats: climb, cross high, then descend
    // vertically into the target. The last part is reserved for a short boost.
    const direction = dx === 0 ? (from.x > width / 2 ? -1 : 1) : Math.sign(dx);
    const apex = Math.max(
      28,
      Math.min(
        from.y - Math.min(160, height * 0.2),
        to.y - Math.min(170, height * 0.21),
        height * 0.23,
      ),
    );
    const climb = ease(t / 0.31);
    const traverse = ease((t - 0.1) / 0.7);
    const descent = ease((t - 0.7) / 0.3);
    const bow = Math.min(width * 0.075, 88) * Math.sin(Math.PI * traverse);
    const x = from.x + dx * traverse + direction * bow;
    const cruiseY = apex + Math.min(24, height * 0.03);
    const y = from.y + (cruiseY - from.y) * climb + (to.y - cruiseY) * descent;
    const scale =
      (from.scale + (to.scale - from.scale) * ease(t / 0.82)) *
      (1 - 0.055 * Math.sin(Math.PI * t));
    return {
      x,
      y: t >= 1 ? to.y : y,
      profile: direction * 0.96,
      scale: t >= 1 ? to.scale : scale,
      settle: ease((t - 0.91) / 0.075) * (1 - ease((t - 0.985) / 0.015)),
      lean: direction * 0.08 * Math.sin(Math.PI * t),
      lift: ease(t / 0.2) * (1 - ease((t - 0.64) / 0.15)),
    };
  }
  // Same-side stops need room for a return leg. When the stops are
  // already far apart, keep a single continuous traverse instead.
  const across = Math.abs(dx) >= width * 0.45;
  const direction = across ? Math.sign(dx) : from.x > width / 2 ? -1 : 1;
  const cross = ease((t - 0.08) / 0.69);
  const travel = ease((t - 0.16) / 0.65);
  const phase = Math.PI * 2 * cross;
  const depth = (1 - Math.cos(phase)) / 2;
  const edge = Math.min(width * 0.25, Math.max(96, width * 0.16));
  const farX = direction > 0 ? width - edge : edge;
  const outbound = ease((t - 0.08) / 0.36);
  const inbound = ease((t - 0.44) / 0.35);
  const loopX = from.x + (farX - from.x) * outbound + (to.x - farX) * inbound;
  const bank = across ? 1 : 1 - 2 * ease((t - 0.35) / 0.18);
  const profile = upward
    ? 0
    : direction * bank * ease(t / 0.21) * (1 - ease((t - 0.65) / 0.15));
  const liftOff = ease(t / 0.18) * (1 - ease((t - 0.18) / 0.57));
  const high = Math.min(height * 0.13, 104);
  const settle = ease((t - 0.74) / 0.08) * (1 - ease((t - 0.82) / 0.18));
  const scale =
    (from.scale + (to.scale - from.scale) * ease(t / 0.8)) * (1 - 0.13 * depth);
  const climb =
    direction *
    width *
    (across ? 0.17 : 0.35) *
    (across ? 0.36 * Math.sin(phase) : depth + 0.18 * Math.sin(phase));
  const x =
    !upward && !across ? loopX : from.x + dx * cross + (upward ? climb : 0);
  // At the halfway trigger, the previous landing can already be above the
  // viewport. Come back through the edge before banking, without teleporting.
  const entry = Math.max(0, Math.min(1, (190 - from.y) / 190));
  const launch =
    from.y + entry * (Math.min(215, height * 0.4) - from.y) * ease(t / 0.27);
  const arc = high * (liftOff * 0.55 + depth * (upward ? 0.48 : 0.84));
  return {
    x,
    profile,
    y:
      launch +
      (to.y - launch) * travel -
      arc * (1 - entry * 0.85) +
      (upward ? 0 : high * 0.82 * (Math.sin(phase) * -0.6 + depth * 0.85)) +
      settle * Math.min(13, 23 * to.scale),
    scale,
    settle,
    lean: upward
      ? direction * Math.sin(Math.PI * cross) * 0.58
      : profile * (0.67 + 0.2 * depth),
    lift: ease(t / 0.23) * (1 - ease((t - 0.67) / 0.14)),
  };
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
    position,
    facing = 0;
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
    if (!enabled.current || reduce.matches) {
      trip = null;
      button.classList.remove("inAir");
    }
    const changed = next !== current;
    if (!changed && !trip && !first && position === targets[current]) {
      scene.current?.flight?.(0, 0, current, facing);
      return;
    }
    if (changed) {
      const origin = position;
      const upward = next < current;
      current = next;
      arrive(current);
      if (!first && enabled.current && !reduce.matches && origin) {
        trip = {
          start: now,
          upward,
          initialTurn: trip?.turn ?? facing,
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
          rocketLanding: upward && current === 0,
          duration: upward
            ? current === 0
              ? 1580
              : 1160
            : Math.min(1530, 1170 + innerWidth * 0.22),
          lift: trip?.liftNow || 0,
          compression: trip?.settle || 0,
          bank: trip?.bankNow || 0,
        };
        button.classList.add("inAir");
      }
    }
    first = false;
    const goal = targets[current];
    let tilt = 0,
      lift = 0,
      impact = 0,
      rocket = 0;
    position = goal;
    if (trip) {
      const t = reduce.matches
        ? 1
        : Math.min(1, (now - trip.start) / trip.duration);
      const path = flightPose(
        t,
        trip.origin,
        { ...goal, y: goal.y - scrollY },
        innerWidth,
        innerHeight,
        trip.upward,
        trip.rocketLanding,
      );
      trip.turn = turnForFlight(
        t,
        trip.upward,
        trip.initialTurn,
        path.profile,
        trip.rocketLanding,
      );
      facing = trip.turn;
      rocket = trip.rocketLanding
        ? ease((t - 0.82) / 0.065) * (1 - ease((t - 0.96) / 0.035))
        : 0;
      const residual = 1 - ease(t / 0.24);
      lift = trip.liftNow = Math.max(path.lift, trip.lift * residual, 0.0001);
      impact = trip.settle = path.settle + residual * trip.compression;
      tilt = trip.bank * residual + path.lean;
      position = { x: path.x, y: path.y + scrollY, scale: path.scale };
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
    scene.current?.flight?.(lift, tilt, current, facing, impact, rocket);
    button.style.transform =
      "translate3d(" +
      position.x +
      "px," +
      position.y +
      "px,0) translate(-50%,-50%) scale(" +
      position.scale +
      ") rotate(" +
      tilt * 42 +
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
