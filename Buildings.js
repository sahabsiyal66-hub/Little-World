
/* LITTLE WORLD ❤️
   BUILDINGS.JS — CITY BUILDINGS V10
   Mobile Performance Optimized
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

// ======================================
// TEXTURES
// ======================================

const loader = new T.TextureLoader();

const concreteDiff = loader.load("./concrete_floor_worn_001_diff_2k.jpg?v=1");
const concreteRough = loader.load("./concrete_floor_worn_001_rough_2k.jpg?v=1");

concreteDiff.wrapS = T.RepeatWrapping;
concreteDiff.wrapT = T.RepeatWrapping;
concreteDiff.repeat.set(2, 2);

concreteRough.wrapS = T.RepeatWrapping;
concreteRough.wrapT = T.RepeatWrapping;
concreteRough.repeat.set(2, 2);

if (T.sRGBEncoding !== undefined) {
  concreteDiff.encoding = T.sRGBEncoding;
}

// ======================================
// MATERIAL CACHE
// ======================================

const materialCache = new Map();

function mat(color, roughness = 0.85, metalness = 0) {
  const key = [color, roughness, metalness].join("_");

  if (materialCache.has(key)) {
    return materialCache.get(key);
  }

  const material = new T.MeshStandardMaterial({
    color,
    roughness,
    metalness
  });

  materialCache.set(key, material);
  return material;
}

function concrete(color = 0xb9b5ad) {
  const key = "concrete_" + color;

  if (materialCache.has(key)) {
    return materialCache.get(key);
  }

  const material = new T.MeshStandardMaterial({
    color,
    map: concreteDiff,
    roughnessMap: concreteRough,
    roughness: 1,
    metalness: 0
  });

  materialCache.set(key, material);
  return material;
}

const M = {
  cream: concrete(0xb9b5ad),
  white: mat(0xf0eee8),
  grey: concrete(0x858585),
  dark: mat(0x30343a),
  glass: new T.MeshStandardMaterial({
    color: 0x6d9eae,
    roughness: 0.2,
    metalness: 0.35,
    transparent: true,
    opacity: 0.72
  }),
  blue: mat(0x477c9e),
  red: mat(0xa94b42),
  yellow: mat(0xd6ad58),
  green: mat(0x547b5b),
  gold: mat(0xc6a04c, 0.35, 0.65),
  stone: concrete(0xa9a49b),
  black: mat(0x202329)
};

// ======================================
// GEOMETRY CACHE
// ======================================

const boxGeometryCache = new Map();
const cylinderGeometryCache = new Map();

function getBoxGeometry(w, h, d) {
  const key = [w, h, d].join("_");

  if (!boxGeometryCache.has(key)) {
    boxGeometryCache.set(
      key,
      new T.BoxGeometry(w, h, d)
    );
  }

  return boxGeometryCache.get(key);
}

function getCylinderGeometry(r1, r2, h, segments = 12) {
  const key = [r1, r2, h, segments].join("_");

  if (!cylinderGeometryCache.has(key)) {
    cylinderGeometryCache.set(
      key,
      new T.CylinderGeometry(r1, r2, h, segments)
    );
  }

  return cylinderGeometryCache.get(key);
}

// ======================================
// BASIC HELPERS
// ======================================

function box(parent, w, h, d, material, x, y, z) {
  const mesh = new T.Mesh(
    getBoxGeometry(w, h, d),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  parent.add(mesh);

  return mesh;
}

function cylinder(parent, r1, r2, h, material, x, y, z) {
  const mesh = new T.Mesh(
    getCylinderGeometry(r1, r2, h),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  parent.add(mesh);

  return mesh;
}

// ======================================
// SIGNS
// ======================================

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

  if (text.length > 19) ctx.font = "bold 54px Arial";
  if (text.length > 25) ctx.font = "bold 43px Arial";

  ctx.fillText(text, 512, 128, 950);

  const texture = new T.CanvasTexture(canvas);

  if (T.sRGBEncoding !== undefined) {
    texture.encoding = T.sRGBEncoding;
  }

  return texture;
}

function sign(parent, text, x, y, z, width, options = {}) {
  box(parent, width + 0.5, 3.2, 0.45, M.dark, x, y, z);

  const board = new T.Mesh(
    new T.PlaneGeometry(width, 2.8),
    new T.MeshBasicMaterial({
      map: makeTextTexture(text, options)
    })
  );

  board.position.set(x, y, z + 0.24);
  board.castShadow = false;
  board.receiveShadow = false;
  parent.add(board);
}

function windowPanel(parent, x, y, z, w = 2.2, h = 2.5) {
  box(parent, w + 0.22, h + 0.22, 0.18, M.dark, x, y, z);
  box(parent, w, h, 0.12, M.glass, x, y, z + 0.12);
  box(parent, 0.09, h, 0.08, M.white, x, y, z + 0.2);
  box(parent, w, 0.09, 0.08, M.white, x, y, z + 0.2);
}

// ======================================
// 3D MODEL LOADING CACHE
// ======================================

const gltfLoader = T.GLTFLoader ? new T.GLTFLoader() : null;

const buildingModelCache = Object.create(null);
const buildingModelPending = Object.create(null);

function loadArchitecturalModel(
  file, x, z, maxW, maxH, maxD, name, onError
) {
  if (!gltfLoader) {
    console.error("GLTFLoader unavailable:", file);
    if (onError) onError();
    return;
  }

  function placeModel(source) {
    const model = source.clone(true);
    model.name = name;

    model.traverse(function (node) {
      if (node.isMesh) {
        node.castShadow = false;
        node.receiveShadow = false;
      }
    });

    model.updateMatrixWorld(true);

    const bounds = new T.Box3().setFromObject(model);
    const size = bounds.getSize(new T.Vector3());

    if (
      ![size.x, size.y, size.z].every(Number.isFinite) ||
      size.x <= 0 || size.y <= 0 || size.z <= 0
    ) {
      console.error("Invalid model dimensions:", file);
      if (onError) onError();
      return;
    }

    const scale = Math.min(
      maxW / size.x,
      maxH / size.y,
      maxD / size.z
    );

    model.scale.setScalar(scale);
    model.updateMatrixWorld(true);

    const fitted = new T.Box3().setFromObject(model);
    const center = fitted.getCenter(new T.Vector3());

    model.position.x += x - center.x;
    model.position.z += z - center.z;
    model.position.y -= fitted.min.y;

    city.add(model);
  }

  // Model pehle load ho chuka hai
  if (buildingModelCache[file]) {
    placeModel(buildingModelCache[file]);
    return;
  }

  // Isi model ki loading pehle se chal rahi hai
  if (buildingModelPending[file]) {
    buildingModelPending[file].push(placeModel);
    return;
  }

  buildingModelPending[file] = [placeModel];

  gltfLoader.load(
    "./" + file + "?v=2",

    function (gltf) {
      buildingModelCache[file] = gltf.scene;

      const waiting = buildingModelPending[file] || [];
      delete buildingModelPending[file];

      waiting.forEach(function (callback) {
        callback(gltf.scene);
      });

      console.log("3D building cached:", file);
    },

    undefined,

    function (error) {
      console.error("Building model failed:", file, error);

      const waiting = buildingModelPending[file] || [];
      delete buildingModelPending[file];

      waiting.forEach(function () {
        // Har building ka apna fallback neeche chalega
      });

      // Error callbacks alag store karne ke liye
      // neeche fallback queue use hoti hai.
      const errors = buildingModelErrors[file] || [];
      delete buildingModelErrors[file];

      errors.forEach(function (callback) {
        if (callback) callback();
      });
    }
  );

  if (!buildingModelErrors[file]) {
    buildingModelErrors[file] = [];
  }

  if (onError) {
    buildingModelErrors[file].push(onError);
  }
}

const buildingModelErrors = Object.create(null);

// ======================================
// OLD BUILDING FALLBACK
// ======================================

function addGenericBuildingFallback(x, z, index) {
  const group = new T.Group();
  group.position.set(x, 0, z);

  const palettes = [
    { wall: 0xd2c4ad, trim: 0xeee4d2, accent: 0x805b43, glass: 0x527b8b },
    { wall: 0xb8c5c4, trim: 0xe5e8e2, accent: 0x526b70, glass: 0x416b82 },
    { wall: 0xc9b7a4, trim: 0xf0dfc8, accent: 0x9a684b, glass: 0x526f7d },
    { wall: 0xb7b8b2, trim: 0xe4e0d5, accent: 0x6b706b, glass: 0x3d6477 },
    { wall: 0xd1c7b8, trim: 0xf1e8d9, accent: 0x8b765d, glass: 0x52798a },
    { wall: 0xaeb9b5, trim: 0xdfe5df, accent: 0x53645d, glass: 0x456e7d },
    { wall: 0xc7b9b0, trim: 0xe9ded5, accent: 0x79564d, glass: 0x4d7181 },
    { wall: 0xc0c4ca, trim: 0xe9edf0, accent: 0x687b91, glass: 0x45677e }
  ];

  const palette = palettes[index % palettes.length];
  const style = index % 8;
  const width = 10 + (index % 3) * 1.2;
  const depth = 9.5 + (index % 2) * 1.5;
  const floors = 2 + (index % 5);
  const floorH = 3.05;
  const height = floors * floorH;

  const wall = concrete(palette.wall);
  const trim = mat(palette.trim, 0.82);
  const accent = mat(palette.accent, 0.78);

  const glassKey = "building_glass_" + palette.glass;
  let glass = materialCache.get(glassKey);

  if (!glass) {
    glass = new T.MeshStandardMaterial({
      color: palette.glass,
      roughness: 0.22,
      metalness: 0.28,
      transparent: true,
      opacity: 0.82
    });
    materialCache.set(glassKey, glass);
  }

  box(group, width, height, depth, wall, 0, height / 2 + 0.35, 0);
  box(group, width + 0.45, 0.55, depth + 0.45, accent, 0, 0.3, 0);
  box(group, width + 0.35, 0.28, depth + 0.35, trim, 0, height + 0.48, 0);

  for (let f = 1; f < floors; f++) {
    const y = 0.35 + f * floorH;
    box(group, width + 0.18, 0.13, depth + 0.18,
      style % 2 ? accent : trim, 0, y, 0);
  }

  const cols = width > 11 ? 4 : 3;
  const spacing = width / (cols + 0.3);

  for (let f = 0; f < floors; f++) {
    const y = 1.9 + f * floorH;

    for (let c = 0; c < cols; c++) {
      const wx = -width / 2 + spacing * (c + 0.65);
      const ww = style === 3 ? 1.35 : 1.55;
      const wh = style === 5 ? 1.65 : 1.85;

      box(group, ww + 0.32, wh + 0.34, 0.2,
        accent, wx, y, depth / 2 + 0.12);

      box(group, ww, wh, 0.12,
        glass, wx, y, depth / 2 + 0.25);

      box(group, 0.07, wh, 0.08,
        trim, wx, y, depth / 2 + 0.32);

      box(group, ww + 0.22, 0.12, 0.28,
        trim, wx, y - wh / 2 - 0.12, depth / 2 + 0.28);

      box(group, ww + 0.22, 0.12, 0.22,
        trim, wx, y + wh / 2 + 0.12, depth / 2 + 0.25);
    }
  }

  for (let f = 0; f < floors; f++) {
    const y = 1.9 + f * floorH;

    for (const side of [-1, 1]) {
      box(group, 0.18, 1.45, 1.55, accent,
        side * (width / 2 + 0.08), y, -1.8);

      box(group, 0.12, 1.22, 1.32, glass,
        side * (width / 2 + 0.19), y, -1.8);
    }
  }

  if (style === 0 || style === 4) {
    for (let f = 1; f < floors; f++) {
      const y = 1.1 + f * floorH;

      for (const bx of [-width * 0.27, width * 0.27]) {
        box(group, 2.65, 0.18, 1.15, trim, bx, y, depth / 2 + 0.62);
        box(group, 2.65, 0.12, 0.12, accent, bx, y + 0.62, depth / 2 + 1.12);
        box(group, 0.12, 0.72, 0.12, accent, bx - 1.25, y + 0.34, depth / 2 + 1.12);
        box(group, 0.12, 0.72, 0.12, accent, bx + 1.25, y + 0.34, depth / 2 + 1.12);
      }
    }
  } else if (style === 1 || style === 6) {
    for (const fx of [-width / 2 + 0.35, 0, width / 2 - 0.35]) {
      box(group, 0.28, height, 0.32, accent,
        fx, height / 2 + 0.35, depth / 2 + 0.22);
    }

    box(group, width * 0.34, 0.22, 0.38,
      trim, 0, height - 0.55, depth / 2 + 0.25);
  } else if (style === 2 || style === 7) {
    box(group, 2.5, 3.0, 0.28, accent, 0, 1.85, depth / 2 + 0.22);
    box(group, 1.75, 2.55, 0.12, glass, 0, 1.7, depth / 2 + 0.4);
    box(group, width + 0.65, 0.32, 0.55,
      accent, 0, height - 0.15, depth / 2 + 0.12);
  } else {
    box(group, width * 0.68, 2.45, 0.16,
      accent, 0, 1.85, depth / 2 + 0.18);

    box(group, width * 0.63, 2.18, 0.12,
      glass, 0, 1.85, depth / 2 + 0.29);

    box(group, width * 0.7, 0.18, 1.0,
      trim, 0, 3.25, depth / 2 + 0.48);
  }

  box(group, 1.45, 2.45, 0.2, accent, 0, 1.58, depth / 2 + 0.18);
  box(group, 1.2, 2.2, 0.12, mat(0x343b40, 0.5), 0, 1.5, depth / 2 + 0.3);
  box(group, 2.25, 0.18, 1.0, trim, 0, 0.18, depth / 2 + 0.48);

  if (style === 2 || style === 5) {
    box(group, width + 0.7, 0.5, depth + 0.7, accent, 0, height + 0.78, 0);
    box(group, width * 0.62, 1.45, depth * 0.58, wall, 0, height + 1.7, -0.2);
    box(group, width * 0.66, 0.2, depth * 0.62, trim, 0, height + 2.48, -0.2);
  } else {
    box(group, width + 0.55, 0.7, 0.35, accent, 0, height + 0.8, depth / 2 - 0.12);
    box(group, 0.35, 0.7, depth + 0.45, accent, -width / 2 + 0.12, height + 0.8, 0);
    box(group, 0.35, 0.7, depth + 0.45, accent, width / 2 - 0.12, height + 0.8, 0);
    box(group, width + 0.55, 0.7, 0.35, accent, 0, height + 0.8, -depth / 2 + 0.12);
  }

  if (index % 3 === 0) {
    box(group, 1.7, 1.25, 1.7, mat(0x777e80),
      width * 0.25, height + 1.15, -depth * 0.2);

    cylinder(group, 0.18, 0.18, 0.65, accent,
      width * 0.25, height + 2.05, -depth * 0.2);
  }

  city.add(group);
}

// ======================================
// REAL APARTMENTS AND HOUSES
// ======================================

function addGenericBuilding(x, z, index) {
  const isApartment = index % 3 !== 2;

  const file = isApartment
    ? "modern-apartment-building.glb"
    : "modern-two-story-house.glb";

  loadArchitecturalModel(
    file,
    x, z,
    isApartment ? 15 : 14,
    isApartment ? 25 : 11,
    isApartment ? 14 : 13,
    (isApartment ? "Modern_Apartment_" : "Modern_House_") + index,
    function () {
      addGenericBuildingFallback(x, z, index);
    }
  );
}

// ======================================
// SHOPS
// ======================================

function addShop(x, z, name, style = 0) {
  const group = new T.Group();
  group.position.set(x, 0, z);

  const wallColors = [
    0xbeb8ad, 0xb8bdc0, 0xbdb2a8,
    0xb5bfbd, 0xbcbab2, 0xbab0a5
  ];

  const wall = concrete(wallColors[style % wallColors.length]);

  const width = 14;
  const depth = 10;
  const height = 8;

  box(group, width, height, depth, wall, 0, height / 2, 0);
  box(group, width + 0.4, 0.35, depth + 0.4, M.dark, 0, height + 0.15, 0);

  const signColors = [
    "#263d53", "#472c27", "#315d54",
    "#633c48", "#344c6a", "#4d4a35"
  ];

  sign(group, name, 0, 6.7, depth / 2 + 0.25, 13.3, {
    background: signColors[style % signColors.length],
    color: "#ffffff",
    border: "#e4c16c"
  });

  box(group, 8.8, 3.4, 0.18, M.dark, -1.7, 2.15, depth / 2 + 0.12);
  box(group, 8.45, 3.05, 0.12, M.glass, -1.7, 2.15, depth / 2 + 0.24);
  box(group, 1.6, 3.3, 0.22, M.dark, 4.9, 1.85, depth / 2 + 0.15);
  box(group, 1.35, 3.05, 0.12, M.glass, 4.9, 1.85, depth / 2 + 0.27);
  box(group, 10.5, 0.25, 1.2, M.stone, -0.5, 0.15, depth / 2 + 0.7);

  const awningColor = [
    0x315c86, 0x9a493d, 0x3e806d,
    0x873f52, 0x4c638b, 0x9a7440
  ][style % 6];

  box(group, 14.2, 0.35, 1.3, mat(awningColor), 0, 4.2, depth / 2 + 0.65);

  windowPanel(group, -3.7, 5.1, depth / 2 + 0.1, 2.2, 1.3);
  windowPanel(group, 0, 5.1, depth / 2 + 0.1, 2.2, 1.3);
  windowPanel(group, 3.7, 5.1, depth / 2 + 0.1, 2.2, 1.3);

  city.add(group);
}

// ======================================
// SIYAL HOUSE FALLBACK
// ======================================

function addSiyalHouseFallback(x, z) {
  const group = new T.Group();
  group.position.set(x, 0, z);

  const cream = concrete(0xbcb3a4);
  const royal = mat(0x9c7a43, 0.35, 0.45);

  box(group, 18, 9, 14, cream, 0, 4.5, 0);
  box(group, 19, 0.5, 15, royal, 0, 9.1, 0);
  box(group, 5, 7, 12, M.white, -11.5, 3.5, 0);
  box(group, 5, 7, 12, M.white, 11.5, 3.5, 0);
  box(group, 5, 6, 0.7, royal, 0, 3, 7.1);
  box(group, 2.3, 4.5, 0.8, M.dark, 0, 2.25, 7.55);

  for (const px of [-7, -3.5, 3.5, 7]) {
    cylinder(group, 0.48, 0.62, 6, M.white, px, 3, 7.35);
    cylinder(group, 0.75, 0.75, 0.35, royal, px, 6.1, 7.35);
    cylinder(group, 0.75, 0.75, 0.35, royal, px, 0.2, 7.35);
  }

  for (const px of [-6, 0, 6]) {
    windowPanel(group, px, 6.8, 7.12, 2.5, 2.4);
  }

  box(group, 7, 0.45, 4, royal, 0, 9.7, 0);
  cylinder(group, 1.0, 0.5, 2.0, royal, 0, 11, 0);

  sign(group, "SIYAL HOUSE", 0, 12.2, 7.6, 16, {
    background: "#33251b",
    color: "#ffe6a3",
    border: "#d8b45e"
  });

  box(group, 23, 0.18, 5, mat(0x58734a), 0, 0.05, 11.5);
  box(group, 7, 0.16, 12, mat(0xaaa69d), 0, 0.12, 16);

  for (const px of [-11, 11]) {
    box(group, 1.4, 4.5, 1.4, royal, px, 2.25, 17);
    box(group, 2, 0.5, 2, M.white, px, 4.6, 17);
  }

  cylinder(group, 2.2, 2.5, 0.5, M.stone, 0, 0.35, 12.5);
  cylinder(group, 0.55, 0.8, 1.2, royal, 0, 1.0, 12.5);

  city.add(group);
}

// ======================================
// REAL ROYAL SIYAL HOUSE
// ======================================

function addSiyalHouse(x, z) {
  loadArchitecturalModel(
    "luxury-mansion.glb",
    x, z,
    34, 19, 29,
    "SIYAL_HOUSE_Royal_Mansion",
    function () {
      addSiyalHouseFallback(x, z);
    }
  );
}

// ======================================
// MALL
// ======================================

function addMall(x, z) {
  const group = new T.Group();
  group.position.set(x, 0, z);

  box(group, 20, 12, 15, concrete(0xb8b9b5), 0, 6, 0);
  box(group, 20.5, 0.5, 15.5, M.dark, 0, 12.2, 0);
  box(group, 18, 7, 0.2, M.glass, 0, 4.5, 7.6);

  for (const px of [-7, -3.5, 3.5, 7]) {
    box(group, 0.25, 7.5, 0.3, M.white, px, 4.5, 7.8);
  }

  sign(group, "GRAND CITY MALL", 0, 10.2, 7.9, 18, {
    background: "#263d53",
    color: "#ffffff"
  });

  city.add(group);
}

// ======================================
// HOSPITAL
// ======================================

function addHospital(x, z) {
  const group = new T.Group();
  group.position.set(x, 0, z);

  box(group, 17, 13, 14, concrete(0xc0beb7), 0, 6.5, 0);
  box(group, 18, 0.5, 15, M.grey, 0, 13.2, 0);

  sign(group, "CITY HOSPITAL", 0, 11.3, 7.2, 15, {
    background: "#f3f3f3",
    color: "#b52e35",
    border: "#b52e35"
  });

  box(group, 3, 4, 0.2, mat(0xb9d9e6), 0, 2.5, 7.2);
  box(group, 2.8, 0.65, 0.25, mat(0xc83238), 0, 8.5, 7.4);
  box(group, 0.65, 2.8, 0.25, mat(0xc83238), 0, 8.5, 7.4);

  city.add(group);
}

// ======================================
// SCHOOL
// ======================================

function addSchool(x, z) {
  const group = new T.Group();
  group.position.set(x, 0, z);

  box(group, 17, 8, 14, concrete(0xbeb5a4), 0, 4, 0);
  box(group, 18, 0.5, 15, mat(0x9a493d), 0, 8.2, 0);

  sign(group, "CITY SCHOOL", 0, 6.7, 7.2, 15, {
    background: "#24466a",
    color: "#ffffff"
  });

  for (const px of [-5, 0, 5]) {
    windowPanel(group, px, 3.8, 7.2, 2.5, 2.5);
  }

  city.add(group);
}

// ======================================
// FUEL STATION
// ======================================

function addFuelStation(x, z) {
  const group = new T.Group();
  group.position.set(x, 0, z);

  box(group, 18, 0.7, 13, concrete(0xb8b9b7), 0, 5.5, 0);
  box(group, 18.2, 0.35, 13.2, mat(0xc43c37), 0, 5.95, 0);

  sign(group, "FUEL STATION", 0, 7.2, 6.8, 16, {
    background: "#bd3434",
    color: "#ffffff"
  });

  for (const px of [-7, 7]) {
    for (const pz of [-4.5, 4.5]) {
      box(group, 0.55, 5, 0.55, M.white, px, 2.5, pz);
    }
  }

  for (const px of [-5, 0, 5]) {
    box(group, 1.5, 2.6, 1.1, M.white, px, 1.4, 0);
    box(group, 1.2, 0.7, 0.15, mat(0x252d34), px, 2.0, 0.62);
    box(group, 0.2, 1.4, 0.2, mat(0x242424), px + 0.9, 1.5, 0.2);
  }

  city.add(group);
}

// ======================================
// BUILD CITY
// =======================
