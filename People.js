
/* ==========================================
   LITTLE WORLD ❤️
   PEOPLE SYSTEM V19
   16 NPCs: 8 Male + 8 Female
   FBX + GLB, animation + lightweight AI
   Three.js r128 / Android friendly
   ========================================== */

(function () {
  "use strict";

  const T = window.THREE;
  if (!T) {
    console.error("People V19: THREE.js missing");
    return;
  }

  const api = window.LittleWorld = window.LittleWorld || {};

  const People = {
    scene: null,
    loading: false,
    ready: false,
    failed: false,
    error: null,

    npcCount: 16,
    maleModel: "./Athletic_man.fbx",
    femaleModel: "./casual-woman.glb",

    templates: { male: null, female: null },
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
          const old = scripts[i];

          if (old.src === url) {
            if (old.dataset.loaded === "yes") {
              resolve();
              return;
            }

            if (old.dataset.loading === "yes") {
              old.addEventListener("load", resolve, { once: true });
              old.addEventListener("error", reject, { once: true });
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
          reject(new Error("NPC dependency failed: " + url));
        };

        document.head.appendChild(script);
      });
    },

    loadDependencies: async function () {
      if (!(T.FBXLoader && T.SkeletonUtils && T.SkeletonUtils.clone)) {
        for (const url of this.dependencies) {
          await this.loadScript(url);
        }
      }

      if (!T.FBXLoader) {
        throw new Error("FBXLoader unavailable");
      }

      if (!T.SkeletonUtils || !T.SkeletonUtils.clone) {
        throw new Error("SkeletonUtils unavailable");
      }

      if (!T.GLTFLoader) {
        throw new Error("GLTFLoader.js unavailable");
      }
    },

    loadMale: function () {
      const loader = new T.FBXLoader();

      return new Promise(function (resolve, reject) {
        loader.load(
          People.maleModel,

          function (model) {
            if (!model) {
              reject(new Error("Male FBX empty"));
              return;
            }

            resolve({
              root: model,
              clips: model.animations || []
            });
          },

          function (event) {
            if (event.lengthComputable) {
              People.log(
                "Male NPC model:",
                Math.round(event.loaded / event.total * 100) + "%"
              );
            }
          },

          function () {
            reject(new Error("Male model load failed"));
          }
        );
      });
    },

    loadFemale: function () {
      const loader = new T.GLTFLoader();

      return new Promise(function (resolve, reject) {
        loader.load(
          People.femaleModel,

          function (gltf) {
            if (!gltf || !gltf.scene) {
              reject(new Error("Female GLB empty"));
              return;
            }

            resolve({
              root: gltf.scene,
              clips: gltf.animations || []
            });
          },

          function (event) {
            if (event.lengthComputable) {
              People.log(
                "Female NPC model:",
                Math.round(event.loaded / event.total * 100) + "%"
              );
            }
          },

          function () {
            reject(new Error("Female model load failed"));
          }
        );
      });
    },

    prepareModel: function (root, clips, label) {
      let meshCount = 0;

      root.traverse(function (object) {
        if (!object.isMesh) return;

        meshCount++;
        object.castShadow = false;
        object.receiveShadow = false;
        object.frustumCulled = true;

        if (object.material) {
          const mats = Array.isArray(object.material)
            ? object.material
            : [object.material];

          mats.forEach(function (mat) {
            if (!mat) return;
            mat.side = T.DoubleSide;
            mat.needsUpdate = true;
          });
        }
      });

      if (!meshCount) {
        throw new Error(label + " model has no mesh");
      }

      root.updateMatrixWorld(true);

      let box = new T.Box3().setFromObject(root);

      const size = new T.Vector3();
      const center = new T.Vector3();

      box.getSize(size);

      if (!isFinite(size.y) || size.y <= 0.01) {
        throw new Error(label + " model height invalid");
      }

      root.scale.multiplyScalar(1.7 / size.y);
      root.updateMatrixWorld(true);

      box = new T.Box3().setFromObject(root);
      box.getCenter(center);

      root.position.x -= center.x;
      root.position.z -= center.z;
      root.position.y -= box.min.y;

      root.updateMatrixWorld(true);

      this.log(label + " NPC prepared:", {
        meshes: meshCount,
        animations: clips.map(function (clip) {
          return clip.name;
        })
      });

      return {
        root: root,
        clips: clips
      };
    },

    findAnimation: function (clips, pattern) {
      if (!clips || !clips.length) return null;

      return clips.find(function (clip) {
        return pattern.test(clip.name || "");
      }) || null;
    },

    playAnimation: function (entry, action) {
      if (!action || entry.data.activeAction === action) return;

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
      const positions = [
        { x: 30, z: 9 },
        { x: -30, z: 9 },
        { x: 30, z: -9 },
        { x: -30, z: -9 },

        { x: 9, z: 30 },
        { x: -9, z: 30 },
        { x: 9, z: -30 },
        { x: -9, z: -30 },

        { x: 68.2, z: 30 },
        { x: 51.8, z: -30 },

        { x: -68.2, z: 30 },
        { x: -51.8, z: -30 },

        { x: 30, z: 68.2 },
        { x: -30, z: 51.8 },

        { x: 30, z: -68.2 },
        { x: -30, z: -51.8 }
      ];

      const bothAvailable = !!(
        this.templates.male &&
        this.templates.female
      );

      const onlyTemplate =
        this.templates.male ||
        this.templates.female;

      if (!onlyTemplate) {
        throw new Error("No NPC model could be loaded");
      }

      for (let i = 0; i < this.npcCount; i++) {
        let gender;

        if (bothAvailable) {
          gender = (i % 2 === 0) ? "male" : "female";
        } else {
          gender = this.templates.male ? "male" : "female";
        }

        const template =
          this.templates[gender] || onlyTemplate;

        const clips = template.clips || [];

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

        const character =
          T.SkeletonUtils.clone(template.root);

        const pos = positions[i];

        character.position.set(
          pos.x,
          0,
          pos.z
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
          gender: gender,

          state: "walk",
          mood: "calm",

          direction: Math.random() * Math.PI * 2,
          speed: 0.48 + Math.random() * 0.18,

          originX: pos.x,
          originZ: pos.z,

          radius: 3.5,

          stateTimer: 1 + Math.random() * 3,
          moodTimer: 12 + Math.random() * 15,

          walkAction: walkClip
            ? mixer.clipAction(walkClip)
            : null,

          idleAction: idleClip
            ? mixer.clipAction(idleClip)
            : null,

          waveAction: waveClip
            ? mixer.clipAction(waveClip)
            : null,

          activeAction: null,
          canWalk: !!walkClip
        };

        if (data.walkAction) {
          data.walkAction.setEffectiveTimeScale(
            0.85 + Math.random() * 0.15
          );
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
      entry.data.mood = mood;

      entry.object.traverse(function (object) {
        if (
          !object.morphTargetDictionary ||
          !object.morphTargetInfluences
        ) {
          return;
        }

        const dict = object.morphTargetDictionary;
        const values = object.morphTargetInfluences;

        Object.keys(dict).forEach(function (name) {
          const key = name.toLowerCase();
          let value = 0;

          if (
            mood === "happy" &&
            /smile|happy|joy/i.test(key)
          ) value = 0.5;

          if (
            mood === "sad" &&
            /sad|frown/i.test(key)
          ) value = 0.4;

          if (
            mood === "surprised" &&
            /surprise|shock/i.test(key)
          ) value = 0.5;

          values[dict[name]] = value;
        });
      });
    },

    findNearbyNPC: function (entry) {
      const p = entry.object.position;

      for (const other of this.characters) {
        if (other === entry) continue;

        const distance = p.distanceTo(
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

      if (data.state === "walk" && data.canWalk) {
        const nx =
          npc.position.x +
          Math.sin(data.direction) * data.speed * dt;

        const nz =
          npc.position.z +
          Math.cos(data.direction) * data.speed * dt;

        const dx = nx - data.originX;
        const dz = nz - data.originZ;

        if (Math.sqrt(dx * dx + dz * dz) > data.radius) {
          data.direction += Math.PI;
        } else {
          npc.position.x = nx;
          npc.position.z = nz;
        }

        npc.rotation.y = Math.atan2(
          Math.sin(data.direction),
          Math.cos(data.direction)
        );
      }

      if (data.state === "look") {
        npc.rotation.y +=
          Math.sin(Date.now() * 0.001 + data.id) *
          dt * 0.25;
      }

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

        if (
          data.waveAction &&
          Math.random() < 0.5
        ) {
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

      // Dono models parallel load honge.
      // Ek model fail ho to doosra game ko chala sakega.
      const results = await Promise.allSettled([
        this.loadMale(),
        this.loadFemale()
      ]);

      if (results[0].status === "fulfilled") {
        const r = results[0].value;

        this.templates.male = this.prepareModel(
          r.root,
          r.clips,
          "Male"
        );
      } else {
        console.warn(
          "Male NPC unavailable:",
          results[0].reason
        );
      }

      if (results[1].status === "fulfilled") {
        const r = results[1].value;

        this.templates.female = this.prepareModel(
          r.root,
          r.clips,
          "Female"
        );
      } else {
        console.warn(
          "Female NPC unavailable:",
          results[1].reason
        );
      }

      if (
        !this.templates.male &&
        !this.templates.female
      ) {
        throw new Error(
          "Male aur female dono NPC models load nahi huay"
        );
      }

      this.createNPCs();

      this.loading = false;
      this.ready = true;
      this.failed = false;

      this.log("NPC system ready ❤️", {
        total: this.characters.length,

        male: this.characters.filter(function (e) {
          return e.data.gender === "male";
        }).length,

        female: this.characters.filter(function (e) {
          return e.data.gender === "female";
        }).length
      });
    },

    addPeople: function (scene) {
      if (!scene || !scene.isScene) {
        console.error("People: invalid scene");
        return false;
      }

      if (this.scene === scene) return true;

      this.scene = scene;
      this.loading = true;
      this.ready = false;
      this.failed = false;
      this.error = null;

      this.characters = [];
      this.templates = {
        male: null,
        female: null
      };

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

        modelsLoaded:
          (this.templates.male ? 1 : 0) +
          (this.templates.female ? 1 : 0),

        maleModelLoaded: !!this.templates.male,
        femaleModelLoaded: !!this.templates.female,

        peopleCreated: this.characters.length,

        maleNPCs: this.characters.filter(function (e) {
          return e.data.gender === "male";
        }).length,

        femaleNPCs: this.characters.filter(function (e) {
          return e.data.gender === "female";
        }).length,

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
  api.People = People;

  console.log("Little World People V19 ready ❤️");

})();
     
