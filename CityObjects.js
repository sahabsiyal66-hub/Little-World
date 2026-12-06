
/* LITTLE WORLD ❤️
   CITY OBJECTS V13 — TREE LIGHTING & TEXTURE FIX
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

function material(color, roughness) {
  return new T.MeshStandardMaterial({
    color: color,
    roughness: roughness === undefined ? 0.9 : roughness,
    metalness: 0
  });
}

const loader = new T.TextureLoader();

/* TEXTURE QUALITY */

function prepareTexture(texture) {
  texture.wrapS = T.RepeatWrapping;
  texture.wrapT = T.RepeatWrapping;
  texture.encoding = T.sRGBEncoding;
  texture.generateMipmaps = true;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.magFilter = T.LinearFilter;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/* BARK */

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

/* NATURAL GREEN LEAVES — NIGHT VISIBILITY */

const leafMat = new T.MeshStandardMaterial({
  color: 0x397d32,
  roughness: 0.9,
  metalness: 0,
  emissive: 0x102b08,
  emissiveIntensity: 0.22
});

const lightLeafMat = new T.MeshStandardMaterial({
  color: 0x579b3d,
  roughness: 0.9,
  metalness: 0,
  emissive: 0x17380b,
  emissiveIntensity: 0.22
});

const freshLeafMat = new T.MeshStandardMaterial({
  color: 0x68a94a,
  roughness: 0.9,
  metalness: 0,
  emissive: 0x183b0b,
  emissiveIntensity: 0.22
});

const darkLeafMat = new T.MeshStandardMaterial({
  color: 0x285c27,
  roughness: 0.9,
  metalness: 0,
  emissive: 0x102b08,
  emissiveIntensity: 0.22
});

const leafMaterials = [
  leafMat,
  lightLeafMat,
  freshLeafMat,
  darkLeafMat
];

/* LOAD BARK TEXTURE */

loader.load(
  "./tree_bark_texture(1).jpg",
  function (texture) {
    const map = prepareTexture(texture);
    map.repeat.set(1.5, 2);

    [treeBarkMat, palmBarkMat, branchBarkMat].forEach(function (mat) {
      mat.map = map;
      mat.color.set(0xffffff);
      mat.needsUpdate = true;
    });
  },
  undefined,
  function () {
    console.error("Bark texture missing");
  }
);

/* LOAD LEAF TEXTURE */

loader.load(
  "./tree_leaves_texture(1).jpg",
  function (texture) {
    const map = prepareTexture(texture);
    map.repeat.set(1, 1);

    leafMaterials.forEach(function (mat) {
      mat.map = map;
      mat.needsUpdate = true;
    });
  },
  undefined,
  function () {
    console.error("Leaf texture missing");
  }
);

/* OTHER MATERIALS */

const metalMat = material(0x343b40);

const lampMat = new T.MeshStandardMaterial({
  color: 0xffe4a6,
  emissive: 0xffbd55,
  emissiveIntensity: 0.45
});

const tyreMat = material(0x17191c);

const glassMat = new T.MeshStandardMaterial({
  color: 0x9db9c7,
  metalness: 0.15,
  roughness: 0.3
});

/* BOX HELPER */

function addBox(parent, w, h, d, mat, x, y, z) {
  const mesh = new T.Mesh(
    new T.BoxGeometry(w, h, d),
    mat
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  parent.add(mesh);

  return mesh;
}

/* ROAD CLEARANCE */

const roadLines = [-60, 0, 60];
const ROAD_SAFE_DISTANCE = 11;

function safeTreeAxis(value) {
  let result = value;

  for (let i = 0; i < roadLines.length; i++) {
    const line = roadLines[i];
    const distance = result - line;

    if (Math.abs(distance) < ROAD_SAFE_DISTANCE) {
      result = line + (
        distance < 0
          ? -ROAD_SAFE_DISTANCE
          : ROAD_SAFE_DISTANCE
      );
    }
  }

  return result;
}

function safeTreePosition(x, z) {
  return {
    x: safeTreeAxis(x),
    z: safeTreeAxis(z)
  };
}

/* CITY TREE */

function createTree(x, z, scale) {
  const s = scale || 1;
  const tree = new T.Group();

  tree.name = "Natural_City_Tree";

  const trunk = new T.Mesh(
    new T.CylinderGeometry(
      0.18 * s,
      0.34 * s,
      4.7 * s,
      8,
      4
    ),
    treeBarkMat
  );

  trunk.position.y = 2.35 * s;
  tree.add(trunk);

  /* ROOTS */

  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3;

    const root = new T.Mesh(
      new T.CylinderGeometry(
        0.025 * s,
        0.12 * s,
        0.9 * s,
        5
      ),
      branchBarkMat
    );

    root.position.set(
      Math.cos(a) * 0.30 * s,
      0.18 * s,
      Math.sin(a) * 0.30 * s
    );

    root.rotation.z = Math.cos(a) * 0.55;
    root.rotation.x = -Math.sin(a) * 0.55;

    tree.add(root);
  }

  /* BRANCHES */

  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3;

    const branch = new T.Mesh(
      new T.CylinderGeometry(
        0.025 * s,
        0.09 * s,
        1.9 * s,
        5
      ),
      branchBarkMat
    );

    branch.position.set(
      Math.cos(a) * 0.72 * s,
      4.05 * s,
      Math.sin(a) * 0.72 * s
    );

    branch.rotation.z = -Math.cos(a) * 0.9;
    branch.rotation.x = Math.sin(a) * 0.9;

    tree.add(branch);
  }

  /* LEAF CROWN */

  const crownParts = [
    [0, 5.25, 0, 1.05, 0.95, 1.0, leafMat],
    [-0.9, 5.05, 0.15, 0.85, 0.78, 0.90, lightLeafMat],
    [0.9, 5.2, -0.2, 0.92, 0.82, 0.88, freshLeafMat],
    [0.15, 6.05, 0.15, 0.90, 0.82, 0.90, darkLeafMat],
    [-0.65, 5.85, 0.75, 0.82, 0.75, 0.78, freshLeafMat],
    [0.75, 5.65, -0.75, 0.85, 0.78, 0.82, lightLeafMat],
    [-1.15, 5.65, -0.45, 0.68, 0.70, 0.72, leafMat],
    [1.2, 5.75, 0.55, 0.72, 0.68, 0.74, darkLeafMat],
    [0.05, 4.9, 1.0, 0.72, 0.68, 0.76, lightLeafMat],
    [-0.2, 6.45, -0.55, 0.72, 0.65, 0.72, freshLeafMat],
    [0.55, 4.95, -1.05, 0.68, 0.65, 0.72, leafMat],
    [-0.85, 6.15, 0.35, 0.70, 0.68, 0.72, darkLeafMat],
    [0.85, 6.2, 0.65, 0.62, 0.60, 0.68, freshLeafMat],
    [-1.35, 5.1, 0.45, 0.55, 0.60, 0.60, lightLeafMat],
    [0.25, 5.55, -1.25, 0.60, 0.58, 0.62, leafMat]
  ];

  crownParts.filter(function (p, i) {
    return i % 2 === 0;
  }).forEach(function (p, i) {

    const crown = new T.Mesh(
      new T.SphereGeometry(1, 10, 8),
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
      (i % 3) * 0.12,
      i * 0.71,
      (i % 4) * 0.10
    );

    tree.add(crown);
  });

  const pos = safeTreePosition(x, z);
  tree.position.set(pos.x, -0.5, pos.z);

  cityObjects.add(tree);
  return tree;
}

