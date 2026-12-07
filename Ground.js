
/* LITTLE WORLD ❤️
   GROUND.JS V11
   HUGE OPEN WORLD CITY GROUND
   ORIGINAL GRASS TEXTURE AND COLOR PRESERVED
   THREE.JS R128 + MOBILE OPTIMIZED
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

// Original grass material — unchanged
const grassMaterial = new T.MeshStandardMaterial({
  color: 0x527d3d,
  roughness: 1,
  metalness: 0,
  emissive: 0x000000,
  emissiveIntensity: 0
});

const loader = new T.TextureLoader();

loader.load(
  "./realistic_grass_2k.jpg?v=4",

  function (texture) {
    texture.wrapS = T.RepeatWrapping;
    texture.wrapT = T.RepeatWrapping;

    // More texture coverage for the expanded world
    texture.repeat.set(36, 36);

    texture.anisotropy = 1;
    texture.magFilter = T.LinearFilter;
    texture.minFilter = T.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;

    if (T.sRGBEncoding !== undefined) {
      texture.encoding = T.sRGBEncoding;
    }

    texture.needsUpdate = true;

    grassMaterial.map = texture;
    grassMaterial.color.set(0x8cae68);
    grassMaterial.needsUpdate = true;

    console.log("Little World: Original natural grass loaded ❤️");
  },

  undefined,

  function () {
    grassMaterial.map = null;
    grassMaterial.color.set(0x527d3d);
    grassMaterial.needsUpdate = true;

    console.warn("Grass texture unavailable — green fallback active");
  }
);

// Expanded continuous city ground
const CITY_GROUND_SIZE = 1200;

const cityGrass = new T.Mesh(
  new T.PlaneGeometry(
    CITY_GROUND_SIZE,
    CITY_GROUND_SIZE
  ),
  grassMaterial
);

cityGrass.name = "Citywide_Grass";
cityGrass.rotation.x = -Math.PI / 2;
cityGrass.position.set(0, -0.47, 0);

cityGrass.castShadow = false;
cityGrass.receiveShadow = false;

ground.add(cityGrass);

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

console.log("Little World Huge Ground V11 ready ❤️");

})();
   
