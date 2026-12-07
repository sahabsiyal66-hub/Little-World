
/* ==========================================
   LITTLE WORLD ❤️
   PEOPLE SYSTEM V16
   NPC MODEL FIX + FASTER LOADING
   Three.js r128
   ========================================== */

(function () {
  "use strict";

  const T = window.THREE;

  if (!T) {
    console.error("People V16: THREE.js missing");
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
    model: "./Athletic_man.fbx",

    template: null,
    characters: [],

    lastTime: 0,
    lastAIUpdate: 0,
    aiInterval: 0.25,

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
          const script = scripts[i];

          if (script.src === url) {
            if (script.dataset.loaded === "yes") {
              resolve();
              return;
            }

            if (script.dataset.loading === "yes") {
              script.addEventListener("load", resolve, { once: true });
              script.addEventListener("error", reject, { once: true });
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

      if (T.FBXLoader && T.SkeletonUtils) {
        return;
      }

      for (const url of this.dependencies) {
        try {
          await this.loadScript(url);
        } catch (error) {
          this.log("Dependency error:", error);
          throw error;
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

          function (error) {
            reject(
              new Error(
                "NPC model load failed: " +
                People.model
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

          // Preserve FBX material properties.
          // DoubleSide helps prevent reversed faces disappearing.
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

      // Standardize NPC height.
      const targetHeight = 1.7;
      const scaleFactor = targetHeight / size.y;

      model.scale.multiplyScalar(scaleFactor);
      model.updateMatrixWorld(true);

      box = new T.Box3().setFromObject(model);
      box.getCenter(center);

      // Put model feet on ground.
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
        entry.data.activeAction.fadeOut(0.2);
      }

      action.reset();
      action.setEffectiveWeight(1);
      action.fadeIn(0.2);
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

      const positions = [
        { x: 17, z: 0 },
        { x: -22, z: 12 },
        { x: 5, z: -27 }
      ];

      for (let i = 0; i < this.npcCount; i++) {

        // Proper skeleton-aware cloning.
        const character =
          T.SkeletonUtils.clone(this.template);

        const position = positions[i] || {
          x: i * 8,
          z: 20
        };

        character.position.set(
          position.x,
          0,
          position.z
        );

        character.visible = true;

        const mixer = new T.AnimationMixer(character);

        const data = {
          npc: true,
          id: i + 1,

          state: "walk",
          mood: "calm",

          direction: Math.random() * Math.PI * 2,
          speed: 0.45 + Math.random() * 0.2,

          originX: position.x,
          originZ: position.z,
          radius: 8,

          stateTimer: 2 + Math.random() * 4,
          moodTimer: 10 + Math.random() * 12,

          walkAction: null,
          idleAction: null,
          waveAction: null,
          activeAction: null,

          canWalk: !!walkClip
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

        if (distance < 3.5 && distance > 1.2) {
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

      if (data.state === "look") {

        npc.rotation.y +=
          Math.sin(Date.now() * 0.001) * dt * 0.3;
      }

      // Nearby NPCs pause and face each other.
      const nearby = this.findNearbyNPC(entry);

      if (nearby && data.state === "walk") {

        data.state = "idle";
        data.stateTimer = 2;

        if (data.idleAction) {
          this.playAnimation(entry, data.idleAction);
        }

        const dx =
          nearby.object.position.x - npc.position.x;

        const dz =
          nearby.object.position.z - npc.position.z;

        npc.rotation.y = Math.atan2(dx, dz);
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

      this.log("NPC system ready ❤️");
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

    // Compatible with index.html update(time).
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

  // Compatibility with index.html.
  api.People = People;

  console.log("Little World People V16 ready ❤️");

})();
             
