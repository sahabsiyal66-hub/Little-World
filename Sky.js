
/* LITTLE WORLD ❤️
   STAGE 1 — REALISTIC SKY V4
   VISIBLE GOLDEN SUN
   BRIGHTER BUILDING LIGHTING
   DAY / NIGHT • MOON • STARS • CLOUDS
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

const CYCLE_DURATION = 600;
let dayTime = 0.25;

/* COLORS */

function mixColor(a, b, amount) {
  return new T.Color(a).lerp(new T.Color(b), amount);
}

/* SKY DOME */

const skyMaterial = new T.MeshBasicMaterial({
  color: 0x83b9df,
  side: T.BackSide,
  depthWrite: false,
  fog: false
});

const skyDome = new T.Mesh(
  new T.SphereGeometry(420, 48, 32),
  skyMaterial
);

skyDome.renderOrder = -10;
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

  const parts = [
    [-2.2, 0, 0, 2.1],
    [-0.7, 0.7, 0, 2.5],
    [1.0, 0.5, 0, 2.2],
    [2.5, 0, 0, 1.7],
    [0, -0.2, 0, 2.0],
    [-1.0, 0.1, 1.0, 1.6],
    [1.0, 0.1, -0.8, 1.7]
  ];

  parts.forEach(function (p, i) {

    const puff = new T.Mesh(
      new T.SphereGeometry(p[3] * s, 12, 10),
      i % 3 === 0 ?
        cloudShadowMaterial : cloudMaterial
    );

    puff.position.set(
      p[0] * s,
      p[1] * s,
      p[2] * s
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
  [-100,68,-180,1.5],
  [-45,76,-205,1.8],
  [25,70,-190,1.4],
  [105,80,-175,1.7],
  [175,67,-120,1.4],
  [-175,72,-105,1.6],
  [-205,77,5,1.3],
  [205,74,35,1.5],
  [-165,68,130,1.4],
  [-70,82,190,1.7],
  [35,72,205,1.4],
  [140,79,175,1.6]
];

const clouds = [];

cloudPositions.forEach(function (p) {
  clouds.push(createCloud(p[0],p[1],p[2],p[3]));
});

/* SUN — VISIBLE GOLDEN DISC */

const sunMaterial = new T.MeshBasicMaterial({
  color: 0xffd15c,
  fog: false,
  toneMapped: false,
  depthTest: false,
  depthWrite: false
});

const sunMesh = new T.Mesh(
  new T.SphereGeometry(13, 48, 32),
  sunMaterial
);

sunMesh.name = "SkySun";
sunMesh.renderOrder = 1000;
sky.add(sunMesh);

/* SUN OUTER GLOW */

const glowMaterial = new T.MeshBasicMaterial({
  color: 0xffa52e,
  transparent: true,
  opacity: 0.38,
  side: T.BackSide,
  depthTest: false,
  depthWrite: false,
  fog: false,
  toneMapped: false
});

const glow = new T.Mesh(
  new T.SphereGeometry(24, 40, 32),
  glowMaterial
);

glow.renderOrder = 999;
sky.add(glow);

/* SUN INNER HALO */

const haloMaterial = new T.MeshBasicMaterial({
  color: 0xffe6a0,
  transparent: true,
  opacity: 0.32,
  side: T.BackSide,
  depthTest: false,
  depthWrite: false,
  fog: false,
  toneMapped: false
});

const halo = new T.Mesh(
  new T.SphereGeometry(17, 40, 32),
  haloMaterial
);

halo.renderOrder = 999;
sky.add(halo);

/* MOON */

const moonMaterial = new T.MeshBasicMaterial({
  color: 0xe6edff,
  fog: false,
  toneMapped: false,
  depthTest: false,
  depthWrite: false
});

const moonMesh = new T.Mesh(
  new T.SphereGeometry(6, 32, 24),
  moonMaterial
);

moonMesh.name = "SkyMoon";
moonMesh.renderOrder = 1000;
sky.add(moonMesh);

/* MOON GLOW */

const moonGlowMaterial = new T.MeshBasicMaterial({
  color: 0xaabfe9,
  transparent: true,
  opacity: 0.14,
  side: T.BackSide,
  depthTest: false,
  depthWrite: false,
  fog: false
});

const moonGlow = new T.Mesh(
  new T.SphereGeometry(13, 24, 16),
  moonGlowMaterial
);

moonGlow.renderOrder = 999;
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
  depthWrite: false,
  fog: false
});

const stars = new T.Points(
  starGeometry,
  starMaterial
);

stars.name = "NightStars";
stars.renderOrder = 998;
sky.add(stars);

/* BRIGHTER WORLD LIGHTING */

const skyLight = new T.HemisphereLight(
  0xd8edff,
  0x78836a,
  1.15
);

skyLight.name = "SkyAmbientLight";

const sunLight = new T.DirectionalLight(
  0xffedcf,
  1.65
);

sunLight.name = "RealisticSunLight";
sunLight.position.set(-100,180,-100);
sunLight.castShadow = false;

