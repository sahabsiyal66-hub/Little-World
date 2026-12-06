
/* LITTLE WORLD ❤️
   GROUND.JS V9
   NATURAL REALISTIC CITY GRASS
   MOBILE PERFORMANCE OPTIMIZED
   Three.js r128 compatible
*/

(function () {
"use strict";

const T = window.THREE;

if (!T) {
  console.error("Ground.js: Three.js not loaded");
  return;
}

const api = window.LittleWorld = window.LittleWorld || {};

const ground = new T.Group();
ground.name = "LittleWorld_City_Grass";

// Natural fallback color
const grassMaterial = new T.MeshStandardMaterial({
  color: 0x789b62,
  roughness: 1,
  metalness: 0,
  emissive: 0x000000,
  emissiveIntensity: 0
});

// Load existing original 2K grass texture
const loader = new T.TextureLoader();

const texture = loader.load(
  "./realistic_grass_2k.jpg?v=3",

  function (t) {
    t.wrapS = T.RepeatWrapping;
    t.wrapT = T.RepeatWrapping;

    // Balanced repetition to avoid noisy appearance
    t.repeat.set(12, 12);

    // Mobile-friendly texture filtering
    t.anisotropy = 1;
    t.magFilter = T.LinearFilter;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.generateMipmaps = true;

    if (T.sRGBEncoding !== undefined) {
      t.encoding = T.sRGBEncoding;
    }

    t.needsUpdate = true;

    grassMaterial.map = t;
    grassMaterial.color.set(0xffffff);
    grassMaterial.needsUpdate = true;

    console.log("Little World: 2K grass texture loaded ❤️");
  },

  undefined,

  function () {
    // Keep natural green fallback if texture fails
    grassMaterial.map = null;
    grassMaterial.color.set(0x789b62);
    grassMaterial.needsUpdate = true;

    console.warn("Grass texture unavailable — fallback enabled");
  }
);

// Same ground dimensions as previous version
const cityGrass = new T.Mesh(
  new T.PlaneGeometry(440, 440),
  grassMaterial
);

cityGrass.name = "Citywide_Grass";
cityGrass.rotation.x = -Math.PI / 2;
cityGrass.position.set(0, -0.47, 0);

// No extra shadow cost
cityGrass.castShadow = false;
cityGrass.receiveShadow = false;

ground.add(cityGrass);

// Park intentionally removed
// No extra grass objects, stones or plants

api.ground = ground;

api.addGround = function (scene) {
  if (!scene || !scene.isScene) {
    console.error("Ground.js: Valid scene required");
    return false;
  }

  if (ground.parent !== scene) {
    scene.add(ground);
  }

  return true;
};

console.log("Little World Ground V9 ready ❤️");

})();
   
