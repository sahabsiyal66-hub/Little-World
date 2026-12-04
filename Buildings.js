
/* LITTLE WORLD ❤️
   BUILDINGS.JS — COMPLETE CITY V3
   100 buildings, shops, malls, hospital, school,
   petrol station and D.J DRY FRUITS & NIMKO.
   Three.js r128 compatible.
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

function material(color, roughness = 0.82, metalness = 0) {
  return new T.MeshStandardMaterial({
    color,
    roughness,
    metalness
  });
}

const M = {
  cream: material(0xe5d4b8),
  white: material(0xe8e8e3),
  beige: material(0xc5b394),
  grey: material(0x92918c),
  brown: material(0x72523c),
  dark: material(0x202a31, 0.65),
  glass: material(0x47778a, 0.2, 0.35),
  metal: material(0x626c70, 0.4, 0.6),
  gold: material(0xc49a52, 0.4, 0.45),
  roof: material(0x625f59),
  stone: material(0xaaa397),
  green: material(0x376c50),
  red: material(0x913e32)
};

/* BASIC OBJECTS */

function addBox(parent, w, h, d, mat, x, y, z) {
  const mesh = new T.Mesh(
    new T.BoxGeometry(w, h, d),
    mat
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addPlane(parent, w, h, mat, x, y, z) {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(w, h),
    mat
  );

  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

/* SIGNBOARD TEXTURE */

function signTexture(name, color, subtitle) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 300;

  const c = canvas.getContext("2d");

  c.fillStyle = color;
  c.fillRect(0, 0, 1024, 300);

  c.strokeStyle = "#d7b36c";
  c.lineWidth = 12;
  c.strokeRect(15, 15, 994, 270);

  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = "#ffffff";
  c.shadowColor = "#000000";
  c.shadowBlur = 8;
  c.font = "bold 76px Arial";
  c.fillText(name, 512, 115, 950);

  c.shadowBlur = 0;
  c.fillStyle = "#f2d69c";
  c.font = "bold 30px Arial";
  c.fillText(subtitle || "WELCOME • QUALITY • SERVICE", 512, 225);

  const tex = new T.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

/* SHOP POSTER */

function posterTexture(type) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 768;

  const c = canvas.getContext("2d");

  const colors = {
    grocery: ["#174b32", "#f3d58c"],
    fashion: ["#49314d", "#f0c7a4"],
    cafe: ["#74452c", "#f6dca9"],
    restaurant: ["#922f27", "#ffe1a0"],
    pharmacy: ["#176d7b", "#ffffff"],
    electronics: ["#203c70", "#a1eaff"],
    supermarket: ["#246d48", "#ffe18a"],
    bakery: ["#955c31", "#ffe2ae"],
    hospital: ["#176d7b", "#ffffff"],
    school: ["#304d80", "#ffdf91"],
    mall: ["#46315c", "#f4d28b"],
    petrol: ["#244c78", "#f4d58b"],
    dryfruit: ["#382116", "#e7c27c"]
  };

  const theme = colors[type] || colors.grocery;

  c.fillStyle = theme[0];
  c.fillRect(0, 0, 512, 768);

  c.strokeStyle = theme[1];
  c.lineWidth = 18;
  c.strokeRect(16, 16, 480, 736);

  c.textAlign = "center";
  c.textBaseline = "middle";

  if (type === "dryfruit") {
    // Nuts and dry-fruit illustrations
    const fruits = [
      [175, 245, "#b77a39"],
      [270, 220, "#d6ad57"],
      [340, 300, "#76502d"],
      [190, 365, "#8d5932"],
      [300, 400, "#c99b48"]
    ];

    fruits.forEach(function (f) {
      c.fillStyle = f[2];
      c.beginPath();
      c.ellipse(f[0], f[1], 43, 60, 0.4, 0, Math.PI * 2);
      c.fill();
    });

    c.fillStyle = "#f2d69c";
    c.font = "bold 43px Arial";
    c.fillText("DRY FRUITS", 256, 520);
    c.fillText("& NIMKO", 256, 580);

    c.font = "bold 27px Arial";
    c.fillText("QUALITY • FRESHNESS", 256, 665);

  } else {
    c.fillStyle = theme[1];
    c.beginPath();
    c.arc(256, 290, 115, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = theme[0];

    if (type === "pharmacy" || type === "hospital") {
      c.fillRect(225, 205, 62, 170);
      c.fillRect(170, 260, 172, 62);
    } else if (type === "electronics") {
      c.fillRect(180, 205, 150, 170);
    } else if (type === "fashion") {
      c.fillRect(190, 190, 132, 200);
    } else {
      c.beginPath();
      c.arc(256, 290, 65, 0, Math.PI * 2);
      c.fill();
    }

    c.fillStyle = "#ffffff";
    c.font = "bold 42px Arial";
    c.fillText(type.toUpperCase(), 256, 525);

    c.fillStyle = theme[1];
    c.font = "bold 28px Arial";
    c.fillText("BEST QUALITY", 256, 610);
    c.fillText("VISIT US TODAY", 256, 665);
  }

  const tex = new T.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

/* WINDOWS */

function addWindow(parent, x, y, z, w, h) {
  addBox(parent, w + 0.18, h + 0.18, 0.12,
    M.dark, x, y, z);

  addBox(parent, w, h, 0.07,
    M.glass, x, y, z + 0.075);

  addBox(parent, 0.055, h, 0.09,
    M.metal, x, y, z + 0.12);

  addBox(parent, w, 0.055, 0.09,
    M.metal, x, y, z + 0.12);
}

/* BALCONY */

function addBalcony(parent, x, y, z, w) {
  addBox(parent, w + 0.45, 0.14, 0.85,
    M.stone, x, y, z + 0.4);

  addBox(parent, w + 0.45, 0.08, 0.08,
    M.metal, x, y + 0.58, z + 0.78);

  for (let i = 0; i <= 4; i++) {
    addBox(
      parent, 0.045, 0.55, 0.045,
      M.metal,
      x - w / 2 + i * w / 4,
      y + 0.29,
      z + 0.78
    );
  }
}

/* SHOP FRONT */

function addShopFront(parent, w, d, shop) {
  const front = d / 2;

  addBox(parent, w + 0.25, 0.82, 0.25,
    M.dark, 0, 3.55, front + 0.12);

  const sign = new T.MeshBasicMaterial({
    map: signTexture(shop.name, shop.color, shop.subtitle),
    side: T.DoubleSide,
    toneMapped: false
  });

  addPlane(
    parent, w - 0.25, 0.65,
    sign, 0, 3.55, front + 0.26
  );

  // Glass display
  addBox(parent, w - 2.1, 2.0, 0.10,
    M.glass, -0.35, 1.7, front + 0.12);

  // Door
  addBox(parent, 0.95, 2.15, 0.16,
    M.dark, w / 2 - 0.72, 1.7, front + 0.18);

  addBox(parent, 0.75, 1.92, 0.06,
    M.glass, w / 2 - 0.72, 1.72, front + 0.28);

  // Poster board
  addBox(parent, 0.95, 1.65, 0.12,
    M.dark, -w / 2 + 0.65, 1.65, front + 0.16);

  const poster = new T.MeshBasicMaterial({
    map: posterTexture(shop.type),
    side: T.DoubleSide,
    toneMapped: false
  });

  addPlane(
    parent, 0.82, 1.5,
    poster,
    -w / 2 + 0.65,
    1.65,
    front + 0.235
  );

  // Awning
  const awning = material(shop.awning, 0.65);

  addBox(parent, w + 0.4, 0.14, 0.65,
    awning, 0, 2.85, front + 0.42);

  addBox(parent, w + 0.4, 0.12, 0.1,
    M.white, 0, 2.78, front + 0.75);

  // Entrance steps
  addBox(parent, w * 0.72, 0.13, 0.45,
    M.stone, 0, 0.08, front + 0.35);
}

/* PETROL STATION DETAILS */

function addPetrolDetails(parent) {
  addBox(parent, 7.5, 0.22, 5.2,
    M.red, 0, 5.1, 0);

  addBox(parent, 7.7, 0.22, 0.22,
    M.white, 0, 5.1, 0);

  for (let i = -1; i <= 1; i++) {
    addBox(parent, 0.75, 1.6, 0.65,
      M.white, i * 2.2, 0.85, 0.2);

    addBox(parent, 0.52, 0.32, 0.08,
      M.dark, i * 2.2, 1.25, 0.55);

    addBox(parent, 0.08, 0.75, 0.08,
      M.metal, i * 2.2 + 0.4, 0.9, 0.65);
  }
}

/* BUILDING */

function createBuilding(x, z, info, index) {
  const g = new T.Group();

  const w = info.width || 6.2;
  const d = info.depth || 6.2;
  const floorH = 3.1;
  const floors = info.floors;
  const height = floors * floorH;

  addBox(g, w, height, d, info.wall,
    0, height / 2, 0);

  if (info.shop) {
    addShopFront(g, w, d, info.shop);
  } else {
    // Main entrance
    addBox(g, 1.05, 2.25, 0.15,
      M.brown, 0, 1.15, d / 2 + 0.1);

    addWindow(g, -w * 0.28, 1.65,
      d / 2 + 0.04, 1.25, 1.45);

    addWindow(g, w * 0.28, 1.65,
      d / 2 + 0.04, 1.25, 1.45);
  }

  // Upper floor windows
  for (let f = 1; f < floors; f++) {
    const y = f * floorH + 1.45;

    addWindow(g, -w * 0.25, y,
      d / 2 + 0.04, 1.25, 1.65);

    addWindow(g, w * 0.25, y,
      d / 2 + 0.04, 1.25, 1.65);

    if (f % 2 === 0 && w > 7) {
      addBalcony(g, 0, y - 1.0,
        d / 2 + 0.05, 2.4);
    }
  }

  // Vertical gold facade trim
  addBox(g, 0.09, height, 0.1,
    M.gold, -w / 2 + 0.12, height / 2, d / 2 + 0.05);

  addBox(g, 0.09, height, 0.1,
    M.gold, w / 2 - 0.12, height / 2, d / 2 + 0.05);

  // Roof border
  addBox(g, w + 0.35, 0.28, d + 0.35,
    M.roof, 0, height + 0.12, 0);

  // Rooftop room and tank
  if (floors >= 3) {
    addBox(g, w * 0.35, 1.25, d * 0.35,
      M.concrete || M.cream,
      0, height + 0.85, 0);

    addBox(g, 1.0, 1.0, 1.0,
      M.dark, w * 0.28, height + 0.85, -d * 0.25);
  }

  // Special petrol station
  if (info.shop && info.shop.type === "petrol") {
    addPetrolDetails(g);
  }

  g.position.set(x, 0, z);
  g.name = info.shop
    ? "Shop_" + info.shop.name.replace(/[^a-z0-9]/gi, "_")
    : "City_Building_" + index;

  return g;
}

/* CITY SHOP CATALOG */

const shops = [
  {
    name: "D.J DRY FRUITS & NIMKO",
    type: "dryfruit",
    color: "#382116",
    awning: 0x8d6236,
    subtitle: "THE TASTE OF QUALITY"
  },
  {
    name: "GROCERY STORE",
    type: "grocery",
    color: "#236044",
    awning: 0x286b43
  },
  {
    name: "FASHION HOUSE",
    type: "fashion",
    color: "#48334e",
    awning: 0x69465d
  },
  {
    name: "LITTLE CAFE",
    type: "cafe",
    color: "#75442b",
    awning: 0x9b633c
  },
  {
    name: "CITY RESTAURANT",
    type: "restaurant",
    color: "#9b3427",
    awning: 0xb74732
  },
  {
    name: "CITY PHARMACY",
    type: "pharmacy",
    color: "#176c78",
    awning: 0x247f8b
  },
  {
    name: "TECH WORLD",
    type: "electronics",
    color: "#203e71",
    awning: 0x315b92
  },
  {
    name: "SUPER MARKET",
    type: "supermarket",
    color: "#24714e",
    awning: 0x36895f
  },
  {
    name: "FRESH BAKERY",
    type: "bakery",
    color: "#9a6032",
    awning: 0xb67a43
  },
  {
    name: "CITY HOSPITAL",
    type: "hospital",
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
    name: "GRAND CITY MALL",
    type: "mall",
    color: "#46315c",
    awning: 0x70508b
  },
  {
    name: "FUEL STATION",
    type: "petrol",
    color: "#244c78",
    awning: 0x315f91
  }
];

/* CITY LAYOUT — 100 BUILDINGS */

function addBuildings(scene) {
  if (!scene || !scene.isScene) {
    console.error("Buildings.js: Valid scene required");
    return false;
  }

  const city = new T.Group();
  city.name = "LittleWorld_Complete_City";

  const negative = [-50, -40, -30, -20, -10];
  const positive = [10, 20, 30, 40, 50];

  const blocks = [
    { xs: negative, zs: negative },
    { xs: positive, zs: negative },
    { xs: negative, zs: positive },
    { xs: positive, zs: positive }
  ];

  const shopSlots = {
    0: 0,
    6: 1,
    18: 2,
    25: 3,
    31: 4,
    37: 5,
    43: 6,
    50: 7,
    62: 8,
    74: 9,
    81: 10,
    87: 11,
    99: 12
  };

  let index = 0;

  blocks.forEach(function (block, blockIndex) {
    block.xs.forEach(function (x) {
      block.zs.forEach(function (z) {
        const shopNumber = shopSlots[index];
        const shop = shopNumber !== undefined
          ? shops[shopNumber]
          : null;

        const isSpecial = shop &&
          (shop.type === "mall" ||
           shop.type === "hospital" ||
           shop.type === "school");

        const floors = shop
          ? (isSpecial ? 3 : 2)
          : 2 + ((index * 7 + blockIndex) % 5);

        const wallOptions = [
          M.cream, M.white, M.beige, M.grey
        ];

        const info = {
          width: shop && shop.type === "mall" ? 8.2 : 6.2,
          depth: shop && shop.type === "mall" ? 7.5 : 6.2,
          floors: floors,
          wall: shop ? M.cream :
            wallOptions[index % wallOptions.length],
          shop: shop
        };

        const building = createBuilding(
          x, z, info, index
        );

        city.add(building);
        index++;
      });
    });
  });

  scene.add(city);

  console.log(
    "Little World: Complete city loaded — " +
    index + " buildings, " + shops.length + " named shops."
  );

  return city;
}

/* WORLD.JS EXPORT */

api.buildings = {
  addBuildings: addBuildings
};

})();
   