const moonLight = new T.DirectionalLight(
  0x9bb9ed,
  0
);

moonLight.name = "MoonLight";
moonLight.position.set(100,100,100);
moonLight.castShadow = false;

/* SKY COLORS */

const colors = {
  night: 0x071326,
  dawn: 0xe9a77d,
  morning: 0x91c7ed,
  day: 0x83b9df,
  sunset: 0xe58b59,
  dusk: 0x273955
};

/* DAY / NIGHT UPDATE */

function updateDayNight() {

  const angle = dayTime * Math.PI * 2;

  /* REAL SUN POSITION FOR LIGHT */

  const sunX = Math.cos(angle) * 220;
  const sunY = Math.sin(angle) * 180;
  const sunZ = -220;

  /* SUN VISUAL POSITION
     Lower position keeps it inside
     the initial camera viewing area.
  */

  const visualY = Math.sin(angle) * 10;

  sunMesh.position.set(
    sunX,
    visualY,
    sunZ
  );

  glow.position.copy(sunMesh.position);
  halo.position.copy(sunMesh.position);

  /* MOON */

  moonMesh.position.set(
    -sunX,
    -visualY,
    220
  );

  moonGlow.position.copy(moonMesh.position);

  const daylight = Math.max(
    0,
    Math.min(1, sunY / 100)
  );

  const night = 1 - daylight;

  /* SKY COLOR */

  let skyColor;

  if (sunY > 65) {

    skyColor = mixColor(
      colors.day,
      colors.morning,
      0.08
    );

  } else if (sunY > 0) {

    const amount = 1 - sunY / 65;

    skyColor = mixColor(
      colors.dawn,
      colors.day,
      1 - amount
    );

  } else {

    skyColor = mixColor(
      colors.night,
      colors.dusk,
      Math.max(0, 1 + sunY / 180)
    );
  }

  if (sunY > -25 && sunY < 65) {

    const amount = Math.max(
      0,
      Math.min(1, (sunY + 25) / 90)
    );

    skyColor.lerpColors(
      new T.Color(0xe58b59),
      new T.Color(0x83b9df),
      amount
    );
  }

  skyMaterial.color.copy(skyColor);

  /* SUN VISIBILITY */

  sunMesh.visible = sunY > -5;
  glow.visible = sunY > -5;
  halo.visible = sunY > -5;

  glowMaterial.opacity =
    0.24 + daylight * 0.18;

  haloMaterial.opacity =
    0.20 + daylight * 0.14;

  /* MOON VISIBILITY */

  moonMesh.visible = sunY < 20;
  moonGlow.visible = sunY < 20;

  /* STARS */

  starMaterial.opacity = Math.max(
    0,
    Math.min(1, (0.25 - daylight) * 1.5)
  );

  /* CLOUD COLORS */

  cloudMaterial.color.copy(
    mixColor(0x77869d, 0xffffff, daylight)
  );

  cloudShadowMaterial.color.copy(
    mixColor(0x344052, 0xd4e1eb, daylight)
  );

  /* BRIGHT DAYLIGHT */

  skyLight.intensity =
    0.55 + daylight * 0.85;

  sunLight.intensity =
    0.05 + daylight * 1.65;

  moonLight.intensity =
    night * 0.24;

  /* LIGHT COLORS */

  sunLight.color.copy(
    mixColor(0xffa66d, 0xffedcf, daylight)
  );

  /* LIGHT DIRECTION */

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

  /* FOG COLOR IF ENABLED */

  if (sky.parent && sky.parent.fog) {
    sky.parent.fog.color.copy(skyColor);
  }
}

/* EXPORT */

window.LittleWorld.sky = sky;
window.LittleWorld.clouds = clouds;
window.LittleWorld.skyLight = skyLight;
window.LittleWorld.sunLight = sunLight;
window.LittleWorld.moonLight = moonLight;

window.LittleWorld.addSky = function(scene) {

  if (!scene || !scene.isScene) {
    console.error("Sky.js: Valid scene required");
    return false;
  }

  if (sky.parent !== scene) scene.add(sky);
  if (skyLight.parent !== scene) scene.add(skyLight);
  if (sunLight.parent !== scene) scene.add(sunLight);
  if (moonLight.parent !== scene) scene.add(moonLight);

  updateDayNight();

  return true;
};

/* AUTOMATIC DAY / NIGHT CYCLE */

window.LittleWorld.updateSky = function(delta) {

  if (!Number.isFinite(delta) || delta <= 0) return;

  dayTime += delta / CYCLE_DURATION;

  if (dayTime >= 1) dayTime -= 1;

  /* CLOUD MOVEMENT */

  clouds.forEach(function(cloud, index) {

    cloud.position.x +=
      delta * (0.25 + (index % 3) * 0.08);

    if (cloud.position.x > 250) {
      cloud.position.x = -250;
    }
  });

  updateDayNight();
};

/* INITIAL */

updateDayNight();

console.log(
  "Little World Realistic Sky V4 loaded ❤️"
);

})();
   
