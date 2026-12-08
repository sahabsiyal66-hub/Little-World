
/* LITTLE WORLD ❤️
   BUILDINGS.JS V13
   LARGE REALISTIC CITY ARCHITECTURE
   UNIQUE BUILDINGS + DJ DRY FRUITS & NIMKO
   ROYAL SIYAL HOUSE
   THREE.JS R128
   MOBILE OPTIMIZED INSTANCED BUILDING PARTS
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
city.name = "LittleWorld_Realistic_City_V13";

const materials = {};
const geometries = {};
const batches = {};
const signs = [];
const dummy = new T.Object3D();
const worldMatrix = new T.Matrix4();

let built = false;

/* MATERIALS */

function mat(color, roughness, metalness) {
  roughness = roughness === undefined ? 0.82 : roughness;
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

const gold = mat(0xb18a4b, 0.42, 0.35);
const ivory = mat(0xe8dfcd);
const darkMetal = mat(0x30383c, 0.55, 0.35);
const glassBlue = mat(0x63899b, 0.24, 0.2);
const concrete = mat(0xaaa79d);

/* GEOMETRY CACHE */

function geometry(type, a, b, c) {
  const key = type + "_" + a + "_" + b + "_" + c;

  if (geometries[key]) return geometries[key];

  let g;

  if (type === "box") {
    g = new T.BoxGeometry(a, b, c);
  } else if (type === "cylinder") {
    g = new T.CylinderGeometry(a, b, c, 10);
  } else if (type === "cone") {
    g = new T.ConeGeometry(a, b, 8);
  }

  geometries[key] = g;
  return g;
}

/* INSTANCED BUILDING PARTS */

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
  part(parent, "box", w, h, d, material, x, y, z);
}

function cylinder(parent, r1, r2, h, material, x, y, z) {
  part(parent, "cylinder", r1, r2, h, material, x, y, z);
}

function cone(parent, r, h, material, x, y, z) {
  part(parent, "cone", r, h, material, x, y, z);
}

function finish(group, x, z) {
  group.position.set(x, 0, z);
  city.add(group);
}

/* SIGNBOARDS */

function sign(parent, label, x, y, z, width,
              background, foreground) {

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = "#c6a15c";
  ctx.lineWidth = 7;
  ctx.strokeRect(4, 4, 504, 120);

  ctx.fillStyle = foreground;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const lines = String(label).toUpperCase().split("\n");

  if (lines.length === 1) {
    ctx.font = lines[0].length > 18
      ? "bold 35px Arial"
      : "bold 45px Arial";
    ctx.fillText(lines[0], 256, 65, 480);
  } else {
    ctx.font = "bold 36px Arial";
    ctx.fillText(lines[0], 256, 43, 480);
    ctx.font = "bold 27px Arial";
    ctx.fillText(lines[1], 256, 88, 480);
  }

  const texture = new T.CanvasTexture(canvas);
  texture.anisotropy = 1;
  texture.minFilter = T.LinearFilter;
  texture.magFilter = T.LinearFilter;

  if (T.sRGBEncoding !== undefined) {
    texture.encoding = T.sRGBEncoding;
  }

  const board = new T.Mesh(
    new T.PlaneGeometry(width, width * 0.25),
    new T.MeshBasicMaterial({
      map: texture,
      side: T.DoubleSide
    })
  );

  board.position.set(x, y, z);
  board.castShadow = false;
  board.receiveShadow = false;

  parent.add(board);
  signs.push(board);
}

/* WINDOWS AND FACADE DETAILS */

function windowPanel(parent, x, y, z, w, h, glassColor) {
  const frame = mat(0x343b40);
  const glass = mat(glassColor || 0x6c91a3, 0.24, 0.2);
  const trim = mat(0xd9d2c4);

  box(parent, w + 0.22, h + 0.22, 0.18,
    frame, x, y, z);

  box(parent, w, h, 0.07,
    glass, x, y, z + 0.11);

  box(parent, 0.07, h, 0.09,
    trim, x, y, z + 0.16);

  box(parent, w, 0.07, 0.09,
    trim, x, y, z + 0.16);
}

