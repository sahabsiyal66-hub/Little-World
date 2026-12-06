
/* LITTLE WORLD ❤️
   SKY.JS V9 — FIXED SKY DEPTH & NATURAL SUN
   REALISTIC DAY / NIGHT
   SUN • MOON • STARS • 3D CLOUDS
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

const clouds = [];
let dayTime = 0.25;
const DAY_DURATION = 600;

/* SKY DOME — DEPTH FIX */

const skyMaterial = new T.MeshBasicMaterial({
  color: 0x83b9df,
  side: T.BackSide,
  depthWrite: false,
  depthTest: true
});

const skyDome = new T.Mesh(
  new T.SphereGeometry(420, 32, 24),
  skyMaterial
);

skyDome.name = "SkyDome";
skyDome.renderOrder = -1000;
sky.add(skyDome);

/* CLOUDS */

const cloudMaterial = new T.MeshStandardMaterial({
  color: 0xffffff,
  roughness: 1,
  metalness: 0
});

function createCloud(x, y, z, scale) {
  const group = new T.Group();

  const parts = [
    [-5, 0, 0, 5],
    [0, 2, 0, 6],
    [5, 0, 0, 4],
    [-1, -1, 2, 4],
    [3, -1, -2, 3]
  ];

  parts.forEach(p => {
    const mesh = new T.Mesh(
      new T.SphereGeometry(p[3], 12, 10),
      cloudMaterial.clone()
    );

    mesh.position.set(p[0], p[1], p[2]);
    mesh.scale.y = 0.48;
    group.add(mesh);
  });

  group.position.set(x, y, z);
  group.scale.setScalar(scale);

  sky.add(group);
  clouds.push(group);
}

[
  [-150, 90, -180, 1.5],
  [-80, 110, -230, 1.2],
  [20, 100, -190, 1.4],
  [130, 120, -220, 1.5],
  [190, 85, -100, 1.1],
  [-190, 75, -70, 1.2],
  [-120, 130, 50, 1.4],
  [0, 115, 100, 1.2],
  [120, 95, 80, 1.4],
  [190, 120, 160, 1.3],
  [-40, 140, 190, 1.5],
  [70, 80, -300, 1.1]
].forEach(p => createCloud(...p));

/* SUN */

const sunGroup = new T.Group();
sunGroup.name = "NaturalSun";

const sunMaterial = new T.MeshBasicMaterial({
  color: 0xffd36a,
  toneMapped: false,
  depthTest: true,
  depthWrite: true
});

const sunMesh = new T.Mesh(
  new T.SphereGeometry(13, 32, 24),
  sunMaterial
);

sunGroup.add(sunMesh);

const glowMaterial = new T.MeshBasicMaterial({
  color: 0xffb84d,
  transparent: true,
  opacity: 0.20,
  side: T.DoubleSide,
  depthTest: true,
  depthWrite: false,
  toneMapped: false
});

const sunGlow = new T.Mesh(
  new T.SphereGeometry(23, 32, 24),
  glowMaterial
);

sunGroup.add(sunGlow);

const haloMaterial = new T.MeshBasicMaterial({
  color: 0xffdf91,
  transparent: true,
  opacity: 0.16,
  side: T.DoubleSide,
  depthTest: true,
  depthWrite: false,
  toneMapped: false
});

const sunHalo = new T.Mesh(
  new T.SphereGeometry(17, 32, 24),
  haloMaterial
);

sunGroup.add(sunHalo);

sky.add(sunGroup);

/* MOON */

const moonMaterial = new T.MeshBasicMaterial({
  color: 0xe8efff,
  toneMapped: false,
  depthTest: true,
  depthWrite: true
});

const moon = new T.Mesh(
  new T.SphereGeometry(9, 32, 24),
  moonMaterial
);

moon.name = "Moon";
sky.add(moon);

/* STARS */

const starGeometry = new T.BufferGeometry();
const starPositions = [];

for (let i = 0; i < 450; i++) {
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.random() * Math.PI;

  const x = 300 * Math.sin(phi) * Math.cos(theta);
  const y = 300 * Math.cos(phi);
  const z = 300 * Math.sin(phi) * Math.sin(theta);

  starPositions.push(x, y, z);
}

starGeometry.setAttribute(
  "position",
  new T.Float32BufferAttribute(starPositions, 3)
);

