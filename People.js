
/* LITTLE WORLD ❤️
   PEOPLE SYSTEM V10
   Three.js r128
   3 Ara FBX Models
   Animated City NPCs
*/

(function () {
  "use strict";

  const T = window.THREE;

  if (!T) {
    console.error("PEOPLE ERROR: THREE.js not found.");
    return;
  }

  const api = window.LittleWorld = window.LittleWorld || {};

  const People = {
    scene: null,
    ready: false,
    loading: false,
    failed: false,
    error: null,

    models: [
      "./Athletic_man.fbx",
      "./Athletic_man%20(1).fbx",
      "./Athletic_man%20(2).fbx"
    ],

    templates: [],
    characters: [],
    mixers: [],
    clock: new T.Clock(),

    npcCount: 24,
    spawnRadius: 24,

    dependencies: [
      "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/libs/inflate.min.js",
      "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/curves/NURBSUtils.js",
      "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/curves/NURBSCurve.js",
      "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/curves/NURBSSurface.js",
      "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/FBXLoader.js",
      "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/utils/SkeletonUtils.js"
    ],

    loadScript: function (url) {
      return new Promise(function (resolve, reject) {
        const existing = Array.from(
          document.scripts
        ).find(function (s) {
          return s.src === url;
        });

        if (existing) {
          if (existing.dataset.loaded === "yes") {
            resolve();
            return;
          }

          existing.addEventListener("load", resolve, {
            once: true
          });

          existing.addEventListener("error", reject, {
            once: true
          });

          return;
        }

        const script = document.createElement("script");

        script.src = url;
        script.async = false;

        script.onload = function () {
          script.dataset.loaded = "yes";
          resolve();
        };

        script.onerror = function () {
          reject(
            new Error("Script load failed: " + url)
          );
        };

        document.head.appendChild(script);
      });
    },

    loadDependencies: async function () {
      for (const url of this.dependencies) {
        await this.loadScript(url);
      }

      if (!T.FBXLoader) {
        throw new Error("FBXLoader available nahi hua.");
      }

      if (
        !T.SkeletonUtils ||
        typeof T.SkeletonUtils.clone !== "function"
      ) {
        throw new Error("SkeletonUtils available nahi hua.");
      }
    },

    loadModel: function (url) {
      const loader = new T.FBXLoader();

      return new Promise(function (resolve, reject) {
        loader.load(
          url,
          function (model) {
            resolve(model);
          },
          function (progress) {
            if (progress.total) {
              const percent = Math.round(
                progress.loaded / progress.total * 100
              );

              console.log(
                "NPC model loading:",
                percent + "%"
              );
            }
          },
          function (error) {
            reject(error);
          }
        );
      });
    },

    prepareModel: function (model) {
      model.traverse(function (object) {
        if (!object.isMesh) return;

        object.castShadow = true;
        object.receiveShadow = true;

        if (object.material) {
          const materials = Array.isArray(
            object.material
          )
            ? object.material
            : [object.material];

          materials.forEach(function (material) {
            material.side = T.FrontSide;
            material.needsUpdate = true;
          });
        }
      });

      model.updateMatrixWorld(true);

      const box = new T.Box3().setFromObject(model);
      const size = new T.Vector3();

      box.getSize(size);

      if (size.y <= 0) {
        throw new Error("FBX model ki height zero hai.");
      }

      const scale = 1.75 / size.y;

      model.scale.multiplyScalar(scale);
      model.updateMatrixWorld(true);

      const centeredBox = new T.Box3().setFromObject(model);

      model.position.y -= centeredBox.min.y;

      model.updateMatrixWorld(true);

      return model;
    },

    loadAllModels: async function () {
      console.log("Little World: FBX loading started.");

      await this.loadDependencies();

      for (let i = 0; i < this.models.length; i++) {
        const url = this.models[i];

        console.log("Loading NPC model:", url);

        const model = await this.loadModel(url);

        this.prepareModel(model);

        this.templates.push({
          model: model,
          clips: model.animations || []
        });

        console.log(
          "NPC model loaded successfully:",
          url
        );
      }

      if (this.templates.length !== 3) {
        throw new Error("Teeno FBX models load nahi hue.");
      }

      this.createNPCs();

      this.ready = true;

      console.log(
        "Little World: 24 NPC characters ready ❤️"
      );
    },

    createNPCs: function () {
      if (!this.scene) return;

      const positions = [];

      for (let i = 0; i < this.npcCount; i++) {
        const templateIndex =
          i % this.templates.length;

        const template = this.templates[templateIndex];

        const character = T.SkeletonUtils.clone(
          template.model
        );

        const angle =
          (i / this.npcCount) * Math.PI * 2;

        const radius =
          9 + (i % 4) * 4;

        const x =
          Math.cos(angle) * radius;

        const z =
          Math.sin(angle) * radius;

        character.position.set(x, 0, z);

        character.rotation.y =
          Math.random() * Math.PI * 2;

        character.userData = {
          npc: true,
          direction: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 0.45,
          turnTimer: 2 + Math.random() * 5,
          originX: x,
          originZ: z,
          radius: 5 + Math.random() * 8
        };

        this.scene.add(character);

        let mixer = null;

        if (
          template.clips &&
          template.clips.length > 0
        ) {
          mixer = new T.AnimationMixer(character);

          const clip = template.clips[0];

          const action = mixer.clipAction(clip);

          action.play();

          this.mixers.push(mixer);
        }

        this.characters.push({
          object: character,
          mixer: mixer
        });

        positions.push({
          x: x,
          z: z
        });
      }

      console.log(
        "NPC characters added:",
        this.characters.length
      );
    },

    addPeople: function (scene) {
      if (!scene || !scene.isScene) {
        console.error("People: invalid scene.");
        return false;
      }

      if (this.scene === scene && this.loading) {
        return true;
      }

      if (this.scene === scene && this.ready) {
        return true;
      }

      this.scene = scene;
      this.loading = true;
      this.failed = false;
      this.error = null;

      this.loadAllModels().catch((error) => {
        this.failed = true;
        this.error = error.message || String(error);

        console.error(
          "Little World NPC ERROR:",
          error
        );
      });

      return true;
    },

    updatePeople: function (delta) {
      if (!this.scene) return;

      const dt = Math.min(
        Math.max(Number(delta) || 0, 0),
        0.05
      );

      if (!this.ready) return;

      for (let i = 0; i < this.characters.length; i++) {
        const entry = this.characters[i];

        const character = entry.object;

        const data = character.userData;

        if (!data) continue;

        data.turnTimer -= dt;

        if (data.turnTimer <= 0) {
          data.direction +=
            (Math.random() - 0.5) * 1.8;

          data.turnTimer =
            2 + Math.random() * 5;
        }

        const speed = data.speed;

        const nextX =
          character.position.x +
          Math.sin(data.direction) * speed * dt;

        const nextZ =
          character.position.z +
          Math.cos(data.direction) * speed * dt;

        const dx = nextX - data.originX;
        const dz = nextZ - data.originZ;

        const distance = Math.sqrt(
          dx * dx + dz * dz
        );

        if (distance > data.radius) {
          data.direction += Math.PI;
        } else {
          character.position.x = nextX;
          character.position.z = nextZ;
        }

        character.rotation.y =
          Math.atan2(
            Math.sin(data.direction),
            Math.cos(data.direction)
          );

        if (entry.mixer) {
          entry.mixer.update(dt);
        }
      }
    },

    getPeopleStatus: function () {
      return {
        loading: this.loading,
        ready: this.ready,
        failed: this.failed,
        error: this.error,
        modelsLoaded: this.templates.length,
        peopleCreated: this.characters.length
      };
    }
  };

  api.addPeople = function (scene) {
    return People.addPeople(scene);
  };

  api.updatePeople = function (delta) {
    People.updatePeople(delta);
  };

  api.getPeopleStatus = function () {
    return People.getPeopleStatus();
  };

  api.people = People;

  console.log("Little World People V10 ready ❤️");

})();
     