function balcony(parent, x, y, z, width, depth, color) {
  const rail = mat(color || 0xd8d1c3, 0.6, 0.15);

  box(parent, width, 0.18, depth,
    mat(0x4a5052), x, y, z);

  box(parent, width, 0.12, 0.12,
    rail, x, y + 0.85, z + depth / 2);

  for (const side of [-1, 1]) {
    box(parent, 0.12, 0.85, 0.12,
      rail, x + side * width / 2,
      y + 0.42, z + depth / 2);
  }

  const count = Math.max(2, Math.floor(width / 0.8));

  for (let i = 1; i < count; i++) {
    const px = x - width / 2 + width * i / count;

    box(parent, 0.045, 0.72, 0.045,
      rail, px, y + 0.4, z + depth / 2);
  }
}

function facadeBand(parent, width, y, depth, material) {
  box(parent, width + 0.25, 0.16, depth + 0.25,
    material, 0, y, 0);
}

/* LUXURY FAMILY HOUSE */

function luxuryHouse(x, z, style) {
  const g = new T.Group();

  const wallColors = [
    0xd9cbb5, 0xc6d1c8, 0xd5b9a7,
    0xc6b9a8, 0xe0d8c6, 0xbfc6c0,
    0xcab8ad, 0xd0c9b8
  ];

  const roofColors = [
    0x65483a, 0x485c69, 0x805440,
    0x50584d, 0x674b4b, 0x4c5d48,
    0x5c4c43, 0x555d69
  ];

  const wall = mat(wallColors[style % wallColors.length]);
  const roof = mat(roofColors[style % roofColors.length]);

  const width = 16 + (style % 3);
  const depth = 14;

  box(g, width, 6.5, depth, wall, 0, 3.25, 0);
  box(g, width + 1, 0.38, depth + 1, roof, 0, 6.65, 0);

  if (style % 3 === 0) {
    box(g, 8, 3.3, 7, wall, -2, 8.25, -1);
    box(g, 8.7, 0.3, 7.7, roof, -2, 10, -1);
  } else if (style % 3 === 1) {
    box(g, 6, 2.5, 6, roof, 3, 7.9, -1);
  } else {
    box(g, 7, 2.2, 7, wall, 2, 7.6, -1);
    box(g, 7.5, 0.3, 7.5, roof, 2, 8.8, -1);
  }

  for (const px of [-5, 5]) {
    windowPanel(g, px, 3.8, 7.15, 2.6, 2.1);
  }

  box(g, 3.1, 4.1, 0.25, mat(0x49372e), 0, 2.05, 7.2);
  box(g, 4.5, 0.25, 2.2, roof, 0, 0.2, 8);

  for (const px of [-3.2, 3.2]) {
    cylinder(g, 0.18, 0.23, 3.2, ivory, px, 1.6, 8.2);
  }

  box(g, 8, 0.3, 2.5, roof, 0, 3.3, 8.2);

  sign(g, "PRIVATE RESIDENCE",
    0, 5.9, 7.3, 6, "#344c3b", "#ffffff");

  finish(g, x, z);
}

/* APARTMENT BUILDINGS */

function apartment(x, z, style) {
  const g = new T.Group();

  const wallColors = [
    0xc4b7a4, 0xa9b8bc, 0xd0c5b3,
    0xb6aaa1, 0xb8c0b0, 0xb3a8b4,
    0xc4bcae, 0xa9b6b0
  ];

  const trimColors = [
    0x55483e, 0x344c5a, 0x65513f,
    0x4b5354, 0x4d5948, 0x554653,
    0x55504a, 0x47545a
  ];

  const wall = mat(wallColors[style % 8]);
  const trim = mat(trimColors[style % 8]);

  const floors = 4 + style % 5;
  const height = floors * 3.2;
  const width = 17 + style % 3;
  const depth = 15 + style % 3;

  box(g, width, height, depth, wall, 0, height / 2, 0);
  box(g, width + 0.8, 0.38, depth + 0.8,
    trim, 0, height + 0.2, 0);

  for (let f = 0; f < floors; f++) {
    const yy = 1.8 + f * 3.2;

    for (const px of [-5.5, 0, 5.5]) {
      windowPanel(g, px, yy, depth / 2 + 0.08, 2.35, 1.8);

      if ((style + f) % 3 === 0 && px !== 0) {
        balcony(g, px, yy - 1.1, depth / 2 + 0.55, 2.9, 0.9);
      }
    }

    facadeBand(g, width, f * 3.2 + 3.1, depth, trim);
  }

  if (style % 3 === 0) {
    box(g, 7, 1.8, 6, trim, 0, height + 1.2, -1);
  } else if (style % 3 === 1) {
    box(g, 5, 1.4, 5, trim, 0, height + 0.9, 0);
    box(g, 5.5, 0.18, 5.5, ivory, 0, height + 1.7, 0);
  } else {
    cylinder(g, 0.65, 0.8, 0.3, gold, 0, height + 0.7, 0);
  }

  sign(g, "RESIDENCE",
    0, 3.2, depth / 2 + 0.25, 7, "#263d53", "#ffffff");

  finish(g, x, z);
}

