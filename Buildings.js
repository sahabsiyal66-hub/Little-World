
/* LITTLE WORLD ❤️
   BUILDINGS.JS V12
   REALISTIC VARIED CITY + ROYAL SIYAL HOUSE
   MOBILE PERFORMANCE OPTIMIZED
   Three.js r128 compatible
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
const batches = {};
const signs = [];

const dummy = new T.Object3D();
const localMatrix = new T.Matrix4();
const worldMatrix = new T.Matrix4();

let built = false;

/* MATERIAL CACHE */

function mat(color, roughness, metalness) {
  roughness = roughness === undefined ? 0.85 : roughness;
  metalness = metalness === undefined ? 0 : metalness;

  const key = color + "_" + roughness + "_" + metalness;

  if (!materials[key]) {
    materials[key] = new T.MeshStandardMaterial({
      color: color,
      roughness: roughness,
      metalness: metalness
    });
  }

  return materials[key];
}

/* GEOMETRY CACHE */

function geometry(type, a, b, c) {
  const key = type + "_" + a + "_" + b + "_" + c;

  if (geometries[key]) return geometries[key];

  let g;

  if (type === "box") {
    g = new T.BoxGeometry(a, b, c);
  } else if (type === "cylinder") {
    g = new T.CylinderGeometry(a, b, c, 8);
  } else if (type === "cone") {
    g = new T.ConeGeometry(a, b, 4);
  }

  geometries[key] = g;
  return g;
}

/* INSTANCED PARTS
   Repeated building parts share GPU draw calls.
*/

function part(parent, type, a, b, c, material,
              x, y, z, sx, sy, sz, rotationY) {

  const g = geometry(type, a, b, c);
  const key = g.uuid + "_" + material.uuid;

  if (!batches[key]) {
    batches[key] = {
      geometry: g,
      material: material,
      records: []
    };
  }

  dummy.position.set(x, y, z);
  dummy.rotation.set(0, rotationY || 0, 0);
  dummy.scale.set(
    sx === undefined ? 1 : sx,
    sy === undefined ? 1 : sy,
    sz === undefined ? 1 : sz
  );

  dummy.updateMatrix();

  batches[key].records.push({
    parent: parent,
    matrix: dummy.matrix.clone()
  });
}

function box(parent, w, h, d, material, x, y, z) {
  part(
    parent, "box",
    w, h, d, material,
    x, y, z
  );
}

function cylinder(parent, rTop, rBottom, h,
                  material, x, y, z) {
  part(
    parent, "cylinder",
    rTop, rBottom, h, material,
    x, y, z
  );
}

function cone(parent, radius, height, material, x, y, z) {
  part(
    parent, "cone",
    radius, height, 0, material,
    x, y, z
  );
}

function finish(group, x, z) {
  group.position.set(x, 0, z);
  city.add(group);
}

/* SIGNBOARDS
   Small canvas textures keep sign detail affordable.
*/

function sign(parent, label, x, y, z, width, background, foreground) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 256, 64);

  ctx.strokeStyle = "#d8bd7c";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 60);

  ctx.fillStyle = foreground;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const value = String(label).toUpperCase();
  ctx.font = value.length > 15
    ? "bold 19px Arial"
    : "bold 25px Arial";

  ctx.fillText(value, 128, 33, 238);

  const texture = new T.CanvasTexture(canvas);
  texture.anisotropy = 1;
  texture.minFilter = T.LinearFilter;
  texture.magFilter = T.LinearFilter;

  if (T.sRGBEncoding !== undefined) {
    texture.encoding = T.sRGBEncoding;
  }

  const material = new T.MeshBasicMaterial({
    map: texture,
    side: T.DoubleSide
  });

  const board = new T.Mesh(
    new T.PlaneGeometry(width, width * 0.25),
    material
  );

  board.position.set(x, y, z);
  board.castShadow = false;
  board.receiveShadow = false;

  parent.add(board);
  signs.push(board);
}

/* WINDOW DETAIL */

