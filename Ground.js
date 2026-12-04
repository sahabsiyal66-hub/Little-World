
/* LITTLE WORLD ❤️
   GROUND.JS — REALISTIC CITY PARKS V2
   Three.js r128 compatible
   Optimized for Android mobile
*/

(function () {
"use strict";

const T = window.THREE;

if (!T) {
  console.error("Ground.js: Three.js not loaded");
  return;
}

window.LittleWorld = window.LittleWorld || {};

const ground = new T.Group();
ground.name = "LittleWorld_RealisticGround";

/* MATERIALS */

const grass = new T.MeshStandardMaterial({
  color: 0x477d35, roughness: 1
});

const freshGrass = new T.MeshStandardMaterial({
  color: 0x64994a, roughness: 1
});

const darkGrass = new T.MeshStandardMaterial({
  color: 0x315d2b, roughness: 1
});

const soil = new T.MeshStandardMaterial({
  color: 0x795638, roughness: 1
});

const pathMat = new T.MeshStandardMaterial({
  color: 0xb9aa8d, roughness: 0.95
});

const stone = new T.MeshStandardMaterial({
  color: 0x77736b, roughness: 0.9
});

const wood = new T.MeshStandardMaterial({
  color: 0x684329, roughness: 0.85
});

const metal = new T.MeshStandardMaterial({
  color: 0x303b42, metalness: 0.65, roughness: 0.4
});

const leafMaterials = [
  new T.MeshStandardMaterial({ color: 0x285c2d, roughness: 1 }),
  new T.MeshStandardMaterial({ color: 0x397a37, roughness: 1 }),
  new T.MeshStandardMaterial({ color: 0x4b873c, roughness: 1 })
];

const flowerMaterials = [
  new T.MeshStandardMaterial({ color: 0xe84b72, roughness: 0.8 }),
  new T.MeshStandardMaterial({ color: 0xffd34e, roughness: 0.8 }),
  new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }),
  new T.MeshStandardMaterial({ color: 0xb66be0, roughness: 0.8 })
];

const waterMat = new T.MeshStandardMaterial({
  color: 0x55b9d0,
  roughness: 0.2,
  metalness: 0.25,
  transparent: true,
  opacity: 0.88
});

const lampGlow = new T.MeshStandardMaterial({
  color: 0xffe2a0,
  emissive: 0xffbd62,
  emissiveIntensity: 1.2
});

/* SHARED GEOMETRIES */

const boxGeo = new T.BoxGeometry(1, 1, 1);
const sphereGeo = new T.SphereGeometry(1, 10, 8);
const trunkGeo = new T.CylinderGeometry(0.18, 0.27, 3.2, 8);
const crownGeo = new T.SphereGeometry(1, 10, 8);
const flowerGeo = new T.SphereGeometry(0.16, 6, 5);
const lampPoleGeo = new T.CylinderGeometry(0.07, 0.11, 4.2, 7);
const lampHeadGeo = new T.SphereGeometry(0.22, 8, 6);

/* BASIC HELPERS */

function addMesh(geometry, material, x, y, z, sx, sy, sz, cast) {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx || 1, sy || 1, sz || 1);
  mesh.castShadow = cast !== false;
  mesh.receiveShadow = true;
  ground.add(mesh);
  return mesh;
}

function patch(width, depth, material, x, z, y) {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(width, depth),
    material
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y === undefined ? -0.43 : y, z);
  mesh.receiveShadow = true;
  ground.add(mesh);
  return mesh;
}

function box(x, y, z, sx, sy, sz, material) {
  return addMesh(
    boxGeo, material,
    x, y, z, sx, sy, sz
  );
}

/* REALISTIC PARK TREES */

