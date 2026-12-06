
/* LITTLE WORLD ❤️
   WORLD MANAGER V5
   Three.js r128
   People V5 compatible
*/

(function () {
  "use strict";

  const T = window.THREE;

  if (!T) {
    console.error("World.js ERROR: Three.js load nahi hua.");
    return;
  }

  const api = window.LittleWorld = window.LittleWorld || {};

  const World = {
    scene: null,
    initialized: false,
    lastError: null,

    modules: [
      { name: "Sky", add: "addSky" },
      { name: "Ground", add: "addGround" },
      { name: "Roads", add: "addRoads" },
      { name: "Buildings", add: "addBuildings" },
      { name: "CityObjects", add: "addCityObjects" },
      { name: "People", add: "addPeople" }
    ],

    findFunction: function (module) {
      const key =
        module.name.charAt(0).toLowerCase() +
        module.name.slice(1);

      if (typeof api[module.add] === "function") {
        return {
          owner: api,
          fn: api[module.add]
        };
      }

      const nested = api[key];

      if (
        nested &&
        typeof nested[module.add] === "function"
      ) {
        return {
          owner: nested,
          fn: nested[module.add]
        };
      }

      return null;
    },

    initialize: function (scene) {
      if (!scene || !scene.isScene) {
        this.lastError = "Invalid Three.js scene";
        console.error("World.js:", this.lastError);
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
        this.lastError =
          "Missing module functions: " + missing.join(", ");

        console.error("World.js ERROR:", this.lastError);
        console.error(
          "Check script order and module filenames."
        );

        return false;
      }

      try {
        for (const module of this.modules) {
          const entry = this.findFunction(module);

          if (!entry) {
            throw new Error(
              module.name + " function not found"
            );
          }

          const result = entry.fn.call(entry.owner, scene);

          if (result === false) {
            throw new Error(
              module.name + " returned false"
            );
          }

          if (result && result.isObject3D) {
            if (result.parent !== scene) {
              scene.add(result);
            }
          }

          console.log(
            "Little World module loaded:",
            module.name
          );
        }

        this.scene = scene;
        this.initialized = true;
        this.lastError = null;

        console.log(
          "Little World environment loaded successfully ❤️"
        );

        return true;

      } catch (error) {
        this.lastError = error.message || String(error);

        console.error(
          "WORLD MODULE ERROR:",
          this.lastError,
          error
        );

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
      } else if (
        api.people &&
        typeof api.people.updatePeople === "function"
      ) {
        api.people.updatePeople(delta);
      }
    },

    getStatus: function () {
      const self = this;

      return {
        initialized: self.initialized,
        error: self.lastError,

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

  console.log(
    "Little World World Manager V5 ready ❤️"
  );

})();
       
