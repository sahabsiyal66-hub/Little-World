
/* LITTLE WORLD ❤️
   BUILDINGS.JS — COMPLETE CITY V4
   100 planned buildings, unique shops,
   D.J DRY FRUITS & NIMKO, SIYAL HOUSE.
   Optimized for Three.js r128 and mobile.
*/

(function () {
"use strict";

const T = window.THREE;
if (!T) {
  console.error("Buildings.js: Three.js not loaded");
  return;
}

const api = window.LittleWorld = window.LittleWorld || {};

/* MATERIALS */

function mat(color, roughness, metalness) {
  return new T.MeshStandardMaterial({
    color: color,
    roughness: roughness === undefined ? 0.8 : roughness,
    metalness: metalness || 0
  });
}

const M = {
  cream: mat(0xe5d5b9),
  white: mat(0xe9e8e2),
  sand: mat(0xc4ad8d),
  grey: mat(0x858b8b),
  blue: mat(0x9eafbd),
  brown: mat(0x76543a),
  dark: mat(0x202b32, 0.65),
  glass: mat(0x477b91, 0.22, 0.3),
  metal: mat(0x56636a, 0.4, 0.55),
  gold: mat(0xc9a35d, 0.4, 0.4),
  stone: mat(0xaaa397),
  roof: mat(0x66635e),
  green: mat(0x376c50)
};

/* HELPERS */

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

function plane(parent, w, h, material, x, y, z) {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(w, h),
    material
  );

  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

/* SIGN TEXTURES */

function makeSign(name, color, subtitle) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;

  const c = canvas.getContext("2d");

  c.fillStyle = color;
  c.fillRect(0, 0, 1024, 256);

  c.strokeStyle = "#e6c47e";
  c.lineWidth = 12;
  c.strokeRect(12, 12, 1000, 232);

  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = "#ffffff";
  c.shadowColor = "#000000";
  c.shadowBlur = 7;

  let fontSize = name.length > 19 ? 47 :
                 name.length > 13 ? 60 : 76;

  c.font = "bold " + fontSize + "px Arial";
  c.fillText(name, 512, 105, 950);

  c.shadowBlur = 0;
  c.fillStyle = "#f5dca7";
  c.font = "bold 27px Arial";
  c.fillText(subtitle || "WELCOME • QUALITY • SERVICE", 512, 198);

  const texture = new T.CanvasTexture(canvas);
  texture.anisotropy = 2;
  return texture;
}

/* POSTER TEXTURES */

function makePoster(type) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 384;

  const c = canvas.getContext("2d");

  const themes = {
    dry: ["#382116", "#e6bd75"],
    grocery: ["#1f593a", "#f3d58c"],
    fashion: ["#49314d", "#f0c7a4"],
    cafe: ["#74452c", "#f6dca9"],
    food: ["#922f27", "#ffe1a0"],
    health: ["#176d7b", "#ffffff"],
    tech: ["#203c70", "#a1eaff"],
    mall: ["#46315c", "#f4d28b"],
    school: ["#304d80", "#ffdf91"],
    fuel: ["#244c78", "#f4d58b"]
  };

  const theme = themes[type] || themes.grocery;

  c.fillStyle = theme[0];
  c.fillRect(0, 0, 256, 384);

  c.strokeStyle = theme[1];
  c.lineWidth = 9;
  c.strokeRect(8, 8, 240, 368);

  c.fillStyle = theme[1];

  if (type === "dry") {
    const nuts = [
      [82, 120, "#c58b45"],
      [170, 125, "#dfbb65"],
      [125, 195, "#8d5a32"],
      [75, 235, "#c18a43"],
      [178, 240, "#74502e"]
    ];

    nuts.forEach(function (n) {
      c.fillStyle = n[2];
      c.beginPath();
      c.ellipse(n[0], n[1], 22, 34, 0.4, 0, Math.PI * 2);
      c.fill();
    });

  } else {
    c.beginPath();
    c.arc(128, 135, 67, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = theme[0];
    if (type === "health") {
      c.fillRect(117, 85, 22, 100);
      c.fillRect(78, 124, 100, 22);
    } else if (type === "tech") {
      c.fillRect(93, 90, 70, 90);
    } else {
      c.beginPath();
      c.arc(128, 135, 35, 0, Math.PI * 2);
      c.fill();
    }
  }

  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = "#ffffff";
  c.font = "bold 25px Arial";
  c.fillText(
    type === "dry" ? "DRY FRUITS" : type.toUpperCase(),
    128, 290
  );

  c.fillStyle = theme[1];
  c.font = "bold 17px Arial";
  c.fillText(
    type === "dry" ? "& NIMKO" : "BEST QUALITY",
    128, 325
  );

  const texture = new T.CanvasTexture(canvas);
  texture.anisotropy = 2;
  return texture;
}

/* SHOP CATALOG */

const shops = [
  {
    name: "D.J DRY FRUITS & NIMKO",
    type: "dry",
    color: "#382116",
    awning: 0x81552f,
    subtitle: "THE TASTE OF QUALITY",
    special: true
  },
  {
    name: "GROCERY STORE",
    type: "grocery",
    color: "#205b3b",
    awning: 0x32784c
  },
  {
    name: "FASHION HOUSE",
    type: "fashion",
    color: "#49314d",
    awning: 0x775276
  },
  {
    name: "LITTLE CAFE",
    type: "cafe",
    color: "#74452c",
    awning: 0x9b633c
  },
  {
    name: "CITY RESTAURANT",
    type: "food",
    color: "#922f27",
    awning: 0xb74732
  },
  {
    name: "CITY PHARMACY",
    type: "health",
    color: "#176c78",
    awning: 0x247f8b
  },
  {
    name: "TECH WORLD",
    type: "tech",
    color: "#203e71",
    awning: 0x315b92
  },
  {
    name: "SUPER MARKET",
    type: "grocery",
    color: "#24714e",
    awning: 0x36895f
  },
  {
    name: "FRESH BAKERY",
    type: "food",
    color: "#9a6032",
    awning: 0xb67a43
  },
  {
    name: "GRAND CITY MALL",
    type: "mall",
    color: "#46315c",
    awning: 0x70508b
  },
  {
    name: "CITY HOSPITAL",
    type: "health",
    color: "#176c78",
    awning: 0x247f8b
  },
  {
    name: "CITY SCHOOL",
    type: "school",
    color: "#304d80",
    awning: 0x456a9c
  },
  {
    name: "FUEL STATION",
    type: "fuel",
    color: "#244c78",
    awning: 0x315f91
  }
];

/* SHOP FRONT */

function addShop(parent, w, d, shop, facing) {
  const front = facing * (d / 2);

  // Large signboard
  box(
    parent, w + 0.25, 0.85, 0.20,
    M.dark, 0, 3.45, front
  );

  const signMaterial = new T.MeshBasicMaterial({
    map: makeSign(shop.name, shop.color, shop.subtitle),
    side: T.DoubleSide,
    toneMapped: false
  });

  plane(
    parent, w - 0.25, 0.66,
    signMaterial, 0, 3.45, front + facing * 0.12
  );

  // Glass shop display
  box(
    parent, w - 1.65, 1.95, 0.08,
    M.glass, -0.30, 1.65, front + facing * 0.09
  );

  // Entrance door
  box(
    parent, 0.85, 2.1, 0.13,
    M.dark, w / 2 - 0.65, 1.65, front + facing * 0.13
  );

  box(
    parent, 0.68, 1.88, 0.06,
    M.glass, w / 2 - 0.65, 1.67, front + facing * 0.20
  );

  // Poster frame
  box(
    parent, 0.88, 1.45, 0.10,
    M.dark, -w / 2 + 0.58, 1.65, front + facing * 0.12
  );

  const posterMaterial = new T.MeshBasicMaterial({
    map: makePoster(shop.type),
    side: T.DoubleSide,
    toneMapped: false
  });

  plane(
    parent, 0.76, 1.31,
    posterMaterial,
    -w / 2 + 0.58,
    1.65,
    front + facing * 0.18
  );

  // Individual coloured awning
  box(
    parent, w + 0.35, 0.14, 0.62,
    mat(shop.awning), 0, 2.83, front + facing * 0.35
  );

  box(
    parent, w + 0.35, 0.10, 0.10,
    M.white, 0, 2.75, front + facing * 0.65
  );

  // Entrance step
  box(
    parent, w * 0.72, 0.12, 0.40,
    M.stone, 0, 0.07, front + facing * 0.32
  );
}

/* BUILDING CREATOR */

function createBuilding(x, z, index, shop, city) {
  const g = new T.Group();

  const floors = shop
    ? (shop.special ? 2 : 2)
    : 2 + (index % 5);

  const w = shop && shop.name === "GRAND CITY MALL"
    ? 9.2
    : 6.8 + (index % 3) * 0.45;

  const d = shop && shop.name === "GRAND CITY MALL"
    ? 8.2
    : 7.0 + (index % 2) * 0.5;

  const floorH = 3.0;
  const height = floors * floorH;

  const walls = [
    M.cream, M.white, M.sand, M.grey, M.blue
  ];

  const wall = shop ? M.cream : walls[index % walls.length];

  // Main structure
  box(g, w, height, d, wall, 0, height / 2, 0);

  const facing = z < 0 ? 1 : -1;
  const front = facing * (d / 2);

  if (shop) {
    addShop(g, w, d, shop, facing);
  } else {
    // Ground-floor entrance and windows
    box(
      g, 1.0, 2.15, 0.12,
      M.brown, 0, 1.12, front + facing * 0.08
    );

    box(
      g, 1.65, 1.30, 0.10,
      M.glass, -w * 0.28, 1.65, front + facing * 0.08
    );

    box(
      g, 1.65, 1.30, 0.10,
      M.glass, w * 0.28, 1.65, front + facing * 0.08
    );
  }

  // Continuous floor windows: fewer objects than individual frames
  for (let f = 1; f < floors; f++) {
    const y = f * floorH + 1.35;

    box(
      g, w * 0.72, 1.35, 0.09,
      M.glass, 0, y, front + facing * 0.07
    );

    // One central divider
    box(
      g, 0.07, 1.35, 0.11,
      M.metal, 0, y, front + facing * 0.13
    );

    // Balcony on selected buildings
    if (index % 3 === 0 && w > 7) {
      box(
        g, w * 0.76, 0.12, 0.55,
        M.stone, 0, y - 0.78, front + facing * 0.32
      );

      box(
        g, w * 0.76, 0.07, 0.07,
        M.metal, 0, y - 0.20, front + facing * 0.57
      );
    }
  }

  // Roof slab
  box(
    g, w + 0.25, 0.24, d + 0.25,
    M.roof, 0, height + 0.12, 0
  );

  // Rooftop details on selected buildings
  if (index % 4 === 0) {
    box(
      g, w * 0.32, 1.0, d * 0.32,
      M.stone, 0, height + 0.72, 0
    );

    box(
      g, 0.9, 0.9, 0.9,
      M.dark, w * 0.28, height + 0.7, -d * 0.22
    );
  }

  // Gold facade trims
  if (index % 2 === 0) {
    box(
      g, 0.08, height, 0.09,
      M.gold, -w / 2 + 0.12, height / 2, front + facing * 0.05
    );

    box(
      g, 0.08, height, 0.09,
      M.gold, w / 2 - 0.12, height / 2, front + facing * 0.05
    );
  }

  g.position.set(x, 0, z);
  g.name = shop
    ? "Shop_" + shop.name.replace(/[^a-z0-9]/gi, "_")
    : "City_Building_" + index;

  city.add(g);
}

/* SIYAL HOUSE — ROYAL MANSION */

function addSiyalHouse(city) {
  const house = new T.Group();
  house.name = "SIYAL_HOUSE";

  const cream = mat(0xe8d6b5);
  const royal = mat(0x382116);
  const gold = mat(0xd0ad69, 0.35, 0.5);
  const garden = mat(0x376c42);
  const glass = mat(0x476b7c, 0.2, 0.3);

  // Estate garden base
  box(house, 34, 0.18, 30, garden, 0, 0.02, 0);

  // Main mansion
  box(house, 19, 9, 15, cream, 0, 4.55, 0);

  // Main upper section
  box(house, 13, 5, 12, cream, 0, 11.4, -0.5);

  // Royal roof
  box(house, 20, 0.45, 16, royal, 0, 9.15, 0);
  box(house, 14, 0.4, 13, gold, 0, 14.0, -0.5);

  // Grand entrance
  box(house, 3.2, 4.5, 0.30, royal, 0, 2.35, 7.65);
  box(house, 3.45, 0.20, 0.45, gold, 0, 4.75, 7.75);

  // Entrance columns
  [-5, 5].forEach(function (x) {
    box(house, 0.55, 5.2, 0.55, gold, x, 2.65, 7.55);
    box(house, 0.9, 0.25, 0.9, gold, x, 5.25, 7.55);
  });

  // Large windows
  [-6, -3, 3, 6].forEach(function (x) {
    box(house, 1.8, 2.7, 0.12, glass, x, 3.8, 7.60);
    box(house, 1.8, 2.7, 0.12, glass, x, 10.8, 5.55);
  });

  // Side wings
  [-1, 1].forEach(function (side) {
    box(
      house, 5.0, 5.5, 9.0,
      cream, side * 12, 2.8, -1
    );
    box(
      house, 5.3, 0.3, 9.3,
      gold, side * 12, 5.65, -1
    );
  });

  // Front steps
  box(house, 9, 0.25, 1.2, gold, 0, 0.22, 8.5);
  box(house, 7, 0.22, 1.0, cream, 0, 0.42, 9.3);

  // Royal name sign
  const nameMat = new T.MeshBasicMaterial({
    map: makeSign("SIYAL HOUSE", "#382116", "ROYAL RESIDENCE"),
    side: T.DoubleSide,
    toneMapped: false
  });

  box(house, 12.5, 1.25, 0.25, royal, 0, 6.2, 7.8);
  plane(house, 12.0, 0.95, nameMat, 0, 6.2, 7.95);

  // Fountain
  const fountainMat = mat(0x9db5b9, 0.2, 0.3);
  const fountain = new T.Mesh(
    new T.CylinderGeometry(2.0, 2.3, 0.45, 16),
    gold
  );
  fountain.position.set(0, 0.35, 13);
  house.add(fountain);

  const water = new T.Mesh(
    new T.CylinderGeometry(1.7, 1.7, 0.12, 16),
    fountainMat
  );
  water.position.set(0, 0.62, 13);
  house.add(water);

  // Entrance gates
  [-13, 13].forEach(function (x) {
    box(house, 0.45, 3.2, 0.45, gold, x, 1.6, 14);
    box(house, 3.2, 0.18, 0.25, royal, x * 0.5, 2.7, 14);
  });

  // Driveway
  box(house, 7, 0.08, 9, M.stone, 0, 0.14, 19);

  house.position.set(88, 0, 0);
  city.add(house);
}

/* CITY GENERATION */

function addBuildings(scene) {
  if (!scene || !scene.isScene) {
    console.error("Buildings.js: Valid scene required");
    return false;
  }

  const city = new T.Group();
  city.name = "LittleWorld_Complete_City_V4";

  // Five building positions in each road block.
  // Roads are centred at -60, 0 and 60.
  const distances = [11, 20, 29, 38, 47];

  const shopLocations = [
    { x: -38, z: -38, shop: 0 },
    { x: -20, z: -20, shop: 1 },
    { x: -11, z: -38, shop: 2 },
    { x: 20, z: -20, shop: 3 },
    { x: 38, z: -38, shop: 4 },
    { x: 11, z: -20, shop: 5 },
    { x: -38, z: 20, shop: 6 },
    { x: -20, z: 38, shop: 7 },
    { x: 20, z: 38, shop: 8 },
    { x: 38, z: 20, shop: 9 },
    { x: 11, z: 38, shop: 10 },
    { x: -11, z: 20, shop: 11 },
    { x: 47, z: 47, shop: 12 }
  ];

  const lookup = {};

  shopLocations.forEach(function (item) {
    lookup[item.x + "," + item.z] = item.shop;
  });

  let index = 0;

  // Four separate city blocks around the road grid.
  [-1, 1].forEach(function (sx) {
    [-1, 1].forEach(function (sz) {
      distances.forEach(function (dx) {
        distances.forEach(function (dz) {
          const x = sx * dx;
          const z = sz * dz;

          const shopIndex = lookup[x + "," + z];
          const shop = shopIndex === undefined
            ? null
            : shops[shopIndex];

          createBuilding(x, z, index, shop, city);
          index++;
        });
      });
    });
  });

  // Royal landmark
  addSiyalHouse(city);

  scene.add(city);

  console.log(
    "Little World V4 loaded: " +
    index + " city buildings, " +
    shops.length + " shops and SIYAL HOUSE."
  );

  return city;
}

/* WORLD.JS EXPORT */

api.buildings = {
  addBuildings: addBuildings
};

})();
             
