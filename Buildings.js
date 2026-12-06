  // Distinct architectural treatments.
  if (style === 0 || style === 4) {
    // Projecting balconies with solid base and metal-look rail.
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
    // Vertical facade fins and a strong central feature strip.
    for (const fx of [-width / 2 + 0.35, 0, width / 2 - 0.35]) {
      box(group, 0.28, height, 0.32, accent, fx, height / 2 + 0.35, depth / 2 + 0.22);
    }

    box(group, width * 0.34, 0.22, 0.38, trim, 0, height - 0.55, depth / 2 + 0.25);

  } else if (style === 2 || style === 7) {
    // Recessed-looking entrance portal and upper decorative band.
    box(group, 2.5, 3.0, 0.28, accent, 0, 1.85, depth / 2 + 0.22);
    box(group, 1.75, 2.55, 0.12, glass, 0, 1.7, depth / 2 + 0.4);
    box(group, width + 0.65, 0.32, 0.55, accent, 0, height - 0.15, depth / 2 + 0.12);

  } else {
    // Modern ground-floor shopfront / lobby glazing.
    box(group, width * 0.68, 2.45, 0.16, accent, 0, 1.85, depth / 2 + 0.18);
    box(group, width * 0.63, 2.18, 0.12, glass, 0, 1.85, depth / 2 + 0.29);
    box(group, width * 0.7, 0.18, 1.0, trim, 0, 3.25, depth / 2 + 0.48);
  }

  // Main entrance and steps.
  box(group, 1.45, 2.45, 0.2, accent, 0, 1.58, depth / 2 + 0.18);
  box(group, 1.2, 2.2, 0.12, mat(0x343b40, 0.5), 0, 1.5, depth / 2 + 0.3);
  box(group, 2.25, 0.18, 1.0, trim, 0, 0.18, depth / 2 + 0.48);

  // Roof profile varies by style: parapet, pitched cap, or rooftop penthouse.
  if (style === 2 || style === 5) {
    box(group, width + 0.7, 0.5, depth + 0.7,
        accent, 0, height + 0.78, 0);
    box(group, width * 0.62, 1.45, depth * 0.58,
        wall, 0, height + 1.7, -0.2);
    box(group, width * 0.66, 0.2, depth * 0.62,
        trim, 0, height + 2.48, -0.2);
  } else {
    box(group, width + 0.55, 0.7, 0.35,
        accent, 0, height + 0.8, depth / 2 - 0.12);
    box(group, 0.35, 0.7, depth + 0.45,
        accent, -width / 2 + 0.12, height + 0.8, 0);
    box(group, 0.35, 0.7, depth + 0.45,
        accent, width / 2 - 0.12, height + 0.8, 0);
    box(group, width + 0.55, 0.7, 0.35,
        accent, 0, height + 0.8, -depth / 2 + 0.12);
  }

  // Small rooftop water tank / service equipment.
  if (index % 3 === 0) {
    box(group, 1.7, 1.25, 1.7, mat(0x777e80), width * 0.25,
        height + 1.15, -depth * 0.2);
    cylinder(group, 0.18, 0.18, 0.65, accent,
        width * 0.25, height + 2.05, -depth * 0.2);
  }

  city.add(group);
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

  box(group, width, height, depth,
      wall, 0, height / 2, 0);

  box(group, width + 0.4, 0.35, depth + 0.4,
      M.dark, 0, height + 0.15, 0);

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

  box(group, 8.8, 3.4, 0.18,
      M.dark, -1.7, 2.15, depth / 2 + 0.12);

  box(group, 8.45, 3.05, 0.12,
      M.glass, -1.7, 2.15, depth / 2 + 0.24);

  box(group, 1.6, 3.3, 0.22,
      M.dark, 4.9, 1.85, depth / 2 + 0.15);

  box(group, 1.35, 3.05, 0.12,
      M.glass, 4.9, 1.85, depth / 2 + 0.27);

  box(group, 10.5, 0.25, 1.2,
      M.stone, -0.5, 0.15, depth / 2 + 0.7);

  const awningColor = [
    0x315c86, 0x9a493d, 0x3e806d,
    0x873f52, 0x4c638b, 0x9a7440
  ][style % 6];

  box(group, 14.2, 0.35, 1.3,
      mat(awningColor), 0, 4.2, depth / 2 + 0.65);

  windowPanel(group, -3.7, 5.1, depth / 2 + 0.1, 2.2, 1.3);
  windowPanel(group, 0, 5.1, depth / 2 + 0.1, 2.2, 1.3);
  windowPanel(group, 3.7, 5.1, depth / 2 + 0.1, 2.2, 1.3);

  city.add(group);
}