function makeTree(x, z, scale, type) {
  const s = scale || 1;

  addMesh(
    trunkGeo, wood,
    x, -0.43 + 1.6 * s, z,
    s, s, s
  );

  if (type === "round") {
    addMesh(
      crownGeo, leafMaterials[0],
      x, -0.43 + 3.6 * s, z,
      1.7 * s, 1.45 * s, 1.7 * s
    );

    addMesh(
      crownGeo, leafMaterials[1],
      x - 0.75 * s, -0.43 + 3.2 * s, z + 0.35 * s,
      1.05 * s, 1.0 * s, 1.05 * s
    );

    addMesh(
      crownGeo, leafMaterials[2],
      x + 0.65 * s, -0.43 + 3.45 * s, z - 0.3 * s,
      1.0 * s, 1.0 * s, 1.0 * s
    );
  } else {
    for (let i = 0; i < 3; i++) {
      addMesh(
        new T.ConeGeometry(1.45 * s - i * 0.27 * s, 2.1 * s, 8),
        leafMaterials[i],
        x, -0.43 + (3.0 + i * 0.85) * s, z
      );
    }
  }
}

/* FLOWER GARDENS */

function makeFlowerBed(x, z, width, depth, seed) {
  patch(width, depth, soil, x, z, -0.405);

  // Stone border around flower bed
  box(x, -0.27, z - depth / 2, width, 0.22, 0.18, stone);
  box(x, -0.27, z + depth / 2, width, 0.22, 0.18, stone);
  box(x - width / 2, -0.27, z, 0.18, 0.22, depth, stone);
  box(x + width / 2, -0.27, z, 0.18, 0.22, depth, stone);

  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 3; j++) {
      const fx = x - width * 0.36 + i * width * 0.18;
      const fz = z - depth * 0.3 + j * depth * 0.3;

      const index = (i + j + seed) % flowerMaterials.length;

      addMesh(
        flowerGeo,
        flowerMaterials[index],
        fx, -0.16, fz,
        0.75, 0.75, 0.75
      );
    }
  }
}

/* PARK BENCHES */

