
/* LITTLE WORLD ❤️
   STAGE 1 — REALISTIC SKY & 3D CLOUDS
   Three.js r128 compatible
*/

(function () {
"use strict";

const T = window.THREE;

if (!T) {
  console.error("Sky.js: Three.js not loaded");
  return;
}

window.LittleWorld = window.LittleWorld || {};

const sky = new T.Group();
sky.name = "LittleWorld_Sky";

const skyMaterial = new T.MeshBasicMaterial({
  color: 0x83b9df,
  side: T.BackSide,
  depthWrite: false
});

const skyDome = new T.Mesh(
  new T.SphereGeometry(420, 32, 20),
  skyMaterial
);

skyDome.name = "SkyDome";
sky.add(skyDome);

/* CLOUD MATERIALS */

const cloudMaterial = new T.MeshStandardMaterial({
  color: 0xffffff,
  roughness: 1,
  metalness: 0,
  transparent: true,
  opacity: 0.94
});

const cloudShadowMaterial = new T.MeshStandardMaterial({
  color: 0xd4e1eb,
  roughness: 1
});

/* CLOUD CREATOR */

function createCloud(x, y, z, scale) {
  const group = new T.Group();
  group.name = "3D_Cloud";

  const s = scale || 1;

  const cloudParts = [
    [-2.2, 0, 0, 2.1],
    [-0.7, 0.7, 0, 2.5],
    [1.0, 0.5, 0, 2.2],
    [2.5, 0, 0, 1.7],
    [0, -0.2, 0, 2.0],
    [-1.0, 0.1, 1.0, 1.6],
    [1.0, 0.1, -0.8, 1.7]
  ];

  cloudParts.forEach(function (part, index) {
    const puff = new T.Mesh(
      new T.SphereGeometry(part[3] * s, 12, 10),
      index % 3 === 0 ? cloudShadowMaterial : cloudMaterial
    );

    puff.position.set(
      part[0] * s,
      part[1] * s,
      part[2] * s
    );

    puff.scale.y = 0.65;
    puff.castShadow = false;
    puff.receiveShadow = false;

    group.add(puff);
  });

  group.position.set(x, y, z);
  sky.add(group);

  return group;
}

/* DISTANT CLOUD LAYERS */

const cloudPositions = [
  [-100, 68, -180, 1.5],
  [-45, 76, -205, 1.8],
  [25, 70, -190, 1.4],
  [105, 80, -175, 1.7],
  [175, 67, -120, 1.4],
  [-175, 72, -105, 1.6],
  [-205, 77, 5, 1.3],
  [205, 74, 35, 1.5],
  [-165, 68, 130, 1.4],
  [-70, 82, 190, 1.7],
  [35, 72, 205, 1.4],
  [140, 79, 175, 1.6]
];

const clouds = [];

cloudPositions.forEach(function (p) {
  clouds.push(createCloud(p[0], p[1], p[2], p[3]));
});

/* SUN */

const sunMaterial = new T.MeshBasicMaterial({
  color: 0xffe7b0
});

const sunMesh = new T.Mesh(
  new T.SphereGeometry(7, 24, 16),
  sunMaterial
);

sunMesh.name = "SkySun";
sunMesh.position.set(-125, 125, -220);
sky.add(sunMesh);

/* SOFT SUN GLOW */

const glowMaterial = new T.MeshBasicMaterial({
  color: 0xffd99a,
  transparent: true,
  opacity: 0.18,
  side: T.DoubleSide,
  depthWrite: false
});

const glow = new T.Mesh(
  new T.SphereGeometry(13, 24, 16),
  glowMaterial
);

glow.position.copy(sunMesh.position);
sky.add(glow);

/* SKY LIGHT */

const skyLight = new T.HemisphereLight(
  0xd8edff,
  0x65704f,
  0.35
);

skyLight.name = "SkyAmbientLight";

/* ADD TO WORLD */

window.LittleWorld.sky = sky;
window.LittleWorld.clouds = clouds;
window.LittleWorld.skyLight = skyLight;

window.LittleWorld.addSky = function (scene) {
  if (!scene || !scene.isScene) {
    console.error("Sky.js: Valid Three.js scene required");
    return false;
  }

  if (sky.parent !== scene) {
    scene.add(sky);
  }

  if (skyLight.parent !== scene) {
    scene.add(skyLight);
  }

  return true;
};

/* OPTIONAL CLOUD MOVEMENT */

window.LittleWorld.updateSky = function (delta) {
  if (!Number.isFinite(delta) || delta <= 0) {
    return;
  }

  clouds.forEach(function (cloud, index) {
    cloud.position.x += delta * (0.25 + index % 3 * 0.08);

    if (cloud.position.x > 250) {
      cloud.position.x = -250;
    }
  });
};

console.log("Little World Sky loaded successfully");

})();
  
