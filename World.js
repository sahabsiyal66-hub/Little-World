
/* LITTLE WORLD ❤️
   WORLD MANAGER V8 FIXED
   Three.js r128
   Compatible with existing module registration:
   Sky, Ground, Roads, Buildings, CityObjects, People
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
    initializing: false,
    lastError: null,
    loadedModules: [],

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

    findUpdateFunction: function (name) {
      const key =
        name.charAt(0).toLowerCase() +
        name.slice(1);

      if (typeof api["update" + name] === "function") {
        return {
          owner: api,
          fn: api["update" + name]
        };
      }

      const nested = api[key];

      if (
        nested &&
        typeof nested["update" + name] === "function"
      ) {
        return {
          owner: nested,
          fn: nested["update" + name]
        };
      }

      return null;
    },

    initialize: function (scene) {
      if (!scene || !scene.isScene) {
        this.lastError = "Invalid Three.js scene";
        console.error("World.js ERROR:", this.lastError);
        return false;
      }

      if (this.initializing) {
        console.warn("World.js: Initialization already running.");
        return false;
      }

      if (this.initialized && this.scene === scene) {
        return true;
      }

      if (this.initialized && this.scene !== scene) {
        this.initialized = false;
        this.scene = null;
        this.loadedModules = [];
      }

      const missing = [];

      for (const module of this.modules) {
        if (!this.findFunction(module)) {
          missing.push(module.name);
        }
      }

      if (missing.length > 0) {
        this.lastError =
          "Missing module functions: " + missing.join(", ");

        console.error("World.js ERROR:", this.lastError);
        console.error("Check script order and module filenames.");

        return false;
      }

      this.initializing = true;

      const originalChildren = new Set(scene.children);
      const loaded = [];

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

          loaded.push(module.name);

          console.log(
            "Little World module loaded:",
            module.name
          );
        }

        this.scene = scene;
        this.initialized = true;
        this.lastError = null;
        this.loadedModules = loaded.slice();

        console.log(
          "Little World environment loaded successfully ❤️"
        );

        return true;

      } catch (error) {
        this.lastError =
          error && error.message
            ? error.message
            : String(error);

        console.error(
          "WORLD MODULE ERROR:",
          this.lastError,
          error
        );

        // Remove only objects added during this failed attempt.
        const addedObjects = scene.children.filter(
          child => !originalChildren.has(child)
        );

        for (const child of addedObjects) {
          scene.remove(child);

          if (child.traverse) {
            child.traverse(function (object) {
              if (object.geometry) {
                object.geometry.dispose();
              }

              if (object.material) {
                const materials = Array.isArray(object.material)
                  ? object.material
                  : [object.material];

                materials.forEach(function (material) {
                  if (material && material.dispose) {
                    material.dispose();
                  }
                });
              }
            });
          }
        }

        this.scene = null;
        this.initialized = false;
        this.loadedModules = [];

        return false;

      } finally {
        this.initializing = false;
      }
    },

    update: function (delta) {
      if (!this.initialized) return;

      let dt = Number(delta);

      if (!Number.isFinite(dt) || dt < 0) {
        dt = 0;
      }

      dt = Math.min(dt, 0.05);

      try {
        const skyUpdate = this.findUpdateFunction("Sky");

        if (skyUpdate) {
          skyUpdate.fn.call(skyUpdate.owner, dt);
        }

        const peopleUpdate = this.findUpdateFunction("People");

        if (peopleUpdate) {
          peopleUpdate.fn.call(peopleUpdate.owner, dt);
        }

      } catch (error) {
        this.lastError =
          error && error.message
            ? error.message
            : String(error);

        console.error(
          "WORLD UPDATE ERROR:",
          this.lastError,
          error
        );
      }
    },

    getStatus: function () {
      const self = this;

      return {
        initialized: self.initialized,
        initializing: self.initializing,
        error: self.lastError,
        loadedModules: self.loadedModules.slice(),

        modules: self.modules.map(function (module) {
          return {
            name: module.name,
            ready: !!self.findFunction(module)
          };
        })
      };
    },

    reset: function () {
      this.scene = null;
      this.initialized = false;
      this.initializing = false;
      this.lastError = null;
      this.loadedModules = [];

      console.log("Little World World Manager reset.");
    }
  };

  api.World = World;

  console.log(
    "Little World World Manager V8 ready ❤️"
  );

})();