function windowPanel(parent, x, y, z, w, h, glassColor) {
  const frame = mat(0x343a40);
  const glass = mat(
    glassColor || 0x7197a9,
    0.28,
    0.18
  );
  const trim = mat(0xe0d9c9);

  box(parent, w + 0.24, h + 0.24, 0.18,
    frame, x, y, z);

  box(parent, w, h, 0.08,
    glass, x, y, z + 0.11);

  box(parent, 0.07, h, 0.10,
    trim, x, y, z + 0.16);

  box(parent, w, 0.07, 0.10,
    trim, x, y, z + 0.16);
}

/* BALCONY DETAIL */

function balcony(parent, x, y, z, width, depth, color) {
  const rail = mat(color || 0xd8d3c8, 0.65, 0.12);
  const dark = mat(0x4a5052);

  box(parent, width, 0.18, depth,
    dark, x, y, z);

  box(parent, width, 0.12, 0.12,
    rail, x, y + 0.85, z + depth / 2);

  box(parent, 0.12, 0.85, 0.12,
    rail, x - width / 2, y + 0.42, z + depth / 2);

  box(parent, 0.12, 0.85, 0.12,
    rail, x + width / 2, y + 0.42, z + depth / 2);

  const count = Math.max(2, Math.floor(width / 0.8));

  for (let i = 1; i < count; i++) {
    const px = x - width / 2 + width * i / count;

    box(parent, 0.045, 0.72, 0.045,
      rail, px, y + 0.4, z + depth / 2);
  }
}

/* RESIDENTIAL APARTMENT */

function apartment(x, z, style) {
  const g = new T.Group();

  const walls = [
    0xc4b7a4, 0xa9b8bc, 0xd0c5b3,
    0xb6aaa1, 0xb8c0b0, 0xb3a8b4
  ];

  const trims = [
    0x55483e, 0x344c5a, 0x65513f,
    0x4b5354, 0x4d5948, 0x554653
  ];

  const wall = mat(walls[style % 6]);
  const trim = mat(trims[style % 6]);
  const floors = 3 + style % 4;
  const height = floors * 3.2;
  const width = style % 2 ? 17 : 19;
  const depth = style % 3 ? 15 : 17;

  box(g, width, height, depth,
    wall, 0, height / 2, 0);

  box(g, width + 0.8, 0.38, depth + 0.8,
    trim, 0, height + 0.2, 0);

  box(g, width + 0.35, 0.35, depth + 0.35,
    mat(0xe1d8c8), 0, 0.25, 0);

  for (let f = 0; f < floors; f++) {
    const yy = 1.8 + f * 3.2;

    for (const px of [-5.5, 0, 5.5]) {
      windowPanel(g, px, yy, depth / 2 + 0.08,
        2.35, 1.8);

      if ((style + f) % 3 === 0 && px !== 0) {
        balcony(g, px, yy - 1.1,
          depth / 2 + 0.55, 2.9, 0.9);
      }
    }

    box(g, width + 0.1, 0.09, 0.15,
      trim, 0, f * 3.2 + 3.1, depth / 2 + 0.1);
  }

  // Different roof profiles
  if (style % 3 === 0) {
    box(g, width + 1.5, 0.7, depth + 1.5,
      trim, 0, height + 0.65, 0);

    box(g, 7, 1.5, 6,
      wall, 0, height + 1.7, -1);
  } else if (style % 3 === 1) {
    box(g, 5, 1.4, 5,
      trim, 0, height + 0.9, 0);

    box(g, 5.5, 0.18, 5.5,
      mat(0xddd4c3), 0, height + 1.7, 0);
  } else {
    box(g, 3, 2.2, 3,
      trim, 0, height + 1.2, 0);

    cylinder(g, 0.55, 0.7, 0.3,
      mat(0x9c8359), 0, height + 2.5, 0);
  }

  sign(g, "RESIDENCE " + (style + 1),
    0, 3.2, depth / 2 + 0.25,
    8, "#263d53", "#ffffff");

  finish(g, x, z);
}

/* FAMILY HOUSE */

