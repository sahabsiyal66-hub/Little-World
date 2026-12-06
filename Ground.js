
/* LITTLE WORLD ❤️
   GROUND.JS V10
   LUSH NATURAL GREEN CITY GROUND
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

// Rich natural green fallback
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

    texture.repeat.set(12, 12);
    texture.anisotropy = 1;
    texture.magFilter = T.LinearFilter;
    texture.minFilter = T.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;

    if (T.sRGBEncoding !== undefined) {
      texture.encoding = T.sRGBEncoding;
    }

    texture.needsUpdate = true;

    grassMaterial.map = texture;

    // Natural green tint
    grassMaterial.color.set(0x8cae68);
    grassMaterial.needsUpdate = true;

    console.log("Little World: Natural green grass loaded ❤️");
  },

  undefined,

  function () {
    grassMaterial.map = null;
    grassMaterial.color.set(0x527d3d);
    grassMaterial.needsUpdate = true;

    console.warn("Grass texture unavailable — green fallback active");
  }
);

// Large continuous city ground
const cityGrass = new T.Mesh(
  new T.PlaneGeometry(440, 440),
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

console.log("Little World Ground V10 ready ❤️");

})();
 
