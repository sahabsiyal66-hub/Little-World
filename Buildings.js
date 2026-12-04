
/* LITTLE WORLD ❤️
   BUILDINGS.JS — REALISTIC CITY BUILDINGS V2
   Shops, named signboards, posters, glass fronts,
   apartments, balconies and rooftop details.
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

function mat(color, roughness, metalness) {
  return new T.MeshStandardMaterial({
    color: color,
    roughness: roughness === undefined ? 0.85 : roughness,
    metalness: metalness || 0
  });
}

const M = {
  concrete: mat(0xbab5aa),
  cream: mat(0xe6d7bd),
  white: mat(0xe9e9e5),
  beige: mat(0xc9b99d),
  dark: mat(0x29343b, 0.65),
  glass: mat(0x527f91, 0.24, 0.35),
  glassDark: mat(0x263e4b, 0.3, 0.25),
  metal: mat(0x555e63, 0.4, 0.65),
  wood: mat(0x65432d),
  roof: mat(0x77736c),
  gold: mat(0xc49a52, 0.45, 0.4),
  stone: mat(0xaaa397),
  black: mat(0x171d21)
};

/* BASIC HELPERS */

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

function makePlane(parent, w, h, material, x, y, z) {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(w, h),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = false;
  parent.add(mesh);

  return mesh;
}

/* TEXTURE HELPERS */

function createSignTexture(name, color) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1024, 256);

  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fillRect(12, 12, 1000, 232);

  ctx.strokeStyle = "#e7c982";
  ctx.lineWidth = 9;
  ctx.strokeRect(15, 15, 994, 226);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 86px Arial";
  ctx.shadowColor = "#000000";
  ctx.shadowBlur = 8;
  ctx.fillText(name, 512, 112, 940);

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#f3d79b";
  ctx.font = "bold 29px Arial";
  ctx.fillText("WELCOME • QUALITY • SERVICE", 512, 202);

  const texture = new T.CanvasTexture(canvas);
  texture.anisotropy = 4;

  return texture;
}

