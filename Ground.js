
/* LITTLE WORLD ❤️
   GROUND.JS V7
   CITY GRASS ONLY — PARK REMOVED
   Three.js r128 compatible
*/

(function () {
"use strict";

const T = window.THREE;

if (!T) {
  console.error("Ground.js: Three.js not loaded");
  return;
}

window.LittleWorld = window.LittleWorld || {};

const ground = new T.Group();
ground.name = "LittleWorld_City_Grass";

const texture = new T.TextureLoader().load(
  "./realistic_grass_2k.jpg?v=3",
  function (t) {
    t.wrapS = T.RepeatWrapping;
    t.wrapT = T.RepeatWrapping;
    t.repeat.set(130, 130);

    if (T.sRGBEncoding !== undefined) {
      t.encoding = T.sRGBEncoding;
    }

    t.anisotropy = 2;
    t.needsUpdate = true;

    console.log("City grass texture loaded ❤️");
  },
  undefined,
  function () {
    console.warn("Grass texture missing");
  }
);

texture.wrapS = T.RepeatWrapping;
texture.wrapT = T.RepeatWrapping;
texture.repeat.set(130, 130);

const grassMaterial = new T.MeshStandardMaterial({
  map: texture,
  color: 0xe4f0df,
  emissive: 0x24451b,
  emissiveIntensity: 0.35,
  roughness: 1,
  metalness: 0
});

/* FULL CITY GRASS */

const cityGrass = new T.Mesh(
  new T.PlaneGeometry(440, 440),
  grassMaterial
);

cityGrass.name = "Citywide_Grass";
cityGrass.rotation.x = -Math.PI / 2;
cityGrass.position.set(0, -0.47, 0);
cityGrass.receiveShadow = false;

ground.add(cityGrass);

/* PARK REMOVED — WILL BE ADDED LATER */

/* EXPORT */

window.LittleWorld.ground = ground;

window.LittleWorld.addGround = function (scene) {
  if (!scene || !scene.isScene) {
    console.error("Ground.js: Valid scene required");
    return false;
  }

  if (ground.parent !== scene) {
    scene.add(ground);
  }

  return true;
};

console.log("Little World Ground V7 loaded ❤️");

})();
   
