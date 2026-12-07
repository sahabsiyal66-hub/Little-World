
/* ==========================================
   LITTLE WORLD ❤️
   PEOPLE SYSTEM V15
   Android Performance + NPC AI
   Three.js r128
   ========================================== */

(function () {
  "use strict";

  const T = window.THREE;

  if (!T) {
    console.error("People V15: THREE.js missing");
    return;
  }

  const api = window.LittleWorld =
    window.LittleWorld || {};

  const People = {
    scene: null,
    loading: false,
    ready: false,
    failed: false,
    error: null,

    npcCount: 3,

    template: null,
    characters: [],

    lastAIUpdate: 0,
    aiInterval: 0.25,

    model: "./Athletic_man.fbx",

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

    log: function () {
      console.log.apply(console, arguments);
    },

    loadScript: function (url) {
      return new Promise(function (resolve, reject) {
        const scripts = document.getElementsByTagName("script");

        for (let i = 0; i < scripts.length; i++) {
          if (scripts[i].src === url &&
              scripts[i].dataset.loaded === "yes") {
            resolve();
            return;
          }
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
          reject(new Error("Dependency failed: " + url));
        };

        document.head.appendChild(script);
      });
    },

    loadDependencies: async function () {
      if (T.FBXLoader && T.SkeletonUtils) {
        return;
      }

      for (const urls of this.dependencies) {
        let success = false;
        let lastError = null;

        for (const url of urls) {
          try {
            await this.loadScript(url);
            success = true;
            break;
          } catch (error) {
            lastError = error;
          }
        }

        if (!success) {
          throw lastError || new Error("NPC dependency error");
        }
      }

      if (!T.FBXLoader) {
        throw new Error("FBXLoader unavailable");
      }

      if (!T.SkeletonUtils ||
          !T.SkeletonUtils.clone) {
        throw new Error("SkeletonUtils unavailable");
      }
    },

    loadModel: function () {
      const loader = new T.FBXLoader();

      return new Promise(function (resolve, reject) {
        loader.load(
          People.model,

          function (model) {
            resolve(model);
          },

          function (event) {
            if (event.lengthComputable) {
              const percent = Math.round(
                event.loaded / event.total * 100
              );

              People.log("NPC model loading:", percent + "%");
            }
          },

          function () {
            reject(
              new Error("Could not load " + People.model)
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
        throw new Error("NPC model has invalid height");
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

    findAnimation: function (clips, pattern) {
      if (!clips || !clips.length) return null;

      return clips.find(function (clip) {
        return pattern.test(clip.name || "");
      }) || null;
    },

    createNPCs: function () {
      const clips = this.template.animations || [];

      const walkClip = this.findAnimation(
        clips,
        /walk|walking|locomotion/i
      );

      const idleClip = this.findAnimation(
        clips,
        /idle|stand|standing/i
      );

      const waveClip = this.findAnimation(
        clips,
        /wave|greet|hello/i
      );

      this.log(
        "NPC animations:",
        clips.map(function (clip) {
          return clip.name;
        })
      );

      for (let i = 0; i < this.npcCount; i++) {
        const character =
          T.SkeletonUtils.clone(this.template);

        const angle =
          (i / this.npcCount) * Math.PI * 2;

        const radius = 17 + i * 5;

        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;

        character.position.set(x, 0, z);

        const mixer = new T.AnimationMixer(character);

        const data = {
          npc: true,

          state: "walk",
          mood: "calm",

          direction: Math.random() * Math.PI * 2,

          speed: 0.35 + Math.random() * 0.2,

          originX: x,
          originZ: z,
          radius: 7,

          stateTimer: 2 + Math.random() * 4,
          moodTimer: 8 + Math.random() * 12,

          walkAction: null,
          idleAction: null,
          waveAction: null,
          activeAction: null,

          canWalk: !!walkClip,
          socialPartner: null
        };

        if (walkClip) {
          data.walkAction = mixer.clipAction(walkClip);
          data.walkAction.setEffectiveTimeScale(0.85);
        }

        if (idleClip) {
          data.idleAction = mixer.clipAction(idleClip);
        }

        if (waveClip) {
          data.waveAction = mixer.clipAction(waveClip);
        }

        character.userData = data;

        character.traverse(function (object) {
          if (object.isMesh) {
            object.castShadow = false;
            object.receiveShadow = false;
          }
        });

        this.scene.add(character);

        const entry = {
          object: character,
          mixer: mixer,
          data: data
        };

        this.characters.push(entry);

        if (data.walkAction) {
          this.playAnimation(entry, data.walkAction);
        } else if (data.idleAction) {
          this.playAnimation(entry, data.idleAction);
        }
      }
    },

    playAnimation: function (entry, action) {
      if (!action ||
          entry.data.activeAction === action) {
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

    changeMood: function (entry, mood) {
      const data = entry.data;

      data.mood = mood;

      // Facial morph targets agar model mein available hon.
      entry.object.traverse(function (object) {
        if (!object.morphTargetDictionary ||
            !object.morphTargetInfluences) {
          return;
        }

        const dictionary = object.morphTargetDictionary;
        const influences = object.morphTargetInfluences;

        Object.keys(dictionary).forEach(function (name) {
          const key = name.toLowerCase();
          let value = 0;

          if (mood === "happy" &&
              /smile|happy|joy/i.test(key)) {
            value = 0.65;
          }

          if (mood === "angry" &&
              /angry|mad|frown/i.test(key)) {
            value = 0.65;
          }

          if (mood === "sad" &&
              /sad|frown/i.test(key)) {
            value = 0.55;
          }

          if (mood === "surprised" &&
              /surprise|shock/i.test(key)) {
            value = 0.65;
          }

          influences[dictionary[name]] = value;
        });
      });
    },

    findNearbyNPC: function (entry) {
      const position = entry.object.position;

      for (const other of this.characters) {
        if (other === entry) continue;

        const distance = position.distanceTo(
          other.object.position
        );

        if (distance < 3.5 && distance > 1.2) {
          return other;
        }
      }

      return null;
    },

    socialBehaviour: function (entry, dt) {
      const data = entry.data;
      const nearby = this.findNearbyNPC(entry);

      if (!nearby) {
        data.socialPartner = null;
        return false;
      }

      data.socialPartner = nearby;

      const target = nearby.object.position;
      const current = entry.object.position;

      const dx = target.x - current.x;
      const dz = target.z - current.z;

      entry.object.rotation.y = Math.atan2(dx, dz);

      if (data.state !== "social") {
        data.state = "social";
        data.stateTimer = 2 + Math.random() * 2;

        if (data.idleAction) {
          this.playAnimation(entry, data.idleAction);
        }

        this.changeMood(entry, "curious");
      }

      return true;
    },

    updateAI: function (entry, dt) {
      const npc = entry.object;
      const data = entry.data;

      data.stateTimer -= dt;
      data.moodTimer -= dt;

      if (data.moodTimer <= 0) {
        const moods = [
          "calm",
          "happy",
          "curious",
          "surprised",
          "sad"
        ];

        this.changeMood(
          entry,
          moods[Math.floor(Math.random() * moods.length)]
        );

        data.moodTimer = 12 + Math.random() * 18;
      }

      if (data.stateTimer <= 0) {
        const choice = Math.random();

        if (choice < 0.30) {
          data.state = "idle";
          data.stateTimer = 2 + Math.random() * 3;

          if (data.idleAction) {
            this.playAnimation(entry, data.idleAction);
          }

        } else if (choice < 0.45) {
          data.state = "look";
          data.stateTimer = 1.5 + Math.random() * 2;

          data.direction +=
            (Math.random() - 0.5) * 2;

          if (data.idleAction) {
            this.playAnimation(entry, data.idleAction);
          }

        } else {
          data.state = "walk";
          data.direction +=
            (Math.random() - 0.5) * 2;

          data.stateTimer = 3 + Math.random() * 5;

          if (data.walkAction) {
            this.playAnimation(entry, data.walkAction);
          }
        }
      }

      if (data.state === "walk" && data.canWalk) {
        const nextX =
          npc.position.x +
          Math.sin(data.direction) * data.speed * dt;

        const nextZ =
          npc.position.z +
          Math.cos(data.direction) * data.speed * dt;

        const dx = nextX - data.originX;
        const dz = nextZ - data.originZ;

        const distance = Math.sqrt(dx * dx + dz * dz);

        if (distance > data.radius) {
          data.direction += Math.PI;
        } else {
          npc.position.x = nextX;
          npc.position.z = nextZ;
        }

        npc.rotation.y = Math.atan2(
          Math.sin(data.direction),
          Math.cos(data.direction)
        );
      }

      if (data.state === "look") {
        npc.rotation.y +=
          Math.sin(Date.now() * 0.001) * dt * 0.3;
      }
    },

    load: async function () {
      await this.loadDependencies();

      this.log("Loading one NPC model...");

      const model = await this.loadModel();

      this.template = this.prepareModel(model);

      this.createNPCs();

      this.loading = false;
      this.ready = true;

      this.log("3 NPCs ready ❤️");
    },

    addPeople: function (scene) {
      if (!scene || !scene.isScene) {
        console.error("People: invalid scene");
        return false;
      }

      if (this.scene === scene) {
        return true;
      }

      this.scene = scene;

      this.loading = true;
      this.ready = false;
      this.failed = false;
      this.error = null;

      this.characters = [];
      this.template = null;

      this.load().catch((error) => {
        this.loading = false;
        this.failed = true;
        this.error = error.message || String(error);

        console.error("NPC LOAD ERROR:", error);
      });

      return true;
    },

    updatePeople: function (delta) {
      if (!this.characters.length) return;

      const dt = Math.min(
        Math.max(Number(delta) || 0, 0),
        0.1
      );

      this.lastAIUpdate += dt;

      const updateAI =
        this.lastAIUpdate >= this.aiInterval;

      if (updateAI) {
        this.lastAIUpdate = 0;
      }

      for (const entry of this.characters) {
        if (updateAI) {
          this.updateAI(entry, this.aiInterval);
        }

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

        modelsLoaded: this.template ? 1 : 0,
        peopleCreated: this.characters.length,
        totalNPCs: this.npcCount,

        walkAnimation: !!(
          this.template &&
          this.findAnimation(
            this.template.animations || [],
            /walk|walking|locomotion/i
          )
        )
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

  console.log("Little World People V15 ready ❤️");

})();
          
