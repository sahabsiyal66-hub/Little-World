
/* LITTLE WORLD ❤️
   PLAYER CHARACTERS V3
   Male/Female selection + joystick + camera follow
   Existing NPC system untouched.
*/

(function () {
  "use strict";

  const T = window.THREE;
  const api = window.LittleWorld = window.LittleWorld || {};

  if (!T || !T.GLTFLoader) {
    console.error("PlayerCharacters: THREE or GLTFLoader missing");
    return;
  }

  const Players = {
    scene: null,
    loading: false,
    ready: false,
    error: null,
    characters: [],
    mixers: [],
    selected: null,
    camera: null,
    cameraYaw: 0,
    moveX: 0,
    moveZ: 0,
    sprint: false,
    jumpVelocity: 0,
    onGround: true,
    uiBuilt: false,

    models: [
      {
        name: "male",
        label: "MALE",
        url: "./little-world-male.glb",
        x: -1.15,
        z: 0
      },
      {
        name: "female",
        label: "FEMALE",
        url: "./little-world-female.glb",
        x: 1.15,
        z: 0
      }
    ],

    styleFace: function (root, gender) {
      const male = gender === "male";

      const colors = male
        ? {
            skin: 0xb97955,
            hair: 0x17151c,
            eyes: 0x69401f,
            brows: 0x211713,
            mouth: 0x713d35
          }
        : {
            skin: 0xd89a78,
            hair: 0x54271d,
            eyes: 0x42634a,
            brows: 0x49251d,
            mouth: 0x984d58
          };

      root.traverse(function (obj) {
        if (!obj.isMesh) return;

        const name = (obj.name || "").toLowerCase();
        let color = null;

        if (
          name === "head" ||
          name.indexOf("ear") !== -1 ||
          name === "nose" ||
          name.indexOf("neck") !== -1
        ) {
          color = colors.skin;
        }

        if (
          name.indexOf("hair") !== -1 ||
          name === "beard"
        ) {
          color = colors.hair;
        }

        if (name.indexOf("iris") !== -1) {
          color = colors.eyes;
        }

        if (name.indexOf("brow") !== -1) {
          color = colors.brows;
        }

        if (name.indexOf("mouth") !== -1) {
          color = colors.mouth;
        }

        if (color !== null && obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material = obj.material.map(function (mat) {
              const copy = mat.clone();
              if (copy.color) copy.color.set(color);
              return copy;
            });
          } else {
            obj.material = obj.material.clone();

            if (obj.material.color) {
              obj.material.color.set(color);
            }
          }
        }

        obj.castShadow = false;
        obj.receiveShadow = false;
      });
    },

    prepare: function (root, gender) {
      let meshes = 0;

      root.traverse(function (obj) {
        if (obj.isMesh) meshes++;
      });

      if (!meshes) {
        throw new Error(gender + " model mein mesh nahi mila");
      }

      this.styleFace(root, gender);

      root.updateMatrixWorld(true);

      let bounds = new T.Box3().setFromObject(root);

      const size = new T.Vector3();
      const center = new T.Vector3();

      bounds.getSize(size);

      if (!isFinite(size.y) || size.y < 0.05) {
        throw new Error(gender + " model ki height invalid hai");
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

    loadOne: function (model) {
      return new Promise(function (resolve, reject) {
        new T.GLTFLoader().load(
          model.url,

          function (gltf) {
            try {
              if (!gltf || !gltf.scene) {
                throw new Error(model.name + " model empty hai");
              }

              const root = Players.prepare(
                gltf.scene,
                model.name
              );

              root.position.set(model.x, 0, model.z);
              root.rotation.y = Math.PI;

              Players.scene.add(root);

              if (gltf.animations && gltf.animations.length) {
                const mixer = new T.AnimationMixer(root);
                mixer.clipAction(gltf.animations[0]).play();
                Players.mixers.push(mixer);
              }

              Players.characters.push({
                name: model.name,
                object: root
              });

              resolve(root);

            } catch (error) {
              reject(error);
            }
          },

          undefined,
          reject
        );
      });
    },

    addPlayerCharacters: function (scene) {
      if (!scene || !scene.isScene) return false;

      if (this.scene === scene && (this.loading || this.ready)) {
        return true;
      }

      this.scene = scene;
      this.loading = true;
      this.error = null;

      Promise.allSettled(
        this.models.map(function (model) {
          return Players.loadOne(model);
        })
      ).then(function (results) {
        Players.loading = false;
        Players.ready = Players.characters.length > 0;

        const failed = results.filter(function (r) {
          return r.status === "rejected";
        });

        if (failed.length) {
          Players.error = failed.map(function (r) {
            return String(r.reason);
          }).join("; ");

          console.error(
            "Character loading issue:",
            Players.error
          );
        }

        Players.buildUI();

        console.log(
          "Main characters ready:",
          Players.characters.length + "/2"
        );
      });

      return true;
    },

    buildUI: function () {
      if (this.uiBuilt || !document.body) return;

      this.uiBuilt = true;

      const style = document.createElement("style");

      style.textContent = `
        #lwSelect {
          position: fixed;
          z-index: 30;
          left: 50%;
          top: 50%;
          transform: translate(-50%,-50%);
          display: none;
          gap: 12px;
          padding: 18px;
          background: rgba(8,20,29,.94);
          border: 1px solid #d9b86c;
          border-radius: 16px;
          color: white;
          text-align: center;
          font: bold 15px Arial;
          min-width: 260px;
        }

        #lwSelect button {
          border: 0;
          border-radius: 10px;
          padding: 13px 18px;
          background: #e6bd65;
          color: #14202a;
          font-weight: bold;
          font-size: 16px;
        }

        #lwControls {
          position: fixed;
          z-index: 25;
          inset: 0;
          display: none;
          pointer-events: none;
          font-family: Arial,sans-serif;
        }

        #lwStick {
          position: absolute;
          left: 22px;
          bottom: 22px;
          width: 116px;
          height: 116px;
          border-radius: 50%;
          background: rgba(255,255,255,.16);
          border: 2px solid rgba(255,255,255,.55);
          pointer-events: auto;
          touch-action: none;
        }

        #lwKnob {
          position: absolute;
          left: 33px;
          top: 33px;
          width: 46px;
          height: 46px;
          border-radius: 50%;
          background: rgba(230,189,101,.9);
          border: 2px solid white;
        }

        .lwAction {
          position: absolute;
          right: 22px;
          border: 0;
          border-radius: 50%;
          width: 62px;
          height: 62px;
          background: rgba(15,30,40,.78);
          color: white;
          border: 2px solid #e6bd65;
          font-weight: bold;
          pointer-events: auto;
          touch-action: none;
        }

        #lwSprint {
          bottom: 28px;
          right: 96px;
        }

        #lwJump {
          bottom: 105px;
          right: 24px;
        }

        #lwSwitch {
          top: 18px;
          right: 18px;
          border-radius: 12px;
          width: auto;
          height: auto;
          padding: 10px 13px;
        }

        #lwHint {
          position: absolute;
          top: 20px;
          left: 50%;
          transform: translateX(-50%);
          color: white;
          background: rgba(0,0,0,.45);
          padding: 8px 12px;
          border-radius: 9px;
          font-size: 12px;
          white-space: nowrap;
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
        <div id="lwHint">Joystick se chalayen</div>
        <div id="lwStick">
          <div id="lwKnob"></div>
        </div>
        <button class="lwAction" id="lwSprint">RUN</button>
        <button class="lwAction" id="lwJump">JUMP</button>
        <button class="lwAction" id="lwSwitch">CHANGE</button>
      `;

      document.body.appendChild(controls);

      document.getElementById("lwMale").addEventListener(
        "click",
        function () {
          Players.select("male");
        }
      );

      document.getElementById("lwFemale").addEventListener(
        "click",
        function () {
          Players.select("female");
        }
      );

      document.getElementById("lwSwitch").addEventListener(
        "click",
        function () {
          Players.showSelection();
        }
      );

      Players.bindJoystick();

      Players.bindHoldButton(
        "lwSprint",
        function (value) {
          Players.sprint = value;
        }
      );

      document.getElementById("lwJump").addEventListener(
        "pointerdown",
        function (e) {
          e.preventDefault();

          if (Players.selected && Players.onGround) {
            Players.jumpVelocity = 4.8;
            Players.onGround = false;
          }
        }
      );
    },

    showSelection: function () {
      if (!this.uiBuilt) return;

      document.getElementById("lwSelect").style.display = "grid";
      document.getElementById("lwControls").style.display = "none";

      this.moveX = 0;
      this.moveZ = 0;
    },

    select: function (name) {
      const found = this.characters.find(function (c) {
        return c.name === name;
      });

      if (!found) return;

      this.selected = found;
      this.cameraYaw = 0;

      document.getElementById("lwSelect").style.display = "none";
      document.getElementById("lwControls").style.display = "block";

      this.moveX = 0;
      this.moveZ = 0;

      this.updateCamera(1);
    },

    bindHoldButton: function (id, callback) {
      const el = document.getElementById(id);

      const down = function (e) {
        e.preventDefault();
        callback(true);
      };

      const up = function (e) {
        e.preventDefault();
        callback(false);
      };

      el.addEventListener("pointerdown", down);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
      el.addEventListener("lostpointercapture", up);
    },

    bindJoystick: function () {
      const pad = document.getElementById("lwStick");
      const knob = document.getElementById("lwKnob");

      let active = false;

      function set(e) {
        const r = pad.getBoundingClientRect();

        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;

        let dx = e.clientX - cx;
        let dy = e.clientY - cy;

        const max = 38;
        const len = Math.sqrt(dx * dx + dy * dy);

        if (len > max) {
          dx = dx / len * max;
          dy = dy / len * max;
        }

        knob.style.transform =
          "translate(" + dx + "px," + dy + "px)";

        Players.moveX = dx / max;
        Players.moveZ = dy / max;
      }

      pad.addEventListener("pointerdown", function (e) {
        e.preventDefault();
        active = true;

        if (pad.setPointerCapture) {
          pad.setPointerCapture(e.pointerId);
        }

        set(e);
      });

      pad.addEventListener("pointermove", function (e) {
        if (active) set(e);
      });

      function end() {
        active = false;
        Players.moveX = 0;
        Players.moveZ = 0;
        knob.style.transform = "translate(0,0)";
      }

      pad.addEventListener("pointerup", end);
      pad.addEventListener("pointercancel", end);
      pad.addEventListener("lostpointercapture", end);
    },

    updateCamera: function (dt) {
      if (!this.selected || !this.camera) return;

      const p = this.selected.object.position;
      const distance = 6.5;

      const desired = new T.Vector3(
        p.x + Math.sin(this.cameraYaw) * distance,
        p.y + 3.1,
        p.z + Math.cos(this.cameraYaw) * distance
      );

      if (dt >= 1) {
        this.camera.position.copy(desired);
      } else {
        this.camera.position.lerp(
          desired,
          Math.min(1, dt * 5)
        );
      }

      this.camera.lookAt(
        p.x,
        p.y + 1.05,
        p.z
      );
    },

    updatePlayerCharacters: function (delta, camera) {
      const dt = Math.min(
        Math.max(delta || 0, 0),
        0.1
      );

      if (camera) this.camera = camera;

      this.mixers.forEach(function (mixer) {
        mixer.update(dt);
      });

      if (!this.selected) return;

      const obj = this.selected.object;

      const moving =
        Math.abs(this.moveX) > 0.08 ||
        Math.abs(this.moveZ) > 0.08;

      if (moving) {
        const speed = this.sprint ? 6.0 : 3.2;

        const forward = -this.moveZ;
        const right = this.moveX;

        const sin = Math.sin(this.cameraYaw);
        const cos = Math.cos(this.cameraYaw);

        const dx = right * cos + forward * sin;
        const dz = right * -sin + forward * cos;

        const length =
          Math.sqrt(dx * dx + dz * dz) || 1;

        obj.position.x +=
          (dx / length) * speed * dt;

        obj.position.z +=
          (dz / length) * speed * dt;

        obj.rotation.y = Math.atan2(dx, dz) + Math.PI;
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

    getStatus: function () {
      return {
        loading: this.loading,
        ready: this.ready,
        count: this.characters.length,
        selected: this.selected
          ? this.selected.name
          : null,
        error: this.error
      };
    }
  };

  api.playerCharacters = Players;

  api.addPlayerCharacters =
    Players.addPlayerCharacters.bind(Players);

  api.updatePlayerCharacters =
    Players.updatePlayerCharacters.bind(Players);

  api.showPlayerSelection =
    Players.showSelection.bind(Players);

  console.log("Little World PlayerCharacters V3 ready ❤️");

})();
       
