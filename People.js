
/* LITTLE WORLD ❤️
   PEOPLE SYSTEM V12
   Three.js r128
   10 Optimized NPCs
   Three Ara FBX Models
*/

(function () {
  "use strict";

  const T = window.THREE;

  if (!T) {
    console.error("People V12: THREE.js missing.");
    return;
  }

  const api = window.LittleWorld =
    window.LittleWorld || {};

  const People = {
    scene: null,
    ready: false,
    loading: false,
    failed: false,
    error: null,

    npcCount: 10,

    templates: [],
    characters: [],

    models: [
      "./Athletic_man.fbx",
      "./Athletic_man%20(1).fbx",
      "./Athletic_man%20(2).fbx"
    ],

    dependencies: [
      [
        "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/libs/fflate.min.js",
        "https://unpkg.com/three@0.128.0/examples/js/libs/fflate.min.js"
      ],
      [
        "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/curves/NURBSUtils.js",
        "https://unpkg.com/three@0.128.0/examples/js/curves/NURBSUtils.js"
      ],
      [
        "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/curves/NURBSCurve.js",
        "https://unpkg.com/three@0.128.0/examples/js/curves/NURBSCurve.js"
      ],
      [
        "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/FBXLoader.js",
        "https://unpkg.com/three@0.128.0/examples/js/loaders/FBXLoader.js"
      ],
      [
        "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/utils/SkeletonUtils.js",
        "https://unpkg.com/three@0.128.0/examples/js/utils/SkeletonUtils.js"
      ]
    ],

    loadScript: function (url) {
      return new Promise(function (resolve, reject) {
        const script = document.createElement("script");

        script.src = url;
        script.async = false;

        script.onload = function () {
          resolve();
        };

        script.onerror = function () {
          script.remove();
          reject(new Error("Script load failed: " + url));
        };

        document.head.appendChild(script);
      });
    },

    loadDependency: async function (urls) {
      let lastError = null;

      for (const url of urls) {
        try {
          await this.loadScript(url);
          console.log("Dependency loaded:", url);
          return;
        } catch (error) {
          lastError = error;
        }
      }

      throw lastError || new Error("Dependency failed.");
    },

    loadDependencies: async function () {
      for (const urls of this.dependencies) {
        await this.loadDependency(urls);
      }

      if (!T.FBXLoader) {
        throw new Error("FBXLoader missing.");
      }

      if (
        !T.SkeletonUtils ||
        !T.SkeletonUtils.clone
      ) {
        throw new Error("SkeletonUtils missing.");
      }
    },

    loadModel: function (url) {
      const loader = new T.FBXLoader();

      return new Promise(function (resolve, reject) {
        loader.load(
          url,
          resolve,
          undefined,
          function (error) {
            reject(
              new Error(
                "FBX load failed: " + url
              )
            );
          }
        );
      });
    },

    prepareModel: function (model) {
      model.traverse(function (object) {
        if (!object.isMesh) return;

        object.castShadow = false;
        object.receiveShadow = false;
        object.frustumCulled = true;

        if (!object.material) return;

        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];

        materials.forEach(function (material) {
          if (!material) return;
          material.side = T.FrontSide;
          material.needsUpdate = true;
        });
      });

      model.updateMatrixWorld(true);

      let box = new T.Box3().setFromObject(model);

      const size = new T.Vector3();
      const center = new T.Vector3();

      box.getSize(size);

      if (size.y <= 0) {
        throw new Error("FBX model height invalid.");
      }

      model.scale.multiplyScalar(1.7 / size.y);
      model.updateMatrixWorld(true);

      box = new T.Box3().setFromObject(model);
      box.getCenter(center);

      model.position.x -= center.x;
      model.position.z -= center.z;
      model.position.y -= box.min.y;

      model.updateMatrixWorld(true);

      return model;
    },

    findAnimation: function (clips) {
      if (!clips || !clips.length) return null;

      return clips.find(function (clip) {
        return /walk|walking|run|running/i.test(
          clip.name || ""
        );
      }) || clips[0];
    },

    loadAllModels: async function () {
      await this.loadDependencies();

      for (let i = 0; i < this.models.length; i++) {
        const url = this.models[i];

        console.log("Loading NPC:", url);

        const model = await this.loadModel(url);

        this.prepareModel(model);

        this.templates.push({
          model: model,
          clips: model.animations || []
        });
      }

      if (this.templates.length !== 3) {
        throw new Error("All 3 FBX models required.");
      }

      this.createNPCs();

      this.ready = true;
      this.loading = false;

      console.log("10 NPCs ready ❤️");
    },

    createNPCs: function () {
      for (let i = 0; i < this.npcCount; i++) {
        const template =
          this.templates[i % this.templates.length];

        const character =
          T.SkeletonUtils.clone(template.model);

        const angle =
          (i / this.npcCount) * Math.PI * 2;

        const radius = 15 + (i % 3) * 5;

        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;

        character.position.set(x, 0, z);

        const direction =
          Math.random() * Math.PI * 2;

        character.rotation.y = direction;

        character.userData = {
          npc: true,
          direction: direction,
          speed: 0.45 + Math.random() * 0.25,
          turnTimer: 2 + Math.random() * 4,
          originX: x,
          originZ: z,
          radius: 5 + Math.random() * 5
        };

        this.scene.add(character);

        let mixer = null;

        const clip = this.findAnimation(
          template.clips
        );

        if (clip) {
          mixer = new T.AnimationMixer(character);
          mixer.clipAction(clip).play();
        }

        this.characters.push({
          object: character,
          mixer: mixer
        });
      }
    },

    addPeople: function (scene) {
      if (!scene || !scene.isScene) {
        console.error("People: invalid scene.");
        return false;
      }

      if (this.scene === scene) {
        return true;
      }

      this.scene = scene;
      this.loading = true;
      this.failed = false;
      this.ready = false;
      this.error = null;

      this.loadAllModels().catch((error) => {
        this.failed = true;
        this.loading = false;
        this.error = error.message || String(error);

        console.error("NPC ERROR:", error);
      });

      return true;
    },

    updatePeople: function (delta) {
      if (!this.ready) return;

      const dt = Math.min(
        Math.max(Number(delta) || 0, 0),
        0.05
      );

      for (let i = 0; i < this.characters.length; i++) {
        const entry = this.characters[i];
        const character = entry.object;
        const data = character.userData;

        data.turnTimer -= dt;

        if (data.turnTimer <= 0) {
          data.direction +=
            (Math.random() - 0.5) * 1.5;

          data.turnTimer =
            2 + Math.random() * 4;
        }

        const nextX =
          character.position.x +
          Math.sin(data.direction) * data.speed * dt;

        const nextZ =
          character.position.z +
          Math.cos(data.direction) * data.speed * dt;

        const dx = nextX - data.originX;
        const dz = nextZ - data.originZ;

        const distance = Math.sqrt(dx * dx + dz * dz);

        if (distance > data.radius) {
          data.direction += Math.PI;
        } else {
          character.position.x = nextX;
          character.position.z = nextZ;
        }

        character.rotation.y = Math.atan2(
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

  console.log("Little World People V12 ready ❤️");

})();
     