/* MODERN OFFICE TOWER */

function officeTower(x, z, style) {
  const g = new T.Group();

  const colors = [
    0x8fa5ad, 0xa8aaa7, 0x9baeb6,
    0xb7b4a9, 0x9daeb0, 0xb0a6a0
  ];

  const wall = mat(colors[style % colors.length]);
  const glass = mat(0x547d91, 0.22, 0.25);
  const dark = mat(0x303c46);

  const floors = 6 + style % 5;
  const height = floors * 3.4;

  box(g, 18, height, 16, wall, 0, height / 2, 0);

  for (let f = 0; f < floors; f++) {
    const yy = 1.9 + f * 3.4;

    box(g, 15, 1.9, 0.16, glass, 0, yy, 8.08);

    for (const px of [-7, -3.5, 0, 3.5, 7]) {
      box(g, 0.12, 2.15, 0.22, dark, px, yy, 8.18);
    }

    facadeBand(g, 18, f * 3.4 + 3.2, 16, dark);
  }

  box(g, 19, 0.55, 17, dark, 0, height + 0.3, 0);

  if (style % 2 === 0) {
    box(g, 9, 1.8, 7, wall, 0, height + 1.2, -1);
  }

  sign(g, "BUSINESS CENTER",
    0, 2.8, 8.3, 10, "#243d50", "#ffffff");

  finish(g, x, z);
}

/* SKYSCRAPER */

function skyscraper(x, z, style) {
  const g = new T.Group();

  const glassColors = [
    0x547b8c, 0x647f91, 0x6a8d96,
    0x526c83, 0x7a9396
  ];

  const glass = mat(glassColors[style % 5], 0.2, 0.25);
  const frame = mat(0x303b44, 0.55, 0.35);
  const stone = mat(0xc4c4bb);

  const floors = 12 + style % 7;
  const height = floors * 3.3;

  box(g, 18, height, 18, glass, 0, height / 2, 0);

  for (const px of [-8.5, -4.5, 0, 4.5, 8.5]) {
    box(g, 0.2, height, 0.22, frame, px, height / 2, 9.1);
  }

  for (let f = 1; f < floors; f++) {
    box(g, 18.2, 0.1, 18.2, frame, 0, f * 3.3, 0);
  }

  box(g, 23, 3, 22, stone, 0, 1.5, 0);
  box(g, 9, 2.5, 9, frame, 0, height + 1.25, 0);

  if (style % 3 === 0) {
    cone(g, 7, 8, frame, 0, height + 6, 0);
  } else if (style % 3 === 1) {
    box(g, 12, 0.45, 12, gold, 0, height + 0.3, 0);
    box(g, 5, 5, 5, glass, 0, height + 2.8, 0);
  } else {
    cylinder(g, 2, 2.5, 5, frame, 0, height + 3, 0);
  }

  sign(g, "CITY TOWER",
    0, 2.4, 11.15, 10, "#243d50", "#ffffff");

  finish(g, x, z);
}

/* COMMERCIAL PLAZA / SHOP */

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

  box(g, 17, 8.5, 13, wall, 0, 4.25, 0);
  box(g, 17.5, 0.35, 13.5, accent, 0, 8.65, 0);

  box(g, 12, 3.6, 0.2, frame, -1.3, 2.25, 6.62);
  box(g, 11.6, 3.25, 0.08, glass, -1.3, 2.25, 6.76);

  box(g, 1.8, 3.7, 0.22, frame, 6.2, 2.1, 6.62);
  box(g, 1.5, 3.35, 0.08, glass, 6.2, 2.1, 6.76);

  for (const px of [-7.8, 4.8]) {
    box(g, 0.35, 4.2, 0.45, accent, px, 2.1, 6.8);
  }

  box(g, 17.3, 0.35, 1.5, accent, 0, 4.35, 7.1);

  for (const px of [-5, 0, 5]) {
    windowPanel(g, px, 6.7, 6.62, 2.5, 1.1);
  }

  sign(g, name, 0, 7.9, 6.95,
    15, "#263d53", "#ffffff");

  finish(g, x, z);
}

/* DJ DRY FRUITS & NIMKO */