// ======================================
// SIYAL HOUSE
// ======================================

function addSiyalHouse(x, z) {
  const group = new T.Group();
  group.position.set(x, 0, z);

  const cream = concrete(0xbcb3a4);
  const royal = mat(0x9c7a43, 0.35, 0.45);

  box(group, 18, 9, 14,
      cream, 0, 4.5, 0);

  box(group, 19, 0.5, 15,
      royal, 0, 9.1, 0);

  box(group, 5, 7, 12,
      M.white, -11.5, 3.5, 0);

  box(group, 5, 7, 12,
      M.white, 11.5, 3.5, 0);

  box(group, 5, 6, 0.7,
      royal, 0, 3, 7.1);

  box(group, 2.3, 4.5, 0.8,
      M.dark, 0, 2.25, 7.55);

  for (const px of [-7, -3.5, 3.5, 7]) {
    cylinder(group, 0.48, 0.62, 6,
        M.white, px, 3, 7.35);

    cylinder(group, 0.75, 0.75, 0.35,
        royal, px, 6.1, 7.35);

    cylinder(group, 0.75, 0.75, 0.35,
        royal, px, 0.2, 7.35);
  }

  for (const px of [-6, 0, 6]) {
    windowPanel(group, px, 6.8, 7.12, 2.5, 2.4);
  }

  box(group, 7, 0.45, 4,
      royal, 0, 9.7, 0);

  cylinder(group, 1.0, 0.5, 2.0,
      royal, 0, 11, 0);

  sign(group, "SIYAL HOUSE", 0, 12.2, 7.6,
       16, {
         background: "#33251b",
         color: "#ffe6a3",
         border: "#d8b45e"
       });

  box(group, 23, 0.18, 5,
      mat(0x58734a), 0, 0.05, 11.5);

  box(group, 7, 0.16, 12,
      mat(0xaaa69d), 0, 0.12, 16);

  for (const px of [-11, 11]) {
    box(group, 1.4, 4.5, 1.4,
        royal, px, 2.25, 17);

    box(group, 2, 0.5, 2,
        M.white, px, 4.6, 17);
  }

  cylinder(group, 2.2, 2.5, 0.5,
      M.stone, 0, 0.35, 12.5);

  cylinder(group, 0.55, 0.8, 1.2,
      royal, 0, 1.0, 12.5);

  city.add(group);
            }  // Distinct architectural treatments.
  if (style === 0 || style === 4) {
    // Projecting balconies with solid base and metal-look rail.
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
    // Vertical facade fins and a strong central feature strip.
    for (const fx of [-width / 2 + 0.35, 0, width / 2 - 0.35]) {
      box(group, 0.28, height, 0.32, accent, fx, height / 2 + 0.35, depth / 2 + 0.22);
    }

    box(group, width * 0.34, 0.22, 0.38, trim, 0, height - 0.55, depth / 2 + 0.25);

  } else if (style === 2 || style === 7) {
    // Recessed-looking entrance portal and upper decorative band.
    box(group, 2.5, 3.0, 0.28, accent, 0, 1.85, depth / 2 + 0.22);
    box(group, 1.75, 2.55, 0.12, glass, 0, 1.7, depth / 2 + 0.4);
    box(group, width + 0.65, 0.32, 0.55, accent, 0, height - 0.15, depth / 2 + 0.12);

  } else {
    // Modern ground-floor shopfront / lobby glazing.
    box(group, width * 0.68, 2.45, 0.16, accent, 0, 1.85, depth / 2 + 0.18);
    box(group, width * 0.63, 2.18, 0.12, glass, 0, 1.85, depth / 2 + 0.29);
    box(group, width * 0.7, 0.18, 1.0, trim, 0, 3.25, depth / 2 + 0.48);
  }

  // Main entrance and steps.
  box(group, 1.45, 2.45, 0.2, accent, 0, 1.58, depth / 2 + 0.18);
  box(group, 1.2, 2.2, 0.12, mat(0x343b40, 0.5), 0, 1.5, depth / 2 + 0.3);
  box(group, 2.25, 0.18, 1.0, trim, 0, 0.18, depth / 2 + 0.48);

  // Roof profile varies by style: parapet, pitched cap, or rooftop penthouse.
  if (style === 2 || style === 5) {
    box(group, width + 0.7, 0.5, depth + 0.7,
        accent, 0, height + 0.78, 0);
    box(group, width * 0.62, 1.45, depth * 0.58,
        wall, 0, height + 1.7, -0.2);
    box(group, width * 0.66, 0.2, depth * 0.62,
        trim, 0, height + 2.48, -0.2);
  } else {
    box(group, width + 0.55, 0.7, 0.35,
        accent, 0, height + 0.8, depth / 2 - 0.12);
    box(group, 0.35, 0.7, depth + 0.45,
        accent, -width / 2 + 0.12, height + 0.8, 0);
    box(group, 0.35, 0.7, depth + 0.45,
        accent, width / 2 - 0.12, height + 0.8, 0);
    box(group, width + 0.55, 0.7, 0.35,
        accent, 0, height + 0.8, -depth / 2 + 0.12);
  }

  // Small rooftop water tank / service equipment.
  if (index % 3 === 0) {
    box(group, 1.7, 1.25, 1.7, mat(0x777e80), width * 0.25,
        height + 1.15, -depth * 0.2);
    cylinder(group, 0.18, 0.18, 0.65, accent,
        width * 0.25, height + 2.05, -depth * 0.2);
  }

  city.add(group);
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

  box(group, width, height, depth,
      wall, 0, height / 2, 0);

  box(group, width + 0.4, 0.35, depth + 0.4,
      M.dark, 0, height + 0.15, 0);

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

  box(group, 8.8, 3.4, 0.18,
      M.dark, -1.7, 2.15, depth / 2 + 0.12);

  box(group, 8.45, 3.05, 0.12,
      M.glass, -1.7, 2.15, depth / 2 + 0.24);

  box(group, 1.6, 3.3, 0.22,
      M.dark, 4.9, 1.85, depth / 2 + 0.15);

  box(group, 1.35, 3.05, 0.12,
      M.glass, 4.9, 1.85, depth / 2 + 0.27);

  box(group, 10.5, 0.25, 1.2,
      M.stone, -0.5, 0.15, depth / 2 + 0.7);

  const awningColor = [
    0x315c86, 0x9a493d, 0x3e806d,
    0x873f52, 0x4c638b, 0x9a7440
  ][style % 6];

  box(group, 14.2, 0.35, 1.3,
      mat(awningColor), 0, 4.2, depth / 2 + 0.65);

  windowPanel(group, -3.7, 5.1, depth / 2 + 0.1, 2.2, 1.3);
  windowPanel(group, 0, 5.1, depth / 2 + 0.1, 2.2, 1.3);
  windowPanel(group, 3.7, 5.1, depth / 2 + 0.1, 2.2, 1.3);

  city.add(group);
}