function house(x, z, style) {
  const g = new T.Group();

  const walls = [
    0xd8c8aa, 0xc2d0c9, 0xd2b9a8,
    0xc8c1b2, 0xd5d2c2, 0xc3b4a8
  ];

  const roofs = [
    0x674a3c, 0x465b69, 0x80543e,
    0x51574e, 0x674b4c, 0x4c5c48
  ];

  const wall = mat(walls[style % 6]);
  const roof = mat(roofs[style % 6]);

  const width = style % 2 ? 16 : 18;
  const depth = 14;

  box(g, width, 6.5, depth,
    wall, 0, 3.25, 0);

  // Roof perimeter
  box(g, width + 1, 0.38, depth + 1,
    roof, 0, 6.65, 0);

  // Raised upper section for varied silhouette
  if (style % 2 === 0) {
    box(g, 7, 3.1, 7,
      wall, -3, 8.2, -1);

    box(g, 7.7, 0.3, 7.7,
      roof, -3, 9.9, -1);
  } else {
    box(g, 5, 2.2, 5,
      roof, 4, 7.9, -1);
  }

  for (const px of [-5, 5]) {
    windowPanel(g, px, 3.8, 7.15,
      2.6, 2.1);
  }

  box(g, 3.1, 4.1, 0.25,
    mat(0x49372e), 0, 2.05, 7.2);

  box(g, 4.5, 0.25, 2.2,
    roof, 0, 0.2, 8);

  // Front porch columns
  for (const px of [-3.2, 3.2]) {
    cylinder(g, 0.18, 0.23, 3.2,
      mat(0xe8dfce), px, 1.6, 8.2);
  }

  box(g, 8, 0.3, 2.5,
    roof, 0, 3.3, 8.2);

  sign(g, "PRIVATE HOME",
    0, 5.9, 7.3, 5,
    "#344c3b", "#ffffff");

  finish(g, x, z);
}

/* MODERN OFFICE BUILDING */

function office(x, z, style) {
  const g = new T.Group();

  const walls = [
    0x9baeb6, 0xb5b7b4, 0x9fa9ad,
    0xc0b9aa, 0xa8b9b7, 0xb2a8a1
  ];

  const wall = mat(walls[style % 6]);
  const glass = mat(0x547d91, 0.24, 0.25);
  const dark = mat(0x303c46);

  const floors = 4 + style % 3;
  const height = floors * 3.4;

  box(g, 17, height, 15,
    wall, 0, height / 2, 0);

  for (let f = 0; f < floors; f++) {
    const yy = 1.9 + f * 3.4;

    box(g, 14, 1.8, 0.16,
      glass, 0, yy, 7.58);

    for (const px of [-7, -3.5, 0, 3.5, 7]) {
      box(g, 0.12, 2.1, 0.22,
        dark, px, yy, 7.68);
    }

    box(g, 17.3, 0.12, 0.2,
      dark, 0, f * 3.4 + 3.2, 7.62);
  }

  box(g, 18, 0.55, 16,
    dark, 0, height + 0.3, 0);

  if (style % 2 === 0) {
    box(g, 9, 1.2, 7,
      wall, 0, height + 1, -1);

    box(g, 9.5, 0.2, 7.5,
      dark, 0, height + 1.7, -1);
  }

  sign(g, "BUSINESS CENTER",
    0, 2.8, 7.75, 10,
    "#243d50", "#ffffff");

  finish(g, x, z);
}

/* COMMERCIAL SHOP */

function shop(x, z, name, style) {
  const g = new T.Group();

  const walls = [
    0xc6b9a7, 0xb6c4c5, 0xd1b8a8,
    0xb6c2b4, 0xc7c0b1, 0xc0aeb0
  ];

  const colors = [
    0x315e87, 0x9b493c, 0x3d806d,
    0x873f52, 0x4d648d, 0x96733e
  ];

  const wall = mat(walls[style % 6]);
  const frame = mat(0x303a40);
  const glass = mat(0x7098a9, 0.25, 0.16);
  const accent = mat(colors[style % 6]);

  box(g, 17, 8.5, 13,
    wall, 0, 4.25, 0);

  box(g, 17.5, 0.35, 13.5,
    accent, 0, 8.65, 0);

  // Wide glass shopfront
  box(g, 12, 3.6, 0.2,
    frame, -1.3, 2.25, 6.62);

  box(g, 11.6, 3.25, 0.08,
    glass, -1.3, 2.25, 6.76);

  box(g, 1.8, 3.7, 0.22,
    frame, 6.2, 2.1, 6.62);

  box(g, 1.5, 3.35, 0.08,
    glass, 6.2, 2.1, 6.76);

  // Entrance pillars
  for (const px of [-7.8, 4.8]) {
    box(g, 0.35, 4.2, 0.45,
      accent, px, 2.1, 6.8);
  }

  // Awning
  box(g, 17.3, 0.35, 1.5,
    accent, 0, 4.35, 7.1);

  // Upper windows
  for (const px of [-5, 0, 5]) {
    windowPanel(g, px, 6.7, 6.62,
      2.5, 1.1);
  }

  sign(g, name, 0, 7.9, 6.95,
    15, "#263d53", "#ffffff");

  finish(g, x, z);
}

