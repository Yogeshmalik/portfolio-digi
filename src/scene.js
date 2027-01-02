import * as T from "three";
const { sin, cos, PI } = Math;
const V = (...p) => new T.Vector3(...p);
const smooth = (x) => {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
};

export function mount(canvas, guide, onLoss, onReady) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) throw Error("WebGL unavailable");
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-3.45, 3.45, 2.8, -2.8, 0.1, 24);
  camera.position.z = 10;
  const materials = new Map(),
    sphere = new T.SphereGeometry(1, 24, 18);
  function mesh(parent, geometry, color, x = 0, y = 0, z = 0) {
    if (!materials.has(color))
      materials.set(
        color,
        new T.MeshStandardMaterial({ color, roughness: 0.79 }),
      );
    const m = new T.Mesh(geometry, materials.get(color));
    parent.add(m);
    m.position.set(x, y, z);
    return m;
  }
  function oval(parent, c, x, y, z, w, h, d) {
    const o = mesh(parent, sphere, c, x, y, z);
    o.scale.set(w, h, d);
    return o;
  }
  function group(parent, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    parent.add(g);
    g.position.set(x, y, z);
    return g;
  }
  function line(parent, c, r, ...points) {
    return mesh(
      parent,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map((p) => V(...p))),
        20,
        r,
        8,
      ),
      c,
    );
  }
  scene.add(new T.HemisphereLight(0xfff8ee, 0xffebdf, 1.64));
  for (const [x, y, z, power, color] of [
    [3, 5, 5, 1.72, 0xfff6ee],
    [-4, 3, -2, 2.5, 0xc9f7fe],
    [-4, 2, 3, 0.56, 0xfffffe],
  ]) {
    const l = new T.DirectionalLight(color, power);
    l.position.set(x, y, z);
    scene.add(l);
  }
  const skin = 0xedb893,
    hair = 0x191820,
    gold = 0xffb818,
    trim = 0x522687;
  const facing = group(scene),
    rig = group(facing),
    body = group(rig),
    head = group(body, 0, 0.76, 0);
  // Wrap a single textile around the torso. The UV seam runs down the back.
  const fabric = document.createElement("canvas");
  fabric.width = 2048;
  fabric.height = 768;
  function drawShirt(dark) {
    const ink = fabric.getContext("2d"),
      purple = dark ? "#50238a" : "#ffc536";
    ink.fillStyle = dark ? "#ffb818" : "#58249a";
    ink.fillRect(0, 0, 2048, 768);
    ink.textAlign = "center";
    ink.lineJoin = "round";
    function print(label, x, y, font, width) {
      ink.font = font;
      ink.lineWidth = 5;
      ink.strokeStyle = "white";
      ink.strokeText(label, x, y, width);
      ink.fillStyle = purple;
      ink.fillText(label, x, y, width);
    }
    print("LAKERS", 1024, 338, "italic 900 136px Georgia, serif", 520);
    print("8", 1024, 614, "bold 326px sans-serif", 194);
    ink.save();
    ink.translate(815, 165);
    ink.fill(
      new Path2D("M20 0 Q-18 42 18 48 Q30 49 46 41 L119 7 L37 28 Q9 32 20 0Z"),
    );
    ink.restore();
    for (const x of [0, 2048]) {
      print("YOGESH", x, 338, "bold 110px sans-serif", 470);
      print("8", x, 635, "bold 365px sans-serif", 230);
    }
  }
  const jersey = new T.CanvasTexture(fabric);
  jersey.colorSpace = T.SRGBColorSpace;
  jersey.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const shirt = surface(
    body,
    gold,
    (u, v) => {
      const a = (u - 0.5) * 2 * PI;
      const fit =
        0.45 +
        0.58 * Math.sqrt(1 - (1 - Math.min(1, v * 4)) ** 2) -
        0.078 * smooth((v - 0.55) / 0.41) -
        0.925 * smooth((v - 0.96) / 0.04);
      return [fit * sin(a), -0.43 - 2.02 * v, fit * 0.66 * cos(a)];
    },
    96,
    52,
  );
  shirt.material = new T.MeshStandardMaterial({
    map: jersey,
    roughness: 0.94,
    side: T.DoubleSide,
  });
  oval(body, skin, 0, -0.26, 0, 0.415, 0.58, 0.4);
  // Folded hood. Leave clear space below its back edge for the lettering.
  oval(body, gold, 0, -0.54, -0.43, 0.91, 0.43, 0.49);
  for (const side of [-1, 1]) {
    oval(body, gold, 0.46 * side, -0.54, 0.25, 0.535, 0.207, 0.394).rotation.z =
      side * 0.4;
    line(
      body,
      gold,
      0.065,
      [side * 0.03, -0.742, 0.595],
      [side * 0.48, -0.555, 0.617],
      [side * 0.84, -0.39, 0.24],
      [side * 0.75, -0.23, -0.45],
      [side * 0.37, -0.215, -0.75],
      [0, -0.265, -0.837],
    );
    line(
      body,
      0xfff4da,
      0.014,
      [side * 0.14, -0.735, 0.63],
      [side * 0.212, -0.842, 0.693],
      [side * 0.195, -0.974, 0.69],
    );
  }
  head.scale.x = 0.88;
  function applyTheme() {
    const dark = document.documentElement.dataset.theme === "dark";
    drawShirt(dark);
    jersey.needsUpdate = true;
    materials.get(gold).color.setHex(dark ? gold : 0x58249a);
    materials.get(trim).color.setHex(dark ? gold : 0x58249a);
    invalidate();
  }
  // Sections of a continuous head, from the chin up to the crown.
  const levels = [
    [-1.025, 0, 0, 0.22],
    [-0.974, 0.3, 0.42, 0.205],
    [-0.866, 0.51, 0.59, 0.152],
    [-0.696, 0.632, 0.72, 0.09],
    [-0.4, 0.714, 0.775, 0.048],
    [-0.1, 0.805, 0.825, 0.03],
    [0.25, 0.842, 0.832, 0.016],
    [0.61, 0.817, 0.802, 0],
    [0.95, 0.63, 0.665, -0.04],
    [1.19, 0.25, 0.25, -0.05],
    [1.23, 0.01, 0.01, 0],
  ];
  const between = (a, b, k) => a + (b - a) * k;
  function section(y) {
    const i = Math.max(
      1,
      levels.findIndex((row) => row[0] >= y),
    );
    const a = levels[i - 1],
      b = levels[i],
      k = (y - a[0]) / (b[0] - a[0]);
    const prev = levels[i - 2] || a,
      next = levels[i + 1] || b;
    return a.map((val, j) => {
      const left = (b[j] - prev[j]) / (b[0] - prev[0]),
        right = (next[j] - a[j]) / (next[0] - a[0]);
      return (
        between(val, b[j], smooth(k)) +
        k * (1 - k) * (b[0] - a[0]) * ((1 - k) * left - k * right)
      );
    });
  }
  function surface(parent, color, point, n = 80, m = 40) {
    const g = new T.PlaneGeometry(1, 1, n, m),
      v = g.attributes.position;
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++)
        v.setXYZ(i + j * (n + 1), ...point(i / n, j / m));
    g.computeVertexNormals();
    const obj = mesh(parent, g, color);
    obj.material.side = T.DoubleSide;
    return obj;
  }
  function face(a, y, thick = 0) {
    const [, w, d, z] = section(y),
      x = w * sin(a);
    // Continuous bridge and tip, with shallow eye sockets and a defined cheek plane.
    const gaussian = (n, r) => Math.exp(-(n * n) / (r * r));
    const nose =
      0.184 * gaussian(x, 0.112) * gaussian(y + 0.074, 0.305) +
      0.127 * gaussian(x, 0.142) * gaussian(y + 0.209, 0.1) +
      0.077 * gaussian(Math.abs(x) - 0.122, 0.054) * gaussian(y + 0.235, 0.055);
    const cheek =
      0.032 *
        gaussian(Math.abs(x) - 0.506, 0.162) *
        gaussian(y + 0.097, 0.103) -
      0.013 * gaussian(Math.abs(x) - 0.488, 0.192) * gaussian(y + 0.309, 0.12);
    const socket =
      0.021 * gaussian(Math.abs(x) - 0.345, 0.21) * gaussian(y - 0.078, 0.11);
    return [
      (w + thick) * sin(a),
      y,
      z + (d + thick) * cos(a) + Math.max(0, cos(a)) * (nose + cheek - socket),
    ];
  }
  // Short beard shaded directly on the jaw, fading into the temples.
  const complexion = new T.Color(skin),
    stubble = new T.Color(0x221e21);
  const colors = [];
  const skull = surface(
    head,
    skin,
    (u, v) => {
      const a = (u - 0.5) * 2 * PI,
        t = Math.abs(a),
        y = 1.23 - 2.255 * v;
      // Feather the beard from the chin into the cheek and sideburn.
      const edge =
        -0.653 +
        0.081 * Math.exp(-((t / 0.14) ** 2)) +
        0.134 * Math.exp(-(((t - 0.53) / 0.119) ** 2)) +
        0.312 * smooth((t - 0.47) / 0.77) +
        0.56 * smooth((t - 1.1) / 0.39);
      const grain = sin(151 * a + sin(y * 29)) * cos(78 * y + 33 * a);
      const density =
        smooth((edge - y + 0.012 * grain + 0.033) / 0.104) *
        (1 - smooth((t - 1.33) / 0.28));
      const taper =
        0.995 -
        0.48 * smooth((t - 0.63) / 0.51) * (1 - smooth((-0.36 - y) / 0.38));
      const tone = complexion
        .clone()
        .lerp(stubble, Math.min(1, density * (taper + 0.015 * grain)));
      colors.push(tone.r, tone.g, tone.b);
      return face(a, y);
    },
    224,
    132,
  );
  skull.geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  skull.material = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.87,
    side: T.DoubleSide,
  });
  // Side part, tapered temples and swept crown. Hairline varies from front to nape.
  surface(head, hair, (u, v) => {
    const a = (u - 0.5) * 2 * PI;
    const low =
      0.699 +
      0.079 * sin(2 * a) -
      0.53 * smooth((Math.abs(a) - 0.835) / 0.392) -
      0.59 * smooth((Math.abs(a) - 1.36) / 1.18);
    const y = between(low, 1.23, v);
    const p = face(a, y, 0.032 + 0.042 * sin(PI * v));
    p[1] += 0.06 * v;
    return p;
  });
  // Sculpted locks, each with a thin tapered end.
  function lock(points, width, color) {
    const path = new T.CatmullRomCurve3(points.map((p) => V(...p)));
    surface(
      head,
      color,
      (u, v) => {
        const q = path.getPoint(v),
          dir = path.getTangent(v);
        const n = V(0, 0, 1).cross(dir).normalize(),
          b = dir.clone().cross(n);
        const w =
          width * (0.008 + Math.pow(sin(v * PI), 0.67)) * (1.36 - 0.68 * v);
        return q
          .addScaledVector(n, w * cos(2 * PI * u))
          .addScaledVector(b, w * 0.77 * sin(2 * PI * u))
          .toArray();
      },
      12,
      30,
    );
  }
  // Side part and broad waves, with smaller wisps along the fringe.
  function wave(points, w, tone) {
    lock(points, w, tone);
    for (let k = 0; k < 6; k++) {
      const f = (k - 2.5) * 0.26;
      lock(
        points.map(([x, y, z], i) => {
          const q = w * Math.sin((PI * i) / (points.length - 1));
          return [
            x + 0.014 * sin(k + i),
            y + f * q + 0.016 * cos(k + i),
            z + q * 0.82 * Math.sqrt(1 - f * f),
          ];
        }),
        0.005 + (k % 3) * 0.003,
        k % 2 ? 0x29282c : 0x18181b,
      );
    }
  }
  // A low part and asymmetric sweep across the forehead.
  wave(
    [
      [0.63, 0.85, 0.36],
      [0.345, 1.119, 0.43],
      [-0.127, 1.165, 0.433],
      [-0.56, 1.09, 0.421],
      [-0.83, 0.688, 0.212],
    ],
    0.163,
    hair,
  );
  wave(
    [
      [0.54, 0.931, 0.45],
      [0.263, 1.091, 0.595],
      [-0.133, 1.033, 0.711],
      [-0.519, 0.926, 0.636],
      [-0.785, 0.763, 0.394],
      [-0.864, 0.564, 0.229],
    ],
    0.154,
    0x202029,
  );
  wave(
    [
      [0.492, 0.964, 0.526],
      [0.289, 0.9, 0.727],
      [-0.067, 0.78, 0.816],
      [-0.475, 0.719, 0.726],
      [-0.742, 0.643, 0.485],
      [-0.857, 0.738, 0.263],
    ],
    0.115,
    hair,
  );
  lock(
    [
      [0.3, 0.862, 0.715],
      [0.086, 0.722, 0.846],
      [-0.229, 0.66, 0.813],
      [-0.558, 0.593, 0.648],
    ],
    0.057,
    0x24232a,
  );
  wave(
    [
      [0.389, 1.021, 0.473],
      [0.597, 0.923, 0.511],
      [0.738, 0.763, 0.414],
      [0.837, 0.481, 0.147],
    ],
    0.107,
    hair,
  );
  // A short, tapered fringe breaking up the sweep at the temple.
  lock(
    [
      [0.29, 0.925, 0.704],
      [0.031, 0.811, 0.86],
      [-0.317, 0.728, 0.808],
      [-0.637, 0.721, 0.607],
      [-0.792, 0.571, 0.395],
    ],
    0.058,
    0x1c1b22,
  );
  lock(
    [
      [-0.09, 0.868, 0.779],
      [-0.31, 0.772, 0.823],
      [-0.542, 0.727, 0.695],
      [-0.667, 0.626, 0.547],
    ],
    0.037,
    0x232329,
  );
  const features = [];
  for (const s of [-1, 1]) {
    oval(head, skin, 0.808 * s, -0.072, 0.004, 0.133, 0.228, 0.107);
    oval(head, 0xbc7252, 0.833 * s, -0.048, 0.09, 0.068, 0.141, 0.031);
    const eye = group(head, 0.335 * s, 0.074, 0.774);
    eye.rotation.y = s * 0.405;
    // Almond lids hug the eye socket and blink with the iris.
    function lid(x, top) {
      const h = 1 - x * x;
      return [
        0.181 * x,
        0.003 * s * x + (top ? 0.077 : -0.061) * h,
        0.009 + 0.027 * h,
      ];
    }
    surface(
      eye,
      0xfff3e1,
      (u, v) => {
        const x = 2 * u - 1,
          pt = lid(x, true);
        pt[1] = between(pt[1], lid(x, false)[1], v);
        pt[2] += 0.006 * sin(PI * v);
        return pt;
      },
      28,
      8,
    );
    line(
      eye,
      0x49281f,
      0.012,
      ...[-1, -0.6, 0, 0.6, 1].map((x) => lid(x, true)),
    );
    line(
      eye,
      0xc58063,
      0.009,
      ...[-1, -0.6, 0, 0.6, 1].map((x) => lid(x, false)),
    );
    const iris = group(eye, -s * 0.012, 0.008, 0.044);
    oval(iris, 0x422619, 0, 0, 0, 0.076, 0.069, 0.009);
    oval(iris, 0x171416, 0, 0, 0.009, 0.051, 0.05, 0.008);
    oval(iris, 0xffffff, -0.02, 0.023, 0.015, 0.013, 0.013, 0.004);
    const brow = group(head, 0.335 * s, 0.25, 0.741);
    line(
      brow,
      hair,
      0.034,
      [-s * 0.21, -0.006, 0.103],
      [s * 0.025, 0.029, 0.029],
      [s * 0.162, 0.016, -0.048],
      [s * 0.206, -0.018, -0.078],
    );
    features.push({ eye, iris, brow, s });
    oval(head, 0xa65c40, s * 0.086, -0.277, 1.003, 0.031, 0.012, 0.018);
    lock(
      [
        [-0.077 * s, -0.4, 0.877],
        [0.066 * s, -0.38, 0.908],
        [0.248 * s, -0.423, 0.819],
        [0.342 * s, -0.48, 0.765],
        [0.396 * s, -0.589, 0.691],
      ],
      0.047,
      0x242022,
    );
  }
  const mouth = group(head, 0, -0.486, 0.854);
  function smile(color, w, top, bottom, z) {
    return surface(
      mouth,
      color,
      (u, v) => {
        const x = 2 * u - 1;
        return [
          w * x,
          0.045 * x * x + between(top, bottom, v) * (1 - x * x),
          z - 0.055 * x * x + 0.006 * sin(PI * v),
        ];
      },
      40,
      8,
    );
  }
  smile(0xa9584f, 0.313, 0.042, -0.071, 0.003);
  smile(0x6b342f, 0.308, 0.009, -0.012, 0.013);
  const opening = smile(0x512523, 0.298, 0.032, -0.055, 0.015);
  const teeth = smile(0xfff8ec, 0.246, 0.023, -0.008, 0.024);
  // Articulated arms. Solve the elbow from two segment lengths and a wrist target.
  const up = V(0, 1, 0);
  const arms = [-1, 1].map((s) => {
    const hand = group(rig);
    // Palm local +Y follows the fingers, +Z is the gripping side.
    oval(hand, skin, 0, 0.116, 0, 0.194, 0.201, 0.089);
    const fingers = [0.29, 0.332, 0.308, 0.243].map((length, j) => {
      const base = group(
        hand,
        s * (j - 1.5) * 0.097,
        0.235 - 0.025 * Math.abs(j - 1),
        0,
      );
      const tip = group(base, 0, length * 0.49, 0);
      oval(base, skin, 0, length * 0.235, 0, 0.049, length * 0.32, 0.051);
      oval(tip, skin, 0, length * 0.213, 0.008, 0.043, length * 0.288, 0.044);
      return { base, tip, j };
    });
    const thumb = group(hand, -s * 0.134, 0.069, 0.038);
    oval(thumb, skin, 0, 0.113, 0, 0.066, 0.155, 0.063);
    thumb.rotation.z = s * 0.87;
    thumb.rotation.x = 0.48;
    const upper = oval(rig, gold, 0, 0, 0, 0.32, 1, 0.32),
      fore = oval(rig, gold, 0, 0, 0, 0.29, 1, 0.29),
      cuff = oval(rig, trim, 0, 0, 0, 0.253, 0.139, 0.253),
      joint = oval(rig, gold, 0, 0, 0, 0.285, 0.285, 0.285);
    function bone(obj, a, b) {
      const axis = b.clone().sub(a);
      obj.position.lerpVectors(a, b, 0.5);
      obj.scale.y = axis.length() / 2 + 0.18;
      obj.quaternion.setFromUnitVectors(up, axis.normalize());
    }
    return (wrist, point, tilt) => {
      const shoulder = V(0.85 * s, -0.94 + body.position.y, 0);
      const axis = wrist.clone().sub(shoulder),
        len = axis.length();
      axis.normalize();
      const pole = V(s * 0.72, -1, -0.45);
      pole.addScaledVector(axis, -pole.dot(axis)).normalize();
      const elbow = V()
        .lerpVectors(shoulder, wrist, 0.5)
        .addScaledVector(
          pole,
          Math.sqrt(Math.max(0.01, 0.94 ** 2 - (len * len) / 4)),
        );
      bone(upper, shoulder, elbow);
      bone(fore, elbow, wrist);
      fore.scale.y -= 0.134;
      joint.position.copy(elbow);
      cuff.position.lerpVectors(wrist, elbow, 0.069);
      cuff.quaternion.copy(fore.quaternion);
      hand.position.copy(wrist);
      const { dribble, weight } = tilt;
      hand.rotation.order = "ZXY";
      hand.rotation.z =
        s *
        (1.62 * (1 - weight) +
          weight * (0.81 * (1 - point) * (1 - dribble) - 0.78 * dribble));
      hand.rotation.x = (1 - point) * (0.62 + dribble * 1.07);
      hand.rotation.y = s * 0.25 * (1 - point);
      hand.rotation.z = between(
        hand.rotation.z,
        s < 0 ? -0.98 : -0.08,
        tilt.carry,
      );
      hand.rotation.x = between(hand.rotation.x, s < 0 ? 0.36 : 0, tilt.carry);
      fingers.forEach(({ base, tip, j }) => {
        const folded = j === 0 ? 0 : point;
        base.rotation.z =
          -s * (j - 1.45) * (0.095 + 0.132 * dribble) * (1 - point);
        base.rotation.x =
          0.12 +
          folded * 1.23 +
          0.24 * dribble +
          (s < 0 ? 0.42 * tilt.carry : 0.84 * lift);
        tip.rotation.x = 0.23 + 0.74 * folded + 0.18 * dribble;
      });
    };
  });
  // Twin micro-thrusters stay hidden during normal poses and flare only for
  // the final rocket-style touchdown at the hero stage.
  const thrusters = [-1, 1].map((side) => {
    const mount = group(body, side * 0.105, -2.425, 0.17);
    mesh(mount, new T.CylinderGeometry(0.066, 0.076, 0.13, 12), 0x424a49);
    const rim = mesh(mount, new T.TorusGeometry(0.071, 0.014, 8, 18), 0xb8c5b9);
    rim.rotation.x = PI / 2;
    const outer = new T.Mesh(
      new T.ConeGeometry(0.126, 0.57, 14),
      new T.MeshBasicMaterial({
        color: 0xff7130,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    outer.rotation.z = PI;
    outer.position.y = -0.285;
    mount.add(outer);
    const inner = new T.Mesh(
      new T.ConeGeometry(0.064, 0.39, 12),
      new T.MeshBasicMaterial({
        color: 0xffd36a,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    inner.rotation.z = PI;
    inner.position.y = -0.2;
    mount.add(inner);
    mount.visible = false;
    return { mount, outer, inner, side };
  });
  const ball = group(rig),
    r = 0.561;
  // Seamless pebble grain and dark recessed channels on a full-size court ball.
  const leather = document.createElement("canvas");
  leather.width = 1024;
  leather.height = 512;
  const ctx = leather.getContext("2d");
  ctx.fillStyle = "#be4917";
  ctx.fillRect(0, 0, 1024, 512);
  for (let row = 0; row < 128; row++)
    for (let col = 0; col < 256; col++) {
      const x = 4 * col + (row % 2) * 2,
        y = 4 * row;
      ctx.fillStyle = (row + col) % 3 ? "#df6625" : "#e7732f";
      ctx.beginPath();
      ctx.arc(x, y, 1.78, 0, 2 * PI);
      ctx.fill();
    }
  ctx.textAlign = "center";
  ctx.fillStyle = "#321f19";
  ctx.font = "italic 900 31px Arial";
  ctx.fillText("COURT", 256, 198, 104);
  ctx.font = "bold 14px Arial";
  ctx.fillText("08   /   PRO", 256, 218, 92);
  const texture = new T.CanvasTexture(leather);
  texture.colorSpace = T.SRGBColorSpace;
  texture.wrapS = T.RepeatWrapping;
  const shell = mesh(ball, new T.SphereGeometry(r, 64, 48), 0xffffff);
  shell.material = new T.MeshStandardMaterial({
    map: texture,
    bumpMap: texture,
    bumpScale: 0.005,
    roughness: 0.72,
  });
  const stripe = 0x2a1b16;
  for (const turn of [0, PI / 2]) {
    mesh(
      ball,
      new T.TorusGeometry(r - 0.004, 0.017, 8, 96),
      stripe,
    ).rotation.x = turn;
  }
  for (const sign of [-1, 1]) {
    const path = [];
    for (let k = 0; k < 120; k++) {
      const a = (2 * PI * k) / 120,
        x = sign * (0.345 + 0.41 * sin(a) ** 2);
      const radial = Math.sqrt(1 - x * x);
      path.push(
        V(x, radial * sin(a), radial * cos(a)).multiplyScalar(r - 0.004),
      );
    }
    mesh(
      ball,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(path, true),
        120,
        0.017,
        8,
        true,
      ),
      stripe,
    );
  }
  ball.rotation.order = "YXZ";
  // A dribble, hand-to-hand pass and finger spin share the same ball and hand positions.
  let impact = 0,
    lift = 0,
    bank = 0,
    rocket = 0,
    stop = 0,
    activity = 0;
  // The back of the hood unfolds into a small rippling panel, with no cloth solver.
  const cloth = new T.PlaneGeometry(1, 1, 16, 10);
  const cape = mesh(body, cloth, 0xfabc38);
  cape.material.side = T.DoubleSide;
  function stream(t) {
    cape.visible = lift > 0.025;
    if (!cape.visible) return;
    cape.material.color.copy(materials.get(gold).color);
    const points = cloth.attributes.position;
    for (let j = 0; j <= 10; j++)
      for (let i = 0; i <= 16; i++) {
        const u = i / 8 - 1,
          v = j / 10,
          wave = sin(8 * v - 11 * t + u * 2);
        points.setXYZ(
          j * 17 + i,
          u * (0.66 + v * lift * 1.03) - bank * v * (1.45 + 0.17 * wave),
          -0.57 - v * lift * (1.87 + 0.17 * wave - 0.21 * u * u),
          -0.54 - v * (0.52 + 0.22 * sin(6 * u + wave) + 0.18 * wave),
        );
      }
    points.needsUpdate = true;
    cloth.computeVertexNormals();
  }
  function pose(t) {
    stream(t);
    thrusters.forEach(({ mount, outer, inner, side }) => {
      const flicker = 0.84 + 0.16 * sin(t * 46 + side * 0.8);
      mount.visible = rocket > 0.025;
      outer.material.opacity = 0.84 * rocket;
      inner.material.opacity = 0.96 * rocket;
      outer.scale.set(
        0.88 + 0.16 * flicker,
        0.82 + 0.34 * flicker,
        0.88 + 0.16 * flicker,
      );
      inner.scale.set(0.92, 0.78 + 0.28 * flicker, 0.92);
    });
    // In profile, pitch the shoulders forward and keep the nose on the
    // flight path. The camera sees the side of the model, not a flat spin.
    const profile = Math.abs(sin(facing.rotation.y)) * lift;
    rig.rotation.x = (0.31 * profile - 0.16) * lift + 0.19 * impact;
    rig.scale.y = 1 - 0.065 * impact;
    rig.position.y = -0.12 * impact;
    rig.rotation.z = -bank * 0.12 * (1 - profile);
    const cycle =
      activity === 1 || activity === 3
        ? 1.2 + 0.86 * sin(t * 1.6)
        : activity === 2
          ? 3.5 + (t % 0.91)
          : activity === 4
            ? 6.6 + 0.41 * (1 - cos(t * 2))
            : t % 12;
    const pass = smooth((cycle - 6.6) / 0.82),
      back = smooth((cycle - 9.75) / 0.84),
      side = pass - back;
    const spin =
      1 - smooth((cycle - 2.35) / 0.95) + smooth((cycle - 10.7) / 1.3);
    // Each bounce begins at the apex. Use two parabolic halves with a sharp floor impact.
    const phase = cycle < 6.6 ? (cycle - 3.5) / 0.91 : (cycle - 7.75) / 0.83;
    const bouncing = phase >= 0 && phase < (cycle < 6.6 ? 3 : 2);
    const bounce = bouncing
      ? (2 * Math.min(phase % 1, 1 - (phase % 1))) ** 2
      : 0;
    const arc = 4 * side * (1 - side);
    const x = -1.65 + 3.3 * side + 0.039 * sin(t * 3);
    const y =
      -0.93 + 1.61 * spin - 1.18 * bounce + 0.46 * arc + 0.029 * sin(t * 4);
    ball.position.set(x, y, 1.01 + 0.46 * arc);
    const wave = activity === 5 ? 1 : 0;
    const carry = Math.max(lift, wave, impact);
    ball.position.lerp(V(-1.06, -1.17, 1.13), carry);
    ball.rotation.set(
      0.21 + 0.18 * sin(t * 2),
      t * 2.1 + 0.31 * sin(t * 3) - 0.22,
      -0.23 + 0.22 * cos(t * 1.4),
    );
    arms.forEach((arm, i) => {
      const s = i ? 1 : -1,
        weight = smooth(((i ? side : 1 - side) - 0.18) / 0.66);
      const dribble =
        smooth((cycle - 2.94) / 0.56) -
        smooth((cycle - 6.23) / 0.39) +
        smooth((cycle - 7.37) / 0.38) -
        smooth((cycle - 9.41) / 0.42);
      const hand = V(s * 1.13, -1.79 + 0.043 * cos(t * 2), 0.731);
      const sweep = sin(PI * dribble);
      const goal = V(
        x +
          s * (0.32 * (1 - spin) - 0.11 * dribble + 0.42 * sweep) +
          1.5 * 0.097 * s * spin,
        y -
          1.032 * spin +
          (1 - spin) * (-0.655 + 1.322 * dribble) +
          0.76 * dribble * bounce,
        ball.position.z - 0.24 * dribble - 0.06,
      );
      hand.lerp(goal, weight);
      if (s < 0) hand.lerp(V(-1.41, -1.52, 0.92), carry);
      else {
        hand.lerp(
          V(1.52 + 0.23 * sin(t * 7) * smooth(2.5 - (t % 6)), 0.14, 0.53),
          wave,
        );
        hand.lerp(V(1.18, 0.91, 0.34), lift);
        hand.lerp(V(0.68, 0.28, 1.97), profile);
        hand.lerp(V(0.81, -2.04, 1.15), impact);
      }
      arm(hand, spin * weight * (1 - carry), {
        dribble: dribble * weight * (1 - carry),
        weight: weight * (1 - carry) + carry,
        carry,
      });
    });
    const talking = moving && guide.classList.contains("talking"),
      jaw = talking
        ? parseFloat(guide.style.getPropertyValue("--jaw")) || 0.24
        : 0.4;
    const glance = (talking ? 0.06 : 0.88 * arc + 0.4 * bounce) * (1 - profile);
    body.position.y = 0.035 * sin(t * 2.3) - 0.052 * bounce;
    head.rotation.set(
      0.014 + 0.19 * impact + 0.08 * glance + (talking ? 0.045 * sin(5 * t) : 0),
      x * glance * 0.102,
      0.02 * sin(1.7 * t),
    );
    opening.visible = talking && jaw > 0.31;
    teeth.visible = talking && jaw > 0.61;
    mouth.scale.y = talking ? 0.58 + jaw * 0.95 : 0.85;
    mouth.scale.x = talking ? 1.06 - 0.16 * jaw : 1;
    const blink = Math.min(1, Math.abs(((t + 1.7) % 4.21) - 2.1) * 10);
    for (const { eye, iris, brow, s } of features) {
      eye.scale.y = 0.075 + 0.925 * blink;
      iris.position.x = -s * 0.012 + glance * x * 0.024;
      iris.position.y = -0.027 * glance;
      brow.position.y =
        0.194 + 0.036 * jaw + (talking ? 0.023 * sin(t * 3 + s) : 0);
    }
  }
  let drag,
    skipClick = false,
    visible = true,
    frame,
    last = 0,
    elapsed = 0,
    dirty = true;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let moving = true;
  function invalidate() {
    dirty = true;
    if (visible && !frame) frame = requestAnimationFrame(paint);
  }
  reduce.addEventListener("change", invalidate);
  function rotate(dx) {
    if (!moving) return;
    rig.rotation.y = (rig.rotation.y + dx * 0.012) % (2 * PI);
    invalidate();
  }
  const reset = () => {
    rig.quaternion.identity();
    invalidate();
  };
  function down(e) {
    drag = [e.clientX, e.clientY];
    skipClick = false;
    canvas.setPointerCapture(e.pointerId);
  }
  function move(e) {
    if (!drag) return;
    const dx = e.clientX - drag[0],
      dy = e.clientY - drag[1];
    if (!skipClick && Math.hypot(dx, dy) < 4) return;
    skipClick = true;
    rotate(dx);
    drag = [e.clientX, e.clientY];
  }
  function key(e) {
    const delta = {
      ArrowLeft: -15,
      ArrowRight: 15,
    }[e.key];
    if (typeof delta === "number") {
      e.preventDefault();
      rotate(delta);
    } else if (e.key === "Home") {
      e.preventDefault();
      reset();
    }
  }
  applyTheme();
  const themeObserver = new MutationObserver(applyTheme);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  let firstFrame = true;
  function paint(now) {
    frame = 0;
    if (!visible) return;
    if (moving && !reduce.matches) frame = requestAnimationFrame(paint);
    if (!dirty && (reduce.matches || now - last < (stop ? 48 : 32))) return;
    if (!firstFrame && moving && !reduce.matches)
      elapsed += Math.min(0.12, (now - last) / 1000);
    last = now;
    dirty = false;
    pose(elapsed);
    renderer.render(scene, camera);
    if (firstFrame) {
      firstFrame = false;
      onReady?.();
    }
  }
  const events = {
    pointerdown: down,
    pointermove: move,
    lostpointercapture: () => {
      drag = null;
    },

    click: (e) => {
      if (skipClick) {
        e.stopPropagation();
        skipClick = false;
      }
    },
    webglcontextlost: onLoss,
  };
  for (const [k, v] of Object.entries(events)) canvas.addEventListener(k, v);
  function resizeCanvas() {
    const w = Math.max(1, canvas.clientWidth);
    renderer.setSize(
      Math.min(1100, w * Math.min(devicePixelRatio, stop && !lift ? 0.8 : 2)),
      (Math.min(1100, w * Math.min(devicePixelRatio, stop && !lift ? 0.8 : 2)) *
        5.6) /
        6.9,
      false,
    );
    invalidate();
  }
  const resize = new ResizeObserver(resizeCanvas);
  resize.observe(canvas);
  const io = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting === visible) return;
    visible = entry.isIntersecting;
    if (visible) {
      invalidate();
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  });
  io.observe(canvas);
  invalidate();
  return {
    motion(active) {
      if (moving === active) return;
      moving = active;
      last = performance.now();
      if (!moving) {
        elapsed = 0;
        drag = null;
        reset();
      }
      invalidate();
    },
    flight(amount, tilt, place, turn = 0, compression = 0, boost = 0) {
      if (
        compression === impact &&
        amount === lift &&
        bank === tilt &&
        place === stop &&
        turn === facing.rotation.y &&
        boost === rocket
      )
        return;
      impact = compression;
      rocket = boost;
      facing.rotation.y = turn;
      const small = Boolean(stop && !lift);
      stop = place;
      lift = amount;
      bank = tilt;
      if (lift > 0.94 || !lift) activity = place;
      if (small !== Boolean(stop && !lift)) resizeCanvas();
      if (lift) rig.rotation.y *= 1 - lift;
      invalidate();
    },
    reset,
    key,
    dispose() {
      reduce.removeEventListener("change", invalidate);
      cancelAnimationFrame(frame);
      resize.disconnect();
      themeObserver.disconnect();
      io.disconnect();
      for (const [k, v] of Object.entries(events))
        canvas.removeEventListener(k, v);
      scene.traverse((obj) => obj.geometry?.dispose());
      materials.forEach((m) => m.dispose());
      shirt.material.dispose();
      jersey.dispose();
      skull.material.dispose();
      texture.dispose();
      shell.material.dispose();
      renderer.dispose();
    },
  };
}
