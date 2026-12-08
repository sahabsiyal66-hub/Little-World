
/* ==========================================
   LITTLE WORLD ❤️
   PEOPLE SYSTEM V20
   16 NPCs: 8 Male + 8 Female
   NEW GLB MODELS + Lightweight AI
   Three.js r128 / Android friendly
   ========================================== */

(function () {
  "use strict";

  const T = window.THREE;

  if (!T) {
    console.error("People V20: THREE.js missing");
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

    maleModel: "./little-world-male.glb",
    femaleModel: "./little-world-female.glb",

    templates: {
      male: null,
      female: null
    },

    characters: [],

    lastTime: 0,
    lastAIUpdate: 0,
    aiInterval: 0.30,

    log: function () {
      console.log.apply(console, arguments);
    },

    loadModel: function (url, label) {
      const loader = new T.GLTFLoader();

      return new Promise(function (resolve, reject) {
        loader.load(
          url,

          function (gltf) {
            if (!gltf || !gltf.scene) {
              reject(new Error(label + " GLB empty"));
              return;
            }

            resolve({
              root: gltf.scene,
              clips: gltf.animations || []
            });
          },

          function (event) {
            if (event && event.lengthComputable) {
              People.log(
                label + " NPC model:",
                Math.round(event.loaded / event.total * 100) + "%"
              );
            }
          },

          function (error) {
            reject(
              error || new Error(label + " model load failed")
            );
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
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];

          materials.forEach(function (material) {
            if (!material) return;

            material.side = T.DoubleSide;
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

      // Har model ki height 1.7 meter ke qareeb.
      root.scale.multiplyScalar(1.7 / size.y);

      root.updateMatrixWorld(true);

      box = new T.Box3().setFromObject(root);
      box.getCenter(center);

      // Model ko center aur ground par set karein.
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
          gender = i % 2 === 0 ? "male" : "female";
        } else {
          gender = this.templates.male ? "male" : "female";
        }

        const template =
          this.templates[gender] || onlyTemplate;

        // GLB model ki separate clone.
        const model = template.root.clone(true);

        // Pivot group model ki original position ko preserve karta hai.
        const character = new T.Group();

        character.add(model);

        const pos = positions[i];

        character.position.set(
          pos.x,
          0,
          pos.z
        );

        const scale = 0.97 + (i % 4) * 0.02;
        character.scale.setScalar(scale);

        character.rotation.y =
          Math.random() * Math.PI * 2;

        character.visible = true;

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

          canWalk: true
        };

        character.userData = data;

        this.scene.add(character);

        this.characters.push({
          object: character,
          data: data
        });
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
          ) {
            value = 0.5;
          }

          if (
            mood === "sad" &&
            /sad|frown/i.test(key)
          ) {
            value = 0.4;
          }

          if (
            mood === "surprised" &&
            /surprise|shock/i.test(key)
          ) {
            value = 0.5;
          }

          values[dict[name]] = value;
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

        } else if (choice < 0.48) {
          data.state = "look";
          data.stateTimer = 1.5 + Math.random() * 2;

          data.direction +=
            (Math.random() - 0.5) * 1.5;

        } else {
          data.state = "walk";

          data.direction +=
            (Math.random() - 0.5) * 1.8;

          data.stateTimer = 3 + Math.random() * 5;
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

        nearby.data.state = "idle";
        nearby.data.stateTimer = 2.5;

        nearby.object.rotation.y = Math.atan2(
          -dx,
          -dz
        );
      }
    },

    load: async function () {
      if (!T.GLTFLoader) {
        throw new Error("GLTFLoader.js unavailable");
      }

      // Dono naye GLB models parallel load honge.
      const results = await Promise.allSettled([
        this.loadModel(this.maleModel, "Male"),
        this.loadModel(this.femaleModel, "Female")
      ]);

      if (results[0].status === "fulfilled") {
        const result = results[0].value;

        this.templates.male = this.prepareModel(
          result.root,
          result.clips,
          "Male"
        );
      } else {
        console.warn(
          "Male NPC unavailable:",
          results[0].reason
        );
      }

      if (results[1].status === "fulfilled") {
        const result = results[1].value;

        this.templates.female = this.prepareModel(
          result.root,
          result.clips,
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
          "Male aur female dono naye GLB models load nahi huay"
        );
      }

      this.createNPCs();

      this.loading = false;
      this.ready = true;
      this.failed = false;

      this.log("NPC system V20 ready ❤️", {
        total: this.characters.length,

        male: this.characters.filter(function (entry) {
          return entry.data.gender === "male";
        }).length,

        female: this.characters.filter(function (entry) {
          return entry.data.gender === "female";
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

        maleNPCs: this.characters.filter(function (entry) {
          return entry.data.gender === "male";
        }).length,

        femaleNPCs: this.characters.filter(function (entry) {
          return entry.data.gender === "female";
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

  console.log("Little World People V20 ready ❤️");

})();
                         