function makeBench(x, z, rotation) {
  const group = new T.Group();
  group.position.set(x, -0.43, z);
  group.rotation.y = rotation || 0;

  const seat = new T.Mesh(boxGeo, wood);
  seat.position.set(0, 0.65, 0);
  seat.scale.set(1.9, 0.16, 0.65);
  group.add(seat);

  const back = new T.Mesh(boxGeo, wood);
  back.position.set(0, 1.15, -0.27);
  back.scale.set(1.9, 0.8, 0.14);
  group.add(back);

  for (let side of [-0.7, 0.7]) {
    const leg = new T.Mesh(boxGeo, metal);
    leg.position.set(side, 0.3, 0);
    leg.scale.set(0.12, 0.65, 0.48);
    group.add(leg);
  }

  group.traverse(function (obj) {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  ground.add(group);
}

/* PARK STREET LAMPS */

function makeLamp(x, z) {
  addMesh(
    lampPoleGeo, metal,
    x, -0.43 + 2.1, z,
    1, 1, 1
  );

  box(x + 0.35, 3.7 - 0.43, z, 0.75, 0.12, 0.12, metal);

  addMesh(
    lampHeadGeo, lampGlow,
    x + 0.7, 3.65 - 0.43, z,
    0.65, 0.55, 0.65,
    false
  );
}

/* CENTRAL DECORATIVE FOUNTAIN */

function makeFountain(x, z) {
  addMesh(
    new T.CylinderGeometry(2.0, 2.2, 0.45, 20),
    stone,
    x, -0.18, z
  );

  addMesh(
    new T.CylinderGeometry(1.75, 1.75, 0.12, 20),
    waterMat,
    x, 0.105, z,
    1, 1, 1,
    false
  );

  addMesh(
    new T.CylinderGeometry(0.38, 0.55, 0.75, 12),
    stone,
    x, 0.45, z
  );

  addMesh(
    new T.CylinderGeometry(0.15, 0.28, 0.45, 10),
    metal,
    x, 1.0, z
  );

  addMesh(
    sphereGeo,
    waterMat,
    x, 1.35, z,
    0.24, 0.38, 0.24,
    false
  );
}

/* COMPLETE PARK */

function makePark(cx, cz, parkIndex) {
  // Main lawn
  patch(25, 25, grass, cx, cz, -0.43);

  // Natural grass areas
  patch(8, 8, freshGrass, cx - 7, cz - 7, -0.425);
  patch(8, 8, freshGrass, cx + 7, cz + 7, -0.425);

  // Main cross walking paths
  patch(2.6, 25, pathMat, cx, cz, -0.405);
  patch(25, 2.6, pathMat, cx, cz, -0.404);

  // Decorative path edges
  box(cx - 1.45, -0.29, cz, 0.12, 0.16, 25, stone);
  box(cx + 1.45, -0.29, cz, 0.12, 0.16, 25, stone);
  box(cx, -0.29, cz - 1.45, 25, 0.16, 0.12, stone);
  box(cx, -0.29, cz + 1.45, 25, 0.16, 0.12, stone);

  // Four garden beds
  makeFlowerBed(cx - 6, cz - 6, 5.5, 3.4, parkIndex);
  makeFlowerBed(cx + 6, cz - 6, 5.5, 3.4, parkIndex + 1);
  makeFlowerBed(cx - 6, cz + 6, 5.5, 3.4, parkIndex + 2);
  makeFlowerBed(cx + 6, cz + 6, 5.5, 3.4, parkIndex + 3);

  // Central fountain
  makeFountain(cx, cz);

  // Trees around park corners
  makeTree(cx - 10, cz - 10, 1.0, "round");
  makeTree(cx + 10, cz - 10, 1.0, "round");
  makeTree(cx - 10, cz + 10, 1.0, "round");
  makeTree(cx + 10, cz + 10, 1.0, "round");

  // Extra decorative trees
  makeTree(cx - 10, cz, 0.8, "cone");
  makeTree(cx + 10, cz, 0.8, "cone");

  // Benches near walking paths
  makeBench(cx - 4.1, cz - 2.2, 0);
  makeBench(cx + 4.1, cz + 2.2, Math.PI);

  // Park lighting
  makeLamp(cx - 3.2, cz - 8.5);
  makeLamp(cx + 3.2, cz + 8.5);
  makeLamp(cx - 8.5, cz + 3.2);
  makeLamp(cx + 8.5, cz - 3.2);

  // Outer grass border
  patch(25, 0.45, darkGrass, cx, cz - 12.4, -0.415);
  patch(25, 0.45, darkGrass, cx, cz + 12.4, -0.415);
}

/* FOUR CITY PARKS */

const parkPositions = [
  [-90, -90],
  [90, -90],
  [-90, 90],
  [90, 90]
];

parkPositions.forEach(function (p, i) {
  makePark(p[0], p[1], i);
});

/* OUTER GREEN TERRAIN STRIPS */

patch(360, 9, grass, 0, -170);
patch(360, 9, grass, 0, 170);
patch(9, 360, grass, -170, 0);
patch(9, 360, grass, 170, 0);

/* SMALL NATURAL GRASS PATCHES */

const smallPatches = [
  [-125, -35, 10, 7],
  [125, 35, 10, 7],
  [-35, 125, 8, 10],
  [35, -125, 8, 10],
  [-145, 100, 9, 8],
  [145, -100, 9, 8]
];

smallPatches.forEach(function (p) {
  patch(p[2], p[3], freshGrass, p[0], p[1], -0.425);
});

/* EXPORT */

window.LittleWorld.ground = ground;

window.LittleWorld.addGround = function (scene) {
  if (!scene || !scene.isScene) {
    console.error("Ground.js: Valid Three.js scene required");
    return false;
  }

  if (ground.parent !== scene) {
    scene.add(ground);
  }

  return true;
};

console.log("Little World: Realistic Parks V2 loaded");

})();
   
