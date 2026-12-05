
/* LITTLE WORLD ❤️
   STAGE 1 — CITY OBJECTS V6
   DARK NATURAL GREEN TREE FOLIAGE
   EXISTING BARK + LEAF TEXTURES
   ROAD-SAFE TREE PLACEMENT
   Three.js r128 compatible
*/

(function () {
"use strict";

const T = window.THREE;

if (!T) {
  console.error("CityObjects.js: Three.js not loaded");
  return;
}

window.LittleWorld = window.LittleWorld || {};

const cityObjects = new T.Group();
cityObjects.name = "LittleWorld_CityObjects";

/* MATERIAL HELPER */

function material(color, roughness) {
  return new T.MeshStandardMaterial({
    color: color,
    roughness: roughness === undefined ? 0.9 : roughness,
    metalness: 0
  });
}

const textureLoader = new T.TextureLoader();

function prepareTexture(texture) {
  texture.wrapS = T.RepeatWrapping;
  texture.wrapT = T.RepeatWrapping;
  texture.encoding = T.sRGBEncoding;
  texture.needsUpdate = true;
  return texture;
}

/* TREE BARK MATERIALS */

const treeBarkMat = new T.MeshStandardMaterial({
  color: 0xffffff,
  roughness: 1,
  metalness: 0
});

const palmBarkMat = new T.MeshStandardMaterial({
  color: 0xffffff,
  roughness: 1,
  metalness: 0
});

const branchBarkMat = new T.MeshStandardMaterial({
  color: 0xffffff,
  roughness: 1,
  metalness: 0
});

/* DARK NATURAL GREEN LEAF MATERIALS */

const leafMat = material(0x17401e, 1);
const lightLeafMat = material(0x285c28, 1);
const freshLeafMat = material(0x39743a, 1);
const darkLeafMat = material(0x102f19, 1);

const leafMaterials = [
  leafMat,
  lightLeafMat,
  freshLeafMat,
  darkLeafMat
];

/* LOAD EXISTING BARK TEXTURE */

textureLoader.load(
  "./tree_bark_texture(1).jpg",
  function (texture) {
    const map = prepareTexture(texture);
    map.repeat.set(1.5, 2);

    [treeBarkMat, palmBarkMat, branchBarkMat].forEach(function (mat) {
      mat.map = map;
      mat.color.set(0xffffff);
      mat.needsUpdate = true;
    });

    console.log("Tree bark texture loaded");
  },
  undefined,
  function () {
    console.error("Tree bark texture not found");
  }
);

/* LOAD EXISTING LEAF TEXTURE */

textureLoader.load(
  "./tree_leaves_texture(1).jpg",
  function (texture) {
    const map = prepareTexture(texture);
    map.repeat.set(2, 2);

    leafMaterials.forEach(function (mat) {
      mat.map = map;
      mat.needsUpdate = true;
    });

    console.log("Dark natural leaf texture loaded");
  },
  undefined,
  function () {
    console.error("Tree leaves texture not found");
  }
);

/* OTHER MATERIALS */

const metalMat = material(0x343b40);

const lampMat = new T.MeshStandardMaterial({
  color: 0xffe4a6,
  emissive: 0xffbd55,
  emissiveIntensity: 0.55
});

const woodMat = material(0x76583d);
const tyreMat = material(0x17191c);

const glassMat = new T.MeshStandardMaterial({
  color: 0x9db9c7,
  metalness: 0.15,
  roughness: 0.3
});

/* BASIC BOX */

function addBox(parent, w, h, d, mat, x, y, z) {
  const mesh = new T.Mesh(
    new T.BoxGeometry(w, h, d),
    mat
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);

  return mesh;
}

/* ROAD-SAFE TREE POSITION */

const roadLines = [-60, 0, 60];

function safeTreePosition(value) {
  let result = value;

  roadLines.forEach(function (line) {
    const distance = result - line;

    if (Math.abs(distance) < 13) {
      result = line + (distance < 0 ? -13 : 13);
    }
  });

  return result;
}

/* NATURAL CITY TREE */

function createTree(x, z, scale) {
  const s = scale || 1;
  const tree = new T.Group();
  tree.name = "City_Tree";

  /* MAIN TRUNK */

  const trunk = new T.Mesh(
    new T.CylinderGeometry(
      0.20 * s,
      0.38 * s,
      4.8 * s,
      12,
      5
    ),
    treeBarkMat
  );

  trunk.position.y = 2.4 * s;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  /* NATURAL ROOTS */

  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;

    const root = new T.Mesh(
      new T.CylinderGeometry(
        0.025 * s,
        0.13 * s,
        1.0 * s,
        7
      ),
      branchBarkMat
    );

    root.position.set(
      Math.cos(a) * 0.32 * s,
      0.18 * s,
      Math.sin(a) * 0.32 * s
    );

    root.rotation.z = Math.cos(a) * 0.55;
    root.rotation.x = -Math.sin(a) * 0.55;

    root.castShadow = true;
    tree.add(root);
  }

  /* MAIN BRANCHES */

  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;

    const branch = new T.Mesh(
      new T.CylinderGeometry(
        0.035 * s,
        0.12 * s,
        1.8 * s,
        7
      ),
      branchBarkMat
    );

    branch.position.set(
      Math.cos(a) * 0.65 * s,
      4.0 * s,
      Math.sin(a) * 0.65 * s
    );

    branch.rotation.z = -Math.cos(a) * 0.85;
    branch.rotation.x = Math.sin(a) * 0.85;

    branch.castShadow = true;
    tree.add(branch);
  }

  /* TEXTURED IRREGULAR FOLIAGE */

  const foliage = [
    [0, 5.4, 0, 1.25, 1.05, 1.15, leafMat],
    [-1.05, 5.0, 0.15, 1.05, 0.85, 0.95, lightLeafMat],
    [1.05, 5.15, -0.15, 1.1, 0.9, 1.0, freshLeafMat],
    [0.1, 6.25, 0.1, 1.05, 0.9, 1.0, darkLeafMat],
    [-0.65, 5.85, 0.85, 0.95, 0.8, 0.9, freshLeafMat],
    [0.75, 5.7, -0.85, 1.0, 0.85, 0.9, lightLeafMat],
    [-1.35, 5.85, -0.55, 0.75, 0.75, 0.8, leafMat],
    [1.4, 5.9, 0.55, 0.8, 0.75, 0.8, darkLeafMat],
    [0.1, 4.85, 1.0, 0.85, 0.75, 0.8, lightLeafMat],
    [-0.2, 6.55, -0.65, 0.8, 0.7, 0.8, freshLeafMat],
    [0.5, 4.95, -1.15, 0.75, 0.7, 0.8, leafMat],
    [-0.9, 6.25, 0.45, 0.8, 0.7, 0.8, darkLeafMat]
  ];

  foliage.forEach(function (p) {
    const crown = new T.Mesh(
      new T.IcosahedronGeometry(1, 2),
      p[6]
    );

    crown.position.set(
      p[0] * s,
      p[1] * s,
      p[2] * s
    );

    crown.scale.set(
      p[3] * s,
      p[4] * s,
      p[5] * s
    );

    crown.rotation.set(
      Math.random() * 0.3,
      Math.random() * 2,
      Math.random() * 0.3
    );

    crown.castShadow = true;
    crown.receiveShadow = true;
    tree.add(crown);
  });

  tree.position.set(
    safeTreePosition(x),
    -0.5,
    safeTreePosition(z)
  );

  cityObjects.add(tree);
  return tree;
}