function djDryFruitShop(x, z) {
  const g = new T.Group();

  const dark = mat(0x292321, 0.7, 0.15);
  const black = mat(0x17191b, 0.65, 0.2);
  const bronze = mat(0x8b6035, 0.5, 0.3);
  const glass = mat(0x7395a2, 0.2, 0.2);
  const wood = mat(0x68452e);

  box(g, 21, 10, 16, dark, 0, 5, 0);
  box(g, 22, 0.6, 17, bronze, 0, 10.1, 0);
  box(g, 21.5, 0.35, 0.35, gold, 0, 9.3, 8.1);

  box(g, 14, 4.4, 0.2, black, -1, 2.8, 8.08);
  box(g, 13.6, 4, 0.08, glass, -1, 2.8, 8.2);

  for (const px of [-7.8, -3, 1, 5.8]) {
    box(g, 0.16, 4.6, 0.2, gold, px, 2.8, 8.28);
  }

  box(g, 3.2, 4.8, 0.28, wood, 8, 2.6, 8.08);
  box(g, 2.5, 4.1, 0.08, glass, 8, 2.7, 8.25);
  box(g, 0.08, 1.2, 0.1, gold, 8.8, 2.7, 8.35);

  box(g, 22, 0.38, 2.3, bronze, 0, 5.3, 8.8);
  box(g, 22, 0.12, 2.4, gold, 0, 5.55, 8.8);
  box(g, 21, 0.35, 0.35, gold, 0, 8.9, 8.1);

  sign(g, "DJ DRY FRUITS & NIMKO\nQUALITY • TASTE • TRUST",
    0, 7.5, 8.32, 19, "#191514", "#f3d49b");

  for (const px of [-5, -1, 3]) {
    box(g, 2.4, 0.15, 1.0, wood, px, 1.4, 7.45);
    box(g, 2.4, 0.15, 1.0, wood, px, 2.5, 7.45);
    box(g, 2.4, 0.15, 1.0, wood, px, 3.6, 7.45);
  }

  for (const px of [-10, 10]) {
    box(g, 0.35, 5.2, 0.5, gold, px, 2.6, 8.05);
  }

  box(g, 0.25, 9.5, 15, bronze, -10.6, 5, 0);
  box(g, 0.25, 9.5, 15, bronze, 10.6, 5, 0);
  box(g, 12, 0.35, 0.5, gold, 0, 10.5, -2);

  finish(g, x, z);
}

/* GRAND CITY MALL */

function mall(x, z) {
  const g = new T.Group();

  const wall = mat(0xb9c0bf);
  const glass = mat(0x63899b, 0.23, 0.2);
  const frame = mat(0x344754);
  const trim = mat(0xe0d7c6);

  box(g, 28, 13, 21, wall, 0, 6.5, 0);
  box(g, 8, 10, 16, mat(0xc7c1b4), -18, 5, -1);
  box(g, 8, 10, 16, mat(0xb5c1c0), 18, 5, -1);

  box(g, 25, 8.2, 0.22, frame, 0, 4.7, 10.65);
  box(g, 24.5, 7.8, 0.08, glass, 0, 4.7, 10.8);

  for (const px of [-10, -5, 0, 5, 10]) {
    box(g, 0.25, 8.4, 0.3, trim, px, 4.7, 10.9);
  }

  box(g, 29, 0.5, 22, frame, 0, 13.2, 0);
  box(g, 30, 0.35, 23, trim, 0, 13.55, 0);
  box(g, 15, 1.4, 5, wall, 0, 14.4, -3);

  sign(g, "GRAND CITY MALL",
    0, 11.5, 10.95, 20, "#263d53", "#ffffff");

  finish(g, x, z);
}

/* CITY HOSPITAL */

function hospital(x, z) {
  const g = new T.Group();

  const white = mat(0xd6d8d1);
  const blue = mat(0x6c9aab, 0.25, 0.18);
  const red = mat(0xb93238);

  box(g, 21, 13, 18, white, 0, 6.5, 0);
  box(g, 7, 9, 14, mat(0xc2d1d3), -14, 4.5, -1);
  box(g, 7, 9, 14, mat(0xc2d1d3), 14, 4.5, -1);

  for (const px of [-7, 0, 7]) {
    windowPanel(g, px, 5, 9.15, 3.2, 3.1, 0x83aebe);
  }

  box(g, 22, 0.55, 19, mat(0x536571), 0, 13.2, 0);
  box(g, 5, 4.5, 0.2, blue, 0, 2.6, 9.15);
  box(g, 3.5, 4.8, 0.3, mat(0x303b42), 0, 2.6, 9.3);
  box(g, 3.4, 0.75, 0.3, red, 0, 9.4, 9.3);
  box(g, 0.75, 3.4, 0.3, red, 0, 9.4, 9.3);

  sign(g, "CITY HOSPITAL",
    0, 11.6, 9.3, 16, "#f4f4ed", "#b52d35");

  finish(g, x, z);
}

