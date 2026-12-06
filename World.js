
/* LITTLE WORLD ❤️
   STAGE 1 — WORLD MANAGER
   Compatible with modular environment files
   Three.js r128
*/

(function () {
"use strict";

const T = window.THREE;

if (!T) {
  console.error("World.js: Three.js must load first");
  return;
}

const api = window.LittleWorld = window.LittleWorld || {};

const World = {
  scene: null,
  initialized: false,

  modules: [
    { name: "Sky", add: "addSky" },
    { name: "Ground", add: "addGround" },
    { name: "Roads", add: "addRoads" },
    { name: "Buildings", add: "addBuildings" },
    { name: "CityObjects", add: "addCityObjects" },
    { name: "People", add: "addPeople" }
  ],

  findFunction: function (module) {
    const key = module.name.charAt(0).toLowerCase()
              + module.name.slice(1);

    if (typeof api[module.add] === "function") {
      return {
        owner: api,
        fn: api[module.add]
      };
    }

    const nested = api[key];

    if (nested && typeof nested[module.add] === "function") {
      return {
        owner: nested,
        fn: nested[module.add]
      };
    }

    return null;
  },

  initialize: function (scene) {
    if (!scene || !scene.isScene) {
      console.error("World.js: Invalid Three.js scene");
      return false;
    }

    if (this.initialized && this.scene === scene) {
      return true;
    }

    const missing = [];

    this.modules.forEach((module) => {
      if (!this.findFunction(module)) {
        missing.push(module.name);
      }
    });

    if (missing.length) {
      console.error(
        "World.js: Missing module functions:",
        missing.join(", ")
      );
      return false;
    }

    const addedObjects = [];

    try {
      this.modules.forEach((module) => {
        const entry = this.findFunction(module);

        if (!entry) {
          throw new Error(module.name + " function not found");
        }

        const result = entry.fn.call(entry.owner, scene);

        if (result === false) {
          throw new Error(module.name + " failed to load");
        }

        if (result && result.isObject3D) {
          if (result.parent !== scene) {
            scene.add(result);
          }

          addedObjects.push(result);
        }

        console.log(module.name + " loaded");
      });

      this.scene = scene;
      this.initialized = true;

      console.log(
        "Little World environment loaded successfully ❤️"
      );

      return true;

    } catch (error) {
      console.error("World initialization failed:", error);

      addedObjects.forEach(function (object) {
        if (object.parent === scene) {
          scene.remove(object);
        }
      });

      this.scene = null;
      this.initialized = false;

      return false;
    }
  },

  update: function (delta) {
    if (!this.initialized) return;

    if (typeof api.updateSky === "function") {
      api.updateSky(delta);
    } else if (
      api.sky &&
      typeof api.sky.updateSky === "function"
    ) {
      api.sky.updateSky(delta);
    }

    if (typeof api.updatePeople === "function") {
      api.updatePeople(delta);
    }
  },

  getStatus: function () {
    const self = this;

    return {
      initialized: self.initialized,
      modules: self.modules.map(function (module) {
        return {
          name: module.name,
          ready: !!self.findFunction(module)
        };
      })
    };
  }
};

api.World = World;

console.log("Little World World Manager loaded successfully ❤️");

})();
