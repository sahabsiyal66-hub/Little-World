
/* LITTLE WORLD ❤️
   STAGE 1 — CITY OBJECTS V2
   TREES, PALMS, STREETLIGHTS, BENCHES,
   PARKED CARS AND 3D TRAFFIC LIGHTS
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

/* MATERIALS */

function material(color, roughness) {
  return new T.MeshStandardMaterial({
    color: color,
    roughness: roughness === undefined ? 0.9 : roughness,
    metalness: 0
  });
}

const trunkMat = material(0x765033);
const palmTrunkMat = material(0x92704a);
const leafMat = material(0x28723a);
const lightLeafMat = material(0x438b43);
const metalMat = material(0x343b40);

const lampMat = new T.MeshStandardMaterial({
  color: 0xffe4a6,
  emissive: 0xffbd55,
  emissiveIntensity: 0.55
});

const woodMat = material(0x805437);
const tyreMat = material(0x17191c);

const glassMat = new T.MeshStandardMaterial({
  color: 0x9db9c7,
  metalness: 0.15,
  roughness: 0.3
});

/* BASIC OBJECT HELPER */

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

/* NORMAL TREE */

function createTree(x, z, scale) {
  const s = scale || 1;
  const tree = new T.Group();
  tree.name = "City_Tree";

  const trunk = new T.Mesh(
    new T.CylinderGeometry(0.22 * s, 0.34 * s, 4.2 * s, 8),
    trunkMat
  );

  trunk.position.y = 2.1 * s;
  trunk.castShadow = true;
  tree.add(trunk);

  const crownPositions = [
    [0, 4.7, 0, 2.0],
    [-1.0, 4.3, 0.2, 1.45],
    [1.0, 4.4, -0.2, 1.5],
    [0, 5.6, 0, 1.4]
  ];

  crownPositions.forEach(function (p, i) {
    const crown = new T.Mesh(
      new T.SphereGeometry(p[3] * s, 10, 8),
      i % 2 === 0 ? leafMat : lightLeafMat
    );

    crown.position.set(
      p[0] * s,
      p[1] * s,
      p[2] * s
    );

    crown.scale.y = 0.9;
    crown.castShadow = true;
    tree.add(crown);
  });

  tree.position.set(x, -0.5, z);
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
      10
    ),
    palmTrunkMat
  );

  trunk.position.y = 4 * s;
  trunk.castShadow = true;
  palm.add(trunk);

  const leafGeometry = new T.ConeGeometry(
    0.65 * s,
    5.2 * s,
    5,
    1
  );

  const leafDirections = 9;

  for (let i = 0; i < leafDirections; i++) {
    const angle = (Math.PI * 2 * i) / leafDirections;

    const leaf = new T.Mesh(
      leafGeometry,
      i % 2 === 0 ? leafMat : lightLeafMat
    );

    leaf.position.set(
      Math.cos(angle) * 1.8 * s,
      8.2 * s,
      Math.sin(angle) * 1.8 * s
    );

    leaf.rotation.z = -Math.cos(angle) * 0.9;
    leaf.rotation.x = Math.sin(angle) * 0.9;
    leaf.rotation.y = angle;
    leaf.castShadow = true;

    palm.add(leaf);
  }

  palm.position.set(x, -0.5, z);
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

  addBox(
    pole, 1.4, 0.10, 0.10,
    metalMat, 0.65, 6.85, 0
  );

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

  addBox(
    bench, 2.2, 0.16, 0.65,
    woodMat, 0, 0.75, 0
  );

  addBox(
    bench, 2.2, 0.85, 0.13,
    woodMat, 0, 1.25, -0.28
  );

  [-0.8, 0.8].forEach(function (side) {
    addBox(
      bench, 0.12, 0.8, 0.12,
      metalMat, side, 0.38, 0
    );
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

  addBox(
    car, 4.2, 0.85, 2.0,
    bodyMat, 0, 0.95, 0
  );

  addBox(
    car, 2.25, 0.85, 1.65,
    bodyMat, -0.25, 1.72, 0
  );

  addBox(
    car, 0.08, 0.60, 1.42,
    glassMat, 0.92, 1.75, 0
  );

  addBox(
    car, 0.08, 0.60, 1.42,
    glassMat, -1.40, 1.75, 0
  );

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

  addBox(
    car, 0.12, 0.22, 0.42,
    headlightMat, 2.12, 1.0, -0.58
  );

  addBox(
    car, 0.12, 0.22, 0.42,
    headlightMat, 2.12, 1.0, 0.58
  );

  const tailMat = material(0xa51f1f);

  addBox(
    car, 0.12, 0.22, 0.42,
    tailMat, -2.12, 1.0, -0.58
  );

  addBox(
    car, 0.12, 0.22, 0.42,
    tailMat, -2.12, 1.0, 0.58
  );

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

/* 3D TRAFFIC SIGNAL */

function createTrafficLight(x, z, rotation, activeColor) {
  const signal = new T.Group();
  signal.name = "Traffic_Light";

  // Strong vertical pole
  const pole = new T.Mesh(
    new T.CylinderGeometry(0.09, 0.13, 4.8, 10),
    signalPoleMat
  );

  pole.position.y = 1.9;
  pole.castShadow = true;
  signal.add(pole);

  // Pole base
  const base = new T.Mesh(
    new T.CylinderGeometry(0.22, 0.25, 0.22, 12),
    signalPoleMat
  );

  base.position.y = 0.11;
  signal.add(base);

  // Signal housing
  addBox(
    signal, 0.78, 1.85, 0.48,
    signalHousingMat, 0, 4.15, 0
  );

  // Top cover
  addBox(
    signal, 0.9, 0.10, 0.58,
    signalPoleMat, 0, 5.12, 0
  );

  // Circular lenses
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
    const isActive = activeColor === lens.active;

    const rim = new T.Mesh(
      new T.CylinderGeometry(0.23, 0.23, 0.07, 20),
      signalPoleMat
    );

    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, lens.y, 0.28);
    signal.add(rim);

    const glass = new T.Mesh(
      new T.SphereGeometry(0.17, 16, 12),
      isActive ? lens.activeMat : lens.inactiveMat
    );

    glass.position.set(0, lens.y, 0.34);
    signal.add(glass);
  });

  // Sun visor above signal face
  addBox(
    signal, 0.82, 0.10, 0.24,
    signalHousingMat, 0, 5.00, 0.30
  );

  signal.position.set(x, -0.5, z);
  signal.rotation.y = rotation || 0;

  cityObjects.add(signal);
  return signal;
}

