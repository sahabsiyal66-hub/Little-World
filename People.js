
/* LITTLE WORLD ❤️
   PEOPLE SYSTEM V13
   Staged Loading + Lightweight NPC AI
   Three.js r128
*/

(function () {
  "use strict";

  const T = window.THREE;

  if (!T) {
    console.error("People V13: THREE.js missing.");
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
        const existing = document.querySelector(
          'script[src="' + url + '"]'
        );

        if (existing) {
          if (existing.dataset.loaded === "yes") {
            resolve();
            return;
          }

          existing.addEventListener("load", resolve, {
            once: true
          });

          existing.addEventListener("error", function () {
            reject(new Error("Script failed: " + url));
          }, { once: true });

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
          script.remove();
          reject(new Error("Script failed: " + url));
        };

        document.head.appendChild(script);
      });
    },

    loadDependency: async function (urls) {
      let lastError = null;

      for (const url of urls) {
        try {
          await this.loadScript(url);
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

      if (!T.SkeletonUtils || !T.SkeletonUtils.clone) {
        throw new Error("SkeletonUtils missing.");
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
          undefined,
          function (error) {
            reject(new Error("FBX load failed: " + url));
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
        throw new Error("Invalid FBX model height.");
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

    findClip: function (clips, pattern) {
      if (!clips || !clips.length) return null;

      return clips.find(function (clip) {
        return pattern.test(clip.name || "");
      }) || null;
    },

    prepareTemplate: function (model) {
      const clips = model.animations || [];

      console.log(
        "NPC animation names:",
        clips.map(function (clip) {
          return clip.name;
        })
      );

      return {
        model: model,
        clips: clips,
        walk: this.findClip(
          clips,
          /walk|walking|locomotion/i
        ),
        idle: this.findClip(
          clips,
          /idle|stand|standing/i
        ),
        wave: this.findClip(
          clips,
          /wave|hello|greet/i
        )
      };
    },

    createNPC: function (template, index) {
      const character =
        T.SkeletonUtils.clone(template.model);

      const angle =
        (index / this.npcCount) * Math.PI * 2;

      const radius = 15 + (index % 3) * 5;

      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      character.position.set(x, 0, z);

      const direction =
        Math.random() * Math.PI * 2;

      character.rotation.y = direction;

      character.traverse(function (object) {
        if (object.isMesh) {
          object.castShadow = false;
          object.receiveShadow = false;
        }
      });

      const data = {
        npc: true,
        direction: direction,

        speed: 0.35 + Math.random() * 0.2,

        originX: x,
        originZ: z,
        radius: 5 + Math.random() * 5,

        state: "walk",
        stateTimer: 3 + Math.random() * 5,

        mood: "happy",
        moodTimer: 10 + Math.random() * 10,

        socialTimer: 0,
        socialTarget: null,

        walkAction: null,
        idleAction: null,
        waveAction: null,
        activeAction: null
      };

      character.userData = data;

      const mixer = new T.AnimationMixer(character);

      if (template.walk) {
        data.walkAction = mixer.clipAction(template.walk);
        data.walkAction.setEffectiveTimeScale(1);
      }

      if (template.idle) {
        data.idleAction = mixer.clipAction(template.idle);
      }

      if (template.wave) {
        data.waveAction = mixer.clipAction(template.wave);
      }

      this.scene.add(character);

      const entry = {
        object: character,
        mixer: mixer,
        data: data
      };

      this.characters.push(entry);

      if (data.walkAction) {
        this.playAction(entry, data.walkAction);
      } else if (data.idleAction) {
        this.playAction(entry, data.idleAction);
      }

      return entry;
    },

    playAction: function (entry, action) {
      if (!action || entry.data.activeAction === action) {
        return;
      }

      if (entry.data.activeAction) {
        entry.data.activeAction.fadeOut(0.2);
      }

      action.reset();
      action.fadeIn(0.2);
      action.play();

      entry.data.activeAction = action;
    },

    addBatch: function (template, amount) {
      for (let i = 0; i < amount; i++) {
        if (this.characters.length >= this.npcCount) {
          break;
        }

        this.createNPC(
          template,
          this.characters.length
        );
      }

      this.ready = this.characters.length > 0;
    },

    loadAllModels: async function () {
      await this.loadDependencies();

      // Pehle model se NPCs foran dikhana shuru.
      console.log("Loading first NPC model...");

      const firstModel = await this.loadModel(this.models[0]);

      this.prepareModel(firstModel);

      const firstTemplate = this.prepareTemplate(firstModel);

      this.templates.push(firstTemplate);

      this.addBatch(firstTemplate, 4);

      console.log("First 4 NPCs visible.");

      // Doosra model background loading sequence mein.
      const secondModel = await this.loadModel(this.models[1]);

      this.prepareModel(secondModel);

      const secondTemplate = this.prepareTemplate(secondModel);

      this.templates.push(secondTemplate);

      this.addBatch(secondTemplate, 3);

      console.log("7 NPCs visible.");

      // Teesra model.
      const thirdModel = await this.loadModel(this.models[2]);

      this.prepareModel(thirdModel);

      const thirdTemplate = this.prepareTemplate(thirdModel);

      this.templates.push(thirdTemplate);

      this.addBatch(thirdTemplate, 3);

      this.loading = false;
      this.ready = true;

      console.log("All 10 NPCs ready ❤️");
    },

    setMood: function (entry, mood) {
      const data = entry.data;

      data.mood = mood;

      // Facial expressions sirf tab jab model mein
      // matching facial morph targets maujood hon.
      entry.object.traverse(function (object) {
        if (!object.morphTargetDictionary ||
            !object.morphTargetInfluences) {
          return;
        }

        const names = Object.keys(
          object.morphTargetDictionary
        );

        names.forEach(function (name) {
          const key = name.toLowerCase();

          let value = 0;

          if (
            mood === "happy" &&
            /smile|happy|joy/i.test(key)
          ) {
            value = 0.65;
          }

          if (
            mood === "angry" &&
            /angry|frown|mad/i.test(key)
          ) {
            value = 0.65;
          }

          if (
            mood === "sad" &&
            /sad|frown/i.test(key)
          ) {
            value = 0.55;
          }

          if (
            mood === "surprised" &&
            /surprise|shock/i.test(key)
          ) {
            value = 0.65;
          }

          object.morphTargetInfluences[
            object.morphTargetDictionary[name]
          ] = value;
        });
      });
    },

    updateAI: function (entry, dt) {
      const character = entry.object;
      const data = entry.data;

      data.stateTimer -= dt;
      data.moodTimer -= dt;

      if (data.moodTimer <= 0) {
        const moods = [
          "happy",
          "calm",
          "curious",
          "surprised",
          "sad"
        ];

        this.setMood(
          entry,
          moods[Math.floor(Math.random() * moods.length)]
        );

        data.moodTimer = 12 + Math.random() * 15;
      }

      // Kabhi rukna, kabhi idhar udhar dekhna.
      if (data.stateTimer <= 0) {
        const choice = Math.random();

        if (choice < 0.25) {
          data.state = "idle";
          data.stateTimer = 1.5 + Math.random() * 2.5;

          if (data.idleAction) {
            this.playAction(entry, data.idleAction);
          }
        } else {
          data.state = "walk";
          data.direction +=
            (Math.random() - 0.5) * 2;

          data.stateTimer = 3 + Math.random() * 5;

          if (data.walkAction) {
            this.playAction(entry, data.walkAction);
          }
        }
      }

      // NPCs ek doosre ke paas aakar ruk sakte hain.
      if (data.state === "walk") {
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
      }

      if (data.state === "idle") {
        // Ruk kar halki si direction change.
        character.rotation.y +=
          Math.sin(Date.now() * 0.0005) * dt * 0.15;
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

      this.templates = [];
      this.characters = [];

      this.loadAllModels().catch((error) => {
        this.failed = true;
        this.loading = false;
        this.error = error.message || String(error);

        console.error("NPC ERROR:", error);
      });

      return true;
    },

    updatePeople: function (delta) {
      if (!this.characters.length) return;

      const dt = Math.min(
        Math.max(Number(delta) || 0, 0),
        0.05
      );

      for (let i = 0; i < this.characters.length; i++) {
        const entry = this.characters[i];

        this.updateAI(entry, dt);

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
        peopleCreated: this.characters.length,
        totalNPCs: this.npcCount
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

  console.log("Little World People V13 ready ❤️");

})();
       