// ======================================
// SIYAL HOUSE
// ======================================

function addSiyalHouse(x, z) {
  const group = new T.Group();
  group.position.set(x, 0, z);

  const cream = concrete(0xbcb3a4);
  const royal = mat(0x9c7a43, 0.35, 0.45);

  box(group, 18, 9, 14,
      cream, 0, 4.5, 0);

  box(group, 19, 0.5, 15,
      royal, 0, 9.1, 0);

  box(group, 5, 7, 12,
      M.white, -11.5, 3.5, 0);

  box(group, 5, 7, 12,
      M.white, 11.5, 3.5, 0);

  box(group, 5, 6, 0.7,
      royal, 0, 3, 7.1);

  box(group, 2.3, 4.5, 0.8,
      M.dark, 0, 2.25, 7.55);

  for (const px of [-7, -3.5, 3.5, 7]) {
    cylinder(group, 0.48, 0.62, 6,
        M.white, px, 3, 7.35);

    cylinder(group, 0.75, 0.75, 0.35,
        royal, px, 6.1, 7.35);

    cylinder(group, 0.75, 0.75, 0.35,
        royal, px, 0.2, 7.35);
  }

  for (const px of [-6, 0, 6]) {
    windowPanel(group, px, 6.8, 7.12, 2.5, 2.4);
  }

  box(group, 7, 0.45, 4,
      royal, 0, 9.7, 0);

  cylinder(group, 1.0, 0.5, 2.0,
      royal, 0, 11, 0);

  sign(group, "SIYAL HOUSE", 0, 12.2, 7.6,
       16, {
         background: "#33251b",
         color: "#ffe6a3",
         border: "#d8b45e"
       });

  box(group, 23, 0.18, 5,
      mat(0x58734a), 0, 0.05, 11.5);

  box(group, 7, 0.16, 12,
      mat(0xaaa69d), 0, 0.12, 16);

  for (const px of [-11, 11]) {
    box(group, 1.4, 4.5, 1.4,
        royal, px, 2.25, 17);

    box(group, 2, 0.5, 2,
        M.white, px, 4.6, 17);
  }

  cylinder(group, 2.2, 2.5, 0.5,
      M.stone, 0, 0.35, 12.5);

  cylinder(group, 0.55, 0.8, 1.2,
      royal, 0, 1.0, 12.5);

  city.add(group);
      }// ======================================