function createPosterTexture(type) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 768;

  const ctx = canvas.getContext("2d");

  const themes = {
    grocery: ["#286b43", "#f1d58b"],
    fashion: ["#49334e", "#e9c6a7"],
    cafe: ["#75442b", "#f4d7a0"],
    restaurant: ["#9b3427", "#ffdf9a"],
    pharmacy: ["#176c78", "#ffffff"],
    electronics: ["#203e71", "#8ee2f1"],
    supermarket: ["#24714e", "#ffe08b"],
    bakery: ["#9a6032", "#ffe2a9"]
  };

  const theme = themes[type] || themes.grocery;

  ctx.fillStyle = theme[0];
  ctx.fillRect(0, 0, 512, 768);

  ctx.fillStyle = theme[1];
  ctx.fillRect(20, 20, 472, 728);

  ctx.fillStyle = theme[0];
  ctx.fillRect(35, 35, 442, 698);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Decorative poster illustration
  ctx.fillStyle = theme[1];

  if (type === "grocery" || type === "supermarket") {
    ctx.beginPath();
    ctx.arc(256, 295, 112, 0, Math.PI * 2);
    ctx.fill();

    ["#e54e39", "#f0c83f", "#54ad5e"].forEach(
      function (color, i) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(205 + i * 50, 285 + (i % 2) * 30, 32, 0, Math.PI * 2);
        ctx.fill();
      }
    );

    ctx.fillStyle = "#4e8b42";
    ctx.fillRect(205, 380, 100, 13);

  } else if (type === "fashion") {
    ctx.fillRect(180, 190, 150, 240);
    ctx.fillStyle = theme[0];
    ctx.beginPath();
    ctx.moveTo(180, 190);
    ctx.lineTo(125, 240);
    ctx.lineTo(175, 310);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(330, 190);
    ctx.lineTo(385, 240);
    ctx.lineTo(335, 310);
    ctx.fill();

  } else if (type === "cafe" || type === "restaurant" || type === "bakery") {
    ctx.beginPath();
    ctx.arc(256, 295, 105, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff3d6";
    ctx.beginPath();
    ctx.arc(256, 295, 72, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#9a542c";
    ctx.beginPath();
    ctx.arc(256, 295, 38, 0, Math.PI * 2);
    ctx.fill();

  } else if (type === "pharmacy") {
    ctx.fillRect(210, 175, 92, 250);
    ctx.fillRect(130, 255, 250, 90);

  } else if (type === "electronics") {
    ctx.fillRect(160, 180, 190, 270);

    ctx.fillStyle = "#111a24";
    ctx.fillRect(180, 200, 150, 210);

    ctx.fillStyle = "#69d8ef";
    ctx.fillRect(195, 220, 120, 150);
  }

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 43px Arial";
  ctx.fillText(type.toUpperCase(), 256, 535);

  ctx.fillStyle = theme[1];
  ctx.font = "bold 30px Arial";
  ctx.fillText("BEST QUALITY", 256, 605);
  ctx.fillText("VISIT US TODAY", 256, 656);

  const texture = new T.CanvasTexture(canvas);
  texture.anisotropy = 4;

  return texture;
}

/* WINDOW SYSTEM */

function frontWindow(parent, x, y, z, w, h) {
  box(
    parent, w + 0.22, h + 0.22, 0.14,
    M.dark, x, y, z
  );

  box(
    parent, w, h, 0.06,
    M.glass, x, y, z + 0.09
  );

  box(
    parent, 0.07, h, 0.09,
    M.metal, x, y, z + 0.14
  );

  box(
    parent, w, 0.07, 0.09,
    M.metal, x, y, z + 0.14
  );

  box(
    parent, w, 0.07, 0.09,
    M.metal, x, y - h / 2, z + 0.14
  );
}

function sideWindow(parent, x, y, z, w, h) {
  box(
    parent, 0.14, h + 0.22, w + 0.22,
    M.dark, x, y, z
  );

  box(
    parent, 0.06, h, w,
    M.glass, x + 0.09, y, z
  );

  box(
    parent, 0.09, h, 0.07,
    M.metal, x + 0.14, y, z
  );
}

/* BALCONIES */

function balcony(parent, x, y, z, width) {
  box(
    parent, width + 0.7, 0.18, 1.0,
    M.stone, x, y, z + 0.48
  );

  box(
    parent, width + 0.7, 0.09, 0.09,
    M.metal, x, y + 0.68, z + 0.90
  );

  for (let i = 0; i <= 6; i++) {
    const px = x - width / 2 + i * width / 6;

    box(
      parent, 0.045, 0.65, 0.045,
      M.metal, px, y + 0.34, z + 0.90
    );
  }
}

/* SHOP FRONT */

function createShopFront(parent, width, depth, shop) {
  const frontZ = depth / 2;

  // Shop fascia
  box(
    parent, width + 0.35, 0.92, 0.32,
    M.dark, 0, 3.62, frontZ + 0.16
  );

  const signTexture = createSignTexture(
    shop.name,
    shop.signColor
  );

  const signMaterial = new T.MeshBasicMaterial({
    map: signTexture,
    side: T.DoubleSide,
    toneMapped: false
  });

  makePlane(
    parent, width - 0.3, 0.72,
    signMaterial, 0, 3.62, frontZ + 0.33
  );

  // Main shop glass display
  box(
    parent, width - 0.85, 2.05, 0.10,
    M.glassDark, 0, 1.75, frontZ + 0.11
  );

  // Display window frames
  box(
    parent, 0.10, 2.15, 0.12,
    M.metal, -width * 0.20, 1.75, frontZ + 0.19
  );

  // Entrance door
  box(
    parent, 1.05, 2.2, 0.15,
    M.dark, width / 2 - 0.78, 1.75, frontZ + 0.20
  );

  box(
    parent, 0.83, 1.95, 0.07,
    M.glass, width / 2 - 0.78, 1.78, frontZ + 0.30
  );

  box(
    parent, 0.06, 0.06, 0.06,
    M.gold, width / 2 - 1.05, 1.75, frontZ + 0.37
  );

  // Decorative shop awning
  const awningMat = mat(shop.awningColor, 0.65);

  box(
    parent, width + 0.45, 0.14, 0.85,
    awningMat, 0, 2.95, frontZ + 0.48
  );

  // Awning front edge
  box(
    parent, width + 0.45, 0.15, 0.12,
    M.white, 0, 2.87, frontZ + 0.87
  );

  // Side wall poster
  const posterTexture = createPosterTexture(shop.type);

  const posterMaterial = new T.MeshBasicMaterial({
    map: posterTexture,
    side: T.DoubleSide,
    toneMapped: false
  });

  box(
    parent, 1.15, 1.85, 0.10,
    M.dark, -width / 2 + 0.68, 1.88, frontZ + 0.17
  );

  makePlane(
    parent, 1.02, 1.70,
    posterMaterial,
    -width / 2 + 0.68,
    1.88,
    frontZ + 0.235
  );

  // Entrance steps
  box(
    parent, 3.0, 0.15, 0.55,
    M.stone, 0, 0.08, frontZ + 0.55
  );

  box(
    parent, 2.6, 0.12, 0.35,
    M.concrete, 0, 0.22, frontZ + 0.82
  );
}

/* BUILDING CREATOR */

function createBuilding(x, z, style, floors, shop) {
  const group = new T.Group();

  const width = style.width;
  const depth = style.depth;
  const floorH = 3.2;
  const height = floors * floorH;

  // Main building body
  box(
    group, width, height, depth,
    style.wall, 0, height / 2, 0
  );

  // Ground floor
  if (shop) {
    createShopFront(group, width, depth, shop);
  } else {
    // Residential entrance
    box(
      group, 1.35, 2.45, 0.16,
      M.wood, 0, 1.25, depth / 2 + 0.10
    );

    box(
      group, 1.65, 0.15, 0.22,
      M.gold, 0, 2.65, depth / 2 + 0.12
    );

    // Ground floor windows
    frontWindow(
      group, -width * 0.28, 1.65,
      depth / 2 + 0.04, 1.65, 1.55
    );

    frontWindow(
      group, width * 0.28, 1.65,
      depth / 2 + 0.04, 1.65, 1.55
    );
  }

  // Upper floors
  for (let f = 1; f < floors; f++) {
    const y = f * floorH + 1.45;

    for (let j = 0; j < 2; j++) {
      const wx = j === 0
        ? -width * 0.25
        : width * 0.25;

      frontWindow(
        group,
        wx,
        y,
        depth / 2 + 0.04,
        1.45,
        1.75
      );

      if (f % 2 === 0) {
        balcony(
          group,
          wx,
          y - 1.1,
          depth / 2 + 0.05,
          1.5
        );
      }
    }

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

  // Vertical facade details
  box(
    group, 0.14, height - 0.25, 0.15,
    M.gold, -width / 2 + 0.16,
    height / 2, depth / 2 + 0.08
  );

  box(
    group, 0.14, height - 0.25, 0.15,
    M.gold, width / 2 - 0.16,
    height / 2, depth / 2 + 0.08
  );

  // Roof border
  box(
    group, width + 0.5, 0.35, depth + 0.5,
    M.roof, 0, height + 0.15, 0
  );

  // Rooftop room
  box(
    group,
    width * 0.35,
    1.5,
    depth * 0.35,
    M.concrete,
    0,
    height + 1.0,
    0
  );

  // Rooftop water tank
  box(
    group, 1.5, 1.4, 1.5,
    M.dark,
    width * 0.28,
    height + 1.1,
    -depth * 0.25
  );

  // Rooftop antenna
  const antenna = new T.Mesh(
    new T.CylinderGeometry(0.035, 0.035, 2.1, 6),
    M.metal
  );

  antenna.position.set(
    -width * 0.28,
    height + 1.25,
    depth * 0.25
  );

  group.add(antenna);

  group.position.set(x, 0, z);

  return group;
}

/* CITY SHOP CATALOG */

const shops = [
  {
    name: "GROCERY STORE",
    type: "grocery",
    signColor: "#236044",
    awningColor: 0x286b43
  },
  {
    name: "FASHION HOUSE",
    type: "fashion",
    signColor: "#48334e",
    awningColor: 0x69465d
  },
  {
    name: "LITTLE CAFE",
    type: "cafe",
    signColor: "#75442b",
    awningColor: 0x9b633c
  },
  {
    name: "CITY RESTAURANT",
    type: "restaurant",
    signColor: "#9b3427",
    awningColor: 0xb74732
  },
  {
    name: "CITY PHARMACY",
    type: "pharmacy",
    signColor: "#176c78",
    awningColor: 0x247f8b
  },
  {
    name: "TECH WORLD",
    type: "electronics",
    signColor: "#203e71",
    awningColor: 0x315b92
  },
  {
    name: "SUPER MARKET",
    type: "supermarket",
    signColor: "#24714e",
    awningColor: 0x36895f
  },
  {
    name: "FRESH BAKERY",
    type: "bakery",
    signColor: "#9a6032",
    awningColor: 0xb67a43
  }
];

/* BUILDING STYLES */

const styles = [
  {
    width: 11,
    depth: 10,
    wall: M.cream
  },
  {
    width: 12,
    depth: 11,
    wall: M.concrete
  },
  {
    width: 10,
    depth: 10,
    wall: M.white
  },
  {
    width: 12,
    depth: 10,
    wall: M.beige
  }
];

/* CITY LAYOUT */

function addBuildings(scene) {
  if (!scene || !scene.isScene) {
    console.error("Buildings.js: Valid scene required");
    return false;
  }

  const city = new T.Group();
  city.name = "LittleWorld_Buildings";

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

  // Eight different shops
  const shopIndices = [1, 3, 4, 6, 8, 10, 13, 15];

  positions.forEach(function (p, i) {
    const style = styles[i % styles.length];

    const isShop = shopIndices.indexOf(i) !== -1;
    const shop = isShop
      ? shops[shopIndices.indexOf(i)]
      : null;

    const floors = isShop
      ? 2
      : 2 + (i % 3);

    const building = createBuilding(
      p[0],
      p[1],
      style,
      floors,
      shop
    );

    building.name = shop
      ? "Shop_" + shop.name.replace(/ /g, "_")
      : "City_Residential_Building_" + i;

    city.add(building);
  });

  scene.add(city);

  console.log(
    "Little World: 16 buildings and 8 named shops loaded"
  );

  return city;
}

/* WORLD.JS COMPATIBLE EXPORT */

api.buildings = {
  addBuildings: addBuildings
};

})();
                
