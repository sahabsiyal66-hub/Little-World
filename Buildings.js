
/* LITTLE WORLD ❤️
   STAGE 1 — REALISTIC CITY BUILDINGS
   Compatible with Three.js r128
*/

(function () {
"use strict";

const T = window.THREE;

if (!T) {
  console.error("Buildings.js: Three.js not loaded");
  return;
}

window.LittleWorld = window.LittleWorld || {};

const buildings = new T.Group();
buildings.name = "LittleWorld_Buildings";

const materials = {
  concrete: new T.MeshStandardMaterial({
    color: 0xc8bca9,
    roughness: 0.9
  }),

  cream: new T.MeshStandardMaterial({
    color: 0xd8cbb8,
    roughness: 0.9
  }),

  grey: new T.MeshStandardMaterial({
    color: 0xaeb9bc,
    roughness: 0.9
  }),

  brick: new T.MeshStandardMaterial({
    color: 0xa87961,
    roughness: 1
  }),

  roof: new T.MeshStandardMaterial({
    color: 0x55565a,
    roughness: 0.95
  }),

  glass: new T.MeshStandardMaterial({
    color: 0x789eaf,
    metalness: 0.25,
    roughness: 0.25
  }),

  darkGlass: new T.MeshStandardMaterial({
    color: 0x253c4b,
    metalness: 0.2,
    roughness: 0.3
  }),

  frame: new T.MeshStandardMaterial({
    color: 0xe2d7c5,
    roughness: 0.8
  }),

  metal: new T.MeshStandardMaterial({
    color: 0x454d52,
    metalness: 0.55,
    roughness: 0.4
  })
};

function addBox(group, w, h, d, x, y, z, material) {
  const mesh = new T.Mesh(
    new T.BoxGeometry(w, h, d),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  group.add(mesh);
  return mesh;
}

/* WINDOW ON FRONT WALL */

function frontWindow(group, x, y, z, w, h) {
  addBox(
    group, w, h, 0.13,
    x, y, z,
    materials.glass
  );

  addBox(
    group, w + 0.22, 0.12, 0.18,
    x, y + h / 2, z + 0.04,
    materials.frame
  );

  addBox(
    group, w + 0.22, 0.12, 0.18,
    x, y - h / 2, z + 0.04,
    materials.frame
  );

  addBox(
    group, 0.12, h + 0.2, 0.18,
    x - w / 2, y, z + 0.04,
    materials.frame
  );

  addBox(
    group, 0.12, h + 0.2, 0.18,
    x + w / 2, y, z + 0.04,
    materials.frame
  );

  addBox(
    group, 0.07, h, 0.20,
    x, y, z + 0.07,
    materials.metal
  );
}

/* SIDE WALL WINDOW */

function sideWindow(group, x, y, z, w, h) {
  addBox(
    group, 0.13, h, w,
    x, y, z,
    materials.glass
  );

  addBox(
    group, 0.18, h + 0.2, 0.12,
    x + 0.04, y, z - w / 2,
    materials.frame
  );

  addBox(
    group, 0.18, h + 0.2, 0.12,
    x + 0.04, y, z + w / 2,
    materials.frame
  );

  addBox(
    group, 0.18, 0.12, w + 0.2,
    x + 0.04, y + h / 2, z,
    materials.frame
  );

  addBox(
    group, 0.18, 0.12, w + 0.2,
    x + 0.04, y - h / 2, z,
    materials.frame
  );
}

/* BUILDING CREATOR */

function createBuilding(options) {
  const o = options || {};

  const width = o.width || 14;
  const depth = o.depth || 14;
  const height = o.height || 20;

  const x = o.x || 0;
  const z = o.z || 0;

  const wallMaterial = o.material || materials.concrete;

  const group = new T.Group();
  group.name = o.name || "City_Building";
  group.position.set(x, 0, z);

  /* Main structure */
  addBox(
    group,
    width,
    height,
    depth,
    0,
    height / 2,
    0,
    wallMaterial
  );

  /* Roof */
  addBox(
    group,
    width + 0.5,
    0.55,
    depth + 0.5,
    0,
    height + 0.25,
    0,
    materials.roof
  );

  /* Roof room */
  addBox(
    group,
    width * 0.28,
    1.2,
    depth * 0.25,
    -width * 0.2,
    height + 1.1,
    0,
    materials.concrete
  );

  /* Front windows */
  const floors = Math.max(1, Math.floor(height / 4));
  const columns = Math.max(2, Math.floor(width / 3.2));

  const windowWidth = Math.min(1.8, width / (columns + 1));
  const windowHeight = 1.65;

  for (let floor = 0; floor < floors; floor++) {
    const y = 2.5 + floor * 3.5;

    if (y + windowHeight / 2 > height - 0.5) {
      continue;
    }

    for (let col = 0; col < columns; col++) {
      const wx =
        -width / 2 +
        (col + 1) * width / (columns + 1);

      frontWindow(
        group,
        wx,
        y,
        depth / 2 + 0.09,
        windowWidth,
        windowHeight
      );

      frontWindow(
        group,
        wx,
        y,
        -depth / 2 - 0.09,
        windowWidth,
        windowHeight
      );
    }
  }

  /* Side windows */
  const sideColumns = Math.max(2, Math.floor(depth / 4));

  for (let floor = 0; floor < floors; floor++) {
    const y = 2.5 + floor * 3.5;

    if (y + windowHeight / 2 > height - 0.5) {
      continue;
    }

    for (let col = 0; col < sideColumns; col++) {
      const wz =
        -depth / 2 +
        (col + 1) * depth / (sideColumns + 1);

      sideWindow(
        group,
        width / 2 + 0.09,
        y,
        wz,
        1.5,
        windowHeight
      );

      sideWindow(
        group,
        -width / 2 - 0.09,
        y,
        wz,
        1.5,
        windowHeight
      );
    }
  }

  /* Entrance */
  addBox(
    group,
    1.8,
    2.7,
    0.18,
    0,
    1.35,
    depth / 2 + 0.12,
    materials.darkGlass
  );

  /* Entrance canopy */
  addBox(
    group,
    3.2,
    0.22,
    1.1,
    0,
    3,
    depth / 2 + 0.55,
    materials.roof
  );

  /* Base trim */
  addBox(
    group,
    width + 0.15,
    0.3,
    depth + 0.15,
    0,
    0.18,
    0,
    materials.frame
  );

  buildings.add(group);
  return group;
}

/* SHOP CREATOR */

function createShop(options) {
  const o = options || {};

  const x = o.x || 0;
  const z = o.z || 0;

  const group = new T.Group();
  group.name = o.name || "City_Shop";
  group.position.set(x, 0, z);

  const wall = o.material || materials.cream;

  addBox(group, 16, 7, 10, 0, 3.5, 0, wall);
  addBox(group, 16.5, 0.6, 10.5, 0, 7.3, 0, materials.roof);

  /* Shop sign */
  addBox(
    group,
    13,
    1.25,
    0.2,
    0,
    6.15,
    5.12,
    materials.brick
  );

  /* Shop windows */
  addBox(
    group,
    5,
    3.5,
    0.16,
    -3.7,
    2.2,
    5.08,
    materials.glass
  );

  addBox(
    group,
    5,
    3.5,
    0.16,
    3.7,
    2.2,
    5.08,
    materials.glass
  );

  /* Entrance */
  addBox(
    group,
    2,
    3.5,
    0.18,
    0,
    2.2,
    5.1,
    materials.darkGlass
  );

  /* Front step */
  addBox(
    group,
    16.8,
    0.3,
    1.2,
    0,
    0.15,
    5.5,
    materials.frame
  );

  buildings.add(group);
  return group;
}

/* CITY BUILDING PLACEMENT */

const cityBuildings = [
  {x:-36,z:-36,w:12,d:14,h:24,c:0xc9bca9},
  {x:-24,z:-36,w:11,d:14,h:32,c:0xb7c1c3},
  {x:24,z:-36,w:12,d:14,h:27,c:0xd4c6ad},
  {x:36,z:-36,w:11,d:14,h:40,c:0xaaaeb0},

  {x:-36,z:36,w:12,d:14,h:30,c:0xc7b8a8},
  {x:-24,z:36,w:11,d:14,h:22,c:0xb4b9ad},
  {x:24,z:36,w:12,d:14,h:36,c:0xd5d0c2},
  {x:36,z:36,w:11,d:14,h:26,c:0x9daeb5},

  {x:-96,z:-36,w:18,d:16,h:38,c:0xc9bca9},
  {x:96,z:-36,w:18,d:16,h:46,c:0xb7c1c3},
  {x:-96,z:36,w:18,d:16,h:34,c:0xd4c6ad},
  {x:96,z:36,w:18,d:16,h:42,c:0xaaaeb0},

  {x:-36,z:-96,w:16,d:18,h:30,c:0xc7b8a8},
  {x:36,z:-96,w:16,d:18,h:44,c:0xb4b9ad},
  {x:-36,z:96,w:16,d:18,h:36,c:0xd5d0c2},
  {x:36,z:96,w:16,d:18,h:28,c:0x9daeb5}
];

cityBuildings.forEach(function(b, index) {
  createBuilding({
    x:b.x,
    z:b.z,
    width:b.w,
    depth:b.d,
    height:b.h,
    material:new T.MeshStandardMaterial({
      color:b.c,
      roughness:0.88
    }),
    name:"City_Building_"+(index+1)
  });
});

/* FOUR CITY SHOPS */

createShop({x:-25,z:-17,name:"Shop_1"});
createShop({x:25,z:-17,name:"Shop_2"});
createShop({x:-25,z:17,name:"Shop_3"});
createShop({x:25,z:17,name:"Shop_4"});

/* CONNECT TO MAIN WORLD */

window.LittleWorld.buildings = buildings;

window.LittleWorld.addBuildings = function(scene) {
  if (!scene || !scene.isScene) {
    console.error("Buildings.js: Valid Three.js scene required");
    return false;
  }

  if (buildings.parent !== scene) {
    scene.add(buildings);
  }

  return true;
};

window.LittleWorld.createBuilding = createBuilding;
window.LittleWorld.createShop = createShop;

console.log("Little World Buildings loaded successfully");

})();
