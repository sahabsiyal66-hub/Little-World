
/* LITTLE WORLD ❤️
   SKY.JS V10 — ATMOSPHERIC SKY
   Three.js r128 compatible
   Shader sky • Natural sun • Moon • Stars • Clouds
   Far-depth rendering for correct building occlusion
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
const cloudMaterials = [];

let dayTime = 0.25;
const DAY_DURATION = 600;

const sunPosition = new T.Vector3();
const skyUp = new T.Vector3(0, 1, 0);

/* OFFICIAL-STYLE ATMOSPHERIC SKY SHADER */

const skyUniforms = {
  sunPosition: { value: sunPosition.clone() },
  rayleigh: { value: 1.8 },
  turbidity: { value: 8 },
  mieCoefficient: { value: 0.005 },
  mieDirectionalG: { value: 0.8 },
  up: { value: skyUp.clone() }
};

const vertexShader = `
uniform vec3 sunPosition;
uniform float rayleigh;
uniform float turbidity;
uniform float mieCoefficient;
uniform vec3 up;

varying vec3 vWorldPosition;
varying vec3 vSunDirection;

void main() {
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);

  vWorldPosition = worldPosition.xyz;

  gl_Position = projectionMatrix *
                modelViewMatrix *
                vec4(position, 1.0);

  // Sky ko camera ke far depth par render karo.
  gl_Position.z = gl_Position.w;

  vSunDirection = normalize(sunPosition);
}
`;

const fragmentShader = `
uniform vec3 sunPosition;
uniform float rayleigh;
uniform float turbidity;
uniform float mieCoefficient;
uniform float mieDirectionalG;
uniform vec3 up;

varying vec3 vWorldPosition;
varying vec3 vSunDirection;

const float PI = 3.141592653589793;

float rayleighPhase(float cosTheta) {
  return 0.05968310365946075 *
         (1.0 + cosTheta * cosTheta);
}

float hgPhase(float cosTheta, float g) {
  float g2 = g * g;
  float d = 1.0 - 2.0 * g * cosTheta + g2;

  return 0.07957747154594767 *
         (1.0 - g2) /
         pow(max(d, 0.0001), 1.5);
}

void main() {

  vec3 direction = normalize(vWorldPosition);

  float sunHeight = dot(
    normalize(sunPosition),
    up
  );

  float daylight = smoothstep(
    -0.12,
    0.20,
    sunHeight
  );

  vec3 dayTop = vec3(0.12, 0.38, 0.72);
  vec3 dayHorizon = vec3(0.68, 0.82, 0.94);

  vec3 sunsetTop = vec3(0.20, 0.27, 0.46);
  vec3 sunsetHorizon = vec3(0.95, 0.48, 0.23);

  vec3 nightTop = vec3(0.008, 0.018, 0.055);
  vec3 nightHorizon = vec3(0.025, 0.045, 0.085);

  float horizon = smoothstep(
    -0.08,
    0.65,
    direction.y
  );

  vec3 dayColor = mix(
    dayHorizon,
    dayTop,
    horizon
  );

  vec3 sunsetColor = mix(
    sunsetHorizon,
    sunsetTop,
    horizon
  );

  vec3 nightColor = mix(
    nightHorizon,
    nightTop,
    horizon
  );

  float sunsetAmount = 1.0 -
    smoothstep(0.15, 0.65, abs(sunHeight));

  vec3 skyColor = mix(
    nightColor,
    dayColor,
    daylight
  );

  skyColor = mix(
    skyColor,
    sunsetColor,
    sunsetAmount * daylight * 0.75
  );

  // Atmospheric Rayleigh scattering.
  float sunDot = dot(
    direction,
    normalize(sunPosition)
  );

  float rayleigh = rayleighPhase(sunDot);
  float mie = hgPhase(sunDot, mieDirectionalG);

  float atmosphere = exp(
    -max(0.0, 1.0 - direction.y) *
    (0.8 + turbidity * 0.025)
  );

  skyColor += vec3(0.10, 0.17, 0.25) *
              rayleigh *
              atmosphere *
              daylight;

  skyColor += vec3(0.16, 0.09, 0.035) *
              mie *
              atmosphere *
              daylight *
              0.10;

  // Natural sun disc, drawn inside the sky shader.
  float sunVisible = smoothstep(
    0.90,
    0.98,
    sunHeight
  );

  float sunDisc = smoothstep(
    0.99935,
    0.99975,
    sunDot
  );

  float sunGlow = pow(
    max(0.0, sunDot),
    32.0
  );

  skyColor += vec3(1.0, 0.78, 0.43) *
              sunDisc *
              sunVisible *
              2.0;

  skyColor += vec3(1.0, 0.48, 0.18) *
              sunGlow *
              sunVisible *
              0.18;

  gl_FragColor = vec4(skyColor, 1.0);
}
`;

const skyMaterial = new T.ShaderMaterial({
  uniforms: skyUniforms,
  vertexShader: vertexShader,
  fragmentShader: fragmentShader,
  side: T.BackSide,
  depthTest: true,
  depthWrite: false,
  transparent: false,
  toneMapped: true
});

const skyDome = new T.Mesh(
  new T.BoxGeometry(1, 1, 1),
  skyMaterial
);

skyDome.name = "AtmosphericSky";
skyDome.scale.setScalar(900);
skyDome.renderOrder = -1000;

sky.add(skyDome);

/* CLOUDS */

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

    const material = new T.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 1,
      metalness: 0
    });

    cloudMaterials.push(material);

    const mesh = new T.Mesh(
      new T.SphereGeometry(p[3], 12, 10),
      material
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

  sunPosition.set(sunX, sunY, sunZ);

  skyUniforms.sunPosition.value.copy(sunPosition);

  sunLight.position.copy(sunPosition);

  sunLight.intensity = 0.05 + daylight * 1.65;
  sunLight.visible = daylight > 0.01;

  /* MOON */

  moon.position.set(
    -sunX,
    -sunY,
    220
  );

  moon.visible = night > 0.45;

  moonLight.position.copy(moon.position);
  moonLight.intensity = night * 0.24;
  moonLight.visible = night > 0.2;

  /* SKY LIGHT */

  skyLight.intensity = 0.55 + daylight * 0.85;

  /* STARS */

  starMaterial.opacity = Math.max(
    0,
    (night - 0.25) * 0.9
  );

  /* CLOUD LIGHT */

  cloudMaterials.forEach(material => {

    const brightness = 0.35 + daylight * 0.65;

    material.color.setRGB(
      brightness,
      brightness,
      Math.min(1, brightness + 0.05)
    );
  });

  /* FOG */

  if (sceneFog) {

    const fogDay = new T.Color(0x9bbbd2);
    const fogNight = new T.Color(0x101c30);

    sceneFog.color.copy(
      fogNight.lerp(fogDay, daylight)
    );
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
  "Little World: Atmospheric Sky V10 loaded ❤️"
);

})();
   
