
/* LITTLE WORLD ❤️
   OPTIMIZED REALISTIC CITY ROADS — V5
   Three.js r128 compatible
   Same road layout, fewer draw calls
*/

(function () {
"use strict";

const T = window.THREE;
if (!T) {
  console.error("Roads.js: Three.js not loaded");
  return;
}

window.LittleWorld = window.LittleWorld || {};

const roads = new T.Group();
roads.name = "LittleWorld_OptimizedRoads";

const curbMat = new T.MeshStandardMaterial({
  color: 0xaaa99f,
  roughness: 1
});

const sidewalkMat = new T.MeshStandardMaterial({
  color: 0xaaa99d,
  roughness: 1
});

const whiteMat = new T.MeshBasicMaterial({
  color: 0xf0eee4,
  side: T.DoubleSide
});

const yellowMat = new T.MeshBasicMaterial({
  color: 0xe7bd45,
  side: T.DoubleSide
});

const jointMat = new T.MeshBasicMaterial({
  color: 0x77786f
});

/* ASPHALT TEXTURE */

function createFallbackAsphalt() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;

  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#25282c";
  ctx.fillRect(0, 0, 128, 128);

  for (let i = 0; i < 1800; i++) {
    const shade = Math.floor(30 + Math.random() * 30);
    ctx.fillStyle = "rgb(" + shade + "," +
      shade + "," + (shade + 2) + ")";
    ctx.fillRect(
      Math.random() * 128,
      Math.random() * 128,
      1,
      1
    );
  }

  const texture = new T.CanvasTexture(canvas);
  texture.wrapS = T.RepeatWrapping;
  texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(12, 2);
  texture.anisotropy = 1;
  return texture;
}

const asphaltMat = new T.MeshStandardMaterial({
  map: createFallbackAsphalt(),
  color: 0x777777,
  roughness: 1,
  metalness: 0
});

const asphaltLoader = new T.TextureLoader();

asphaltLoader.load(
  "./asphalt_04_diff_2k.jpg?v=2",
  function (texture) {
    texture.wrapS = T.RepeatWrapping;
    texture.wrapT = T.RepeatWrapping;
    texture.repeat.set(12, 2);
    texture.anisotropy = 1;

    if (T.sRGBEncoding !== undefined) {
      texture.encoding = T.sRGBEncoding;
    }

    asphaltMat.map = texture;
    asphaltMat.needsUpdate = true;
  },
  undefined,
  function () {
    console.log("Using fallback asphalt texture");
  }
);

/* PLANE INSTANCING
   Hundreds of markings are drawn in batches.
*/

const planeGeometry = new T.PlaneGeometry(1, 1);
const batches = {};
const MAX_INSTANCES = 1000;
const dummy = new T.Object3D();

function addPlane(width, depth, x, z, y, material) {
  const key = material.uuid;

  if (!batches[key]) {
    batches[key] = {
      mesh: new T.InstancedMesh(
        planeGeometry,
        material,
        MAX_INSTANCES
      ),
      used: 0
    };
    batches[key].mesh.name = "RoadPlaneBatch";
    batches[key].mesh.castShadow = false;
    batches[key].mesh.receiveShadow = false;
  }

  const batch = batches[key];

  if (batch.used >= MAX_INSTANCES) {
    console.warn("Road plane batch capacity reached");
    return;
  }

  dummy.position.set(x, y, z);
  dummy.rotation.set(-Math.PI / 2, 0, 0);
  dummy.scale.set(width, depth, 1);
  dummy.updateMatrix();

  batch.mesh.setMatrixAt(batch.used, dummy.matrix);
  batch.used++;
}

function addBox(width, height, depth, x, y, z, material) {
  const mesh = new T.Mesh(
    new T.BoxGeometry(width, height, depth),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  roads.add(mesh);
  return mesh;
}

/* ROAD SURFACES */

const ROAD_LENGTH = 360;
const ROAD_WIDTH = 14;
const ROAD_LEVEL = -0.235;

function createRoadX(z) {
  addPlane(
    ROAD_LENGTH, ROAD_WIDTH,
    0, z, ROAD_LEVEL, asphaltMat
  );
}

function createRoadZ(x) {
  addPlane(
    ROAD_WIDTH, ROAD_LENGTH,
    x, 0, ROAD_LEVEL, asphaltMat
  );
}

[-60, 0, 60].forEach(createRoadX);
[-60, 0, 60].forEach(createRoadZ);

/* CURBS AND SIDEWALKS */

function createCurbsX(z) {
  [-1, 1].forEach(function (side) {
    const edge = z + side * 7.05;

    addBox(
      ROAD_LENGTH, 0.22, 0.22,
      0, -0.35, edge, curbMat
    );

    addPlane(
      ROAD_LENGTH, 2,
      0, z + side * 8.2,
      -0.205, sidewalkMat
    );
  });
}

function createCurbsZ(x) {
  [-1, 1].forEach(function (side) {
    const edge = x + side * 7.05;

    addBox(
      0.22, 0.22, ROAD_LENGTH,
      edge, -0.35, 0, curbMat
    );

    addPlane(
      2, ROAD_LENGTH,
      x + side * 8.2, 0,
      -0.205, sidewalkMat
    );
  });
}

[-60, 0, 60].forEach(createCurbsX);
[-60, 0, 60].forEach(createCurbsZ);

/* DOUBLE YELLOW CENTER LINES */

[-60, 0, 60].forEach(function (z) {
  [-0.18, 0.18].forEach(function (offset) {
    addPlane(
      ROAD_LENGTH, 0.13,
      0, z + offset, -0.218, yellowMat
    );
  });
});

[-60, 0, 60].forEach(function (x) {
  [-0.18, 0.18].forEach(function (offset) {
    addPlane(
      0.13, ROAD_LENGTH,
      x + offset, 0, -0.218, yellowMat
    );
  });
});

/* WHITE LANE EDGE MARKINGS */

[-60, 0, 60].forEach(function (z) {
  [-6.35, 6.35].forEach(function (offset) {
    addPlane(
      ROAD_LENGTH, 0.10,
      0, z + offset, -0.217, whiteMat
    );
  });
});

[-60, 0, 60].forEach(function (x) {
  [-6.35, 6.35].forEach(function (offset) {
    addPlane(
      0.10, ROAD_LENGTH,
      x + offset, 0, -0.217, whiteMat
    );
  });
});

/* DASHED LANE MARKINGS */

[-60, 0, 60].forEach(function (z) {
  [-3.5, 3.5].forEach(function (offset) {
    for (let x = -174; x <= 174; x += 12) {
      addPlane(
        5.5, 0.11,
        x, z + offset, -0.216, whiteMat
      );
    }
  });
});

[-60, 0, 60].forEach(function (x) {
  [-3.5, 3.5].forEach(function (offset) {
    for (let z = -174; z <= 174; z += 12) {
      addPlane(
        0.11, 5.5,
        x + offset, z, -0.216, whiteMat
      );
    }
  });
});

/* ZEBRA CROSSINGS */

function createCrossingX(x, z) {
  for (let i = -5; i <= 5; i++) {
    addPlane(
      0.65, 11.5,
      x + i * 1.15, z, -0.207, whiteMat
    );
  }
}

function createCrossingZ(x, z) {
  for (let i = -5; i <= 5; i++) {
    addPlane(
      11.5, 0.65,
      x, z + i * 1.15, -0.207, whiteMat
    );
  }
}

[-60, 0, 60].forEach(function (x) {
  [-60, 0, 60].forEach(function (z) {
    createCrossingX(x - 10, z);
    createCrossingX(x + 10, z);
    createCrossingZ(x, z - 10);
    createCrossingZ(x, z + 10);
  });
});

/* SIDEWALK JOINTS */

[-60, 0, 60].forEach(function (z) {
  [-1, 1].forEach(function (side) {
    for (let x = -168; x <= 168; x += 12) {
      addPlane(
        0.035, 1.85,
        x, z + side * 8.2, -0.203, jointMat
      );
    }
  });
});

[-60, 0, 60].forEach(function (x) {
  [-1, 1].forEach(function (side) {
    for (let z = -168; z <= 168; z += 12) {
      addPlane(
        1.85, 0.035,
        x + side * 8.2, z, -0.203, jointMat
      );
    }
  });
});

/* FINALIZE BATCHES */

Object.keys(batches).forEach(function (key) {
  const batch = batches[key];
  batch.mesh.count = batch.used;
  batch.mesh.instanceMatrix.needsUpdate = true;
  roads.add(batch.mesh);
});

/* EXPORT */

window.LittleWorld.roads = roads;

window.LittleWorld.addRoads = function (scene) {
  if (!scene || !scene.isScene) {
    console.error("Roads.js: Valid Three.js scene required");
    return false;
  }

  if (roads.parent !== scene) {
    scene.add(roads);
  }

  return true;
};

console.log("Little World Optimized Roads V5 loaded");

})();
   