/* PALM TREE */

function createPalm(x, z, scale) {
  const s = scale || 1;
  const palm = new T.Group();
  palm.name = "Palm_Tree";

  const trunk = new T.Mesh(
    new T.CylinderGeometry(
      0.22 * s,
      0.38 * s,
      8 * s,
      14,
      8
    ),
    palmBarkMat
  );

  trunk.position.y = 4 * s;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  palm.add(trunk);

  /* PALM TRUNK RINGS */

  for (let i = 0; i < 17; i++) {
    const ring = new T.Mesh(
      new T.TorusGeometry(
        (0.24 - i * 0.004) * s,
        0.025 * s,
        5,
        12
      ),
      branchBarkMat
    );

    ring.rotation.x = Math.PI / 2;
    ring.position.y = (0.5 + i * 0.43) * s;
    palm.add(ring);
  }

  /* PALM FRONDS */

  for (let i = 0; i < 12; i++) {
    const angle = Math.PI * 2 * i / 12;

    const leaf = new T.Mesh(
      new T.ConeGeometry(0.42 * s, 5.8 * s, 10, 3),
      i % 3 === 0 ? freshLeafMat :
      i % 2 === 0 ? leafMat : lightLeafMat
    );

    leaf.position.set(
      Math.cos(angle) * 1.65 * s,
      7.7 * s,
      Math.sin(angle) * 1.65 * s
    );

    leaf.rotation.z = -Math.cos(angle) * 1.05;
    leaf.rotation.x = Math.sin(angle) * 1.05;
    leaf.rotation.y = angle + Math.PI / 2;

    leaf.castShadow = true;
    palm.add(leaf);
  }

  const crown = new T.Mesh(
    new T.SphereGeometry(0.42 * s, 12, 10),
    freshLeafMat
  );

  crown.position.y = 8 * s;
  palm.add(crown);

  palm.position.set(
    safeTreePosition(x),
    -0.5,
    safeTreePosition(z)
  );

  cityObjects.add(palm);
  return palm;
}