/* CITY SCHOOL */

function school(x, z) {
  const g = new T.Group();

  const wall = mat(0xcbbda7);
  const roof = mat(0x8c4c3e);

  box(g, 25, 8.5, 18, wall, 0, 4.25, 0);
  box(g, 8, 10, 15, mat(0xd4c8b3), 0, 5, -2);
  box(g, 26, 0.55, 19, roof, 0, 8.65, 0);

  for (const px of [-9, -3, 3, 9]) {
    windowPanel(g, px, 4.6, 9.15, 2.8, 2.6);
  }

  box(g, 8, 0.4, 4, roof, 0, 6.3, 10);

  for (const px of [-3, 3]) {
    cylinder(g, 0.18, 0.22, 3.8, ivory, px, 4.3, 11);
  }

  box(g, 3.8, 4.5, 0.25, mat(0x47382f), 0, 2.25, 9.2);

  sign(g, "CITY SCHOOL",
    0, 7.5, 9.3, 16, "#24466a", "#ffffff");

  finish(g, x, z);
}

/* FUEL STATION */

function fuelStation(x, z) {
  const g = new T.Group();

  const roof = mat(0xc63836);
  const white = mat(0xe1e0d9);
  const dark = mat(0x303a40);

  box(g, 23, 0.55, 18, roof, 0, 6.2, 0);
  box(g, 21, 0.3, 16, mat(0xe9e7dd), 0, 5.8, 0);

  for (const px of [-9, 9]) {
    for (const pz of [-6, 6]) {
      box(g, 0.55, 5.8, 0.55, white, px, 2.9, pz);
    }
  }

  for (const px of [-6, 0, 6]) {
    box(g, 1.7, 2.6, 1.2, white, px, 1.4, 0);
    box(g, 1.25, 0.7, 0.12, dark, px, 2, 0.63);
    box(g, 0.12, 1.3, 0.12, dark, px + 1, 1.5, 0.2);
  }

  sign(g, "FUEL STATION",
    0, 7.7, 9.2, 17, "#bd3434", "#ffffff");

  finish(g, x, z);
}

/* HOTEL */

function hotel(x, z, style) {
  const g = new T.Group();

  const wall = mat(style % 2 ? 0xc9c1b2 : 0xb5c0c1);
  const trim = mat(0x45494a);

  const floors = 7 + style % 4;
  const height = floors * 3.2;

  box(g, 20, height, 17, wall, 0, height / 2, 0);

  for (let f = 0; f < floors; f++) {
    const yy = 1.8 + f * 3.2;

    for (const px of [-6, 0, 6]) {
      windowPanel(g, px, yy, 8.6, 2.7, 2);

      if ((f + style) % 2 === 0) {
        balcony(g, px, yy - 1.1, 9.1, 3, 0.8);
      }
    }
  }

  box(g, 22, 0.5, 18, trim, 0, height + 0.25, 0);
  box(g, 8, 2.5, 7, wall, 0, height + 1.5, 0);

  sign(g, "GRAND HOTEL",
    0, 3, 8.8, 12, "#253b4d", "#ffffff");

  finish(g, x, z);
}

/* ROYAL SIYAL HOUSE */

