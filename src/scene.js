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
  const skin = 0xf5c39f,
    hair = 0x191820,
    gold = 0xffb818,
    trim = 0x522687;
  const rig = group(scene),
    body = group(rig),
    head = group(body, 0, 0.76, 0);
  // Wrap a single textile around the torso. The UV seam runs down the back.
  const fabric = document.createElement("canvas");
  fabric.width = 2048;
  fabric.height = 768;
  const ink = fabric.getContext("2d"),
    purple = "#51258a";
  ink.fillStyle = "#ffb818";
  ink.fillRect(0, 0, 2048, 768);
  for (const x of [512, 1536]) {
    ink.fillStyle = "white";
    ink.fillRect(x - 60, 0, 120, 768);
    ink.fillStyle = purple;
    ink.fillRect(x - 49, 0, 98, 768);
  }
  ink.fillStyle = purple;
  ink.fillRect(0, 690, 2048, 78);
  ink.fillStyle = "white";
  ink.fillRect(0, 709, 2048, 10);
  ink.textAlign = "center";
  ink.lineJoin = "round";
  function print(label, x, y, font, width) {
    ink.font = font;
    ink.lineWidth = 13;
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
    print("YOGESH", x, 257, "bold 112px sans-serif", 470);
    print("8", x, 615, "bold 424px sans-serif", 230);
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
  for (const [y, r, c] of [
    [-0.49, 0.113, trim],
    [-0.545, 0.113, 0xfffaf2],
    [-0.59, 0.119, trim],
  ]) {
    const collar = mesh(body, new T.TorusGeometry(0.53, r, 12, 64), c, 0, y, 0);
    collar.rotation.x = PI / 2 - 0.18;
    collar.scale.y = 0.85;
  }
  // Sections of a continuous head, from the chin up to the crown.
  const levels = [
    [-1.025, 0, 0, 0.22],
    [-0.974, 0.3, 0.42, 0.205],
    [-0.866, 0.53, 0.59, 0.152],
    [-0.696, 0.68, 0.72, 0.09],
    [-0.4, 0.802, 0.795, 0.048],
    [-0.1, 0.86, 0.825, 0.03],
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
      0.034 * gaussian(Math.abs(x) - 0.435, 0.19) * gaussian(y + 0.128, 0.17);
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
      const edge =
        -0.712 +
        0.128 * Math.exp(-((t / 0.138) ** 2)) +
        0.18 * Math.exp(-(((t - 0.525) / 0.115) ** 2)) +
        0.275 * smooth((t - 0.28) / 0.76) +
        0.61 * smooth((t - 1.02) / 0.4);
      const grain = sin(179 * a + sin(y * 33)) * cos(72 * y + 32 * a);
      const density =
        smooth((edge - y + 0.014 * grain + 0.044) / 0.137) *
        (1 - smooth((t - 1.36) / 0.27));
      const tone = complexion
        .clone()
        .lerp(
          stubble,
          density * (0.87 + 0.13 * smooth((-0.36 - y) / 0.36) + 0.014 * grain),
        );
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
      0.682 +
      0.073 * sin(2 * a) -
      0.54 * smooth((Math.abs(a) - 0.74) / 0.62) -
      0.735 * smooth((Math.abs(a) - 1.36) / 1.18);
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
        0.009 + (k % 3) * 0.005,
        k % 2 ? 0x302e33 : 0x141419,
      );
    }
  }
  wave(
    [
      [0.63, 0.88, 0.27],
      [0.38, 1.13, 0.38],
      [-0.12, 1.19, 0.4],
      [-0.56, 1.05, 0.36],
      [-0.85, 0.68, 0.22],
    ],
    0.187,
    hair,
  );
  wave(
    [
      [0.55, 0.9, 0.41],
      [0.29, 1.08, 0.59],
      [-0.07, 1.02, 0.66],
      [-0.52, 0.98, 0.57],
      [-0.82, 0.77, 0.39],
      [-0.84, 0.48, 0.24],
    ],
    0.161,
    0x23232a,
  );
  wave(
    [
      [0.47, 0.98, 0.49],
      [0.28, 0.93, 0.71],
      [-0.09, 0.82, 0.801],
      [-0.45, 0.754, 0.715],
      [-0.705, 0.64, 0.52],
      [-0.87, 0.72, 0.32],
    ],
    0.135,
    hair,
  );
  wave(
    [
      [0.41, 0.99, 0.49],
      [0.16, 0.824, 0.795],
      [-0.125, 0.717, 0.83],
      [-0.44, 0.67, 0.742],
      [-0.76, 0.538, 0.455],
    ],
    0.111,
    0x201e25,
  );
  wave(
    [
      [0.34, 1.03, 0.43],
      [0.558, 0.977, 0.542],
      [0.727, 0.77, 0.48],
      [0.839, 0.494, 0.185],
      [0.81, 0.22, 0.091],
    ],
    0.122,
    hair,
  );
  lock(
    [
      [0.23, 0.83, 0.76],
      [0.11, 0.686, 0.832],
      [-0.087, 0.554, 0.85],
      [-0.22, 0.58, 0.803],
    ],
    0.039,
    hair,
  );
  wave(
    [
      [0.38, 0.946, 0.49],
      [0.16, 1.19, 0.384],
      [-0.14, 1.292, 0.308],
      [-0.48, 1.134, 0.24],
      [-0.746, 0.851, 0.034],
    ],
    0.101,
    0x1c1d24,
  );
  wave(
    [
      [-0.071, 1.03, 0.67],
      [-0.346, 0.867, 0.78],
      [-0.577, 0.8, 0.655],
      [-0.793, 0.69, 0.444],
      [-0.904, 0.775, 0.216],
    ],
    0.092,
    0x202028,
  );
  const features = [];
  for (const s of [-1, 1]) {
    oval(head, skin, 0.844 * s, -0.072, 0.004, 0.133, 0.228, 0.107);
    oval(head, 0xbc7252, 0.865 * s, -0.048, 0.09, 0.068, 0.141, 0.031);
    const eye = group(head, 0.335 * s, 0.074, 0.774);
    eye.rotation.y = s * 0.405;
    // Almond lids hug the eye socket and blink with the iris.
    function lid(x, top) {
      const h = 1 - x * x;
      return [
        0.195 * x,
        0.009 * s * x + (top ? 0.072 : -0.053) * h,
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
    oval(iris, 0x422619, 0, 0, 0, 0.068, 0.06, 0.009);
    oval(iris, 0x171416, 0, 0, 0.009, 0.045, 0.046, 0.008);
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
        [0.342 * s, -0.506, 0.779],
        [0.41 * s, -0.652, 0.672],
      ],
      0.052,
      0x282122,
    );
  }
  const mouth = group(head, 0, -0.484, 0.858);
  function smile(color, w, top, bottom, z) {
    surface(
      mouth,
      color,
      (u, v) => {
        const x = 2 * u - 1;
        return [
          w * x,
          0.044 * x * x + between(top, bottom, v) * (1 - x * x),
          z - 0.055 * x * x + 0.006 * sin(PI * v),
        ];
      },
      40,
      8,
    );
  }
  smile(0xb76354, 0.327, 0.058, -0.098, 0.003);
  smile(0x512523, 0.316, 0.043, -0.065, 0.012);
  smile(0xfff8ec, 0.286, 0.036, -0.031, 0.021);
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
      fingers.forEach(({ base, tip, j }) => {
        const folded = j === 0 ? 0 : point;
        base.rotation.z =
          -s * (j - 1.45) * (0.095 + 0.132 * dribble) * (1 - point);
        base.rotation.x = 0.12 + folded * 1.23 + 0.24 * dribble;
        tip.rotation.x = 0.23 + 0.74 * folded + 0.18 * dribble;
      });
    };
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
  function pose(t) {
    const cycle = t % 12;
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
      arm(hand, spin * weight, { dribble: dribble * weight, weight });
    });
    const talking = guide.classList.contains("talking"),
      jaw = talking
        ? parseFloat(guide.style.getPropertyValue("--jaw")) || 0.24
        : 0.4;
    const glance = talking ? 0.06 : 0.88 * arc + 0.4 * bounce;
    body.position.y = 0.035 * sin(t * 2.3) - 0.052 * bounce;
    head.rotation.set(
      0.014 + 0.08 * glance + (talking ? 0.045 * sin(5 * t) : 0),
      x * glance * 0.102,
      0.02 * sin(1.7 * t),
    );
    mouth.scale.y = 0.35 + jaw * 1.18;
    mouth.scale.x = 1.06 - 0.16 * jaw;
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
  function rotate(dx, dy) {
    const delta = new T.Quaternion().setFromEuler(
      new T.Euler(dy * 0.012, dx * 0.012, 0),
    );
    rig.quaternion.premultiply(delta).normalize();
    dirty = true;
  }
  const reset = () => {
    rig.quaternion.identity();
    dirty = true;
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
    rotate(dx, dy);
    drag = [e.clientX, e.clientY];
  }
  function key(e) {
    const delta = {
      ArrowLeft: [-15, 0],
      ArrowRight: [15, 0],
      ArrowDown: [0, 15],
      ArrowUp: [0, -15],
    }[e.key];
    if (delta) {
      e.preventDefault();
      rotate(...delta);
    } else if (e.key === "Home") {
      e.preventDefault();
      reset();
    }
  }
  let firstFrame = true;
  function paint(now) {
    frame = requestAnimationFrame(paint);
    if (!visible || (!dirty && (reduce.matches || now - last < 32))) return;
    if (!firstFrame && !reduce.matches)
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
  const resize = new ResizeObserver(() => {
    const w = Math.max(1, canvas.clientWidth);
    renderer.setSize(
      Math.min(1100, w * Math.min(devicePixelRatio, 2)),
      (Math.min(1100, w * Math.min(devicePixelRatio, 2)) * 5.6) / 6.9,
      false,
    );
    dirty = true;
  });
  resize.observe(canvas);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    dirty = true;
  });
  io.observe(canvas);
  frame = requestAnimationFrame(paint);
  return {
    reset,
    key,
    dispose() {
      cancelAnimationFrame(frame);
      resize.disconnect();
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