/* PALM TREE */

function createPalm(x, z, scale) {
  const s = scale || 1;
  const palm = new T.Group();

  palm.name = "Natural_Palm_Tree";

  const trunk = new T.Mesh(
    new T.CylinderGeometry(
      0.20 * s,
      0.34 * s,
      8 * s,
      8,
      5
    ),
    palmBarkMat
  );

  trunk.position.y = 4 * s;
  palm.add(trunk);

  /* TRUNK RINGS */

  for (let i = 0; i < 6; i++) {
    const ring = new T.Mesh(
      new T.TorusGeometry(
        (0.23 - i * 0.003) * s,
        0.018 * s,
        4,
        8
      ),
      branchBarkMat
    );

    ring.rotation.x = Math.PI / 2;
    ring.position.y = (0.55 + i * 0.95) * s;

    palm.add(ring);
  }

  /* PALM FRONDS */

  for (let i = 0; i < 7; i++) {
    const angle = Math.PI * 2 * i / 7;
    const length = (5.0 + (i % 3) * 0.35) * s;

    const leaf = new T.Mesh(
      new T.ConeGeometry(0.32 * s, length, 6, 1),
      i % 3 === 0 ? freshLeafMat :
      i % 2 === 0 ? leafMat : lightLeafMat
    );

    leaf.position.set(
      Math.cos(angle) * 1.55 * s,
      7.7 * s,
      Math.sin(angle) * 1.55 * s
    );

    leaf.rotation.z = -Math.cos(angle) * 1.05;
    leaf.rotation.x = Math.sin(angle) * 1.05;
    leaf.rotation.y = angle + Math.PI / 2;

    palm.add(leaf);
  }

  const crown = new T.Mesh(
    new T.SphereGeometry(0.32 * s, 8, 6),
    darkLeafMat
  );

  crown.position.y = 8 * s;
  palm.add(crown);

  const pos = safeTreePosition(x, z);
  palm.position.set(pos.x, -0.5, pos.z);

  cityObjects.add(palm);
  return palm;
}

