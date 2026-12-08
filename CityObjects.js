
/* LITTLE WORLD ❤️
   CITY OBJECTS V18 — MOBILE DRAW-CALL OPTIMIZATION
   100 building locations | Existing tree design preserved
   Three.js r128 compatible
*/

(function () {
"use strict";

const T = window.THREE;
if (!T) {
  console.error("CityObjects.js: Three.js not loaded");
  return;
}

window.LittleWorld = window.LittleWorld || {};
const cityObjects = new T.Group();
cityObjects.name = "LittleWorld_CityObjects";

/* MATERIALS */

function material(color, roughness) {
  return new T.MeshStandardMaterial({
    color,
    roughness: roughness === undefined ? 0.9 : roughness,
    metalness: 0
  });
}

/* ORIGINAL PROCEDURAL BARK TEXTURE */

function makeBarkTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(512, 512);

  for (let y = 0; y < 512; y++) {
    for (let x = 0; x < 512; x++) {
      const grain = Math.sin(
        x * 0.105 + Math.sin(y * 0.025) * 2.2
      ) * 10;
      const knots = Math.sin(x * 0.018 + y * 0.012) * 5;
      const noise = (Math.random() - 0.5) * 13;
      const rings = y % 38 < 2 ? -17 : 0;
      const v = grain + knots + noise + rings;
      const i = (y * 512 + x) * 4;

      img.data[i] = Math.max(0, Math.min(255, 92 + v));
      img.data[i + 1] = Math.max(0, Math.min(255, 58 + v * 0.72));
      img.data[i + 2] = Math.max(0, Math.min(255, 33 + v * 0.48));
      img.data[i + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  ctx.strokeStyle = "rgba(35,20,12,0.24)";
  ctx.lineWidth = 2;

  for (let y = 12; y < 512; y += 38) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) {
      ctx.lineTo(x, y + Math.sin(x * 0.035 + y) * 2.5);
    }
    ctx.stroke();
  }

  const texture = new T.CanvasTexture(canvas);
  texture.wrapS = T.RepeatWrapping;
  texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(1.4, 2.2);
  texture.encoding = T.sRGBEncoding;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

const barkTexture = makeBarkTexture();

const treeBarkMat = new T.MeshStandardMaterial({
  color: 0x5c3a21,
  map: barkTexture,
  bumpMap: barkTexture,
  bumpScale: 0.075,
  roughness: 1,
  metalness: 0
});

const palmBarkMat = new T.MeshStandardMaterial({
  color: 0x4a2e1b,
  map: barkTexture,
  bumpMap: barkTexture,
  bumpScale: 0.09,
  roughness: 1,
  metalness: 0
});

const branchBarkMat = new T.MeshStandardMaterial({
  color: 0x4a2e1b,
  map: barkTexture,
  bumpMap: barkTexture,
  bumpScale: 0.07,
  roughness: 1,
  metalness: 0
});

/* ORIGINAL LEAF COLOURS */

const leafMat = new T.MeshStandardMaterial({
  color: 0x2d6a27,
  roughness: 0.92,
  metalness: 0,
  emissive: 0x173b12,
  emissiveIntensity: 0.15,
  side: T.DoubleSide
});

const lightLeafMat = new T.MeshStandardMaterial({
  color: 0x3b8233,
  roughness: 0.92,
  metalness: 0,
  emissive: 0x1b4015,
  emissiveIntensity: 0.15,
  side: T.DoubleSide
});

const freshLeafMat = new T.MeshStandardMaterial({
  color: 0x3b8233,
  roughness: 0.95,
  metalness: 0,
  emissive: 0x1b4015,
  emissiveIntensity: 0.15,
  side: T.DoubleSide
});

const darkLeafMat = new T.MeshStandardMaterial({
  color: 0x245522,
  roughness: 0.95,
  metalness: 0,
  emissive: 0x102c0d,
  emissiveIntensity: 0.15,
  side: T.DoubleSide
});

/* OTHER MATERIALS */

const metalMat = material(0x343b40);
const tyreMat = material(0x17191c);

const glassMat = new T.MeshStandardMaterial({
  color: 0x9db9c7,
  metalness: 0.15,
  roughness: 0.3
});

const lampMat = new T.MeshStandardMaterial({
  color: 0xffe4a6,
  emissive: 0xffbd55,
  emissiveIntensity: 0.45
});

function addBox(parent, w, h, d, mat, x, y, z) {
  const mesh = new T.Mesh(
    new T.BoxGeometry(w, h, d),
    mat
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  parent.add(mesh);
  return mesh;
}

/* EXPANDED CITY GRID */

const cityCenters = [
  -270, -210, -150, -90, -30,
  30, 90, 150, 210, 270
];

const roadLines = [
  -240, -180, -120, -60, 0,
  60, 120, 180, 240
];

const buildingFootprints = [];

function getBuildingFootprint(x, z, n) {
  let halfW = 11;
  let back = 10;
  let front = 10;
  let type = "apartment";

  if (x === 30 && z === 30) {
    type = "siyal-house";
    halfW = 22;
    back = 12;
    front = 20;
  } else if (x === -90 && z === 30) {
    type = "mall";
    halfW = 24;
    back = 14;
    front = 14;
  } else if (x === 90 && z === -90) {
    type = "hospital";
    halfW = 19;
    back = 12;
    front = 12;
  } else if (x === -150 && z === -90) {
    type = "school";
    halfW = 15;
    back = 12;
    front = 15;
  } else if (x === 150 && z === 90) {
    type = "fuel";
    halfW = 14;
    back = 12;
    front = 12;
  } else if (x === -30 && z === 90) {
    type = "dj-shop";
    halfW = 12;
    back = 10;
    front = 13;
  } else {
    const style = n % 6;

    if (n % 5 === 0) {
      type = "shop";
      halfW = 10;
      back = 9;
      front = 11;
    } else if (n % 5 === 1) {
      type = "house";
      halfW = 10;
      back = 9;
      front = 14;
    } else if (n % 5 === 2) {
      type = "office";
      halfW = 11;
      back = 10;
      front = 10;
    } else {
      type = "apartment";
      halfW = style % 2 ? 10 : 12;
      back = 10;
      front = 10;
    }
  }

  return { x, z, halfW, back, front, type };
}

let buildingIndex = 0;

cityCenters.forEach(function (x) {
  cityCenters.forEach(function (z) {
    buildingFootprints.push(
      getBuildingFootprint(x, z, buildingIndex++)
    );
  });
});

/* TREE PLACEMENT SAFETY */

const ROAD_CLEARANCE = 14;
const BUILDING_CLEARANCE = 4;
const TREE_SPACING = 7.5;
const placedTreePositions = [];

function nearRoad(x, z) {
  for (let i = 0; i < roadLines.length; i++) {
    const line = roadLines[i];
    if (Math.abs(x - line) < ROAD_CLEARANCE) return true;
    if (Math.abs(z - line) < ROAD_CLEARANCE) return true;
  }
  return false;
}

function insideBuilding(x, z, extra) {
  const padding = extra || BUILDING_CLEARANCE;

  for (let i = 0; i < buildingFootprints.length; i++) {
    const b = buildingFootprints[i];

    if (
      Math.abs(x - b.x) < b.halfW + padding &&
      z > b.z - b.back - padding &&
      z < b.z + b.front + padding
    ) return true;
  }

  return false;
}

function nearExistingTree(x, z) {
  for (let i = 0; i < placedTreePositions.length; i++) {
    const p = placedTreePositions[i];
    const dx = x - p.x;
    const dz = z - p.z;

    if (dx * dx + dz * dz < TREE_SPACING * TREE_SPACING) {
      return true;
    }
  }
  return false;
}

function validTreePosition(x, z) {
  return (
    !nearRoad(x, z) &&
    !insideBuilding(x, z, BUILDING_CLEARANCE) &&
    !nearExistingTree(x, z)
  );
}

/* ORIGINAL TREE DESIGN */

function createTree(x, z, scale) {
  const s = scale || 1;
  const tree = new T.Group();
  tree.name = "Natural_City_Tree";

  const trunk = new T.Mesh(
    new T.CylinderGeometry(
      0.18 * s, 0.34 * s, 4.7 * s, 10, 6
    ),
    treeBarkMat
  );
  trunk.position.y = 2.35 * s;
  tree.add(trunk);

  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3;
    const root = new T.Mesh(
      new T.CylinderGeometry(
        0.025 * s, 0.12 * s, 0.9 * s, 6
      ),
      branchBarkMat
    );
    root.position.set(
      Math.cos(a) * 0.30 * s,
      0.18 * s,
      Math.sin(a) * 0.30 * s
    );
    root.rotation.z = Math.cos(a) * 0.55;
    root.rotation.x = -Math.sin(a) * 0.55;
    tree.add(root);
  }

  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3;
    const branch = new T.Mesh(
      new T.CylinderGeometry(
        0.025 * s, 0.09 * s, 1.9 * s, 6
      ),
      branchBarkMat
    );
    branch.position.set(
      Math.cos(a) * 0.72 * s,
      4.05 * s,
      Math.sin(a) * 0.72 * s
    );
    branch.rotation.z = -Math.cos(a) * 0.9;
    branch.rotation.x = Math.sin(a) * 0.9;
    tree.add(branch);
  }

  const crownParts = [
    [0,5.25,0,1.05,0.95,1.0,leafMat],
    [-0.9,5.05,0.15,0.85,0.78,0.90,lightLeafMat],
    [0.9,5.2,-0.2,0.92,0.82,0.88,freshLeafMat],
    [0.15,6.05,0.15,0.90,0.82,0.90,darkLeafMat],
    [-0.65,5.85,0.75,0.82,0.75,0.78,freshLeafMat],
    [0.75,5.65,-0.75,0.85,0.78,0.82,lightLeafMat],
    [-1.15,5.65,-0.45,0.68,0.70,0.72,leafMat],
    [1.2,5.75,0.55,0.72,0.68,0.74,darkLeafMat],
    [0.05,4.9,1.0,0.72,0.68,0.76,lightLeafMat],
    [-0.2,6.45,-0.55,0.72,0.65,0.72,freshLeafMat],
    [0.55,4.95,-1.05,0.68,0.65,0.72,leafMat],
    [-0.85,6.15,0.35,0.70,0.68,0.72,darkLeafMat],
    [0.85,6.2,0.65,0.62,0.60,0.68,freshLeafMat],
    [-1.35,5.1,0.45,0.55,0.60,0.60,lightLeafMat],
    [0.25,5.55,-1.25,0.60,0.58,0.62,leafMat]
  ];

  crownParts.forEach(function (p, i) {
    const crown = new T.Mesh(
      new T.SphereGeometry(1, 12, 10),
      p[6]
    );
    crown.position.set(p[0]*s, p[1]*s, p[2]*s);
    crown.scale.set(p[3]*s, p[4]*s, p[5]*s);
    crown.rotation.set(
      (i % 3) * 0.12,
      i * 0.71,
      (i % 4) * 0.10
    );
    tree.add(crown);
  });

  tree.position.set(x, -0.5, z);
  cityObjects.add(tree);
  return tree;
}

/* ORIGINAL PALM DESIGN */

function makePalmFrond(length, width, scale) {
  const segments = 18;
  const vertices = [];
  const indices = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const centerY = -length * 0.48 * t * t;
    const centerX = length * t;
    const halfWidth =
      Math.sin(Math.PI * t) * width * (1 - t * 0.35);

    vertices.push(
      centerX * scale, centerY * scale, -halfWidth * scale,
      centerX * scale, centerY * scale, halfWidth * scale
    );

    if (i < segments) {
      const n = i * 2;
      indices.push(n,n+1,n+2,n+1,n+3,n+2);
    }
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute(
    "position",
    new T.Float32BufferAttribute(vertices, 3)
  );
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createPalm(x, z, scale) {
  const s = scale || 1;
  const palm = new T.Group();
  palm.name = "Natural_Palm_Tree";

  const trunk = new T.Mesh(
    new T.CylinderGeometry(
      0.20*s, 0.34*s, 8*s, 12, 8
    ),
    palmBarkMat
  );
  trunk.position.y = 4*s;
  palm.add(trunk);

  const ringMat = material(0x352014, 1);

  for (let i = 0; i < 9; i++) {
    const ring = new T.Mesh(
      new T.TorusGeometry(
        (0.235-i*0.002)*s, 0.014*s, 5, 12
      ),
      ringMat
    );
    ring.rotation.x = Math.PI/2;
    ring.position.y = (0.45+i*0.82)*s;
    palm.add(ring);
  }

  for (let i = 0; i < 9; i++) {
    const angle = Math.PI*2*i/9;
    const length = (4.6+(i%3)*0.3)*s;
    const frond = new T.Group();

    const blade = new T.Mesh(
      makePalmFrond(length,0.48,1),
      i%2===0 ? leafMat : lightLeafMat
    );
    frond.add(blade);

    const midrib = new T.Mesh(
      new T.CylinderGeometry(
        0.025*s,0.045*s,length*0.92,5
      ),
      darkLeafMat
    );
    midrib.rotation.z = -Math.PI/2;
    midrib.position.x = length*0.46;
    midrib.position.y = -length*0.12;
    frond.add(midrib);

    for (let j = 2; j < 13; j++) {
      const t = j/14;
      const leafLength = (0.48*(1-t*0.48))*s;

      [-1,1].forEach(function (side) {
        const leaflet = new T.Mesh(
          new T.ConeGeometry(
            0.075*s,leafLength,5,1
          ),
          (j+i)%3===0 ? freshLeafMat : leafMat
        );
        leaflet.position.set(
          length*t,
          -length*0.48*t*t,
          side*(0.20+t*0.10)*s
        );
        leaflet.rotation.z = side*-0.95;
        leaflet.rotation.x = side*0.35;
        frond.add(leaflet);
      });
    }

    frond.position.y = 7.85*s;
    frond.rotation.y = angle;
    frond.rotation.z = -0.08;
    palm.add(frond);
  }

  const crown = new T.Mesh(
    new T.SphereGeometry(0.32*s,10,8),
    darkLeafMat
  );
  crown.position.y = 8*s;
  palm.add(crown);

  palm.position.set(x,-0.5,z);
  cityObjects.add(palm);
  return palm;
}

/* PLACE TREES THROUGHOUT ALL 100 BUILDING AREAS */

function getTreeCandidates(b) {
  const sideX = b.halfW + 5;
  const backZ = b.z - b.back - 5;
  const sideZ = b.z - b.back * 0.35;

  return [
    {x:b.x-sideX,z:sideZ},
    {x:b.x+sideX,z:sideZ},
    {x:b.x-b.halfW*0.48,z:backZ},
    {x:b.x+b.halfW*0.48,z:backZ},
    {x:b.x-sideX,z:b.z-b.back*0.65},
    {x:b.x+sideX,z:b.z-b.back*0.65},
    {x:b.x-b.halfW*0.65,z:backZ-1.5},
    {x:b.x+b.halfW*0.65,z:backZ-1.5}
  ];
}

function placeTreesAroundBuildings() {
  let totalTrees = 0;

  buildingFootprints.forEach(function (b, buildingIndex) {
    const candidates = getTreeCandidates(b);
    let treesForBuilding = 0;

    for (let i = 0; i < candidates.length; i++) {
      const p = candidates[i];
      if (!validTreePosition(p.x,p.z)) continue;

      const scale = 0.9 + ((buildingIndex+i)%4)*0.08;

      if ((buildingIndex+i)%3===0) {
        createPalm(p.x,p.z,scale);
      } else {
        createTree(p.x,p.z,scale);
      }

      placedTreePositions.push({x:p.x,z:p.z});
      treesForBuilding++;
      totalTrees++;

      if (treesForBuilding>=2) break;
    }
  });

  console.log(
    "Little World: "+totalTrees+
    " trees placed across expanded city ❤️"
  );
}

/* STREETLIGHTS */

function createStreetLight(x,z,rotation) {
  const pole = new T.Group();
  pole.name = "Street_Light";

  const post = new T.Mesh(
    new T.CylinderGeometry(0.09,0.14,7,8),
    metalMat
  );
  post.position.y = 3.5;
  pole.add(post);

  addBox(
    pole,1.4,0.10,0.10,
    metalMat,0.65,6.85,0
  );

  const head = new T.Mesh(
    new T.BoxGeometry(0.8,0.18,0.4),
    lampMat
  );
  head.position.set(1.2,6.75,0);
  pole.add(head);

  pole.position.set(x,-0.5,z);
  pole.rotation.y = rotation || 0;
  cityObjects.add(pole);
  return pole;
}

/* STREETLIGHTS ON THE EXPANDED ROAD NETWORK */

const lightPositions = [];

function addLightPosition(x,z,rotation) {
  if (nearExistingTree(x,z)) return;
  if (insideBuilding(x,z,2)) return;

  lightPositions.push({x,z,rotation});
}

for (let z = -240; z <= 240; z += 60) {
  for (let x = -210; x <= 210; x += 60) {
    addLightPosition(x,z-10,0);
    addLightPosition(x,z+10,Math.PI);
  }
}

for (let x = -240; x <= 240; x += 60) {
  for (let z = -210; z <= 210; z += 60) {
    addLightPosition(x-10,z,Math.PI/2);
    addLightPosition(x+10,z,-Math.PI/2);
  }
}

lightPositions.forEach(function (p) {
  createStreetLight(p.x,p.z,p.rotation);
});

/* PARKED CARS */

function createCar(x,z,color,rotation) {
  const car = new T.Group();
  car.name = "Parked_Car";

  const bodyMat = material(color,0.38);

  addBox(car,4.2,0.85,2.0,bodyMat,0,0.95,0);
  addBox(car,2.25,0.85,1.65,bodyMat,-0.25,1.72,0);
  addBox(car,0.08,0.60,1.42,glassMat,0.92,1.75,0);
  addBox(car,0.08,0.60,1.42,glassMat,-1.40,1.75,0);

  [-1.25,1.25].forEach(function (wheelX) {
    [-1,1].forEach(function (wheelZ) {
      const wheel = new T.Mesh(
        new T.CylinderGeometry(0.42,0.42,0.22,10),
        tyreMat
      );
      wheel.rotation.x = Math.PI/2;
      wheel.position.set(wheelX,0.48,wheelZ);
      car.add(wheel);
    });
  });

  const headlightMat = material(0xfff1c5);
  addBox(car,0.12,0.22,0.42,headlightMat,2.12,1.0,-0.58);
  addBox(car,0.12,0.22,0.42,headlightMat,2.12,1.0,0.58);

  const tailMat = material(0xa51f1f);
  addBox(car,0.12,0.22,0.42,tailMat,-2.12,1.0,-0.58);
  addBox(car,0.12,0.22,0.42,tailMat,-2.12,1.0,0.58);

  car.position.set(x,-0.5,z);
  car.rotation.y = rotation || 0;
  cityObjects.add(car);
  return car;
}

/* PARKED CARS THROUGHOUT THE CITY */

const carColors = [
  0x253e65,0x8c3030,0x777777,0xd1b16a,
  0x263d32,0xb8b8b8,0x29334a,0x9a642e,
  0xeeeeee,0x202020
];

let carNumber = 0;

for (let z = -210; z <= 210; z += 60) {
  for (let x = -210; x <= 210; x += 60) {
    if ((x+z)%120===0) {
      createCar(
        x+19,
        z+10,
        carColors[carNumber%carColors.length],
        Math.PI/2
      );
      carNumber++;
    }
  }
}

/* TRAFFIC LIGHTS */

const signalHousingMat = material(0x20272b,0.55);
const signalPoleMat = material(0x343b40,0.7);

function createTrafficLight(x,z,rotation,activeColor) {
  const signal = new T.Group();
  signal.name = "Traffic_Light";

  const pole = new T.Mesh(
    new T.CylinderGeometry(0.09,0.13,4.8,8),
    signalPoleMat
  );
  pole.position.y = 1.9;
  signal.add(pole);

  const housing = new T.Mesh(
    new T.BoxGeometry(0.72,1.75,0.42),
    signalHousingMat
  );
  housing.position.y = 4.15;
  signal.add(housing);

  [
    {y:4.68,color:0xff1717,active:"red"},
    {y:4.15,color:0xffc928,active:"yellow"},
    {y:3.62,color:0x19e65b,active:"green"}
  ].forEach(function (lamp) {
    const lens = new T.Mesh(
      new T.SphereGeometry(0.145,10,8),
      new T.MeshBasicMaterial({
        color:activeColor===lamp.active
          ? lamp.color : 0x303638
      })
    );
    lens.position.set(0,lamp.y,0.235);
    signal.add(lens);
  });

  signal.position.set(x,-0.5,z);
  signal.rotation.y = rotation || 0;
  cityObjects.add(signal);
  return signal;
}

/* MAJOR INTERSECTIONS */

const majorIntersections = [
  -240,-120,0,120,240
];

majorIntersections.forEach(function (x) {
  majorIntersections.forEach(function (z) {
    createTrafficLight(x-9.5,z-9.5,Math.PI/2,"red");
    createTrafficLight(x+9.5,z-9.5,0,"green");
    createTrafficLight(x+9.5,z+9.5,-Math.PI/2,"red");
    createTrafficLight(x-9.5,z+9.5,Math.PI,"green");
  });
});

/* BUILDING-AWARE TREE PLACEMENT */

placeTreesAroundBuildings();

/* MOBILE STATIC-MESH BATCHING */

function geometryBatchKey(geometry) {
  if (geometry.parameters) {
    try {
      return geometry.type + ":" + JSON.stringify(geometry.parameters);
    } catch (error) {
      // Use the attribute fingerprint below.
    }
  }

  const parts = [geometry.type || "BufferGeometry"];
  const names = Object.keys(geometry.attributes || {}).sort();

  function hashArray(array, seed) {
    let hash = seed >>> 0;
    for (let i = 0; i < array.length; i++) {
      const value = Number(array[i]);
      const quantized = Number.isFinite(value)
        ? Math.round(value * 10000)
        : 0;
      hash ^= quantized;
      hash = Math.imul(hash, 16777619) >>> 0;
    }
    return hash.toString(16);
  }

  for (let i = 0; i < names.length; i++) {
    const name = names[i];
    const attribute = geometry.attributes[name];
    parts.push(
      name + ":" + attribute.array.length + ":" +
      hashArray(attribute.array, 2166136261 + i)
    );
  }

  if (geometry.index && geometry.index.array) {
    parts.push(
      "index:" + geometry.index.array.length + ":" +
      hashArray(geometry.index.array, 2246822519)
    );
  }

  return parts.join("|");
}

function materialBatchKey(mat) {
  const color = mat.color && mat.color.getHex
    ? mat.color.getHex()
    : 0;

  const emissive = mat.emissive && mat.emissive.getHex
    ? mat.emissive.getHex()
    : 0;

  function textureId(texture) {
    return texture && texture.uuid ? texture.uuid : "";
  }

  return [
    mat.type,
    color,
    emissive,
    mat.roughness,
    mat.metalness,
    mat.emissiveIntensity,
    mat.bumpScale,
    mat.aoMapIntensity,
    mat.envMapIntensity,
    mat.opacity,
    mat.alphaTest,
    mat.transparent,
    mat.side,
    mat.depthWrite,
    mat.depthTest,
    mat.flatShading,
    mat.vertexColors,
    mat.wireframe,
    mat.toneMapped,
    textureId(mat.map),
    textureId(mat.bumpMap),
    textureId(mat.normalMap),
    textureId(mat.alphaMap),
    textureId(mat.emissiveMap),
    textureId(mat.aoMap),
    textureId(mat.roughnessMap),
    textureId(mat.metalnessMap)
  ].join(":");
}

function batchStaticCityMeshes(root) {
  root.updateMatrixWorld(true);

  const groups = new Map();
  const originals = [];
  const inverseRoot = new T.Matrix4()
    .copy(root.matrixWorld)
    .invert();

  root.traverse(function (object) {
    if (
      !object.isMesh ||
      object.isInstancedMesh ||
      object.isSkinnedMesh ||
      object.morphTargetInfluences ||
      !object.geometry ||
      !object.material ||
      Array.isArray(object.material)
    ) {
      return;
    }

    
