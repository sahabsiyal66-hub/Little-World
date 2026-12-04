
/* LITTLE WORLD ❤️
   STAGE 1 — REALISTIC CITY ROADS
*/

(function () {
"use strict";

const T = window.THREE;

if (!T) {
  console.error("Three.js not loaded");
  return;
}

window.LittleWorld = window.LittleWorld || {};

const roads = new T.Group();
roads.name = "LittleWorld_Roads";

const asphalt = new T.MeshStandardMaterial({
  color: 0x292d32,
  roughness: 0.96,
  metalness: 0.02
});

const sidewalk = new T.MeshStandardMaterial({
  color: 0xaaa99f,
  roughness: 1
});

const curb = new T.MeshStandardMaterial({
  color: 0xd0cec2,
  roughness: 1
});

const white = new T.MeshStandardMaterial({
  color: 0xf3f0e5,
  roughness: 1
});

const yellow = new T.MeshStandardMaterial({
  color: 0xe7c65d,
  roughness: 1
});

function makeBox(w, h, d, x, y, z, material) {
  const mesh = new T.Mesh(
    new T.BoxGeometry(w, h, d),
    material
  );

  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  mesh.castShadow = false;

  roads.add(mesh);
  return mesh;
}

/* LONG STRAIGHT ROAD */

function horizontalRoad(z, length) {
  makeBox(length, 0.16, 14, 0, -0.25, z, asphalt);

  makeBox(length, 0.22, 2.2, 0, -0.18, z - 8.1, sidewalk);
  makeBox(length, 0.22, 2.2, 0, -0.18, z + 8.1, sidewalk);

  makeBox(length, 0.18, 0.25, 0, -0.13, z - 6.9, curb);
  makeBox(length, 0.18, 0.25, 0, -0.13, z + 6.9, curb);

  for (let x = -length / 2 + 6; x < length / 2; x += 12) {
    makeBox(5.5, 0.025, 0.16, x, -0.155, z, yellow);
  }
}

function verticalRoad(x, length) {
  makeBox(14, 0.16, length, x, -0.25, 0, asphalt);

  makeBox(2.2, 0.22, length, x - 8.1, -0.18, 0, sidewalk);
  makeBox(2.2, 0.22, length, x + 8.1, -0.18, 0, sidewalk);

  makeBox(0.25, 0.18, length, x - 6.9, -0.13, 0, curb);
  makeBox(0.25, 0.18, length, x + 6.9, -0.13, 0, curb);

  for (let z = -length / 2 + 6; z < length / 2; z += 12) {
    makeBox(0.16, 0.025, 5.5, x, -0.155, z, yellow);
  }
}

/* ROAD INTERSECTIONS */

function crosswalk(x, z, vertical) {
  for (let i = -4; i <= 4; i++) {
    if (vertical) {
      makeBox(0.75, 0.035, 1.5,
        x + i * 1.05, -0.14, z, white);
    } else {
      makeBox(1.5, 0.035, 0.75,
        x, -0.14, z + i * 1.05, white);
    }
  }
}

/* BUILD CITY ROAD GRID */

const roadPositions = [-60, 0, 60];

roadPositions.forEach(z => horizontalRoad(z, 360));
roadPositions.forEach(x => verticalRoad(x, 360));

roadPositions.forEach(x => {
  roadPositions.forEach(z => {
    crosswalk(x - 8.5, z, true);
    crosswalk(x + 8.5, z, true);
    crosswalk(x, z - 8.5, false);
    crosswalk(x, z + 8.5, false);
  });
});

/* ADD ROADS TO MAIN WORLD */

window.LittleWorld.roads = roads;
window.LittleWorld.addRoads = function (scene) {
  if (!scene || !scene.isScene) {
    console.error("Valid Three.js scene required");
    return false;
  }

  if (roads.parent !== scene) {
    scene.add(roads);
  }

  return true;
};

console.log("Little World Roads loaded successfully");

})();
