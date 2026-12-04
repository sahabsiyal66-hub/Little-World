
/* LITTLE WORLD ❤️
   STAGE 1 — GROUND, GRASS & PARK TERRAIN
   Three.js r128 compatible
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
ground.name = "LittleWorld_Ground";

/* NATURAL GROUND MATERIALS */

const grassMaterial = new T.MeshStandardMaterial({
  color: 0x477d35,
  roughness: 1,
  metalness: 0
});

const lightGrassMaterial = new T.MeshStandardMaterial({
  color: 0x639448,
  roughness: 1
});

const soilMaterial = new T.MeshStandardMaterial({
  color: 0x795638,
  roughness: 1
});

const pathMaterial = new T.MeshStandardMaterial({
  color: 0xb9aa8d,
  roughness: 1
});

/* GROUND PATCH CREATOR */

function makePatch(width, depth, material, x, z, y) {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(width, depth),
    material
  );

  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y === undefined ? -0.43 : y, z);
  mesh.receiveShadow = true;
  mesh.castShadow = false;

  ground.add(mesh);
  return mesh;
}

/* FOUR PARK AREAS */

const parkPositions = [
  [-90, -90],
  [90, -90],
  [-90, 90],
  [90, 90]
];

parkPositions.forEach(function (position, index) {
  const x = position[0];
  const z = position[1];

  // Main green park surface
  makePatch(23, 23, grassMaterial, x, z);

  // Natural grass sections
  makePatch(8, 7, lightGrassMaterial, x - 6, z - 6, -0.425);
  makePatch(7, 8, lightGrassMaterial, x + 6, z + 6, -0.425);

  // Cross-shaped walking paths
  makePatch(2.2, 23, pathMaterial, x, z, -0.415);
  makePatch(23, 2.2, pathMaterial, x, z, -0.414);

  // Soil garden beds
  makePatch(4, 2.5, soilMaterial, x - 7, z + 7, -0.405);
  makePatch(4, 2.5, soilMaterial, x + 7, z - 7, -0.405);
});

/* OUTER GREEN TERRAIN STRIPS */

makePatch(360, 9, grassMaterial, 0, -170);
makePatch(360, 9, grassMaterial, 0, 170);
makePatch(9, 360, grassMaterial, -170, 0);
makePatch(9, 360, grassMaterial, 170, 0);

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
  makePatch(p[2], p[3], lightGrassMaterial, p[0], p[1], -0.425);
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

console.log("Little World Ground loaded successfully");

})();
 