/* STREETLIGHT */

function createStreetLight(x, z) {
  const pole = new T.Group();
  pole.name = "Street_Light";

  const post = new T.Mesh(
    new T.CylinderGeometry(0.09, 0.14, 7, 6),
    metalMat
  );

  post.position.y = 3.5;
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
        new T.CylinderGeometry(0.42, 0.42, 0.22, 8),
        tyreMat
      );

      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wheelX, 0.48, wheelZ);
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

/* TRAFFIC SIGNAL */

function createTrafficLight(x, z, rotation, activeColor) {
  const signal = new T.Group();
  signal.name = "Traffic_Light";

  const pole = new T.Mesh(
    new T.CylinderGeometry(0.09, 0.13, 4.8, 6),
    signalPoleMat
  );

  pole.position.y = 1.9;
  signal.add(pole);

  const housing = new T.Mesh(
    new T.BoxGeometry(0.72, 1.75, 0.42),
    signalHousingMat
  );

  housing.position.y = 4.15;
  signal.add(housing);

  const lamps = [
    { y: 4.68, color: 0xff1717, active: "red" },
    { y: 4.15, color: 0xffc928, active: "yellow" },
    { y: 3.62, color: 0x19e65b, active: "green" }
  ];

  lamps.forEach(function (lamp) {
    const lens = new T.Mesh(
      new T.SphereGeometry(0.145, 8, 6),
      new T.MeshBasicMaterial({
        color: activeColor === lamp.active
          ? lamp.color
          : 0x303638
      })
    );

    lens.position.set(0, lamp.y, 0.235);
    signal.add(lens);
  });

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

/* CITY TREES — ORIGINAL POSITIONS */

[
  [-42, -28, 1.1],
  [-42, 45, 1.0],
  [42, -28, 1.1],
  [75, 35, 1.0],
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

/* PALM TREES — ORIGINAL POSITIONS */

[
  [-32, -22], [-20, 45],
  [32, -22], [75, 48],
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

/* PARK REMOVED — WILL BE ADDED LATER */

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

console.log("Little World CityObjects V13 Tree Lighting Fix loaded ❤️");

})();
   