/* GRAND MALL */

function mall(x, z) {
  const g = new T.Group();

  const wall = mat(0xb9c0bf);
  const glass = mat(0x63899b, 0.23, 0.2);
  const frame = mat(0x344754);
  const trim = mat(0xe0d7c6);

  // Main mall body and side wings
  box(g, 28, 13, 21,
    wall, 0, 6.5, 0);

  box(g, 8, 10, 16,
    mat(0xc7c1b4), -18, 5, -1);

  box(g, 8, 10, 16,
    mat(0xb5c1c0), 18, 5, -1);

  // Glass entrance facade
  box(g, 25, 8.2, 0.22,
    frame, 0, 4.7, 10.65);

  box(g, 24.5, 7.8, 0.08,
    glass, 0, 4.7, 10.8);

  for (const px of [-10, -5, 0, 5, 10]) {
    box(g, 0.25, 8.4, 0.3,
      trim, px, 4.7, 10.9);
  }

  // Architectural bands
  box(g, 29, 0.5, 22,
    frame, 0, 13.2, 0);

  box(g, 30, 0.35, 23,
    trim, 0, 13.55, 0);

  box(g, 15, 1.4, 5,
    wall, 0, 14.4, -3);

  sign(g, "GRAND CITY MALL",
    0, 11.5, 10.95, 20,
    "#263d53", "#ffffff");

  finish(g, x, z);
}

/* CITY HOSPITAL */

function hospital(x, z) {
  const g = new T.Group();

  const white = mat(0xd6d8d1);
  const blue = mat(0x6c9aab, 0.25, 0.18);
  const red = mat(0xb93238);

  box(g, 21, 13, 18,
    white, 0, 6.5, 0);

  box(g, 7, 9, 14,
    mat(0xc2d1d3), -14, 4.5, -1);

  box(g, 7, 9, 14,
    mat(0xc2d1d3), 14, 4.5, -1);

  for (const px of [-7, 0, 7]) {
    windowPanel(g, px, 5, 9.15,
      3.2, 3.1, 0x83aebe);
  }

  box(g, 22, 0.55, 19,
    mat(0x536571), 0, 13.2, 0);

  // Emergency entrance
  box(g, 5, 4.5, 0.2,
    blue, 0, 2.6, 9.15);

  box(g, 3.5, 4.8, 0.3,
    mat(0x303b42), 0, 2.6, 9.3);

  // Medical cross
  box(g, 3.4, 0.75, 0.3,
    red, 0, 9.4, 9.3);

  box(g, 0.75, 3.4, 0.3,
    red, 0, 9.4, 9.3);

  sign(g, "CITY HOSPITAL",
    0, 11.6, 9.3, 16,
    "#f4f4ed", "#b52d35");

  finish(g, x, z);
}

/* CITY SCHOOL */