/* STREETLIGHT */

function createStreetLight(x, z) {
  const pole = new T.Group();
  pole.name = "Street_Light";

  const post = new T.Mesh(
    new T.CylinderGeometry(0.09, 0.14, 7, 8),
    metalMat
  );

  post.position.y = 3.5;
  post.castShadow = true;
  pole.add(post);

  addBox(pole, 1.4, 0.10, 0.10,
    metalMat, 0.65, 6.85, 0);

  const head = new T.Mesh(
    new T.BoxGeometry(0.8, 0.18, 0.4),
    lampMat
  );

  head.position.set(1.2, 6.75, 0);
  pole.add(head);

  pole.position.set(x, -0.5, z);
  cityObjects.add(pole);

  return pole;
}

/* PARK BENCH */

function createBench(x, z, rotation) {
  const bench = new T.Group();
  bench.name = "Park_Bench";

  addBox(bench, 2.2, 0.16, 0.65,
    woodMat, 0, 0.75, 0);

  addBox(bench, 2.2, 0.85, 0.13,
    woodMat, 0, 1.25, -0.28);

  [-0.8, 0.8].forEach(function (side) {
    addBox(bench, 0.12, 0.8, 0.12,
      metalMat, side, 0.38, 0);
  });

  bench.position.set(x, -0.5, z);
  bench.rotation.y = rotation || 0;

  cityObjects.add(bench);
  return bench;
}

/* PARKED CAR */

function createCar(x, z, color, rotation) {
  const car = new T.Group();
  car.name = "Parked_Car";

  const bodyMat = material(color, 0.38);

  addBox(car, 4.2, 0.85, 2.0,
    bodyMat, 0, 0.95, 0);

  addBox(car, 2.25, 0.85, 1.65,
    bodyMat, -0.25, 1.72, 0);

  addBox(car, 0.08, 0.60, 1.42,
    glassMat, 0.92, 1.75, 0);

  addBox(car, 0.08, 0.60, 1.42,
    glassMat, -1.40, 1.75, 0);

  [-1.25, 1.25].forEach(function (wheelX) {
    [-1, 1].forEach(function (wheelZ) {
      const wheel = new T.Mesh(
        new T.CylinderGeometry(0.42, 0.42, 0.22, 12),
        tyreMat
      );

      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wheelX, 0.48, wheelZ);
      wheel.castShadow = true;
      car.add(wheel);
    });
  });

  const headlightMat = material(0xfff1c5);

  addBox(car, 0.12, 0.22, 0.42,
    headlightMat, 2.12, 1.0, -0.58);

  addBox(car, 0.12, 0.22, 0.42,
    headlightMat, 2.12, 1.0, 0.58);

  const tailMat = material(0xa51f1f);

  addBox(car, 0.12, 0.22, 0.42,
    tailMat, -2.12, 1.0, -0.58);

  addBox(car, 0.12, 0.22, 0.42,
    tailMat, -2.12, 1.0, 0.58);

  car.position.set(x, -0.5, z);
  car.rotation.y = rotation || 0;

  cityObjects.add(car);
  return car;
}

/* TRAFFIC LIGHT MATERIALS */

const signalHousingMat = material(0x20272b, 0.55);
const signalPoleMat = material(0x343b40, 0.7);

const redSignalMat = new T.MeshStandardMaterial({
  color: 0xff1717,
  emissive: 0x8b0000,
  emissiveIntensity: 0.8,
  roughness: 0.35
});

const yellowSignalMat = new T.MeshStandardMaterial({
  color: 0xffc928,
  emissive: 0x8b5700,
  emissiveIntensity: 0.55,
  roughness: 0.35
});

const greenSignalMat = new T.MeshStandardMaterial({
  color: 0x19e65b,
  emissive: 0x006b20,
  emissiveIntensity: 0.8,
  roughness: 0.35
});

const inactiveRedMat = material(0x501c1c, 0.4);
const inactiveYellowMat = material(0x59451a, 0.4);
const inactiveGreenMat = material(0x17452a, 0.4);

/* TRAFFIC SIGNAL */

