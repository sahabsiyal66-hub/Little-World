/* =========================================================
   LITTLE WORLD ❤️ PLAYER CHARACTERS V30
   Three.js r128 + FBXLoader
   Male: Athletic_man (4).fbx
   Female: Athletic_man (3).fbx
   Complete Player System
   ========================================================= */

(function () {
  "use strict";

  const T = window.THREE;
  const api = window.LittleWorld = window.LittleWorld || {};

  if (!T) {
    console.error("Little World V29: Three.js load nahi hua.");
    return;
  }

  const P = {
    version: 30,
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
    cameraDistance: 6.2,
    cameraHeight: 2.8,
    cameraLookHeight: 1.25,
    cameraInitialized: false,
    cameraTargetRig: new T.Object3D(),
    cameraTargetPosition: new T.Vector3(),
    cameraLookTarget: new T.Vector3(),
    collisionRaycaster: new T.Raycaster(),
    collisionDirection: new T.Vector3(),
    collisionOrigin: new T.Vector3(),
    playerRadius: 0.48,
    cameraCollisionPadding: 0.32,

    walkTime: 0,
    uiBuilt: false,
    mapCanvas: null,
    mapContext: null,
    locationLabel: null,
    mapUpdateTimer: 0,
    keyboard: Object.create(null),
    _loadToken: 0,
    _keyboardBound: false,

    places: [
      { name: "SIYAL HOUSE", x: 30, z: 30 },
      { name: "GRAND CITY MALL", x: -90, z: 30 },
      { name: "CITY HOSPITAL", x: 90, z: -90 },
      { name: "CITY SCHOOL", x: -150, z: -90 },
      { name: "FUEL STATION", x: 150, z: 90 },
      { name: "D.J DRY FRUITS & NIMKO", x: -30, z: 90 },
      { name: "CITY PHARMACY", x: 90, z: 30 },
      { name: "LITTLE CAFE", x: -30, z: -30 },
      { name: "FASHION HOUSE", x: 150, z: -30 },
      { name: "TECH WORLD", x: -150, z: 30 }
    ],

    models: [
      {
        name: "male",
        url: "./Athletic_man%20(4).fbx",
        height: 1.72,
        x: 0
      },
      {
        name: "female",
        url: "./Athletic_man%20(3).fbx",
        height: 1.62,
        x: 0
      }
    ],

    loadModel(model) {
      return new Promise((resolve, reject) => {
        if (typeof T.FBXLoader !== "function") {
          reject(new Error(
            "FBXLoader load nahi hua. index.html mein FBXLoader.js check karein."
          ));
          return;
        }

        try {
          const loader = new T.FBXLoader();

          loader.load(
            model.url,
            object => {
              if (!object || !object.isObject3D) {
                reject(new Error(
                  model.name.toUpperCase() + " FBX model empty hai."
                ));
                return;
              }

              resolve({
                root: object,
                animations: Array.isArray(object.animations)
                  ? object.animations
                  : []
              });
            },
            undefined,
            error => {
              const detail = error && error.message
                ? error.message
                : String(error || "Unknown error");

              reject(new Error(
                model.name.toUpperCase() +
                " model load nahi hua: " +
                model.url + " | " + detail
              ));
            }
          );
        } catch (error) {
          reject(error);
        }
      });
    },

    prepare(root, model) {
      let meshCount = 0;

      root.traverse(object => {
        if (!object.isMesh) return;

        meshCount++;
        object.castShadow = false;
        object.receiveShadow = false;
        object.frustumCulled = true;

        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];

        materials.forEach(material => {
          if (!material) return;
          material.side = T.FrontSide;
          material.needsUpdate = true;
        });
      });

      if (!meshCount) {
        throw new Error(
          model.name.toUpperCase() + " FBX mein mesh nahi mila."
        );
      }

      root.rotation.set(0, 0, 0);
      root.updateMatrixWorld(true);

      let bounds = new T.Box3().setFromObject(root);
      const size = new T.Vector3();
      const center = new T.Vector3();

      bounds.getSize(size);

      if (!Number.isFinite(size.y) || size.y < 0.1) {
        throw new Error(
          model.name.toUpperCase() + " model ki height invalid hai."
        );
      }

      root.scale.multiplyScalar(model.height / size.y);
      root.updateMatrixWorld(true);

      bounds = new T.Box3().setFromObject(root);
      bounds.getCenter(center);

      root.position.x -= center.x;
      root.position.z -= center.z;
      root.position.y -= bounds.min.y;

      root.updateMatrixWorld(true);

      return root;
    },

    setupAnimations(root, clips) {
      const rig = {
        mixer: null,
        actions: Object.create(null),
        activeAction: null,
        procedural: true
      };

      if (!Array.isArray(clips) || !clips.length) {
        return rig;
      }

      const findClip = pattern => clips.find(clip =>
        pattern.test(String(clip && clip.name || ""))
      );

      const walk = findClip(/walk|walking|locomotion/i);
      const run = findClip(/run|running|sprint/i);
      const idle = findClip(/idle|stand|standing|breath/i);

      if (!walk && !run && !idle) return rig;

      rig.mixer = new T.AnimationMixer(root);
      rig.procedural = false;

      if (walk) rig.actions.walk = rig.mixer.clipAction(walk);
      if (run) rig.actions.run = rig.mixer.clipAction(run);
      if (idle) rig.actions.idle = rig.mixer.clipAction(idle);

      const first = rig.actions.idle ||
        rig.actions.walk ||
        rig.actions.run;

      if (first) {
        first.play();
        rig.activeAction = first;
      }

      return rig;
    },

    changeAnimation(character, type) {
      if (!character || !character.rig ||
          character.rig.procedural) return;

      const rig = character.rig;
      let next = rig.actions[type];

      if (!next && type === "run") next = rig.actions.walk;
      if (!next && type === "idle") {
        next = rig.actions.walk || rig.actions.run;
      }

      if (!next || next === rig.activeAction) return;

      next.reset();
      next.fadeIn(0.18);
      next.play();

      if (rig.activeAction) {
        rig.activeAction.fadeOut(0.18);
      }

      rig.activeAction = next;
    },

    async loadOne(model, token) {
      const loaded = await this.loadModel(model);

      if (token !== this._loadToken) return;

      const root = this.prepare(loaded.root, model);

      root.position.x += model.x;
      root.position.z = 0;
      root.visible = false;

      const groundY = root.position.y;
      const rig = this.setupAnimations(root, loaded.animations);

      this.scene.add(root);

      if (rig.mixer) this.mixers.push(rig.mixer);

      this.characters.push({
        name: model.name,
        object: root,
        rig: rig,
        groundY: groundY
      });
    },

    addPlayerCharacters(scene, camera) {
      if (!scene || !scene.isScene) {
        this.error = "Valid Three.js scene nahi mili.";
        return false;
      }

      if (this.scene === scene && (this.loading || this.ready)) {
        this.camera = camera || this.camera;
        return true;
      }

      this._loadToken++;
      const token = this._loadToken;

      this.scene = scene;
      this.camera = camera || null;
      this.characters = [];
      this.mixers = [];
      this.selected = null;
      this.loading = true;
      this.ready = false;
      this.error = null;
      this.cameraInitialized = false;

      Promise.all(
        this.models.map(model => this.loadOne(model, token))
      ).then(() => {
        if (token !== this._loadToken) return;

        if (this.characters.length !== this.models.length) {
          throw new Error(
            "Male aur female dono characters load nahi huay."
          );
        }

        this.characters.sort((a, b) =>
          this.models.findIndex(m => m.name === a.name) -
          this.models.findIndex(m => m.name === b.name)
        );

        this.loading = false;
        this.ready = true;

        this.buildUI();

        window.dispatchEvent(
          new CustomEvent("lw-players-ready")
        );

        console.log("Little World PlayerCharacters V29 ready ❤️");

      }).catch(error => {
        if (token !== this._loadToken) return;

        this._loadToken++;
        this.loading = false;
        this.ready = false;
        this.error = error && error.message
          ? error.message
          : String(error);

        this.characters.forEach(character => {
          if (character.object && character.object.parent) {
            character.object.parent.remove(character.object);
          }
        });

        this.characters = [];
        this.mixers = [];

        console.error("Little World character error:", error);

        window.dispatchEvent(new CustomEvent(
          "lw-players-error",
          { detail: this.error }
        ));
      });

      return true;
    },

    buildUI() {
      if (this.uiBuilt || !document.body) return;

      this.uiBuilt = true;

      const style = document.createElement("style");

      style.textContent = `
        #lwSelect{
          position:fixed;z-index:100001;left:50%;top:50%;
          transform:translate(-50%,-50%);display:none;
          gap:12px;padding:18px;background:rgba(8,20,29,.96);
          border:1px solid #d9b86c;border-radius:16px;
          color:#fff;text-align:center;font:bold 15px Arial;
          min-width:260px
        }
        #lwSelect button{
          border:0;border-radius:10px;padding:13px 18px;
          background:#e6bd65;color:#14202a;
          font-weight:bold;font-size:16px;
          touch-action:manipulation
        }
        #lwControls{
          position:fixed;z-index:90;inset:0;
          display:none;pointer-events:none;font-family:Arial,sans-serif
        }
        #lwStick{
          position:absolute;left:22px;bottom:22px;
          width:116px;height:116px;border-radius:50%;
          background:rgba(12,25,35,.55);
          border:2px solid rgba(255,255,255,.8);
          pointer-events:auto;touch-action:none;z-index:20
        }
        #lwKnob{
          position:absolute;left:33px;top:33px;
          width:46px;height:46px;border-radius:50%;
          background:rgba(230,189,101,.96);
          border:2px solid #fff;pointer-events:none
        }
        .lwAction{
          position:absolute;right:22px;width:62px;height:62px;
          border-radius:50%;background:rgba(8,22,32,.9);
          color:#fff;border:2px solid #e6bd65;
          font-weight:900;pointer-events:auto;touch-action:none
        }
        #lwSprint{bottom:22px;right:96px}
        #lwJump{bottom:100px;right:22px}
        #lwSwitch{
          position:absolute;top:18px;right:18px;width:auto;
          height:auto;padding:10px 13px;border-radius:10px;
          pointer-events:auto;touch-action:manipulation
        }
        #lwHint{
          position:absolute;top:20px;left:50%;
          transform:translateX(-50%);color:#fff;
          background:rgba(0,0,0,.62);padding:8px 12px;
          border-radius:9px;font-size:12px;white-space:nowrap
        }
        #lwMapBox{
          position:absolute;top:15px;left:15px;
          width:150px;height:150px;border:2px solid #e6bd65;
          border-radius:12px;overflow:hidden;
          background:rgba(5,15,20,.85);pointer-events:none
        }
        #lwMapTitle{
          position:absolute;top:3px;left:0;right:0;
          color:#fff;font:bold 10px Arial;text-align:center;
          z-index:2;pointer-events:none
        }
        #lwMap{width:100%;height:100%;display:block}
        #lwPlaceName{
          position:absolute;top:175px;left:15px;
          max-width:190px;padding:7px 9px;border-radius:7px;
          color:#fff;background:rgba(0,0,0,.72);
          font:bold 11px Arial;pointer-events:none
        }
        @media(max-width:600px){
          #lwMapBox{width:112px;height:112px;top:8px;left:8px}
          #lwPlaceName{top:126px;left:8px;max-width:145px;font-size:10px}
          #lwHint{top:8px;font-size:10px;max-width:42vw;
            white-space:normal;text-align:center}
          #lwStick{width:100px;height:100px;left:14px;bottom:14px}
          #lwKnob{left:27px;top:27px;width:42px;height:42px}
          .lwAction{width:55px;height:55px;font-size:11px}
          #lwSprint{bottom:18px;right:80px}
          #lwJump{bottom:82px;right:14px}
          #lwSwitch{top:8px;right:8px}
        }
      `;

      document.head.appendChild(style);

      const select = document.createElement("div");
      select.id = "lwSelect";
      select.innerHTML = `
        <div>APNA CHARACTER SELECT KAREIN</div>
        <div style="display:flex;gap:10px;justify-content:center">
          <button type="button" id="lwMale">MALE</button>
          <button type="button" id="lwFemale">FEMALE</button>
        </div>
      `;

      document.body.appendChild(select);

      const controls = document.createElement("div");
      controls.id = "lwControls";

      controls.innerHTML = `
        <div id="lwMapBox">
          <div id="lwMapTitle">LITTLE WORLD MAP</div>
          <canvas id="lwMap" width="300" height="300"></canvas>
        </div>
        <div id="lwPlaceName">CITY</div>
        <div id="lwHint">Joystick se character chalayen</div>
        <div id="lwStick"><div id="lwKnob"></div></div>
        <button type="button" class="lwAction" id="lwSprint">RUN</button>
        <button type="button" class="lwAction" id="lwJump">JUMP</button>
        <button type="button" id="lwSwitch">CHANGE</button>
      `;

      document.body.appendChild(controls);

      this.mapCanvas = document.getElementById("lwMap");
      this.mapContext = this.mapCanvas
        ? this.mapCanvas.getContext("2d")
        : null;

      this.locationLabel = document.getElementById("lwPlaceName");

      document.getElementById("lwMale").addEventListener(
        "click",
        () => this.select("male")
      );

      document.getElementById("lwFemale").addEventListener(
        "click",
        () => this.select("female")
      );

      document.getElementById("lwSwitch").addEventListener(
        "click",
        () => this.showSelection()
      );

      this.bindJoystick();

      this.bindHoldButton(
        "lwSprint",
        value => { this.sprint = value; }
      );

      document.getElementById("lwJump").addEventListener(
        "pointerdown",
        event => {
          event.preventDefault();

          if (this.selected && this.onGround) {
            this.jumpVelocity = 4.8;
            this.onGround = false;
          }
        }
      );

      this.bindKeyboard();

      if (
        api.CameraControls &&
        typeof api.CameraControls.init === "function"
      ) {
        const canvas = document.querySelector("#game canvas");

        if (canvas && this.camera) {
          api.CameraControls.init(this.camera, canvas, this);
        }
      }
    },

    bindKeyboard() {
      if (this._keyboardBound) return;
      this._keyboardBound = true;

      window.addEventListener("keydown", event => {
        const key = String(event.key || "").toLowerCase();

        if ([
          "w", "a", "s", "d",
          "arrowup", "arrowdown",
          "arrowleft", "arrowright",
          "shift", " "
        ].includes(key)) {
          event.preventDefault();
        }

        this.keyboard[key] = true;

        if (key === " " && this.selected && this.onGround) {
          this.jumpVelocity = 4.8;
          this.onGround = false;
        }

        if (key === "shift") this.sprint = true;
      }, { passive: false });

      window.addEventListener("keyup", event => {
        const key = String(event.key || "").toLowerCase();
        this.keyboard[key] = false;

        if (key === "shift") this.sprint = false;
      });

      window.addEventListener("blur", () => {
        this.keyboard = Object.create(null);
        this.sprint = false;
        this.moveX = 0;
        this.moveZ = 0;
      });
    },

    showSelection() {
      if (!this.uiBuilt || !this.ready) return;

      const select = document.getElementById("lwSelect");
      const controls = document.getElementById("lwControls");

      if (!select || !controls) return;

      select.style.display = "grid";
      controls.style.display = "none";

      this.moveX = 0;
      this.moveZ = 0;
      this.sprint = false;

      this.characters.forEach(character => {
        character.object.visible = false;
      });

      this.selected = null;
    },

    select(name) {
      const found = this.characters.find(
        character => character.name === name
      );

      if (!found) return;

      this.characters.forEach(character => {
        character.object.visible = character === found;
      });

      this.selected = found;
      found.object.position.y = found.groundY;
      found.object.updateMatrixWorld(true);

      this.moveX = 0;
      this.moveZ = 0;
      this.jumpVelocity = 0;
      this.onGround = true;
      this.sprint = false;
      this.walkTime = 0;

      this.cameraYaw = found.object.rotation.y;
      this.cameraInitialized = false;

      const select = document.getElementById("lwSelect");
      const controls = document.getElementById("lwControls");

      if (select) select.style.display = "none";
      if (controls) controls.style.display = "block";

      this.changeAnimation(found, "idle");
      this.updateCamera(1);
      this.updateMap();
    },

    bindHoldButton(id, callback) {
      const element = document.getElementById(id);
      if (!element) return;

      const down = event => {
        event.preventDefault();
        callback(true);
      };

      const up = event => {
        event.preventDefault();
        callback(false);
      };

      element.addEventListener("pointerdown", down);
      element.addEventListener("pointerup", up);
      element.addEventListener("pointercancel", up);
      element.addEventListener("lostpointercapture", up);

      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
    },

        bindJoystick() {
      const pad = document.getElementById("lwStick");
      const knob = document.getElementById("lwKnob");

      if (!pad || !knob) return;

      let activePointer = null;

      const setPosition = event => {
        const rect = pad.getBoundingClientRect();

        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        let dx = event.clientX - centerX;
        let dy = event.clientY - centerY;

        const max = Math.max(
          1,
          Math.min(rect.width, rect.height) * 0.36
        );

        const length = Math.hypot(dx, dy);

        if (length > max) {
          dx = (dx / length) * max;
          dy = (dy / length) * max;
        }

        knob.style.transform =
          "translate(" + dx + "px," + dy + "px)";

        this.moveX = dx / max;
        this.moveZ = dy / max;
      };

      pad.addEventListener("pointerdown", event => {
        event.preventDefault();

        if (activePointer !== null) return;

        activePointer = event.pointerId;

        if (pad.setPointerCapture) {
          pad.setPointerCapture(event.pointerId);
        }

        setPosition(event);
      });

      pad.addEventListener("pointermove", event => {
        if (activePointer !== event.pointerId) return;

        event.preventDefault();
        setPosition(event);
      });

      const end = event => {
        if (
          activePointer !== null &&
          event.pointerId !== undefined &&
          event.pointerId !== activePointer
        ) {
          return;
        }

        activePointer = null;
        this.moveX = 0;
        this.moveZ = 0;

        knob.style.transform = "translate(0,0)";
      };

      pad.addEventListener("pointerup", end);
      pad.addEventListener("pointercancel", end);
      pad.addEventListener("lostpointercapture", end);
    },
       updateCamera(dt) {
      if (!this.selected || !this.camera) return;

      const position = this.selected.object.position;
      const yaw = Number(this.cameraYaw) || 0;
      const distance = this.cameraDistance;

      const target = this.cameraTargetPosition;
      const lookTarget = this.cameraLookTarget;

      target.set(
        position.x - Math.sin(yaw) * distance,
        position.y + this.cameraHeight,
        position.z - Math.cos(yaw) * distance
      );

      lookTarget.set(
        position.x,
        position.y + this.cameraLookHeight,
        position.z
      );

      const targetRig = this.cameraTargetRig;
      targetRig.position.copy(target);
      targetRig.up.copy(this.camera.up);
      targetRig.lookAt(lookTarget);

      if (!this.cameraInitialized || dt >= 1) {
        this.camera.position.copy(target);
        this.camera.quaternion.copy(targetRig.quaternion);
        this.cameraInitialized = true;
      } else {
        const alpha = 1 - Math.exp(-7.5 * Math.max(0, dt));
        this.camera.position.lerp(target, alpha);
        this.camera.quaternion.slerp(targetRig.quaternion, alpha);
      }
    },

    updateMap() {
      if (!this.mapContext || !this.selected) return;

      const context = this.mapContext;
      const width = this.mapCanvas.width;
      const height = this.mapCanvas.height;
      const scale = 0.42;
      const position = this.selected.object.position;

      context.clearRect(0, 0, width, height);
      context.fillStyle = "#354d3d";
      context.fillRect(0, 0, width, height);

      context.save();
      context.translate(
        width / 2 - position.x * scale,
        height / 2 - position.z * scale
      );

      context.strokeStyle = "rgba(190,205,190,0.35)";
      context.lineWidth = 5;

      for (let value = -300; value <= 300; value += 60) {
        context.beginPath();
        context.moveTo(value * scale, -300 * scale);
        context.lineTo(value * scale, 300 * scale);
        context.stroke();

        context.beginPath();
        context.moveTo(-300 * scale, value * scale);
        context.lineTo(300 * scale, value * scale);
        context.stroke();
      }

      this.places.forEach(place => {
        context.fillStyle = "#e6bd65";
        context.fillRect(
          place.x * scale - 4,
          place.z * scale - 4,
          8,
          8
        );
      });

      context.beginPath();
      context.fillStyle = "#ffffff";
      context.arc(0, 0, 7, 0, Math.PI * 2);
      context.fill();

      context.strokeStyle = "#e6bd65";
      context.lineWidth = 2;
      context.stroke();

      context.restore();

      let nearest = null;
      let nearestDistance = Infinity;

      this.places.forEach(place => {
        const distance = Math.hypot(
          position.x - place.x,
          position.z - place.z
        );

        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = place;
        }
      });

      if (this.locationLabel) {
        this.locationLabel.textContent =
          nearest && nearestDistance < 65
            ? nearest.name
            : "LITTLE WORLD CITY";
      }
    },

    update(delta) {
      if (!this.ready || !this.selected) return;

      const dt = Math.min(Math.max(Number(delta) || 0, 0), 0.05);

      let inputX = this.moveX;
      let inputZ = this.moveZ;

      const keys = this.keyboard;

      if (keys.a || keys.arrowleft) inputX -= 1;
      if (keys.d || keys.arrowright) inputX += 1;
      if (keys.w || keys.arrowup) inputZ -= 1;
      if (keys.s || keys.arrowdown) inputZ += 1;

      const inputLength = Math.hypot(inputX, inputZ);

      if (inputLength > 1) {
        inputX /= inputLength;
        inputZ /= inputLength;
      }

      const moving = Math.hypot(inputX, inputZ) > 0.08;
      const yaw = Number(this.cameraYaw) || 0;

      if (moving) {
        const worldX =
          inputX * Math.cos(yaw) +
          inputZ * Math.sin(yaw);

        const worldZ =
          -inputX * Math.sin(yaw) +
          inputZ * Math.cos(yaw);

        const speed = this.sprint ? 5.5 : 3.2;

        this.selected.object.position.x += worldX * speed * dt;
        this.selected.object.position.z += worldZ * speed * dt;

        this.selected.object.rotation.y =
          Math.atan2(-worldX, -worldZ);

        this.walkTime += dt;

        this.changeAnimation(
          this.selected,
          this.sprint ? "run" : "walk"
        );
      } else {
        this.changeAnimation(this.selected, "idle");
      }

      if (!this.onGround) {
        this.jumpVelocity -= 12 * dt;
        this.selected.object.position.y += this.jumpVelocity * dt;

        if (this.selected.object.position.y <= this.selected.groundY) {
          this.selected.object.position.y = this.selected.groundY;
          this.jumpVelocity = 0;
          this.onGround = true;
        }
      }

      this.mixers.forEach(mixer => {
        mixer.update(dt);
      });

      this.updateCamera(dt);

      this.mapUpdateTimer += dt;

      if (this.mapUpdateTimer >= 0.25) {
        this.mapUpdateTimer = 0;
        this.updateMap();
      }
    }
  };

  api.playerCharacters = P;

  api.addPlayerCharacters = function(scene, camera) {
    return P.addPlayerCharacters(scene, camera);
  };

  api.showPlayerSelection = function() {
    P.showSelection();
  };

  api.selectPlayerCharacter = function(name) {
    P.select(name);
  };

  window.PlayerCharacters = P;

})();  
