
/* LITTLE WORLD ❤️
   STAGE 1 — WORLD MANAGER
   Connects all environment modules
   Three.js r128 compatible
*/

(function () {
"use strict";

const T = window.THREE;

if (!T) {
  console.error("World.js: Three.js must load first");
  return;
}

window.LittleWorld = window.LittleWorld || {};

const World = {
  scene: null,
  initialized: false,
  modules: [
    {
      name: "Sky",
      add: "addSky"
    },
    {
      name: "Ground",
      add: "addGround"
    },
    {
      name: "Roads",
      add: "addRoads"
    },
    {
      name: "Buildings",
      add: "addBuildings"
    },
    {
      name: "CityObjects",
      add: "addCityObjects"
    }
  ],

  initialize: function (scene) {
    if (!scene || !scene.isScene) {
      console.error("World.js: A valid Three.js scene is required");
      return false;
    }

    if (this.initialized && this.scene === scene) {
      console.warn("Little World is already initialized");
      return true;
    }

    const missing = [];

    this.modules.forEach(function (module) {
      if (typeof window.LittleWorld[module.add] !== "function") {
        missing.push(module.name);
      }
    });

    if (missing.length > 0) {
      console.error(
        "World.js: Missing modules:",
        missing.join(", ")
      );
      return false;
    }

    const added = [];

    try {
      this.modules.forEach(function (module) {
        const result = window.LittleWorld[module.add](scene);

        if (result !== true) {
          throw new Error(module.name + " could not be added");
        }

        added.push(module.name);
      });
    } catch (error) {
      console.error("World initialization failed:", error);

      // Remove modules already added during this attempt
      this.modules.forEach(function (module) {
        const object = window.LittleWorld[module.name.charAt(0).toLowerCase() + module.name.slice(1)];

        if (object && object.parent === scene) {
          scene.remove(object);
        }
      });

      return false;
    }

    this.scene = scene;
    this.initialized = true;

    console.log(
      "Little World environment loaded:",
      added.join(", ")
    );

    return true;
  },

  update: function (delta) {
    if (!this.initialized) {
      return;
    }

    if (
      typeof window.LittleWorld.updateSky === "function"
    ) {
      window.LittleWorld.updateSky(delta);
    }
  },

  getStatus: function () {
    return {
      initialized: this.initialized,
      modules: this.modules.map(function (module) {
        return {
          name: module.name,
          ready: typeof window.LittleWorld[module.add] === "function"
        };
      })
    };
  }
};

window.LittleWorld.World = World;

console.log("Little World World Manager loaded successfully");

})();
      