function school(x, z) {
  const g = new T.Group();

  const wall = mat(0xcbbda7);
  const roof = mat(0x8c4c3e);

  box(g, 25, 8.5, 18,
    wall, 0, 4.25, 0);

  box(g, 8, 10, 15,
    mat(0xd4c8b3), 0, 5, -2);

  box(g, 26, 0.55, 19,
    roof, 0, 8.65, 0);

  for (const px of [-9, -3, 3, 9]) {
    windowPanel(g, px, 4.6, 9.15,
      2.8, 2.6);
  }

  // Entrance canopy
  box(g, 8, 0.4, 4,
    roof, 0, 6.3, 10);

  for (const px of [-3, 3]) {
    cylinder(g, 0.18, 0.22, 3.8,
      mat(0xe4d9c5), px, 4.3, 11);
  }

  box(g, 3.8, 4.5, 0.25,
    mat(0x47382f), 0, 2.25, 9.2);

  sign(g, "CITY SCHOOL",
    0, 7.5, 9.3, 16,
    "#24466a", "#ffffff");

  finish(g, x, z);
}

/* FUEL STATION */

function fuelStation(x, z) {
  const g = new T.Group();

  const roof = mat(0xc63836);
  const white = mat(0xe1e0d9);
  const dark = mat(0x303a40);

  // Large canopy
  box(g, 23, 0.55, 18,
    roof, 0, 6.2, 0);

  box(g, 21, 0.3, 16,
    mat(0xe9e7dd), 0, 5.8, 0);

  for (const px of [-9, 9]) {
    for (const pz of [-6, 6]) {
      box(g, 0.55, 5.8, 0.55,
        white, px, 2.9, pz);
    }
  }

  for (const px of [-6, 0, 6]) {
    box(g, 1.7, 2.6, 1.2,
      white, px, 1.4, 0);

    box(g, 1.25, 0.7, 0.12,
      dark, px, 2, 0.63);

    box(g, 0.12, 1.3, 0.12,
      dark, px + 1, 1.5, 0.2);
  }

  sign(g, "FUEL STATION",
    0, 7.7, 9.2, 17,
    "#bd3434", "#ffffff");

  finish(g, x, z);
}

/* SIYAL HOUSE — ROYAL LANDMARK */

function siyAlHouse(x, z) {
  const g = new T.Group();

  const cream = mat(0xd8c9ad, 0.82, 0);
  const ivory = mat(0xeee5d4, 0.78, 0);
  const gold = mat(0xb18a4b, 0.4, 0.35);
  const roof = mat(0x51443a);
  const glass = mat(0x526f7b, 0.25, 0.2);
  const dark = mat(0x342a24);

  // Main royal central building
  box(g, 17, 10, 17,
    cream, 0, 5, 0);

  // Two distinctive side wings
  box(g, 9, 7.5, 15,
    ivory, -13, 3.75, 0);

  box(g, 9, 7.5, 15,
    ivory, 13, 3.75, 0);

  // Raised central upper floor
  box(g, 11, 5, 11,
    ivory, 0, 12.3, -1);

  // Roof terraces and golden edges
  box(g, 18.5, 0.55, 18.5,
    gold, 0, 10.2, 0);

  box(g, 10.5, 0.45, 10.5,
    gold, 0, 15, -1);

  box(g, 10, 0.65, 10,
    roof, 0, 15.55, -1);

  // Royal side roof caps
  box(g, 10, 0.5, 16,
    roof, -13, 7.65, 0);

  box(g, 10, 0.5, 16,
    roof, 13, 7.65, 0);

  // Front royal balcony
  balcony(g, 0, 10.5, 6.2, 10, 1.3, 0xe5d6b9);

  // Main entrance portico
  box(g, 9, 0.45, 5,
    gold, 0, 7.9, 10);

  for (const px of [-4, -2, 2, 4]) {
    cylinder(g, 0.36, 0.48, 7.1,
      ivory, px, 3.55, 9.2);

    cylinder(g, 0.62, 0.62, 0.3,
      gold, px, 7.2, 9.2);

    cylinder(g, 0.55, 0.55, 0.22,
      gold, px, 0.2, 9.2);
  }

  // Main entrance door
  box(g, 3.2, 4.5, 0.3,
    dark, 0, 2.25, 8.72);

  box(g, 1.15, 4.1, 0.08,
    gold, 0, 2.3, 8.9);

  // Front windows on central facade
  for (const px of [-6, 6]) {
    windowPanel(g, px, 5.6, 8.62,
      2.5, 2.8, 0x7b9aa4);
  }

  // Side wing windows
  for (const px of [-16, -11, 11, 16]) {
    windowPanel(g, px, 4.2, 7.62,
      2.1, 2.5, 0x7b9aa4);
  }

  // Upper floor windows
  for (const px of [-3.5, 3.5]) {
    windowPanel(g, px, 12.5, 4.62,
      2.4, 2.5, 0x7b9aa4);
  }

  // Royal corner towers
  for (const px of [-18, 18]) {
    box(g, 3.2, 9, 3.2,
      ivory, px, 4.5, -5);

    box(g, 3.7, 0.35, 3.7,
      gold, px, 9.1, -5);

    cone(g, 2.4, 3.2,
      roof, px, 10.8, -5);

    cylinder(g, 0.18, 0.18, 1.1,
      gold, px, 12.8, -5);
  }

  // Central royal roof feature
  cylinder(g, 1.1, 1.1, 0.4,
    gold, 0, 16, -1);

  cone(g, 1.9, 3.4,
    gold, 0, 17.8, -1);

  cylinder(g, 0.12, 0.12, 1.2,
    gold, 0, 20.1, -1);

  // Royal front stairs
  box(g, 8, 0.35, 1.2,
    ivory, 0, 0.18, 10.8);

  box(g, 7, 0.35, 1.2,
    ivory, 0, 0.52, 11.8);

  box(g, 6, 0.35, 1.2,
    ivory, 0, 0.86, 12.8);

  // SIYAL HOUSE name plaque
  sign(g, "SIYAL HOUSE",
    0, 8.8, 10.05, 10,
    "#33251b", "#ffe6a3");

  // Small front garden strip, not a park
  box(g, 27, 0.18, 3.5,
    mat(0x58734a), 0, 0.05, 15);

  finish(g, x, z);
}

