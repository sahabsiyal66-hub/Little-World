
/* LITTLE WORLD ❤️
   STAGE 1 — REALISTIC SKY V2
   AUTOMATIC DAY / NIGHT CYCLE
   SUN • MOON • STARS • 3D CLOUDS
   SUNRISE • DAY • SUNSET • NIGHT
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
sky.name = "LittleWorld_Realistic_Sky";

/* SETTINGS */

const CYCLE_DURATION = 600;
let dayTime = 0.25;

const UP = new T.Vector3(0, 1, 0);

/* COLOR HELPER */

function mixColor(a, b, amount) {
  return new T.Color(a).lerp(new T.Color(b), amount);
}

/* SKY DOME */

const skyMaterial = new T.MeshBasicMaterial({
  color: 0x83b9df,
  side: T.BackSide,
  depthWrite: false
});

const skyDome = new T.Mesh(
  new T.SphereGeometry(420, 48, 32),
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
  roughness: 1,
  transparent: true,
  opacity: 0.94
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
      index % 3 === 0 ?
        cloudShadowMaterial : cloudMaterial
    );

    puff.position.set(
      part[0] * s,
      part[1] * s,
      part[2] * s
    );

    puff.scale.y = 0.65;
    group.add(puff);
  });

  group.position.set(x, y, z);
  sky.add(group);

  return group;
}

/* CLOUD POSITIONS */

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
  clouds.push(
    createCloud(p[0], p[1], p[2], p[3])
  );
});

/* SUN */

const sunMaterial = new T.MeshBasicMaterial({
  color: 0xffe7b0
});

const sunMesh = new T.Mesh(
  new T.SphereGeometry(7, 32, 24),
  sunMaterial
);

sunMesh.name = "SkySun";
sky.add(sunMesh);

/* SUN GLOW */

const glowMaterial = new T.MeshBasicMaterial({
  color: 0xffd99a,
  transparent: true,
  opacity: 0.25,
  side: T.DoubleSide,
  depthWrite: false
});

const glow = new T.Mesh(
  new T.SphereGeometry(15, 32, 24),
  glowMaterial
);

sky.add(glow);

/* MOON */

const moonMaterial = new T.MeshBasicMaterial({
  color: 0xe6edff
});

const moonMesh = new T.Mesh(
  new T.SphereGeometry(5, 32, 24),
  moonMaterial
);

moonMesh.name = "SkyMoon";
sky.add(moonMesh);

/* MOON GLOW */

const moonGlowMaterial = new T.MeshBasicMaterial({
  color: 0xaabfe9,
  transparent: true,
  opacity: 0.12,
  side: T.DoubleSide,
  depthWrite: false
});

const moonGlow = new T.Mesh(
  new T.SphereGeometry(11, 24, 16),
  moonGlowMaterial
);

sky.add(moonGlow);

/* STARS */

const starPositions = [];

for (let i = 0; i < 450; i++) {
  const theta = Math.random() * Math.PI * 2;
  const y = 0.08 + Math.random() * 0.92;
  const radius = Math.sqrt(1 - y * y);

  starPositions.push(
    Math.cos(theta) * radius * 390,
    y * 390,
    Math.sin(theta) * radius * 390
  );
}

const starGeometry = new T.BufferGeometry();

starGeometry.setAttribute(
  "position",
  new T.Float32BufferAttribute(starPositions, 3)
);

const starMaterial = new T.PointsMaterial({
  color: 0xffffff,
  size: 1.5,
  sizeAttenuation: false,
  transparent: true,
  opacity: 0,
  depthWrite: false
});

const stars = new T.Points(
  starGeometry,
  starMaterial
);

stars.name = "NightStars";
sky.add(stars);

/* LIGHTING */

const skyLight = new T.HemisphereLight(
  0xd8edff,
  0x65704f,
  0.65
);

skyLight.name = "SkyAmbientLight";

const sunLight = new T.DirectionalLight(
  0xffedcf,
  1.1
);

sunLight.name = "RealisticSunLight";
sunLight.position.set(-100, 180, -100);
sunLight.castShadow = false;

const moonLight = new T.DirectionalLight(
  0x9bb9ed,
  0
);

moonLight.name = "MoonLight";
moonLight.position.set(100, 100, 100);
moonLight.castShadow = false;

/* DAY / NIGHT COLOR SETTINGS */

