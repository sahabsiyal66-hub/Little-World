
/* ==========================================
   LITTLE WORLD ❤️
   PEOPLE SYSTEM V18
   10 NPCs + LIGHTWEIGHT AI
   Android Performance
   Three.js r128
   ========================================== */

(function () {
  "use strict";

  const T = window.THREE;

  if (!T) {
    console.error("People V18: THREE.js missing");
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

    // One FBX model, cloned into 10 NPCs.
    npcCount: 10,
    model: "./Athletic_man.fbx",

    template: null,
    characters: [],

    lastTime: 0,
    lastAIUpdate: 0,
    aiInterval: 0.30,

    dependencies: [
      "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/libs/fflate.min.js",
      "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/curves/NURBSUtils.js",
      "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/curves/NURBSCurve.js",
      "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/FBXLoader.js",
      "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/utils/SkeletonUtils.js"
    ],

    log: function () {
      console.log.apply(console, arguments);
    },

    loadScript: function (url) {
      return new Promise(function (resolve, reject) {
        const scripts = document.getElementsByTagName("script");

        for (let i = 0; i < scripts.length; i++) {
          const existing = scripts[i];

          if (existing.src === url) {
            if (existing.dataset.loaded === "yes") {
              resolve();
              return;
            }

            if (existing.dataset.loading === "yes") {
              existing.addEventListener("load", resolve, {
                once: true
              });

              existing.addEventListener("error", reject, {
                once: true
              });

              return;
            }
          }
        }

        const script = document.createElement("script");

        script.src = url;
        script.async = false;
        script.dataset.loading = "yes";

        script.onload = function () {
          script.dataset.loading = "no";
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
      if (T.FBXLoader && T.SkeletonUtils &&
          T.SkeletonUtils.clone) {
        return;
      }

      for (const url of this.dependencies) {
        await this.loadScript(url);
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
            if (!model) {
              reject(new Error("Empty NPC model"));
              return;
            }

            resolve(model);
          },

          function (event) {
            if (event.lengthComputable) {
              const percent = Math.round(
                event.loaded / event.total * 100
              );

              People.log("NPC model:", percent + "%");
            }
          },

          function () {
            reject(
              new Error(
                "NPC model load failed: " + People.model
              )
            );
          }
        );
      });
    },

    prepareModel: function (model) {
      let meshCount = 0;

      model.traverse(function (object) {
        if (!object.isMesh) return;

        meshCount++;

        object.castShadow = false;
        object.receiveShadow = false;
        object.frustumCulled = true;

        if (!object.material) return;

        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];

        materials.forEach(function (material) {
          if (!material) return;

          material.side = T.DoubleSide;
          material.needsUpdate = true;
        });
      });

      if (meshCount === 0) {
        throw new Error("FBX model has no visible mesh");
      }

      model.updateMatrixWorld(true);

      let box = new T.Box3().setFromObject(model);

      const size = new T.Vector3();
      const center = new T.Vector3();

      box.getSize(size);

      if (!isFinite(size.y) || size.y <= 0.01) {
        throw new Error("Invalid NPC model height");
      }

      const targetHeight = 1.7;
      const scaleFactor = targetHeight / size.y;

      model.scale.multiplyScalar(scaleFactor);
      model.updateMatrixWorld(true);

      box = new T.Box3().setFromObject(model);
      box.getCenter(center);

      model.position.x -= center.x;
      model.position.z -= center.z;
      model.position.y -= box.min.y;

      model.updateMatrixWorld(true);

      this.log("NPC model prepared:", {
        meshes: meshCount,
        height: targetHeight,
        animations: model.animations
          ? model.animations.length
          : 0
      });

      return model;
    },

    findAnimation: function (clips, pattern) {
      if (!clips || !clips.length) return null;

      return clips.find(function (clip) {
        return pattern.test(clip.name || "");
      }) || null;
    },

    playAnimation: function (entry, action) {
      if (!action ||
          entry.data.activeAction === action) {
        return;
      }

      if (entry.data.activeAction) {
        entry.data.activeAction.fadeOut(0.18);
      }

      action.reset();
      action.setEffectiveWeight(1);
      action.fadeIn(0.18);
      action.play();

      entry.data.activeAction = action;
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

      // Sidewalk positions around the central city.
      const positions = [
        { x: 30, z: 9 },
        { x: -30, z: 9 },
        { x: 30, z: -9 },
        { x: -30, z: -9 },
        { x: 9, z: 30 },
        { x: -9, z: 30 },
        { x: 9, z: -30 },
        { x: -9, z: -30 },
        // Two extra NPCs on clear sidewalk sections.
        { x: 68.2, z: 30 },
        { x: 51.8, z: -30 }
      ];

      for (let i = 0; i < this.npcCount; i++) {
        const character =
          T.SkeletonUtils.clone(this.template);

        const position = positions[i];

        character.position.set(
          position.x,
          0,
          position.z
        );

        character.scale.multiplyScalar(
          0.97 + (i % 4) * 0.02
        );

        character.rotation.y =
          Math.random() * Math.PI * 2;

        character.visible = true;

        const mixer = new T.AnimationMixer(character);

        const data = {
          npc: true,
          id: i + 1,

          state: "walk",
          mood: "calm",

          direction: Math.random() * Math.PI * 2,
          speed: 0.55 + Math.random() * 0.18,

          originX: position.x,
          originZ: position.z,

          // Keep NPCs close to their sidewalk area.
          radius: 3.5,

          stateTimer: 1 + Math.random() * 3,
          moodTimer: 12 + Math.random() * 15,

          walkAction: null,
          idleAction: null,
          waveAction: null,
          activeAction: null,

          canWalk: !!walkClip
        };

        if (walkClip) {
          data.walkAction = mixer.clipAction(walkClip);
          data.walkAction.setEffectiveTimeScale(
            0.85 + Math.random() * 0.15
          );
        }

        if (idleClip) {
          data.idleAction = mixer.clipAction(idleClip);
        }

        if (waveClip) {
          data.waveAction = mixer.clipAction(waveClip);
        }

        character.userData = data;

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

    changeMood: function (entry, mood) {
      const data = entry.data;
      data.mood = mood;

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
            value = 0.55;
          }

          if (mood === "angry" &&
              /angry|mad|frown/i.test(key)) {
            value = 0.55;
          }

          if (mood === "sad" &&
              /sad|frown/i.test(key)) {
            value = 0.45;
          }

          if (mood === "surprised" &&
              /surprise|shock/i.test(key)) {
            value = 0.55;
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

        if (distance < 3.5 && distance > 1.1) {
          return other;
        }
      }

      return null;
    },

    updateAI: function (entry, dt) {
      const npc = entry.object;
      const data = entry.data;

      data.stateTimer -= dt;
      data.moodTimer -= dt;

      // Change personality mood occasionally.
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

        data.moodTimer = 15 + Math.random() * 20;
      }

      // Choose the next activity.
      if (data.stateTimer <= 0) {
        const choice = Math.random();

        if (choice < 0.28) {
          data.state = "idle";
          data.stateTimer = 2 + Math.random() * 3;

          if (data.idleAction) {
            this.playAnimation(entry, data.idleAction);
          }

        } else if (choice < 0.48) {
          data.state = "look";
          data.stateTimer = 1.5 + Math.random() * 2;

          data.direction +=
            (Math.random() - 0.5) * 1.5;

          if (data.idleAction) {
            this.playAnimation(entry, data.idleAction);
          }

        } else {
          data.state = "walk";

          data.direction +=
            (Math.random() - 0.5) * 1.8;

          data.stateTimer = 3 + Math.random() * 5;

          if (data.walkAction) {
            this.playAnimation(entry, data.walkAction);
          }
        }
      }

      // Walk inside the NPC's assigned area.
      if (data.state === "walk" && data.canWalk) {
        const nextX =
          npc.position.x +
          Math.sin(data.direction) * data.speed * dt;

        const nextZ =
          npc.position.z +
          Math.cos(data.direction) * data.speed * dt;

        const dx = nextX - data.originX;
        const dz = nextZ - data.originZ;

        const distance = Math.sqrt(
          dx * dx + dz * dz
        );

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

      // Look around while standing.
      if (data.state === "look") {
        npc.rotation.y +=
          Math.sin(Date.now() * 0.001 + data.id) *
          dt * 0.25;
      }

      // Nearby NPCs can stop and greet one another.
      const nearby = this.findNearbyNPC(entry);

      if (
        nearby &&
        data.state === "walk" &&
        data.id < nearby.data.id
      ) {
        data.state = "greet";
        data.stateTimer = 2.5;

        const dx =
          nearby.object.position.x - npc.position.x;

        const dz =
          nearby.object.position.z - npc.position.z;

        npc.rotation.y = Math.atan2(dx, dz);

        if (data.waveAction && Math.random() < 0.5) {
          this.playAnimation(entry, data.waveAction);
        } else if (data.idleAction) {
          this.playAnimation(entry, data.idleAction);
        }

        nearby.data.state = "idle";
        nearby.data.stateTimer = 2.5;

        nearby.object.rotation.y = Math.atan2(
          -dx,
          -dz
        );

        if (nearby.data.idleAction) {
          this.playAnimation(
            nearby,
            nearby.data.idleAction
          );
        }
      }
    },

    load: async function () {
      await this.loadDependencies();

      this.log("Loading NPC FBX...");

      const model = await this.loadModel();

      this.template = this.prepareModel(model);

      this.createNPCs();

      this.loading = false;
      this.ready = true;
      this.failed = false;

      this.log(
        "NPC system ready ❤️",
        this.characters.length,
        "NPCs"
      );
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

      this.lastTime = 0;
      this.lastAIUpdate = 0;

      this.load().catch((error) => {
        this.loading = false;
        this.failed = true;

        this.error =
          error.message || String(error);

        console.error("NPC LOAD ERROR:", error);
      });

      return true;
    },

    updatePeople: function (delta) {
      if (!this.ready || !this.characters.length) {
        return;
      }

      const dt = Math.min(
        Math.max(Number(delta) || 0, 0),
        0.1
      );

      if (dt <= 0) return;

      this.lastAIUpdate += dt;

      const updateAI =
        this.lastAIUpdate >= this.aiInterval;

      if (updateAI) {
        this.lastAIUpdate %= this.aiInterval;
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

    // Compatible with index.html / World.js.
    update: function (time) {
      const now = Number(time);

      if (!isFinite(now)) return;

      if (!this.lastTime) {
        this.lastTime = now;
        return;
      }

      const dt = Math.min(
        Math.max((now - this.lastTime) / 1000, 0),
        0.1
      );

      this.lastTime = now;

      this.updatePeople(dt);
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

  // Public API.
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
  api.People = People;

  console.log("Little World People V18 ready ❤️");

})();
     