// MALL
// ======================================

function addMall(x, z) {
  const group = new T.Group();
  group.position.set(x, 0, z);

  box(group, 20, 12, 15,
      concrete(0xb8b9b5), 0, 6, 0);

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

// ======================================
// HOSPITAL
// ======================================

function addHospital(x, z) {
  const group = new T.Group();
  group.position.set(x, 0, z);

  box(group, 17, 13, 14,
      concrete(0xc0beb7), 0, 6.5, 0);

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

  box(group, 2.8, 0.65, 0.25,
      mat(0xc83238), 0, 8.5, 7.4);

  box(group, 0.65, 2.8, 0.25,
      mat(0xc83238), 0, 8.5, 7.4);

  city.add(group);
}

// ======================================
// SCHOOL
// ======================================

function addSchool(x, z) {
  const group = new T.Group();
  group.position.set(x, 0, z);

  box(group, 17, 8, 14,
      concrete(0xbeb5a4), 0, 4, 0);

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

// ======================================
// FUEL STATION
// ======================================

function addFuelStation(x, z) {
  const group = new T.Group();
  group.position.set(x, 0, z);

  box(group, 18, 0.7, 13,
      concrete(0xb8b9b7), 0, 5.5, 0);

  box(group, 18.2, 0.35, 13.2,
      mat(0xc43c37), 0, 5.95, 0);

  sign(group, "FUEL STATION",
      0, 7.2, 6.8, 16, {
        background: "#bd3434",
        color: "#ffffff"
      });

  for (const px of [-7, 7]) {
    for (const pz of [-4.5, 4.5]) {
      box(group, 0.55, 5, 0.55,
          M.white, px, 2.5, pz);
    }
  }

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

// ======================================
// BUILD CITY
// ======================================

function addBuildings(scene) {
  if (!scene) {
    console.error("Buildings.js: scene missing");
    return false;
  }

  // Main landmarks
  addShop(-20, 20, "D.J DRY FRUITS & NIMKO", 1);
  addSiyalHouse(20, 20);

  // City facilities
  addMall(-42, 20);
  addHospital(42, 20);
  addSchool(-42, -20);
  addFuelStation(42, -20);

  // Other named shops
  addShop(-20, -20, "LITTLE CAFE", 2);

  // Park area cleared
  addShop(82, -20, "CITY PHARMACY", 3);
  addShop(-42, -42, "FASHION HOUSE", 4);
  addShop(102, -20, "TECH WORLD", 0);
  addShop(-20, -42, "CITY RESTAURANT", 2);
  addShop(82, -42, "FRESH BAKERY", 5);

  addShop(-42, 42, "GROCERY STORE", 0);
  addShop(42, 42, "SUPER MARKET", 4);

  // Residential and office buildings
  const plots = [
    [-20, 42], [20, 42],
    [-20, -42], [20, -42],
    [-42, 82], [42, 82],
    [-42, -82], [42, -82],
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

  const reserved = [
    "-20,20", "20,20",
    "-42,20", "42,20",
    "-42,-20", "42,-20",
    "-20,-20",
    "-42,-42",
    "-20,-42",
    "-42,42", "42,42",
    "82,-20", "102,-20", "82,-42"
  ];

  let index = 0;

  const usedPlots = new Set();

  for (const p of plots) {
    const key = p[0] + "," + p[1];

    // Ignore reserved landmarks and duplicate coordinates.
    if (reserved.includes(key) || usedPlots.has(key)) continue;
    usedPlots.add(key);

    addGenericBuilding(p[0], p[1], index++);
  }

  scene.add(city);

  api.buildings = {
    group: city,
    addBuildings: addBuildings
  };

  console.log("Little World: city buildings V8 loaded");
  console.log("Buildings created:", city.children.length);

  return true;
}

api.buildings = {
  group: city,
  addBuildings: addBuildings
};

})();
