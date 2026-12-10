
/* LITTLE WORLD ❤️ PLAYER CHARACTERS V12
   Camera-relative controls + mobile performance optimization.
   Existing NPC system preserved.
*/
(function () {
  "use strict";

  const T = window.THREE;
  const api = window.LittleWorld = window.LittleWorld || {};

  if (!T) {
    console.error("Three.js load nahi hui.");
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
    walkTime: 0,
    lastCameraPosition: null,
    mapUpdateTimer: 0,
    cameraForward: new T.Vector3(0, 0, -1),
    cameraRight: new T.Vector3(1, 0, 0),
    cameraDesired: new T.Vector3(),

    collisionRaycaster: new T.Raycaster(),
    collisionOrigin: new T.Vector3(),
    collisionDirection: new T.Vector3(),

    mapCanvas: null,
    mapContext: null,
    locationLabel: null,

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
        url: "./Athletic_man.fbx",
        type: "fbx",
        x: -1.15,
        height: 1.70
      },
      {
        name: "female",
        url: "./casual-woman.glb",
        type: "gltf",
        x: 1.15,
        height: 1.42
      }
    ],

    loadScript(url) {
      return new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = url;
        script.async = false;
        script.onload = resolve;
        script.onerror = () => reject(
          new Error("FBX loader load nahi hua.")
        );
        document.head.appendChild(script);
      });
    },

    async ensureFBX() {
      if (T.FBXLoader) return;

      const base =
        "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/";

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
            resolve({
              root: model.type === "fbx"
                ? result
                : result.scene,
              animations: result.animations || []
            });
          },
          undefined,
          () => reject(
            new Error(model.name + " model load nahi hua.")
          )
        );
      });
    },

    prepare(root, model) {
      let meshCount = 0;

      root.traverse(obj => {
        if (!obj.isMesh) return;
        meshCount++;
        obj.castShadow = false;
        obj.receiveShadow = false;
        obj.frustumCulled = true;

        if (obj.material) {
          const mats = Array.isArray(obj.material)
            ? obj.material
            : [obj.material];

          mats.forEach(mat => {
            if (mat) mat.side = T.DoubleSide;
          });
        }
      });

      if (!meshCount) {
        throw new Error(model.name + " model mein mesh nahi mila.");
      }

      root.updateMatrixWorld(true);

      let bounds = new T.Box3().setFromObject(root);
      const size = new T.Vector3();
      const center = new T.Vector3();

      bounds.getSize(size);

      if (!isFinite(size.y) || size.y < 0.05) {
        throw new Error("Model ki height invalid hai.");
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

    makeRig(root) {
      const rig = {
        bones: [],
        mixer: null,
        actions: {},
        activeAction: null,
        procedural: true
      };

      const patterns = [
        ["leftLeg", /(leftupleg|left.*thigh|left.*upperleg)/i],
        ["rightLeg", /(rightupleg|right.*thigh|right.*upperleg)/i],
        ["leftKnee", /(leftleg|left.*calf|left.*lowerleg)/i],
        ["rightKnee", /(rightleg|right.*calf|right.*lowerleg)/i],
        ["leftArm", /(leftarm|left.*upperarm)/i],
        ["rightArm", /(rightarm|right.*upperarm)/i],
        ["leftForearm", /(leftforearm|left.*lowerarm)/i],
        ["rightForearm", /(rightforearm|right.*lowerarm)/i]
      ];

      root.traverse(obj => {
        if (!obj.isBone) return;

        for (const item of patterns) {
          if (item[1].test(obj.name || "")) {
            rig.bones.push({
              type: item[0],
              bone: obj,
              base: obj.rotation.clone()
            });
            break;
          }
        }
      });

      return rig;
    },

    setupAnimations(root, clips) {
      const rig = this.makeRig(root);
      if (!clips || !clips.length) return rig;

      const walk = clips.find(c =>
        /(walk|walking|locomotion)/i.test(c.name || "")
      );
      const run = clips.find(c =>
        /(run|running|sprint)/i.test(c.name || "")
      );
      const idle = clips.find(c =>
        /(idle|stand|standing|breath)/i.test(c.name || "")
      );

      if (!walk && !run) return rig;

      rig.mixer = new T.AnimationMixer(root);
      rig.procedural = false;

      if (walk) rig.actions.walk = rig.mixer.clipAction(walk);
      if (run) rig.actions.run = rig.mixer.clipAction(run);

      if (idle) {
        rig.actions.idle = rig.mixer.clipAction(idle);
        rig.actions.idle.play();
        rig.activeAction = rig.actions.idle;
      }

      return rig;
    },

    changeAnimation(character, type) {
      const rig = character.rig;
      if (!rig || rig.procedural || !rig.mixer) return;

      let next = rig.actions[type];
      if (!next && type === "run") next = rig.actions.walk;
      if (!next && type === "idle") next = rig.actions.idle;
      if (!next || next === rig.activeAction) return;

      next.reset();
      next.fadeIn(0.18);
      next.play();

      if (rig.activeAction) {
        rig.activeAction.fadeOut(0.18);
      }

      rig.activeAction = next;
    },

    proceduralWalk(character, dt, moving, running) {
      const rig = character.rig;
      if (!rig || !rig.procedural) return;

      if (moving) {
        this.walkTime += dt * (running ? 10.5 : 7.2);
      }

      const swing = moving
        ? Math.sin(this.walkTime) * (running ? 0.68 : 0.46)
        : 0;

      const arms = moving
        ? Math.sin(this.walkTime) * (running ? 0.52 : 0.34)
        : 0;

      rig.bones.forEach(item => {
        const b = item.bone;
        const base = item.base;

        b.rotation.copy(base);

        switch (item.type) {
          case "leftLeg":
            b.rotation.x = base.x + swing;
            break;
          case "rightLeg":
            b.rotation.x = base.x - swing;
            break;
          case "leftKnee":
            b.rotation.x = base.x + Math.max(0, -swing) * 0.65;
            break;
          case "rightKnee":
            b.rotation.x = base.x + Math.max(0, swing) * 0.65;
            break;
          case "leftArm":
            b.rotation.x = base.x - arms;
            break;
          case "rightArm":
            b.rotation.x = base.x + arms;
            break;
          case "leftForearm":
            b.rotation.x = base.x - Math.max(0, arms) * 0.18;
            break;
          case "rightForearm":
            b.rotation.x = base.x + Math.max(0, -arms) * 0.18;
            break;
        }
      });
    },

    async loadOne(model) {
      const loaded = await this.loadModel(model);
      const root = this.prepare(loaded.root, model);

      root.position.set(model.x, 0, 0);
      root.rotation.y = 0;

      const rig = this.setupAnimations(root, loaded.animations);

      this.scene.add(root);

      if (rig.mixer) this.mixers.push(rig.mixer);

      this.characters.push({
        name: model.name,
        object: root,
        rig: rig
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
            await this.loadOne(model);
          }

          if (this.characters.length !== 2) {
            throw new Error("Dono main characters load nahi hue.");
          }

          this.ready = true;
          this.buildUI();

          window.dispatchEvent(
            new CustomEvent("lw-players-ready")
          );

          console.log("Little World characters ready ❤️");
        } catch (error) {
          this.error = error.message || String(error);
          console.error("Player loading error:", error);

          window.dispatchEvent(
            new CustomEvent("lw-players-error", {
              detail: this.error
            })
          );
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
          position:fixed; z-index:100; left:50%; top:50%;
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
          position:fixed; z-index:90; inset:0;
          display:none; pointer-events:none; font-family:Arial;
        }
        #lwControls:not(.lw-active) #lwMapBox,
        #lwControls:not(.lw-active) #lwPlaceName,
        #lwControls:not(.lw-active) #lwHint,
        #lwControls:not(.lw-active) #lwSwitch,
        #lwControls:not(.lw-active) #lwStick,
        #lwControls:not(.lw-active) #lwJump,
        #lwControls:not(.lw-active) #lwSprint,
        #lwControls:not(.lw-active) #lwLook {
          display:none !important;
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
          pointer-events:auto;
        }
        #lwHint {
          position:absolute; top:20px; left:50%;
          transform:translateX(-50%);
          color:white; background:rgba(0,0,0,.6);
          padding:8px 12px; border-radius:9px;
          font-size:12px; white-space:nowrap;
        }
        #lwMapBox {
          position:absolute; top:15px; left:15px;
          width:150px; height:150px;
          border:2px solid #e6bd65; border-radius:12px;
          overflow:hidden; background:rgba(5,15,20,.85);
          pointer-events:none;
        }
        #lwMapTitle {
          position:absolute; top:3px; left:0; right:0;
          color:white; font:bold 10px Arial;
          text-align:center; text-shadow:1px 1px 2px black;
          z-index:2;
        }
        #lwMap {
          width:100%; height:100%; display:block;
        }
        #lwPlaceName {
          position:absolute; top:175px; left:15px;
          max-width:190px; padding:7px 9px;
          border-radius:7px; color:white;
          background:rgba(0,0,0,.7);
          font:bold 11px Arial; pointer-events:none;
        }
        @media (max-width:600px) {
          #lwMapBox {
            width:112px; height:112px;
            top:8px; left:8px;
          }
          #lwPlaceName {
            top:126px; left:8px;
            max-width:145px; font-size:10px;
          }
          #lwHint {
            top:8px; font-size:10px;
            max-width:48vw; white-space:normal;
            text-align:center;
          }
          #lwStick {
            width:100px; height:100px;
            left:14px; bottom:14px;
          }
          #lwKnob {
            left:27px; top:27px;
            width:42px; height:42px;
          }
          .lwAction {
            width:55px; height:55px; font-size:11px;
          }
          #lwSprint { bottom:18px; right:80px; }
          #lwJump { bottom:82px; right:14px; }
          #lwSwitch { top:8px; right:8px; }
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
        <div id="lwMapBox">
          <div id="lwMapTitle">LITTLE WORLD MAP</div>
          <canvas id="lwMap" width="300" height="300"></canvas>
        </div>
        <div id="lwPlaceName">Aap apni location par hain</div>
        <div id="lwHint">Joystick se character chalayen</div>
        <div id="lwStick"><div id="lwKnob"></div></div>
        <button class="lwAction" id="lwSprint">RUN</button>
        <button class="lwAction" id="lwJump">JUMP</button>
        <button class="lwAction" id="lwSwitch">CHANGE</button>
      `;
      document.body.appendChild(controls);

      [
        "lwMapBox", "lwPlaceName", "lwHint", "lwSwitch",
        "lwStick", "lwJump", "lwSprint", "lwLook"
      ].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = "none";
      });

      this.mapCanvas = document.getElementById("lwMap");
      this.mapContext = this.mapCanvas.getContext("2d");
      this.locationLabel = document.getElementById("lwPlaceName");

      document.getElementById("lwMale").onclick =
        () => this.select("male");

      document.getElementById("lwFemale").onclick =
        () => this.select("female");

      document.getElementById("lwSwitch").onclick =
        () => this.showSelection();

      this.bindJoystick();

      this.bindHoldButton("lwSprint", value => {
        this.sprint = value;
      });

      document.getElementById("lwJump").addEventListener(
        "pointerdown",
        e => {
          e.preventDefault();
          if (this.selected && this.onGround) {
            this.jumpVelocity = 4.8;
            this.onGround = false;
          }
        }
      );

      this.showSelection();
    },

    showSelection() {
      if (!this.uiBuilt) return;

      document.getElementById("lwSelect").style.display = "grid";

      const controls = document.getElementById("lwControls");
      controls.classList.remove("lw-active");
      controls.style.display = "none";

      [
        "lwMapBox", "lwPlaceName", "lwHint", "lwSwitch",
        "lwStick", "lwJump", "lwSprint", "lwLook"
      ].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = "none";
      });

      this.moveX = 0;
      this.moveZ = 0;
      this.sprint = false;
    },

    select(name) {
      const found = this.characters.find(c => c.name === name);
      if (!found) return;

      this.selected = found;
      this.moveX = 0;
      this.moveZ = 0;
      this.jumpVelocity = 0;
      this.onGround = true;
      this.walkTime = 0;
      this.lastCameraPosition = null;
      this.cameraYaw = 0;

      document.getElementById("lwSelect").style.display = "none";

      const controls = document.getElementById("lwControls");
      controls.classList.add("lw-active");
      controls.style.display = "block";

      [
        "lwMapBox", "lwPlaceName", "lwHint", "lwSwitch",
        "lwStick", "lwJump", "lwSprint", "lwLook"
      ].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = "block";
      });

      this.changeAnimation(found, "idle");
      this.updateCamera(1);
      this.updateMap();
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

        const max = Math.min(rect.width, rect.height) * 0.36;
        const length = Math.sqrt(dx * dx + dy * dy);

        if (length > max) {
          dx = dx / length * max;
          dy = dy / length * max;
        }

        knob.style.transform =
          "translate(" + dx + "px," + dy + "px)";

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
        if (active) {
          e.preventDefault();
          setPosition(e);
        }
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

      const obj = this.selected.object;
      const p = obj.position;
      const yaw = this.cameraYaw || 0;
      const distance = 6.2;

      const desired = this.cameraDesired.set(
        p.x - Math.sin(yaw) * distance,
        p.y + 2.8,
        p.z + Math.cos(yaw) * distance
      );

      if (dt >= 1 || !this.lastCameraPosition) {
        this.camera.position.copy(desired);
      } else {
        this.camera.position.lerp(
          desired,
          Math.min(1, Math.max(0, dt) * 7)
        );
      }

      this.lastCameraPosition = true;
      this.camera.lookAt(p.x, p.y + 1, p.z);
    },

    updateMap() {
      if (!this.mapContext || !this.selected) return;

      const ctx = this.mapContext;
      const size = 300;
      const p = this.selected.object.position;
      const range = 300;

      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = "#263b35";
      ctx.fillRect(0, 0, size, size);

      ctx.strokeStyle = "rgba(220,220,220,.35)";
      ctx.lineWidth = 5;

      [-240, -180, -120, -60, 0, 60, 120, 180, 240].forEach(v => {
        const x = (v + range) / (range * 2) * size;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, size);
        ctx.stroke();

        const y = (v + range) / (range * 2) * size;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(size, y);
        ctx.stroke();
      });

      const player = {
        x: (p.x + range) / (range * 2) * size,
        y: (p.z + range) / (range * 2) * size
      };

      ctx.fillStyle = "#31d7ff";
      ctx.beginPath();
      ctx.arc(player.x, player.y, 8, 0, Math.PI * 2);
      ctx.fill();

      let nearest = null;
      let nearestDistance = Infinity;

      this.places.forEach(place => {
        const dx = p.x - place.x;
        const dz = p.z - place.z;
        const distance = Math.sqrt(dx * dx + dz * dz);

        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = place;
        }
      });

      if (nearest && this.locationLabel) {
        this.locationLabel.textContent =
          nearestDistance < 32
            ? "Aap " + nearest.name + " ke qareeb hain"
            : "Qareebi jagah: " + nearest.name;
      }
    },

    isMovementBlocked(stepX, stepZ) {
      if (!this.selected || (!stepX && !stepZ)) return false;

      const player = this.selected.object;
      const distance = Math.sqrt(stepX * stepX + stepZ * stepZ);
      if (distance < 0.0001) return false;

      const roots = [];
      if (api.buildings && api.buildings.isObject3D) {
        roots.push(api.buildings);
      }
      if (api.cityObjects && api.cityObjects.isObject3D) {
        roots.push(api.cityObjects);
      }
      if (roots.length === 0) return false;

      const sideX = -stepZ / distance;
      const sideZ = stepX / distance;

      this.collisionDirection.set(
        stepX / distance, 0, stepZ / distance
      );

      this.collisionRaycaster.near = 0.05;
      this.collisionRaycaster.far = distance + 0.42;

      const offsets = [-0.25, 0, 0.25];

      for (let i = 0; i < offsets.length; i++) {
        const offset = offsets[i];

        this.collisionOrigin.set(
          player.position.x + sideX * offset,
          player.position.y + 0.95,
          player.position.z + sideZ * offset
        );

        this.collisionRaycaster.set(
          this.collisionOrigin,
          this.collisionDirection
        );

        const hits =
          this.collisionRaycaster.intersectObjects(roots, true);

        for (let j = 0; j < hits.length; j++) {
          if (
            hits[j].object.visible &&
            hits[j].distance <= distance + 0.12
          ) {
            return true;
          }
        }
      }

      return false;
    },

    updatePlayerCharacters(delta, camera) {
      const dt = Math.min(Math.max(Number(delta) || 0, 0), 0.1);

      if (camera) this.camera = camera;
      this.mixers.forEach(mixer => mixer.update(dt));

      if (!this.selected) return;

      const character = this.selected;
      const obj = character.object;

      if (this.camera) {
        this.camera.getWorldDirection(this.cameraForward);
        this.cameraForward.y = 0;

        const forwardLength = this.cameraForward.length();

        if (forwardLength > 0.0001) {
          this.cameraForward.multiplyScalar(1 / forwardLength);
        } else {
          this.cameraForward.set(
            Math.sin(this.cameraYaw || 0),
            0,
            -Math.cos(this.cameraYaw || 0)
          );
        }

        this.cameraRight.set(
          -this.cameraForward.z,
          0,
          this.cameraForward.x
        );
      } else {
        const yaw = this.cameraYaw || 0;
        this.cameraForward.set(
          Math.sin(yaw), 0, -Math.cos(yaw)
        );
        this.cameraRight.set(
          Math.cos(yaw), 0, Math.sin(yaw)
        );
      }

      const forwardInput = -this.moveZ;
      const rightInput = this.moveX;

      const dx =
        this.cameraRight.x * rightInput +
        this.cameraForward.x * forwardInput;

      const dz =
        this.cameraRight.z * rightInput +
        this.cameraForward.z * forwardInput;

      const length = Math.sqrt(dx * dx + dz * dz);
      const moving = length > 0.12;
      const running = this.sprint && moving;

      if (moving) {
        const speed = running ? 6 : 3.2;
        const stepX = (dx / length) * speed * dt;
        const stepZ = (dz / length) * speed * dt;

        if (!this.isMovementBlocked(stepX, 0)) {
          obj.position.x += stepX;
        }

        if (!this.isMovementBlocked(0, stepZ)) {
          obj.position.z += stepZ;
        }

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

      this.proceduralWalk(character, dt, moving, running);

      this.changeAnimation(
        character,
        running ? "run" : moving ? "walk" : "idle"
      );

      this.updateCamera(dt);

      this.mapUpdateTimer += dt;

      if (this.mapUpdateTimer >= 0.15) {
        this.mapUpdateTimer = 0;
        this.updateMap();
      }
    }
  };

  api.playerCharacters = P;

  api.addPlayerCharacters = function (scene) {
    return P.addPlayerCharacters(scene);
  };

  api.showPlayerSelection = function () {
    P.showSelection();
  };

  api.updatePlayerCharacters = function (delta, camera) {
    P.updatePlayerCharacters(delta, camera);
  };

})();