function createTrafficLight(x, z, rotation, activeColor) {
  const signal = new T.Group();
  signal.name = "Traffic_Light";

  const pole = new T.Mesh(
    new T.CylinderGeometry(0.09, 0.13, 4.8, 10),
    signalPoleMat
  );

  pole.position.y = 1.9;
  pole.castShadow = true;
  signal.add(pole);

  const base = new T.Mesh(
    new T.CylinderGeometry(0.22, 0.25, 0.22, 12),
    signalPoleMat
  );

  base.position.y = 0.11;
  signal.add(base);

  addBox(signal, 0.78, 1.85, 0.48,
    signalHousingMat, 0, 4.15, 0);

  addBox(signal, 0.9, 0.10, 0.58,
    signalPoleMat, 0, 5.12, 0);

  const lensData = [
    {
      y: 4.72,
      active: "red",
      activeMat: redSignalMat,
      inactiveMat: inactiveRedMat
    },
    {
      y: 4.15,
      active: "yellow",
      activeMat: yellowSignalMat,
      inactiveMat: inactiveYellowMat
    },
    {
      y: 3.58,
      active: "green",
      activeMat: greenSignalMat,
      inactiveMat: inactiveGreenMat
    }
  ];

  lensData.forEach(function (lens) {
    const rim = new T.Mesh(
      new T.CylinderGeometry(0.23, 0.23, 0.07, 20),
      signalPoleMat
    );

    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, lens.y, 0.28);
    signal.add(rim);

    const glass = new T.Mesh(
      new T.SphereGeometry(0.17, 16, 12),
      activeColor === lens.active ?
        lens.activeMat : lens.inactiveMat
    );

    glass.position.set(0, lens.y, 0.34);
    signal.add(glass);
  });

  addBox(signal, 0.82, 0.10, 0.24,
    signalHousingMat, 0, 5.00, 0.30);

  signal.position.set(x, -0.5, z);
  signal.rotation.y = rotation || 0;

  cityObjects.add(signal);
  return signal;
}

/* TRAFFIC LIGHT INTERSECTIONS */

const intersectionPositions = [-60, 0, 60];

intersectionPositions.forEach(function (x) {
  intersectionPositions.forEach(function (z) {
    createTrafficLight(x - 9.5, z - 9.5, Math.PI / 2, "red");
    createTrafficLight(x + 9.5, z - 9.5, 0, "green");
    createTrafficLight(x + 9.5, z + 9.5, -Math.PI / 2, "red");
    createTrafficLight(x - 9.5, z + 9.5, Math.PI, "green");
  });
});

/* CITY TREES */

[
  [-42, -28, 1.1],
  [-42, 28, 1.0],
  [42, -28, 1.1],
  [42, 28, 1.0],
  [-105, -40, 1.2],
  [105, 40, 1.2],
  [-110, 100, 1.1],
  [110, -100, 1.1],
  [-80, 120, 0.9],
  [80, -120, 0.9],
  [-120, 30, 1.0],
  [120, -30, 1.0],
  [-30, 120, 1.0],
  [30, -120, 1.0]
].forEach(function (p) {
  createTree(p[0], p[1], p[2]);
});

/* PALM TREES */

[
  [-32, -22], [-32, 22],
  [32, -22], [32, 22],
  [-92, -22], [-92, 22],
  [92, -22], [92, 22],
  [-22, 92], [22, 92],
  [-22, -92], [22, -92]
].forEach(function (p, i) {
  createPalm(p[0], p[1], i % 3 === 0 ? 1.1 : 1);
});

/* STREETLIGHT PLACEMENTS */

[
  [-20, -9], [-20, 9],
  [20, -9], [20, 9],
  [-75, -9], [-75, 9],
  [75, -9], [75, 9],
  [-9, -75], [9, -75],
  [-9, 75], [9, 75]
].forEach(function (p) {
  createStreetLight(p[0], p[1]);
});

/* PARK BENCHES */

createBench(-90, -90, 0);
createBench(90, -90, Math.PI);
createBench(-90, 90, Math.PI / 2);
createBench(90, 90, -Math.PI / 2);

/* PARKED CARS */

createCar(-48, -8, 0x253e65, 0);
createCar(48, 8, 0x8c3030, Math.PI);
createCar(-8, 48, 0x777777, Math.PI / 2);
createCar(8, -48, 0xd1b16a, -Math.PI / 2);

/* EXPORT */

window.LittleWorld.cityObjects = cityObjects;

window.LittleWorld.addCityObjects = function (scene) {
  if (!scene || !scene.isScene) {
    console.error("CityObjects.js: Valid Three.js scene required");
    return false;
  }

  if (cityObjects.parent !== scene) {
    scene.add(cityObjects);
  }

  return true;
};

console.log("Little World CityObjects V6 loaded successfully");

})();
   
