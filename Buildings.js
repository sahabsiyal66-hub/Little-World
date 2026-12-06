
/* LITTLE WORLD ❤️
   BUILDINGS.JS — V11 COMPLETE CITY
   Three.js r128
   Mobile performance optimized
*/

(function () {
"use strict";

const T = window.THREE;
if (!T) {
  console.error("Buildings.js: Three.js not loaded");
  return;
}

const api = window.LittleWorld = window.LittleWorld || {};
const city = new T.Group();
city.name = "LittleWorld_City_Buildings";

const materials = {};
const geometries = {};

function mat(color, roughness = 0.85, metalness = 0) {
  const key = color + "_" + roughness + "_" + metalness;
  if (!materials[key]) {
    materials[key] = new T.MeshStandardMaterial({
      color, roughness, metalness
    });
  }
  return materials[key];
}

function geoBox(w, h, d) {
  const key = "b_" + w + "_" + h + "_" + d;
  if (!geometries[key]) {
    geometries[key] = new T.BoxGeometry(w, h, d);
  }
  return geometries[key];
}

function geoCylinder(r1, r2, h) {
  const key = "c_" + r1 + "_" + r2 + "_" + h;
  if (!geometries[key]) {
    geometries[key] = new T.CylinderGeometry(r1, r2, h, 8);
  }
  return geometries[key];
}

function box(parent, w, h, d, material, x, y, z) {
  const mesh = new T.Mesh(geoBox(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  parent.add(mesh);
  return mesh;
}

function cylinder(parent, r1, r2, h, material, x, y, z) {
  const mesh = new T.Mesh(
    geoCylinder(r1, r2, h), material
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  parent.add(mesh);
  return mesh;
}

function sign(parent, text, x, y, z, width, bg, fg) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;

  const ctx = canvas.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = "#d9bd79";
  ctx.lineWidth = 7;
  ctx.strokeRect(4, 4, 504, 120);

  ctx.fillStyle = fg;
  ctx.font = "bold 43px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  let label = String(text).toUpperCase();
  if (label.length > 20) {
    ctx.font = "bold 34px Arial";
  }

  ctx.fillText(label, 256, 65, 470);

  const texture = new T.CanvasTexture(canvas);
  texture.anisotropy = 1;
  texture.minFilter = T.LinearFilter;
  texture.magFilter = T.LinearFilter;

  const material = new T.MeshBasicMaterial({
    map: texture,
    side: T.DoubleSide
  });

  const board = new T.Mesh(
    new T.PlaneGeometry(width, width * 0.25),
    material
  );

  board.position.set(x, y, z);
  parent.add(board);
  return board;
}

function windowPanel(parent, x, y, z, w, h) {
  box(parent, w + 0.25, h + 0.25, 0.16,
    mat(0x333b43), x, y, z);

  box(parent, w, h, 0.10,
    mat(0x7fa4b4, 0.3, 0.15), x, y, z + 0.1);

  box(parent, 0.08, h, 0.12,
    mat(0xd5d1c7), x, y, z + 0.16);

  box(parent, w, 0.08, 0.12,
    mat(0xd5d1c7), x, y, z + 0.16);
}

function finish(group, x, z) {
  group.position.set(x, 0, z);
  city.add(group);
}

/* DIFFERENT RESIDENTIAL BUILDINGS */

function apartment(x, z, style) {
  const g = new T.Group();

  const colors = [
    0xb9a994, 0x9caeb2, 0xc1b7a8,
    0xaaa9a1, 0xb7a2a0, 0xa9b4a5
  ];

  const wall = mat(colors[style % colors.length]);
  const trim = mat([
    0x594d43, 0x344b5c, 0x6c5546,
    0x555d58, 0x60474a, 0x4c5949
  ][style % 6]);

  const floors = 4 + style % 4;
  const height = floors * 3.1;

  box(g, 15, height, 14, wall, 0, height / 2, 0);
  box(g, 15.7, 0.55, 14.7, trim, 0, height + 0.25, 0);

  for (let f = 0; f < floors; f++) {
    for (const px of [-5, 0, 5]) {
      windowPanel(g, px, 1.8 + f * 3.1, 7.08, 2.3, 1.8);
    }

    box(g, 15.2, 0.12, 0.18,
      trim, 0, f * 3.1 + 3, 7.15);
  }

  if (style % 2 === 0) {
    box(g, 17, 0.5, 15.5, trim, 0, height + 0.65, 0);
    box(g, 8, 1.4, 7, wall, 0, height + 1.5, -1);
  } else {
    box(g, 4, 2.5, 0.3, trim, 0, height + 1.4, 7.1);
  }

  sign(g, "RESIDENCE " + (style + 1),
    0, 3.3, 7.25, 8, "#263d53", "#ffffff");

  finish(g, x, z);
}

function house(x, z, style) {
  const g = new T.Group();

  const colors = [
    0xd2c3a7, 0xb6c1bd, 0xc9b2a0,
    0xb8b5a9, 0xc7c8bb, 0xb5a9a0
  ];

  const wall = mat(colors[style % 6]);
  const roof = mat([
    0x654a3d, 0x43515c, 0x76543e,
    0x55564b, 0x684b50, 0x4d594b
  ][style % 6]);

  box(g, 13, 6, 11, wall, 0, 3, 0);
  box(g, 14, 0.45, 12, roof, 0, 6.2, 0);

  box(g, 2.1, 4, 0.22, roof, 0, 2.1, 5.65);

  for (const px of [-4, 4]) {
    windowPanel(g, px, 3.5, 5.62, 2.4, 2);
  }

  box(g, 3.2, 3.8, 0.25,
    mat(0x47372e), 0, 1.9, 5.8);

  box(g, 5, 0.3, 2, roof, 0, 0.2, 6.2);

  if (style % 2 === 0) {
    box(g, 5, 3, 5, wall, 0, 7.5, -1);
    box(g, 5.5, 0.3, 5.5, roof, 0, 9.1, -1);
  } else {
    cylinder(g, 0.3, 0.3, 2.5, roof, 5, 7, 0);
  }

  sign(g, "HOME", 0, 5.2, 5.85, 4,
    "#354b3d", "#ffffff");

  finish(g, x, z);
}

/* COMMERCIAL SHOPS */

function shop(x, z, name, style) {
  const g = new T.Group();

  const colors = [
    0xb9b2a5, 0xb7c0c0, 0xc5b4a7,
    0xaeb9b2, 0xc0b8a8, 0xb9a9a8
  ];

  const wall = mat(colors[style % 6]);
  const awnings = [
    0x315c86, 0x9a493d, 0x3e806d,
    0x873f52, 0x4c638b, 0x9a7440
  ];

  box(g, 14, 8, 10, wall, 0, 4, 0);
  box(g, 14.5, 0.4, 10.5,
    mat(0x34383b), 0, 8.15, 0);

  box(g, 9, 3.5, 0.2,
    mat(0x30363c), -1.5, 2.2, 5.1);

  box(g, 8.7, 3.2, 0.12,
    mat(0x7897a5, 0.3), -1.5, 2.2, 5.23);

  box(g, 1.5, 3.4, 0.2,
    mat(0x30363c), 5, 1.9, 5.1);

  box(g, 1.25, 3.1, 0.1,
    mat(0x7897a5, 0.3), 5, 1.9, 5.22);

  box(g, 14.3, 0.35, 1.25,
    mat(awnings[style % 6]), 0, 4.2, 5.55);

  sign(g, name, 0, 6.7, 5.3, 13,
    ["#263d53", "#472c27", "#315d54",
     "#633c48", "#344c6a", "#4d4a35"][style % 6],
    "#ffffff");

  for (const px of [-4, 0, 4]) {
    windowPanel(g, px, 5.3, 5.1, 2.1, 1.2);
  }

  finish(g, x, z);
}

/* LANDMARKS */

function mall(x, z) {
  const g = new T.Group();

  box(g, 22, 12, 17, mat(0xb8b9b5), 0, 6, 0);
  box(g, 23, 0.5, 18, mat(0x303d49), 0, 12.2, 0);
  box(g, 20, 7, 0.2, mat(0x7095a6, 0.3), 0, 4.5, 8.6);

  for (const px of [-8, -4, 4, 8]) {
    box(g, 0.3, 7.5, 0.35, mat(0xe0d6c5),
      px, 4.5, 8.8);
  }

  sign(g, "GRAND CITY MALL", 0, 10.3, 8.9,
    18, "#263d53", "#ffffff");

  finish(g, x, z);
}

function hospital(x, z) {
  const g = new T.Group();

  box(g, 18, 13, 15, mat(0xd0d0c8), 0, 6.5, 0);
  box(g, 19, 0.5, 16, mat(0x52606a), 0, 13.2, 0);

  for (const px of [-6, 0, 6]) {
    windowPanel(g, px, 5, 7.62, 3, 3);
  }

  sign(g, "CITY HOSPITAL", 0, 11.2, 7.8,
    15, "#f3f3f3", "#b52e35");

  box(g, 3, 4, 0.2, mat(0xb9d9e6), 0, 2.5, 7.7);
  box(g, 2.8, 0.65, 0.25, mat(0xc83238), 0, 8.5, 7.9);
  box(g, 0.65, 2.8, 0.25, mat(0xc83238), 0, 8.5, 7.9);

  finish(g, x, z);
}

function school(x, z) {
  const g = new T.Group();

  box(g, 18, 8, 15, mat(0xc4b9a5), 0, 4, 0);
  box(g, 19, 0.5, 16, mat(0x914d40), 0, 8.2, 0);

  for (const px of [-5, 0, 5]) {
    windowPanel(g, px, 4, 7.62, 2.5, 2.5);
  }

  sign(g, "CITY SCHOOL", 0, 6.7, 7.8,
    15, "#24466a", "#ffffff");

  finish(g, x, z);
}

function fuelStation(x, z) {
  const g = new T.Group();

  box(g, 19, 0.7, 14, mat(0xb8b9b7), 0, 5.5, 0);
  box(g, 19.2, 0.35, 14.2, mat(0xc43c37), 0, 5.95, 0);

  sign(g, "FUEL STATION", 0, 7.2, 7.2,
    16, "#bd3434", "#ffffff");

  for (const px of [-7, 7]) {
    for (const pz of [-5, 5]) {
      box(g, 0.55, 5, 0.55, mat(0xffffff),
        px, 2.5, pz);
    }
  }

  for (const px of [-5, 0, 5]) {
    box(g, 1.5, 2.6, 1.1, mat(0xffffff),
      px, 1.4, 0);

    box(g, 1.2, 0.7, 0.15, mat(0x252d34),
      px, 2, 0.62);

    box(g, 0.2, 1.4, 0.2, mat(0x242424),
      px + 0.9, 1.5, 0.2);
  }

  finish(g, x, z);
}

function siyAlHouse(x, z) {
  const g = new T.Group();
  const cream = mat(0xc9bba5);
  const royal = mat(0x98723e, 0.4, 0.3);

  box(g, 22, 10, 17, cream, 0, 5, 0);
  box(g, 23, 0.55, 18, royal, 0, 10.2, 0);

  box(g, 6, 8, 13, mat(0xe5dfd0), -14, 4, 0);
  box(g, 6, 8, 13, mat(0xe5dfd0), 14, 4, 0);

  for (const px of [-8, -4, 4, 8]) {
    cylinder(g, 0.42, 0.55, 7, mat(0xe9e1d2),
      px, 3.5, 8.6);

    cylinder(g, 0.7, 0.7, 0.3, royal,
      px, 7.1, 8.6);
  }

  box(g, 4, 5, 0.3, royal, 0, 2.5, 8.8);
  box(g, 2, 4, 0.35, mat(0x302b28), 0, 2, 9);

  for (const px of [-7, 0, 7]) {
    windowPanel(g, px, 6, 8.65, 2.8, 2.5);
  }

  box(g, 8, 0.5, 5, royal, 0, 10.6, 0);
  cylinder(g, 1, 0.55, 2, royal, 0, 12, 0);

  sign(g, "SIYAL HOUSE", 0, 13.2, 9.1,
    17, "#33251b", "#ffe6a3");

  box(g, 25, 0.18, 5, mat(0x58734a),
    0, 0.05, 12);

  finish(g, x, z);
}

/* CITY BLOCK PLACEMENT
   Roads are at -60, 0, 60.
   Buildings are placed in the blocks between roads.
*/

function addBuildings(scene) {
  if (!scene || !scene.isScene) {
    console.error("Buildings.js: Valid scene required");
    return false;
  }

  if (city.parent === scene) return true;

  const centers = [-150, -90, -30, 30, 90, 150];
  let index = 0;

  centers.forEach(function (x) {
    centers.forEach(function (z) {
      const n = index++;

      // Main landmarks
      if (x === 30 && z === 30) {
        siyAlHouse(x, z);
        return;
      }

      if (x === -90 && z === 30) {
        mall(x, z);
        return;
      }

      if (x === 90 && z === -90) {
        hospital(x, z);
        return;
      }

      if (x === -150 && z === -90) {
        school(x, z);
        return;
      }

      if (x === 150 && z === 90) {
        fuelStation(x, z);
        return;
      }

      // Different shop and residential blocks
      if (n % 4 === 0) {
        const names = [
          "CITY MART", "FASHION HOUSE",
          "Siyal Store", "FOOD POINT",
          "ELECTRONICS", "BAKERS SHOP"
        ];

        shop(x, z, names[n % names.length], n % 6);
      } else if (n % 3 === 0) {
        house(x, z, n % 6);
      } else {
        apartment(x, z, n % 6);
      }
    });
  });

  scene.add(city);

  console.log("Little World Buildings V11 loaded ❤️");
  return true;
}

api.buildings = city;
api.addBuildings = addBuildings;

console.log("Little World Buildings V11 ready ❤️");

})();
   