function siyAlHouse(x, z) {
  const g = new T.Group();

  const cream = mat(0xd8c9ad);
  const white = mat(0xeee5d4);
  const roof = mat(0x51443a);
  const dark = mat(0x342a24);

  box(g, 17, 10, 17, cream, 0, 5, 0);
  box(g, 9, 7.5, 15, white, -13, 3.75, 0);
  box(g, 9, 7.5, 15, white, 13, 3.75, 0);
  box(g, 11, 5, 11, white, 0, 12.3, -1);

  box(g, 18.5, 0.55, 18.5, gold, 0, 10.2, 0);
  box(g, 10.5, 0.45, 10.5, gold, 0, 15, -1);
  box(g, 10, 0.65, 10, roof, 0, 15.55, -1);

  box(g, 10, 0.5, 16, roof, -13, 7.65, 0);
  box(g, 10, 0.5, 16, roof, 13, 7.65, 0);

  balcony(g, 0, 10.5, 6.2, 10, 1.3, 0xe5d6b9);

  box(g, 9, 0.45, 5, gold, 0, 7.9, 10);

  for (const px of [-4, -2, 2, 4]) {
    cylinder(g, 0.36, 0.48, 7.1, white, px, 3.55, 9.2);
    cylinder(g, 0.62, 0.62, 0.3, gold, px, 7.2, 9.2);
  }

  box(g, 3.2, 4.5, 0.3, dark, 0, 2.25, 8.72);
  box(g, 1.15, 4.1, 0.08, gold, 0, 2.3, 8.9);

  for (const px of [-6, 6]) {
    windowPanel(g, px, 5.6, 8.62, 2.5, 2.8, 0x7b9aa4);
  }

  for (const px of [-16, -11, 11, 16]) {
    windowPanel(g, px, 4.2, 7.62, 2.1, 2.5, 0x7b9aa4);
  }

  for (const px of [-18, 18]) {
    box(g, 3.2, 9, 3.2, white, px, 4.5, -5);
    box(g, 3.7, 0.35, 3.7, gold, px, 9.1, -5);
    cone(g, 2.4, 3.2, roof, px, 10.8, -5);

    cylinder(g, 0.18, 0.18, 1.1,
      gold, px, 12.5, -5);
  }

  sign(g, "SIYAL HOUSE",
    0, 13.8, 9.2, 15, "#28231d", "#f2d59b");

  finish(g, x, z);
}

/* BUILDING INSTANCES */

function finalizeBatches() {
  city.updateMatrixWorld(true);

  Object.keys(batches).forEach(function (key) {
    const batch = batches[key];
    const count = batch.records.length;

    if (!count) return;

    const mesh = new T.InstancedMesh(
      batch.geometry,
      batch.material,
      count
    );

    mesh.name = "BuildingPartBatch";
    mesh.count = count;
    mesh.castShadow = false;
    mesh.receiveShadow = false;

    for (let i = 0; i < count; i++) {
      const record = batch.records[i];

      record.parent.updateMatrixWorld(true);

      worldMatrix.multiplyMatrices(
        record.parent.matrixWorld,
        record.matrix
      );

      mesh.setMatrixAt(i, worldMatrix);
    }

    mesh.instanceMatrix.needsUpdate = true;

    if (typeof mesh.computeBoundingSphere === "function") {
      mesh.computeBoundingSphere();
    }

    city.add(mesh);
  });
}

/* BUILD THE CITY */

function buildCity() {
  if (built) return;

  const centers = [];

  for (let p = -270; p <= 270; p += 60) {
    centers.push(p);
  }

  const shopNames = [
    "CITY MART",
    "PHARMACY",
    "FASHION HOUSE",
    "ELECTRONICS",
    "GROCERY STORE",
    "BAKERY",
    "MOBILE ZONE",
    "BOOK SHOP",
    "SUPERMARKET",
    "CAFE"
  ];

  let style = 0;

  for (let zi = 0; zi < centers.length; zi++) {
    for (let xi = 0; xi < centers.length; xi++) {
      const x = centers[xi];
      const z = centers[zi];

      style++;

      if (x === 30 && z === 30) {
        siyAlHouse(x, z);

      } else if (x === -90 && z === 30) {
        mall(x, z);

      } else if (x === 90 && z === -90) {
        hospital(x, z);

      } else if (x === -150 && z === -90) {
        school(x, z);

      } else if (x === 150 && z === 90) {
        fuelStation(x, z);

      } else if (x === -30 && z === 90) {
        djDryFruitShop(x, z);

      } else {
        const pattern = (xi * 7 + zi * 11) % 10;
        const downtown =
          Math.abs(x) <= 150 && Math.abs(z) <= 150;

        if (downtown && pattern === 0) {
          skyscraper(x, z, style);

        } else if (downtown && pattern === 1) {
          officeTower(x, z, style);

        } else if (pattern === 2 || pattern === 7) {
          hotel(x, z, style);

        } else if (pattern === 3 || pattern === 8) {
          shop(
            x,
            z,
            shopNames[(xi + zi * 3) % shopNames.length],
            style
          );

        } else if (pattern === 4 || pattern === 9) {
          apartment(x, z, style);

        } else if (pattern === 5) {
          officeTower(x, z, st
