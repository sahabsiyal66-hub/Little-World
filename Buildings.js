
/* LITTLE WORLD ❤️
   BUILDINGS.JS — CITY BUILDINGS UPGRADE
   Three.js r128 compatible
*/

(function () {
"use strict";

const T = window.THREE;
if (!T) {
  console.error("Three.js not loaded");
  return;
}

const api = window.LittleWorld = window.LittleWorld || {};

const materials = {
  concrete: new T.MeshStandardMaterial({
    color: 0xc5b9a7, roughness: 0.92
  }),
  cream: new T.MeshStandardMaterial({
    color: 0xe4d7bd, roughness: 0.9
  }),
  white: new T.MeshStandardMaterial({
    color: 0xe9e7df, roughness: 0.85
  }),
  dark: new T.MeshStandardMaterial({
    color: 0x303b43, roughness: 0.55
  }),
  glass: new T.MeshStandardMaterial({
    color: 0x47788c,
    metalness: 0.55,
    roughness: 0.22,
    transparent: true,
    opacity: 0.88
  }),
  glassDark: new T.MeshStandardMaterial({
    color: 0x263f50,
    metalness: 0.4,
    roughness: 0.25
  }),
  metal: new T.MeshStandardMaterial({
    color: 0x626b70,
    metalness: 0.7,
    roughness: 0.4
  }),
  wood: new T.MeshStandardMaterial({
    color: 0x68452e, roughness: 0.8
  }),
  roof: new T.MeshStandardMaterial({
    color: 0x77736c, roughness: 1
  }),
  gold: new T.MeshStandardMaterial({
    color: 0xc49a52, metalness: 0.45, roughness: 0.5
  })
};

function box(group, w, h, d, mat, x, y, z) {
  const mesh = new T.Mesh(
    new T.BoxGeometry(w, h, d),
    mat
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function frontWindow(group, x, y, z, w, h, depth) {
  box(group, w + 0.28, h + 0.28, 0.16,
      materials.dark, x, y, z);

  box(group, w, h, 0.08,
      materials.glass, x, y, z + 0.10);

  box(group, 0.09, h, 0.10,
      materials.metal, x, y, z + 0.16);

  box(group, w, 0.07, 0.10,
      materials.metal, x, y, z + 0.16);

  box(group, w, 0.07, 0.10,
      materials.metal, x, y - h / 2, z + 0.16);
}

function sideWindow(group, x, y, z, w, h) {
  box(group, 0.16, h + 0.28, w + 0.28,
      materials.dark, x, y, z);

  box(group, 0.08, h, w,
      materials.glass, x + 0.10, y, z);

  box(group, 0.10, h, 0.08,
      materials.metal, x + 0.16, y, z);

  box(group, 0.10, 0.07, w,
      materials.metal, x + 0.16, y, z);
}

function balcony(group, x, y, z, width) {
  box(group, width + 0.8, 0.22, 1.1,
      materials.concrete, x, y, z + 0.65);

  box(group, width + 0.8, 0.10, 0.10,
      materials.metal, x, y + 0.72, z + 1.15);

  for (let i = 0; i <= 5; i++) {
    const px = x - width / 2 + i * width / 5;
    box(group, 0.055, 0.7, 0.055,
        materials.metal, px, y + 0.36, z + 1.15);
  }
}

function createBuilding(x, z, style, floors, shop) {
  const group = new T.Group();

  const width = style.width;
  const depth = style.depth;
  const floorH = 3.2;
  const height = floors * floorH;

  const wall = style.wall;
  const baseY = height / 2;

  box(group, width, height, depth,
      wall, 0, baseY, 0);

  // Ground-floor shopfront
  if (shop) {
    box(group, width + 0.15, 0.22, depth + 0.15,
        materials.dark, 0, 3.05, 0);

    box(group, width - 1.0, 2.2, 0.12,
        materials.glassDark, 0, 1.85, depth / 2 + 0.09);

    box(group, 1.15, 2.2, 0.18,
        materials.wood, -width / 2 + 0.85, 1.85,
        depth / 2 + 0.15);

    box(group, width + 0.5, 0.55, 0.35,
        style.sign, 0, 3.65, depth / 2 + 0.18);

    box(group, width + 0.3, 0.12, 0.65,
        materials.dark, 0, 3.28, depth / 2 + 0.28);
  } else {
    box(group, 1.4, 2.5, 0.18,
        materials.wood, 0, 1.3, depth / 2 + 0.12);

    box(group, 2.1, 0.18, 0.25,
        materials.gold, 0, 2.75, depth / 2 + 0.14);
  }

  // Upper-floor windows and balconies
  for (let f = 1; f < floors; f++) {
    const y = f * floorH + 1.45;

    for (let j = 0; j < 2; j++) {
      const wx = j === 0 ? -width * 0.25 : width * 0.25;

      frontWindow(
        group, wx, y, depth / 2 + 0.04,
        1.35, 1.75, depth
      );

      if (f % 2 === 0) {
        balcony(
          group, wx, y - 1.1,
          depth / 2 + 0.05, 1.45
        );
      }
    }

    // Side windows
    sideWindow(
      group,
      width / 2 + 0.04,
      y,
      -depth * 0.22,
      1.2,
      1.65
    );

    sideWindow(
      group,
      width / 2 + 0.04,
      y,
      depth * 0.22,
      1.2,
      1.65
    );
  }

  // Roof border and rooftop room
  box(group, width + 0.5, 0.35, depth + 0.5,
      materials.roof, 0, height + 0.15, 0);

  box(group, width * 0.35, 1.5, depth * 0.35,
      materials.concrete, 0, height + 1.0, 0);

  // Roof water tank
  box(group, 1.5, 1.4, 1.5,
      materials.dark, width * 0.28,
      height + 1.1, -depth * 0.25);

  // Front entrance steps
  if (shop) {
    box(group, 2.8, 0.18, 0.75,
        materials.concrete, 0, 0.09, depth / 2 + 0.55);
  }

  group.position.set(x, 0, z);
  return group;
}

function addBuildings(scene) {
  const city = new T.Group();

  const styles = [
    {
      width: 11, depth: 10,
      wall: materials.cream,
      sign: materials.gold
    },
    {
      width: 12, depth: 11,
      wall: materials.concrete,
      sign: materials.dark
    },
    {
      width: 10, depth: 10,
      wall: materials.white,
      sign: materials.gold
    },
    {
      width: 12, depth: 10,
      wall: materials.cream,
      sign: materials.dark
    }
  ];

  const positions = [
    [-42, -42], [-18, -42],
    [-42, -18], [-18, -18],
    [18, -42], [42, -42],
    [18, -18], [42, -18],
    [-42, 18], [-18, 18],
    [-42, 42], [-18, 42],
    [18, 18], [42, 18],
    [18, 42], [42, 42]
  ];

  positions.forEach(function (p, i) {
    const shop = i === 1 || i === 6 ||
                 i === 9 || i === 14;

    const style = styles[i % styles.length];
    const floors = shop ? 2 : 2 + (i % 3);

    const building = createBuilding(
      p[0], p[1], style, floors, shop
    );

    city.add(building);
  });

  scene.add(city);
  return city;
}

api.buildings = {
  addBuildings: addBuildings
};

})();
 
