
/* LITTLE WORLD ❤️
   BUILDINGS.JS — CITY BUILDINGS V6
   Three.js r128 compatible
   Clear roads, spaced buildings, visible landmarks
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
city.name = "LittleWorld_CityBuildings";

const mat = (color, roughness = 0.85, metalness = 0) =>
  new T.MeshStandardMaterial({ color, roughness, metalness });

const M = {
  cream: mat(0xe7dfcf),
  white: mat(0xf0eee8),
  grey: mat(0x777b80),
  dark: mat(0x30343a),
  glass: new T.MeshStandardMaterial({
    color: 0x6d9eae, roughness: 0.2, metalness: 0.35,
    transparent: true, opacity: 0.72
  }),
  blue: mat(0x477c9e),
  red: mat(0xa94b42),
  yellow: mat(0xd6ad58),
  green: mat(0x547b5b),
  gold: mat(0xc6a04c, 0.35, 0.65),
  stone: mat(0xb9b1a3),
  black: mat(0x202329)
};

function box(parent, w, h, d, material, x, y, z) {
  const mesh = new T.Mesh(
    new T.BoxGeometry(w, h, d),
    material
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function cylinder(parent, r1, r2, h, material, x, y, z) {
  const mesh = new T.Mesh(
    new T.CylinderGeometry(r1, r2, h, 12),
    material
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

function makeTextTexture(text, options = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");
  ctx.fillStyle = options.background || "#242a30";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = options.border || "#d6b45e";
  ctx.lineWidth = 12;
  ctx.strokeRect(8, 8, 1008, 240);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = options.color || "#ffffff";
  ctx.font = "bold 76px Arial";

  let label = text;
  if (label.length > 19) {
    ctx.font = "bold 54px Arial";
  }
  if (label.length > 25) {
    ctx.font = "bold 43px Arial";
  }

  ctx.fillText(label, 512, 128, 950);

  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

function sign(parent, text, x, y, z, width, options = {}) {
  box(parent, width + 0.5, 3.2, 0.45,
      M.dark, x, y, z);

  const board = new T.Mesh(
    new T.PlaneGeometry(width, 2.8),
    new T.MeshBasicMaterial({
      map: makeTextTexture(text, options)
    })
  );

  board.position.set(x, y, z + 0.24);
  parent.add(board);
}

function windowPanel(parent, x, y, z, w = 2.2, h = 2.5) {
  box(parent, w + 0.22, h + 0.22, 0.18,
      M.dark, x, y, z);

  box(parent, w, h, 0.12,
      M.glass, x, y, z + 0.12);

  box(parent, 0.09, h, 0.08,
      M.white, x, y, z + 0.2);

  box(parent, w, 0.09, 0.08,
      M.white, x, y, z + 0.2);
}

function addGenericBuilding(x, z, index) {
  const group = new T.Group();
  group.position.set(x, 0, z);

  const colors = [
    0xd7d0c3, 0xb9c1c5, 0xd4c2a9,
    0xaeb8b8, 0xe0d9cd, 0xb8a99a,
    0xc7c9c5, 0xd2d5d9
  ];

  const wall = mat(colors[index % colors.length]);
  const width = 10 + (index % 3);
  const depth = 10;
  const floors = 2 + (index % 5);
  const height = floors * 3.1;

  box(group, width, height, depth,
      wall, 0, height / 2, 0);

  box(group, width + 0.5, 0.35, depth + 0.5,
      M.stone, 0, height + 0.15, 0);

  for (let floor = 0; floor < floors; floor++) {
    const y = 1.7 + floor * 3.1;

    for (let col = 0; col < 3; col++) {
      const wx = -width / 2 + 2.1 + col * ((width - 3) / 2);
      windowPanel(group, wx, y, depth / 2 + 0.1, 1.55, 1.8);
    }

    if (floor > 0 && index % 2 === 0) {
      box(group, width + 0.5, 0.18, 1.0,
          M.stone, 0, floor * 3.1, depth / 2 + 0.35);
    }
  }

  box(group, 1.5, 2.6, 0.2,
      M.dark, 0, 1.3, depth / 2 + 0.12);

  city.add(group);
}

function addShop(x, z, name, style = 0) {
  const group = new T.Group();
  group.position.set(x, 0, z);

  const wallColors = [
    0xeee5d5, 0xd8dce0, 0xe7d6c7,
    0xcbd6d5, 0xe2e0d8, 0xd8c8b5
  ];

  const wall = mat(wallColors[style % wallColors.length]);
  const width = 14;
  const depth = 10;
  const height = 8;

  box(group, width, height, depth,
      wall, 0, height / 2, 0);

  box(group, width + 0.4, 0.35, depth + 0.4,
      M.dark, 0, height + 0.15, 0);

  // Large, readable shop sign
  const signColors = [
    "#263d53", "#472c27", "#315d54",
    "#633c48", "#344c6a", "#4d4a35"
  ];

  sign(group, name, 0, 6.7, depth / 2 + 0.25,
       13.3, {
         background: signColors[style % signColors.length],
         color: "#ffffff",
         border: "#e4c16c"
       });

  // Shopfront glass
  box(group, 8.8, 3.4, 0.18,
      M.dark, -1.7, 2.15, depth / 2 + 0.12);

  box(group, 8.45, 3.05, 0.12,
      M.glass, -1.7, 2.15, depth / 2 + 0.24);

  box(group, 1.6, 3.3, 0.22,
      M.dark, 4.9, 1.85, depth / 2 + 0.15);

  box(group, 1.35, 3.05, 0.12,
      M.glass, 4.9, 1.85, depth / 2 + 0.27);

  // Entrance step and awning
  box(group, 10.5, 0.25, 1.2,
      M.stone, -0.5, 0.15, depth / 2 + 0.7);

  const awningColor = [
    0x315c86, 0x9a493d, 0x3e806d,
    0x873f52, 0x4c638b, 0x9a7440
  ][style % 6];

  box(group, 14.2, 0.35, 1.3,
      mat(awningColor), 0, 4.2, depth / 2 + 0.65);

  // Upper windows
  windowPanel(group, -3.7, 5.1, depth / 2 + 0.1, 2.2, 1.3);
  windowPanel(group, 0, 5.1, depth / 2 + 0.1, 2.2, 1.3);
  windowPanel(group, 3.7, 5.1, depth / 2 + 0.1, 2.2, 1.3);

  city.add(group);
}

function addSiyalHouse(x, z) {
  const group = new T.Group();
  group.position.set(x, 0, z);

  const cream = mat(0xe8ddc7);
  const royal = mat(0x9c7a43, 0.35, 0.45);

  // Main royal mansion
  box(group, 18, 9, 14,
      cream, 0, 4.5, 0);

  box(group, 19, 0.5, 15,
      royal, 0, 9.1, 0);

  // Two side wings
  box(group, 5, 7, 12,
      M.white, -11.5, 3.5, 0);

  box(group, 5, 7, 12,
      M.white, 11.5, 3.5, 0);

  // Royal entrance
  box(group, 5, 6, 0.7,
      royal, 0, 3, 7.1);

  box(group, 2.3, 4.5, 0.8,
      M.dark, 0, 2.25, 7.55);

  // Grand columns
  for (const px of [-7, -3.5, 3.5, 7]) {
    cylinder(group, 0.48, 0.62, 6,
        M.white, px, 3, 7.35);

    cylinder(group, 0.75, 0.75, 0.35,
        royal, px, 6.1, 7.35);

    cylinder(group, 0.75, 0.75, 0.35,
        royal, px, 0.2, 7.35);
  }

  // Upper windows
  for (const px of [-6, 0, 6]) {
    windowPanel(group, px, 6.8, 7.12, 2.5, 2.4);
  }

  // Gold roof details
  box(group, 7, 0.45, 4,
      royal, 0, 9.7, 0);

  cylinder(group, 1.0, 0.5, 2.0,
      royal, 0, 11, 0);

  // Front sign — clearly visible from avenue
  sign(group, "SIYAL HOUSE", 0, 12.2, 7.6,
       16, {
         background: "#33251b",
         color: "#ffe6a3",
         border: "#d8b45e"
       });

  // Front garden and driveway
  box(group, 23, 0.18, 5,
      mat(0x58734a), 0, 0.05, 11.5);

  box(group, 7, 0.16, 12,
      mat(0xaaa69d), 0, 0.12, 16);

  // Gate pillars
  for (const px of [-11, 11]) {
    box(group, 1.4, 4.5, 1.4,
        royal, px, 2.25, 17);

    box(group, 2, 0.5, 2,
        M.white, px, 4.6, 17);
  }

  // Fountain
  cylinder(group, 2.2, 2.5, 0.5,
      M.stone, 0, 0.35, 12.5);

  cylinder(group, 0.55, 0.8, 1.2,
      royal, 0, 1.0, 12.5);

  city.add(group);
}

function addMall(x, z) {
  const group = new T.Group();
  group.position.set(x, 0, z);

  box(group, 20, 12, 15,
      mat(0xd7dfe0), 0, 6, 0);

  box(group, 20.5, 0.5, 15.5,
      M.dark, 0, 12.2, 0);

  box(group, 18, 7, 0.2,
      M.glass, 0, 4.5, 7.6);

  for (const px of [-7, -3.5, 3.5, 7]) {
    box(group, 0.25, 7.5, 0.3,
        M.white, px, 4.5, 7.8);
  }

  sign(group, "GRAND CITY MALL",
      0, 10.2, 7.9, 18, {
        background: "#263d53",
        color: "#ffffff"
      });

  city.add(group);
}

function addHospital(x, z) {
  const group = new T.Group();
  group.position.set(x, 0, z);

  box(group, 17, 13, 14,
      M.white, 0, 6.5, 0);

  box(group, 18, 0.5, 15,
      M.grey, 0, 13.2, 0);

  sign(group, "CITY HOSPITAL",
      0, 11.3, 7.2, 15, {
        background: "#f3f3f3",
        color: "#b52e35",
        border: "#b52e35"
      });

  box(group, 3, 4, 0.2,
      mat(0xb9d9e6), 0, 2.5, 7.2);

  // Red medical cross
  box(group, 2.8, 0.65, 0.25,
      mat(0xc83238), 0, 8.5, 7.4);

  box(group, 0.65, 2.8, 0.25,
      mat(0xc83238), 0, 8.5, 7.4);

  city.add(group);
}

function addSchool(x, z) {
  const group = new T.Group();
  group.position.set(x, 0, z);

  box(group, 17, 8, 14,
      mat(0xe3d3ad), 0, 4, 0);

  box(group, 18, 0.5, 15,
      mat(0x9a493d), 0, 8.2, 0);

  sign(group, "CITY SCHOOL",
      0, 6.7, 7.2, 15, {
        background: "#24466a",
        color: "#ffffff"
      });

  for (const px of [-5, 0, 5]) {
    windowPanel(group, px, 3.8, 7.2, 2.5, 2.5);
  }

  city.add(group);
}

function addFuelStation(x, z) {
  const group = new T.Group();
  group.position.set(x, 0, z);

  // Canopy
  box(group, 18, 0.7, 13,
      mat(0xd7dce0), 0, 5.5, 0);

  box(group, 18.2, 0.35, 13.2,
      mat(0xc43c37), 0, 5.95, 0);

  // Fuel station sign
  sign(group, "FUEL STATION",
      0, 7.2, 6.8, 16, {
        background: "#bd3434",
        color: "#ffffff"
      });

  // Support columns
  for (const px of [-7, 7]) {
    for (const pz of [-4.5, 4.5]) {
      box(group, 0.55, 5, 0.55,
          M.white, px, 2.5, pz);
    }
  }

  // Three fuel pumps
  for (const px of [-5, 0, 5]) {
    box(group, 1.5, 2.6, 1.1,
        M.white, px, 1.4, 0);

    box(group, 1.2, 0.7, 0.15,
        mat(0x252d34), px, 2.0, 0.62);

    box(group, 0.2, 1.4, 0.2,
        mat(0x242424), px + 0.9, 1.5, 0.2);
  }

  city.add(group);
}

function addBuildings(scene) {
  if (!scene) {
    console.error("Buildings.js: scene missing");
    return false;
  }

  // Prominent landmarks in the starting camera area.
  // Both face the avenue and remain outside the road.
  addShop(-20, 20, "D.J DRY FRUITS & NIMKO", 1);
  addSiyalHouse(20, 20);

  // Distinct city facilities
  addMall(-42, 20);
  addHospital(42, 20);
  addSchool(-42, -20);
  addFuelStation(42, -20);

  // Other named shops across the city
  addShop(-20, -20, "LITTLE CAFE", 2);
  addShop(20, -20, "CITY PHARMACY", 3);
  addShop(-42, -42, "FASHION HOUSE", 4);
  addShop(42, -42, "TECH WORLD", 0);
  addShop(-20, -42, "CITY RESTAURANT", 2);
  addShop(20, -42, "FRESH BAKERY", 5);
  addShop(-42, 42, "GROCERY STORE", 0);
  addShop(42, 42, "SUPER MARKET", 4);

  // Residential and office buildings.
  // Plots stay away from the main roads at -60, 0 and 60.
  const plots = [
    [-20, 42], [20, 42],
    [-20, -42], [20, -42],
    [-42, -20], [42, -20],
    [-42, 20], [42, 20],
    [-82, -20], [-82, 20],
    [82, -20], [82, 20],
    [-82, -42], [-82, 42],
    [82, -42], [82, 42],
    [-102, -20], [-102, 20],
    [102, -20], [102, 20],
    [-20, 82], [20, 82],
    [-20, -82], [20, -82],
    [-42, 82], [42, 82],
    [-42, -82], [42, -82],
    [-82, -82], [82, -82],
    [-82, 82], [82, 82],
    [-102, -82], [102, -82],
    [-102, 82], [102, 82]
  ];

  // Skip positions already occupied by named facilities.
  const reserved = [
    "-20,20", "20,20",
    "-42,20", "42,20",
    "-42,-20", "42,-20",
    "-20,-20", "20,-20",
    "-42,-42", "42,-42",
    "-20,-42", "20,-42",
    "-42,42", "42,42"
  ];

  let index = 0;

  for (const p of plots) {
    const key = p[0] + "," + p[1];
    if (reserved.includes(key)) continue;

    addGenericBuilding(p[0], p[1], index++);
  }

  scene.add(city);

  api.buildings = {
    group: city,
    addBuildings: addBuildings
  };

  console.log("Little World: city buildings loaded");
  console.log("Buildings created:", city.children.length);

  return true;
}

api.buildings = {
  group: city,
  addBuildings: addBuildings
};

})();
