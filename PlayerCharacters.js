
/* LITTLE WORLD ❤️ PLAYER CHARACTERS V4
   Male: Athletic_man.fbx
   Female: casual-woman.glb
   Existing NPC / People system ko change nahi karta.
*/
(function () {
  "use strict";

  const T = window.THREE;
  const api = window.LittleWorld = window.LittleWorld || {};

  if (!T || !T.GLTFLoader) {
    console.error("THREE ya GLTFLoader missing hai.");
    return;
  }

  const P = {
    scene: null,
    camera: null,
    characters: [],
    mixers: [],
    selected: null,
    loading: false,
    ready: false,
    error: null,
    moveX: 0,
    moveZ: 0,
    sprint: false,
    jumpVelocity: 0,
    onGround: true,
    cameraYaw: 0,
    uiBuilt: false,

    models: [
      {
        name: "male",
        url: "./Athletic_man.fbx",
        type: "fbx",
        x: -1.15
      },
      {
        name: "female",
        url: "./casual-woman.glb",
        type: "gltf",
        x: 1.15
      }
    ],

    loadScript(url) {
      return new Promise((resolve, reject) => {
        const old = Array.from(document.scripts).find(s => s.src === url);

        if (old && old.dataset.loaded === "yes") {
          resolve();
          return;
        }

        if (old && old.dataset.loading === "yes") {
          old.addEventListener("load", resolve, { once: true });
          old.addEventListener("error", reject, { once: true });
          return;
        }

        const script = document.createElement("script");
        script.src = url;
        script.async = false;
        script.dataset.loading = "yes";

        script.onload = () => {
          script.dataset.loaded = "yes";
          script.dataset.loading = "no";
          resolve();
        };

        script.onerror = () => {
          script.remove();
          reject(new Error("FBX loader load nahi hua."));
        };

        document.head.appendChild(script);
      });
    },

    async ensureFBX() {
      if (T.FBXLoader) return;

      const base = "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/";

      await this.loadScript(base + "libs/fflate.min.js");
      await this.loadScript(base + "curves/NURBSUtils.js");
      await this.loadScript(base + "curves/NURBSCurve.js");
      await this.loadScript(base + "loaders/FBXLoader.js");

      if (!T.FBXLoader) {
        throw new Error("FBXLoader available nahi hua.");
      }
    },

    loadModel(model) {
      return new Promise((resolve, reject) => {
        const loader = model.type === "fbx"
          ? new T.FBXLoader()
          : new T.GLTFLoader();

        loader.load(
          model.url,
          result => {
            const root = model.type === "fbx"
              ? result
              : result.scene;

            resolve({
              root,
              animations: result.animations || []
            });
          },
          undefined,
          error => reject(error || new Error("Model load fail"))
        );
      });
    },

    prepare(root, name) {
      let meshCount = 0;

      root.traverse(obj => {
        if (!obj.isMesh) return;

        meshCount++;
        obj.castShadow = false;
        obj.receiveShadow = false;
        obj.frustumCulled = true;

        if (obj.material) {
          const materials = Array.isArray(obj.material)
            ? obj.material
            : [obj.material];

          materials.forEach(mat => {
            if (mat) mat.side = T.DoubleSide;
          });
        }
      });

      if (!meshCount) {
        throw new Error(name + " model mein mesh nahi mila.");
      }

      root.updateMatrixWorld(true);

      let bounds = new T.Box3().setFromObject(root);
      const size = new T.Vector3();
      const center = new T.Vector3();

      bounds.getSize(size);

      if (!isFinite(size.y) || size.y < 0.05) {
        throw new Error(name + " model ki height invalid hai.");
      }

      root.scale.multiplyScalar(1.7 / size.y);
      root.updateMatrixWorld(true);

      bounds = new T.Box3().setFromObject(root);
      bounds.getCenter(center);

      root.position.x -= center.x;
      root.position.z -= center.z;
      root.position.y -= bounds.min.y;

      root.updateMatrixWorld(true);

      return root;
    },

    async loadOne(model) {
      const loaded = await this.loadModel(model);
      const root = this.prepare(loaded.root, model.name);

      root.position.set(model.x, 0, 0);
      root.rotation.y = 0;

      this.scene.add(root);

      let mixer = null;

      if (loaded.animations.length) {
        mixer = new T.AnimationMixer(root);

        const clip = loaded.animations.find(a =>
          /idle|stand|walk|run/i.test(a.name || "")
        ) || loaded.animations[0];

        mixer.clipAction(clip).play();
        this.mixers.push(mixer);
      }

      this.characters.push({
        name: model.name,
        object: root,
        mixer
      });
    },

    addPlayerCharacters(scene) {
      if (!scene || !scene.isScene) return false;

      if (this.scene === scene && (this.loading || this.ready)) {
        return true;
      }

      this.scene = scene;
      this.loading = true;
      this.ready = false;
      this.error = null;
      this.characters = [];
      this.mixers = [];

      (async () => {
        try {
          await this.ensureFBX();

          for (const model of this.models) {
            try {
              await this.loadOne(model);
            } catch (error) {
              console.error(model.name + " load error:", error);
              this.error = (this.error || "") +
                model.name + ": " + (error.message || String(error)) + " ";
            }
          }

          if (!this.characters.length) {
            throw new Error("Koi main character load nahi hua.");
          }

          this.ready = true;
          this.buildUI();

          console.log("Main characters ready:", this.characters);
        } catch (error) {
          this.error = error.message || String(error);
          console.error("Player loading error:", error);
        } finally {
          this.loading = false;
        }
      })();

      return true;
    },

    buildUI() {
      if (this.uiBuilt || !document.body) return;
      this.uiBuilt = true;

      const style = document.createElement("style");

      style.textContent = `
        #lwSelect {
          position:fixed; z-index:40; left:50%; top:50%;
          transform:translate(-50%,-50%);
          display:none; gap:12px; padding:18px;
          background:rgba(8,20,29,.95);
          border:1px solid #d9b86c; border-radius:16px;
          color:white; text-align:center;
          font:bold 15px Arial; min-width:260px;
        }
        #lwSelect button {
          border:0; border-radius:10px; padding:13px 18px;
          background:#e6bd65; color:#14202a;
          font-weight:bold; font-size:16px;
        }
        #lwControls {
          position:fixed; z-index:35; inset:0;
          display:none; pointer-events:none; font-family:Arial;
        }
        #lwStick {
          position:absolute; left:22px; bottom:22px;
          width:116px; height:116px; border-radius:50%;
          background:rgba(255,255,255,.16);
          border:2px solid rgba(255,255,255,.55);
          pointer-events:auto; touch-action:none;
        }
        #lwKnob {
          position:absolute; left:33px; top:33px;
          width:46px; height:46px; border-radius:50%;
          background:rgba(230,189,101,.9);
          border:2px solid white; pointer-events:none;
        }
        .lwAction {
          position:absolute; right:22px; border-radius:50%;
          width:62px; height:62px;
          background:rgba(15,30,40,.82); color:white;
          border:2px solid #e6bd65; font-weight:bold;
          pointer-events:auto; touch-action:none;
        }
        #lwSprint { bottom:28px; right:96px; }
        #lwJump { bottom:105px; right:24px; }
        #lwSwitch {
          top:18px; right:18px; border-radius:12px;
          width:auto; height:auto; padding:10px 13px;
        }
        #lwHint {
          position:absolute; top:20px; left:50%;
          transform:translateX(-50%);
          color:white; background:rgba(0,0,0,.5);
          padding:8px 12px; border-radius:9px;
          font-size:12px; white-space:nowrap;
        }
      `;

      document.head.appendChild(style);

      const select = document.createElement("div");
      select.id = "lwSelect";
      select.innerHTML = `
        <div>APNA CHARACTER SELECT KAREIN</div>
        <div style="display:flex;gap:10px;justify-content:center">
          <button id="lwMale">MALE</button>
          <button id="lwFemale">FEMALE</button>
        </div>
      `;
      document.body.appendChild(select);

      const controls = document.createElement("div");
      controls.id = "lwControls";
      controls.innerHTML = `
        <div id="lwHint">Joystick se character chalayen</div>
        <div id="lwStick"><div id="lwKnob"></div></div>
        <button class="lwAction" id="lwSprint">RUN</button>
        <button class="lwAction" id="lwJump">JUMP</button>
        <button class="lwAction" id="lwSwitch">CHANGE</button>
      `;
      document.body.appendChild(controls);

      document.getElementById("lwMale")
        .addEventListener("click", () => this.select("male"));

      document.getElementById("lwFemale")
        .addEventListener("click", () => this.select("female"));

      document.getElementById("lwSwitch")
        .addEventListener("click", () => this.showSelection());

      this.bindJoystick();
      this.bindHoldButton("lwSprint", value => {
        this.sprint = value;
      });

      document.getElementById("lwJump")
        .addEventListener("pointerdown", e => {
          e.preventDefault();

          if (this.selected && this.onGround) {
            this.jumpVelocity = 4.8;
            this.onGround = false;
          }
        });
    },

    showSelection() {
      if (!this.uiBuilt) return;

      document.getElementById("lwSelect").style.display = "grid";
      document.getElementById("lwControls").style.display = "none";

      this.moveX = 0;
      this.moveZ = 0;
      this.sprint = false;
    },

    select(name) {
      const found = this.characters.find(c => c.name === name);

      if (!found) {
        console.warn("Character available nahi:", name);
        return;
      }

      this.selected = found;
      this.cameraYaw = 0;
      this.moveX = 0;
      this.moveZ = 0;
      this.jumpVelocity = 0;
      this.onGround = true;

      document.getElementById("lwSelect").style.display = "none";
      document.getElementById("lwControls").style.display = "block";

      this.updateCamera(1);
    },

    bindHoldButton(id, callback) {
      const el = document.getElementById(id);

      const down = e => {
        e.preventDefault();
        callback(true);
      };

      const up = e => {
        e.preventDefault();
        callback(false);
      };

      el.addEventListener("pointerdown", down);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
      el.addEventListener("lostpointercapture", up);
    },

    bindJoystick() {
      const pad = document.getElementById("lwStick");
      const knob = document.getElementById("lwKnob");

      let active = false;

      function setPosition(e) {
        const rect = pad.getBoundingClientRect();

        let dx = e.clientX - (rect.left + rect.width / 2);
        let dy = e.clientY - (rect.top + rect.height / 2);

        const max = 38;
        const length = Math.sqrt(dx * dx + dy * dy);

        if (length > max) {
          dx = dx / length * max;
          dy = dy / length * max;
        }

        knob.style.transform = "translate(" + dx + "px," + dy + "px)";

        P.moveX = dx / max;
        P.moveZ = dy / max;
      }

      pad.addEventListener("pointerdown", e => {
        e.preventDefault();
        active = true;

        if (pad.setPointerCapture) {
          pad.setPointerCapture(e.pointerId);
        }

        setPosition(e);
      });

      pad.addEventListener("pointermove", e => {
        if (active) setPosition(e);
      });

      function end() {
        active = false;
        P.moveX = 0;
        P.moveZ = 0;
        knob.style.transform = "translate(0,0)";
      }

      pad.addEventListener("pointerup", end);
      pad.addEventListener("pointercancel", end);
      pad.addEventListener("lostpointercapture", end);
    },

    updateCamera(dt) {
      if (!this.selected || !this.camera) return;

      const p = this.selected.object.position;
      const distance = 6.2;

      const desired = new T.Vector3(
        p.x + Math.sin(this.cameraYaw) * distance,
        p.y + 2.8,
        p.z + Math.cos(this.cameraYaw) * distance
      );

      if (dt >= 1 || !this.lastCameraPosition) {
        this.camera.position.copy(desired);
      } else {
        this.camera.position.lerp(
          desired,
          Math.min(1, dt * 7)
        );
      }

      this.lastCameraPosition = desired.clone();
      this.camera.lookAt(p.x, p.y + 1, p.z);
    },

    updatePlayerCharacters(delta, camera) {
      const dt = Math.min(Math.max(Number(delta) || 0, 0), 0.1);

      if (camera) this.camera = camera;

      this.mixers.forEach(mixer => mixer.update(dt));

      if (!this.selected) return;

      const obj = this.selected.object;

      const forward = -this.moveZ;
      const right = this.moveX;

      const sin = Math.sin(this.cameraYaw);
      const cos = Math.cos(this.cameraYaw);

      // Joystick UP = camera ki taraf nahi, camera se aage.
      const dx = right * cos - forward * sin;
      const dz = right * sin - forward * cos;

      const length = Math.sqrt(dx * dx + dz * dz);

      if (length > 0.08) {
        const speed = this.sprint ? 6 : 3.2;

        obj.position.x += (dx / length) * speed * dt;
        obj.position.z += (dz / length) * speed * dt;

        obj.rotation.y = Math.atan2(dx, dz);
      }

      if (!this.onGround || this.jumpVelocity > 0) {
        obj.position.y += this.jumpVelocity * dt;
        this.jumpVelocity -= 12 * dt;

        if (obj.position.y <= 0) {
          obj.position.y = 0;
          this.jumpVelocity = 0;
          this.onGround = true;
        }
      }

      this.updateCamera(dt);
    },

    getStatus() {
      return {
        loading: this.loading,
        ready: this.ready,
        count: this.characters.length,
        selected: this.selected ? this.selected.name : null,
        error: this.error
      };
    }
  };

  api.playerCharacters = P;
  api.addPlayerCharacters = P.addPlayerCharacters.bind(P);
  api.updatePlayerCharacters = P.updatePlayerCharacters.bind(P);
  api.showPlayerSelection = P.showSelection.bind(P);

  console.log("Little World PlayerCharacters V4 ready ❤️");
})();
     