/* TRAFFIC LIGHT INTERSECTIONS
   Main city roads: -60, 0 and 60.
   Four signal poles at every intersection.
*/

const intersectionPositions = [-60, 0, 60];

intersectionPositions.forEach(function (x) {
  intersectionPositions.forEach(function (z) {

    // West approach
    createTrafficLight(
      x - 9.5, z - 9.5,
      Math.PI / 2,
      "red"
    );

    // North approach
    createTrafficLight(
      x + 9.5, z - 9.5,
      0,
      "green"
    );

    // East approach
    createTrafficLight(
      x + 9.5, z + 9.5,
      -Math.PI / 2,
      "red"
    );

    // South approach
    createTrafficLight(
      x - 9.5, z + 9.5,
      Math.PI,
      "green"
    );

  });
});

/* CITY TREE PLACEMENTS */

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
  [80, -120, 0.9]
].forEach(function (p) {
  createTree(p[0], p[1], p[2]);
});

/* PALM-LINED STREETS */

[
  [-32, -12], [-32, 12],
  [32, -12], [32, 12],
  [-92, -18], [-92, 18],
  [92, -18], [92, 18],
  [-18, 92], [18, 92],
  [-18, -92], [18, -92]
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

console.log("Little World CityObjects V2 with Traffic Lights loaded successfully");

})();
     