/* CITY PLACEMENT
   Same existing 6 x 6 block positions.
   Roads and ground remain unchanged.
*/

function buildCity() {
  const centers = [-150, -90, -30, 30, 90, 150];
  let index = 0;

  centers.forEach(function (x) {
    centers.forEach(function (z) {
      const n = index++;

      // Main city landmarks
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

      // Distinct commercial and residential buildings
      const style = n % 6;

      if (n % 5 === 0) {
        const names = [
          "CITY MART",
          "FASHION HOUSE",
          "SIYAL STORE",
          "FOOD POINT",
          "ELECTRONICS",
          "BAKERS SHOP"
        ];

        shop(x, z, names[style], style);

      } else if (n % 5 === 1) {
        house(x, z, style);

      } else if (n % 5 === 2) {
        office(x, z, style);

      } else {
        apartment(x, z, style);
      }
    });
  });
}

/* FINALIZE INSTANCED BATCHES */

function finalizeBatches() {
  city.updateMatrixWorld(true);

  Object.keys(batches).forEach(function (key) {
    const batch = batches[key];
    const records = batch.records;

    if (!records.length) return;

    const mesh = new T.InstancedMesh(
      batch.geometry,
      batch.material,
      records.length
    );

    mesh.name = "Building_Instanced_Batch";
    mesh.castShadow = false;
    mesh.receiveShadow = false;

    for (let i = 0; i < records.length; i++) {
      const record = records[i];

      record.parent.updateMatrixWorld(true);

      worldMatrix.multiplyMatrices(
        record.parent.matrixWorld,
        record.matrix
      );

      mesh.setMatrixAt(i, worldMatrix);
    }

    mesh.instanceMatrix.needsUpdate = true;

    if (mesh.computeBoundingSphere) {
      mesh.computeBoundingSphere();
    }

    city.add(mesh);
  });

  city.updateMatrixWorld(true);
}

/* PUBLIC API */

function addBuildings(scene) {
  if (!scene || !scene.isScene) {
    console.error("Buildings.js: Valid Three.js scene required");
    return false;
  }

  if (!built) {
    buildCity();
    finalizeBatches();
    built = true;

    console.log("Little World Buildings V12 built ❤️");
  }

  if (city.parent !== scene) {
    if (city.parent) {
      city.parent.remove(city);
    }

    scene.add(city);
  }

  return true;
}

api.buildings = city;
api.addBuildings = addBuildings;

console.log("Little World Buildings V12 ready ❤️");

})();
 