const starMaterial = new T.PointsMaterial({
  color: 0xffffff,
  size: 1.8,
  transparent: true,
  opacity: 0,
  sizeAttenuation: false,
  depthTest: true,
  depthWrite: false
});

const starPoints = new T.Points(
  starGeometry,
  starMaterial
);

sky.add(starPoints);

/* LIGHTING */

const skyLight = new T.HemisphereLight(
  0xd8edff,
  0x65704f,
  1.15
);

const sunLight = new T.DirectionalLight(
  0xffe1ad,
  1.65
);

sunLight.position.set(-30, 180, -220);
sunLight.castShadow = false;

const moonLight = new T.DirectionalLight(
  0x9bbcff,
  0.15
);

moonLight.position.set(0, -100, 100);
moonLight.castShadow = false;

/* DAY / NIGHT */

let sceneFog = null;

function updateDayNight() {

  const angle = dayTime * Math.PI * 2;

  const daylight = Math.max(
    0,
    Math.sin(angle)
  );

  const night = 1 - daylight;

  const sunX = Math.cos(angle) * 220;
  const sunY = Math.sin(angle) * 180;
  const sunZ = -220;

  /* VISIBLE SUN MATCHES REAL SUNLIGHT */

  sunGroup.position.set(
    sunX,
    sunY,
    sunZ
  );

  sunGroup.visible = daylight > 0.02;

  sunLight.position.set(
    sunX,
    sunY,
    sunZ
  );

  sunLight.intensity = 0.05 + daylight * 1.65;
  sunLight.visible = daylight > 0.01;

  /* MOON */

  moon.position.set(
    -sunX,
    -sunY,
    220
  );

  moon.visible = night > 0.45;

  moonLight.intensity = night * 0.24;
  moonLight.visible = night > 0.2;

  /* SKY LIGHT */

  skyLight.intensity = 0.55 + daylight * 0.85;

  /* STARS */

  starMaterial.opacity = Math.max(
    0,
    (night - 0.25) * 0.9
  );

  /* SKY COLOUR */

  const dayColor = new T.Color(0x83b9df);
  const sunsetColor = new T.Color(0xe99a68);
  const nightColor = new T.Color(0x071326);

  const sunsetAmount = Math.max(
    0,
    1 - Math.abs(daylight - 0.25) * 3
  );

  const skyColor = nightColor.clone().lerp(
    dayColor,
    daylight
  );

  skyColor.lerp(
    sunsetColor,
    sunsetAmount * 0.35
  );

  skyMaterial.color.copy(skyColor);

  /* CLOUD LIGHT */

  cloudMaterial.color.setRGB(
    0.35 + daylight * 0.65,
    0.40 + daylight * 0.60,
    0.50 + daylight * 0.50
  );

  if (sceneFog) {
    sceneFog.color.copy(skyColor);
  }
}

/* ADD SKY */

function addSky(scene) {

  if (!scene || !scene.isScene) {
    console.error("Sky.js: Valid scene required");
    return;
  }

  if (sky.parent !== scene) {
    scene.add(sky);
  }

  if (skyLight.parent !== scene) {
    scene.add(skyLight);
  }

  if (sunLight.parent !== scene) {
    scene.add(sunLight);
  }

  if (moonLight.parent !== scene) {
    scene.add(moonLight);
  }

  sceneFog = scene.fog || null;

  updateDayNight();
}

/* ANIMATION */

function updateSky(delta) {

  if (!Number.isFinite(delta)) return;

  dayTime += delta / DAY_DURATION;

  if (dayTime >= 1) {
    dayTime -= 1;
  }

  clouds.forEach((cloud, i) => {

    cloud.position.x +=
      delta * (1.5 + (i % 3) * 0.35);

    if (cloud.position.x > 250) {
      cloud.position.x = -250;
    }
  });

  updateDayNight();
}

/* EXPORT */

window.LittleWorld.sky = sky;
window.LittleWorld.clouds = clouds;
window.LittleWorld.skyLight = skyLight;
window.LittleWorld.sunLight = sunLight;
window.LittleWorld.moonLight = moonLight;
window.LittleWorld.addSky = addSky;
window.LittleWorld.updateSky = updateSky;

console.log(
  "Little World: Natural Sky V9 — Depth Fix loaded ❤️"
);

})();