const colors = {
  night: 0x071326,
  dawn: 0xe9a77d,
  morning: 0x91c7ed,
  day: 0x83b9df,
  sunset: 0xe58b59,
  dusk: 0x273955
};

/* SKY UPDATE */

function updateDayNight() {

  const angle = dayTime * Math.PI * 2;

  const sunX = Math.cos(angle) * 220;
  const sunY = Math.sin(angle) * 180;
  const sunZ = -220;

  sunMesh.position.set(sunX, sunY, sunZ);
  glow.position.copy(sunMesh.position);

  /* MOON OPPOSITE SUN */

  moonMesh.position.set(
    -sunX,
    -sunY,
    220
  );

  moonGlow.position.copy(moonMesh.position);

  const daylight = Math.max(
    0,
    Math.min(1, sunY / 100)
  );

  const night = 1 - daylight;

  /* SKY COLORS */

  let skyColor;

  if (sunY > 65) {
    skyColor = mixColor(
      colors.day,
      colors.morning,
      0.08
    );
  } else if (sunY > 0) {
    const sunsetAmount = 1 - sunY / 65;

    skyColor = mixColor(
      colors.dawn,
      colors.day,
      1 - sunsetAmount
    );
  } else {
    skyColor = mixColor(
      colors.night,
      colors.dusk,
      Math.max(0, 1 + sunY / 180)
    );
  }

  /* SUNRISE / SUNSET */

  if (sunY > -25 && sunY < 65) {
    const orange = new T.Color(0xe58b59);
    const blue = new T.Color(0x83b9df);

    const amount = Math.max(
      0,
      Math.min(1, (sunY + 25) / 90)
    );

    skyColor.lerpColors(orange, blue, amount);
  }

  skyMaterial.color.copy(skyColor);

  /* SUN VISIBILITY */

  sunMesh.visible = sunY > -5;
  glow.visible = sunY > -5;

  glowMaterial.opacity =
    0.12 + daylight * 0.18;

  /* MOON VISIBILITY */

  moonMesh.visible = sunY < 20;
  moonGlow.visible = sunY < 20;

  /* STARS */

  starMaterial.opacity =
    Math.max(0, Math.min(1, (0.25 - daylight) * 1.5));

  /* CLOUD COLORS */

  const cloudColor = mixColor(
    0x77869d,
    0xffffff,
    daylight
  );

  cloudMaterial.color.copy(cloudColor);

  cloudShadowMaterial.color.copy(
    mixColor(0x344052, 0xd4e1eb, daylight)
  );

  /* LIGHT INTENSITY */

  skyLight.intensity =
    0.10 + daylight * 0.75;

  sunLight.intensity =
    0.03 + daylight * 1.15;

  moonLight.intensity =
    night * 0.28;

  /* LIGHT COLORS */

  sunLight.color.copy(
    mixColor(0xffa66d, 0xffedcf, daylight)
  );

  /* SUNLIGHT DIRECTION */

  sunLight.position.set(
    sunX,
    Math.max(5, sunY),
    sunZ
  );

  moonLight.position.set(
    -sunX,
    Math.max(5, -sunY),
    220
  );

  sunLight.visible = sunY > -10;
  moonLight.visible = sunY < 10;
}

/* ADD TO WORLD */

window.LittleWorld.sky = sky;
window.LittleWorld.clouds = clouds;
window.LittleWorld.skyLight = skyLight;
window.LittleWorld.sunLight = sunLight;
window.LittleWorld.moonLight = moonLight;

window.LittleWorld.addSky = function (scene) {

  if (!scene || !scene.isScene) {
    console.error(
      "Sky.js: Valid Three.js scene required"
    );
    return false;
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

  updateDayNight();

  return true;
};

/* AUTOMATIC TIME CYCLE */

window.LittleWorld.updateSky = function (delta) {

  if (!Number.isFinite(delta) || delta <= 0) {
    return;
  }

  /* TEN MINUTES FOR FULL DAY + NIGHT */

  dayTime += delta / CYCLE_DURATION;

  if (dayTime >= 1) {
    dayTime -= 1;
  }

  /* CLOUD MOVEMENT */

  clouds.forEach(function (cloud, index) {

    cloud.position.x +=
      delta * (0.25 + (index % 3) * 0.08);

    if (cloud.position.x > 250) {
      cloud.position.x = -250;
    }
  });

  updateDayNight();
};

/* INITIAL SKY */

updateDayNight();

console.log(
  "Little World Realistic Day/Night Sky V2 loaded ❤️"
);

})();
   
