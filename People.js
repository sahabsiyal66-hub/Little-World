
/* LITTLE WORLD ❤️
   PEOPLE SYSTEM V11
   Three.js r128
   Three Ara FBX NPC Models
   FBX + Animation Support
*/

(function () {
  "use strict";

  const T = window.THREE;

  if (!T) {
    console.error("PEOPLE ERROR: THREE.js not found.");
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

    templates: [],
    characters: [],
    mixers: [],

    npcCount: 24,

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

    loadOneScript: function (url) {
      return new Promise(function (resolve, reject) {
        const script = document.createElement("script");

        script.src = url;
        script.async = false;

        script.onload = function () {
          resolve(url);
        };

        script.onerror = function () {
          script.remove();

          reject(
            new Error("Script load failed: " + url)
          );
        };

        document.head.appendChild(script);
      });
    },

    loadScriptWithFallback: async function (urls) {
      let lastError = null;

      for (const url of urls) {
        try {
          await this.loadOneScript(url);
          console.log("NPC dependency loaded:", url);
          return;
        } catch (error) {
          lastError = error;
          console.warn("Trying backup CDN:", url);
        }
      }

      throw lastError ||
        new Error("NPC dependency load failed.");
    },

    loadDependencies: async function () {
      for (const urls of this.dependencies) {
        await this.loadScriptWithFallback(urls);
      }

      if (!T.FBXLoader) {
        throw new Error(
          "FBXLoader load nahi hua."
        );
      }

      if (
        !T.SkeletonUtils ||
        typeof T.SkeletonUtils.clone !== "function"
      ) {
        throw new Error(
          "SkeletonUtils load nahi hua."
        );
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
            if (
              progress &&
              progress.total > 0
            ) {
              const percent = Math.round(
                progress.loaded /
                progress.total * 100
              );

              console.log(
                "NPC model loading:",
                percent + "%",
                url
              );
            }
          },

          function (error) {
            reject(
              new Error(
                "FBX load failed: " +
                url +
                " " +
                (error && error.message
                  ? error.message
                  : "")
              )
            );
          }
        );
      });
    },

    prepareModel: function (model) {
      model.traverse(function (object) {
        if (!object.isMesh) return;

        object.castShadow = true;
        object.receiveShadow = true;

        if (!object.material) return;

        const materials = Array.isArray(
          object.material
        )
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
      box.getCenter(center);

      if (size.y <= 0) {
        throw new Error(
          "FBX model ki height zero hai."
        );
      }

      const scale = 1.75 / size.y;

      model.scale.multiplyScalar(scale);

      model.updateMatrixWorld(true);

      box = new T.Box3().setFromObject(model);

      box.getCenter(center);

      model.position.x -= center.x;
      model.position.z -= center.z;
      model.position.y -= box.min.y;

      model.updateMatrixWorld(true);

      return model;
    },

    chooseAnimation: function (clips) {
      if (!clips || clips.length === 0) {
        return null;
      }

      const preferred = clips.find(function (clip) {
        return /walk|walking|run|running/i.test(
          clip.name || ""
        );
      });

      return preferred || clips[0];
    },

    loadAllModels: async function () {
      console.log(
        "Little World: NPC loading started ❤️"
      );

      await this.loadDependencies();

      for (let i = 0; i < this.models.length; i++) {
        const url = this.models[i];

        console.log(
          "Loading FBX:",
          url
        );

        const model = await this.loadModel(url);

        this.prepareModel(model);

        const clips = model.animations || [];

        this.templates.push({
          model: model,
          clips: clips
        });

        console.log(
          "FBX loaded:",
          url,
          "Animations:",
          clips.length
        );
      }

      if (this.templates.length !== 3) {
        throw new Error(
          "Teeno FBX models load nahi hue."
        );
      }

      this.createNPCs();

      this.ready = true;
      this.loading = false;

      console.log(
        "Little World: " +
        this.characters.length +
        " NPCs ready ❤️"
      );
    },

    createNPCs: function () {
      if (!this.scene) {
        throw new Error("Scene missing.");
      }

      for (
        let i = 0;
        i < this.npcCount;
        i++
      ) {
        const templateIndex =
          i % this.templates.length;

        const template =
          this.templates[templateIndex];

        const character =
          T.SkeletonUtils.clone(
            template.model
          );

        const angle =
          (i / this.npcCount) *
          Math.PI * 2;

        const radius =
          16 + (i % 5) * 4;

        const x =
          Math.cos(angle) * radius;

        const z =
          Math.sin(angle) * radius;

        character.position.set(x, 0, z);

        const direction =
          Math.random() * Math.PI * 2;

        character.rotation.y = direction;

        character.userData = {
          npc: true,
          direction: direction,
          speed: 0.55 + Math.random() * 0.4,
          turnTimer: 2 + Math.random() * 4,
          originX: x,
          originZ: z,
          radius: 5 + Math.random() * 7
        };

        this.scene.add(character);

        let mixer = null;
        let animationName = "None";

        const clip = this.chooseAnimation(
          template.clips
        );

        if (clip) {
          mixer = new T.AnimationMixer(
            character
          );

          const action =
            mixer.clipAction(clip);

          action.play();

          animationName = clip.name || "Animation";

          this.mixers.push(mixer);
        }

        this.characters.push({
          object: character,
          mixer: mixer,
          animation: animationName
        });
      }

      console.log(
        "NPCs added to scene:",
        this.characters.length
      );
    },

    addPeople: function (scene) {
      if (!scene || !scene.isScene) {
        console.error(
          "People: invalid scene."
        );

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
        this.ready = false;

        this.error =
          error.message || String(error);

        console.error(
          "LITTLE WORLD NPC ERROR:",
          error
        );
      });

      return true;
    },

    updatePeople: function (delta) {
      if (!this.ready) return;

      const dt = Math.min(
        Math.max(Number(delta) || 0, 0),
        0.05
      );

      for (
        let i = 0;
        i < this.characters.length;
        i++
      ) {
        const entry = this.characters[i];

        const character = entry.object;
        const data = character.userData;

        if (!data) continue;

        data.turnTimer -= dt;

        if (data.turnTimer <= 0) {
          data.direction +=
            (Math.random() - 0.5) * 1.8;

          data.turnTimer =
            2 + Math.random() * 4;
        }

        const speed = data.speed;

        const nextX =
          character.position.x +
          Math.sin(data.direction) *
          speed * dt;

        const nextZ =
          character.position.z +
          Math.cos(data.direction) *
          speed * dt;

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

  console.log(
    "Little World People V11 ready ❤️"
  );

})();
           
