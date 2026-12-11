
/* LITTLE WORLD ❤️ PLAYER CHARACTERS V14
   Z-up GLB correction, proper scale, upright characters,
   lightweight procedural limb animation and mobile controls.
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
    mapUpdateTimer: 0,

    collisionRaycaster: new T.Raycaster(),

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
        url: "./little-world-male.glb",
        height: 1.72,
        x: -1.15
      },
      {
        name: "female",
        url: "./little-world-female.glb",
        height: 1.62,
        x: 1.15
      }
    ],

    loadModel(model) {
      return new Promise((resolve, reject) => {
        if (!T.GLTFLoader) {
          reject(new Error("GLTFLoader available nahi hai."));
          return;
        }

        new T.GLTFLoader().load(
          model.url,
          result => resolve({
            root: result.scene,
            animations: result.animations || []
          }),
          undefined,
          error => {
            console.error(model.name + " model error:", error);
            reject(new Error(model.name + " model load nahi hua."));
          }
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
          const materials = Array.isArray(obj.material)
            ? obj.material
            : [obj.material];
          materials.forEach(m => {
            if (m) m.side = T.FrontSide;
          });
        }
      });

      if (!meshCount) {
        throw new Error(model.name + " model mein mesh nahi mila.");
      }

      /*
        IMPORTANT:
        Dono GLB files Z-UP format mein hain.
        Three.js game Y-UP use karta hai.
        Is liye model ko pehle seedha rotate karna zaroori hai.
      */
      root.rotation.set(-Math.PI / 2, 0, 0);
      root.updateMatrixWorld(true);

      let bounds = new T.Box3().setFromObject(root);
      const size = new T.Vector3();
      const center = new T.Vector3();

      bounds.getSize(size);

      if (!isFinite(size.y) || size.y < 0.1) {
        throw new Error("Model ki height invalid hai.");
      }

      const scale = model.height / size.y;
      root.scale.setScalar(scale);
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
        mixer: null,
        actions: {},
        activeAction: null,
        procedural: true,
        limbs: [],
        body: null
      };

      /*
        GLB models mein bones nahi hain.
        In ke separate mesh parts ko halka sa animate karte hain.
      */
      const parts = [];

      root.traverse(obj => {
        if (!obj.isMesh) return;

        const name = (obj.name || "").toLowerCase();

        if (
          name.includes("thigh") ||
          name.includes("knee") ||
          name.includes("shin") ||
          name.includes("shoe") ||
          name.includes("upper_arm") ||
          name.includes("forearm") ||
          name.includes("shoulder") ||
          name === "hand" ||
          name.includes("hand_")
        ) {
          parts.push(obj);
        }
      });

      function makePivot(mesh, type, side) {
        if (!mesh.geometry) return;

        mesh.geometry.computeBoundingBox();

        const box = mesh.geometry.boundingBox;
        if (!box) return;

        const localCenter = new T.Vector3();
        box.getCenter(localCenter);

        const originalPosition = mesh.position.clone();
        const originalQuaternion = mesh.quaternion.clone();
        const originalScale = mesh.scale.clone();

        const pivot = new T.Group();
        pivot.position.copy(originalPosition);
        pivot.position.add(
          localCenter.clone().applyQuaternion(originalQuaternion)
            .multiply(originalScale)
        );

        mesh.position.copy(localCenter).negate();
        mesh.position.multiplyScalar(1);
        mesh.position.multiply(originalScale);
        mesh.position.applyQuaternion(originalQuaternion);

        mesh.quaternion.identity();
        mesh.scale.set(1, 1, 1);

        root.add(pivot);
        pivot.add(mesh);

        rig.limbs.push({
          pivot: pivot,
          type: type,
          side: side,
          base: pivot.rotation.clone()
        });
      }

      parts.forEach(mesh => {
        const name = (mesh.name || "").toLowerCase();

        let type = null;
        let side = 1;

        if (name.includes("thigh") || name.includes("knee") ||
            name.includes("shin") || name.includes("shoe")) {
          type = "leg";
        } else if (
          name.includes("upper_arm") ||
          name.includes("forearm") ||
          name.includes("shoulder") ||
          name.includes("hand")
        ) {
          type = "arm";
        }

        if (!type) return;

        if (name.endsWith("_1")) side = -1;

        makePivot(mesh, type, side);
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

      if (rig.activeAction) rig.activeAction.fadeOut(0.18);
      rig.activeAction = next;
    },

    proceduralWalk(character, dt, moving, running) {
      const rig = character.rig;
      if (!rig) return;

      const speed = running ? 11 : 7.5;

      if (moving) this.walkTime += dt * speed;

      const swing = moving
        ? Math.sin(this.walkTime) * (running ? 0.48 : 0.34)
        : 0;

      const armSwing = moving
        ? Math.sin(this.walkTime) * (running ? 0.38 : 0.25)
        : 0;

      rig.limbs.forEach(item => {
        item.pivot.rotation.copy(item.base);

        if (item.type === "leg") {
          item.pivot.rotation.x += swing * item.side;
        } else if (item.type === "arm") {
          item.pivot.rotation.x -= armSwing * item.side;
        }
      });

      if (moving) {
        character.object.position.y =
          character.groundY + Math.abs(Math.sin(this.walkTime * 2)) *
          (running ? 0.035 : 0.022);
      } else if (this.onGround) {
        character.object.position.y = character.groundY;
      }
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
        rig: rig,
        groundY: 0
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
          for (const model of this.models) {
            await this.loadOne(model);
          }

          if (this.characters.length !== 2) {
            throw new Error("Dono main characters load nahi hue.");
          }

          this.ready = true;
          this.buildUI();

          window.dispatchEvent(new CustomEvent("lw-players-ready"));
          console.log("Little World PlayerCharacters V14 ready ❤️");

        } catch (error) {
          this.error = error.message || String(error);
          console.error("Player loading error:", error);
          window.dispatchEvent(new CustomEvent("lw-players-error", {
            detail: this.error
          }));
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
          position:fixed;z-index:100;left:50%;top:50%;
          transform:translate(-50%,-50%);display:none;
          gap:12px;padding:18px;background:rgba(8,20,29,.95);
          border:1px solid #d9b86c;border-radius:16px;color:white;
          text-align:center;font:bold 15px Arial;min-width:260px;
        }
        #lwSelect button {
          border:0;border-radius:10px;padding:13px 18px;
          background:#e6bd65;color:#14202a;font-weight:bold;font-size:16px;
        }
        #lwControls {position:fixed;z-index:90;inset:0;display:none;pointer-events:none;font-family:Arial}
        #lwControls:not(.lw-active) #lwMapBox,
        #lwControls:not(.lw-active) #lwPlaceName,
        #lwControls:not(.lw-active) #lwHint,
        #lwControls:not(.lw-active) #lwSwitch,
        #lwControls:not(.lw-active) #lwStick,
        #lwControls:not(.lw-active) #lwJump,
        #lwControls:not(.lw-active) #lwSprint {display:none!important}
        #lwStick {
          position:absolute;left:22px;bottom:22px;width:116px;height:116px;
          border-radius:50%;background:rgba(255,255,255,.16);
          border:2px solid rgba(255,255,255,.55);pointer-events:auto;touch-action:none;
        }
        #lwKnob {
          position:absolute;left:33px;top:33px;width:46px;height:46px;
          border-radius:50%;background:rgba(230,189,101,.9);
          border:2px solid white;pointer-events:none;
        }
        .lwAction {
          position:absolute;right:22px;border-radius:50%;width:62px;height:62px;
          background:rgba(15,30,40,.82);color:white;border:2px solid #e6bd65;
          font-weight:bold;pointer-events:auto;touch-action:none;
        }
        #lwSprint {bottom:28px;right:96px}
        #lwJump {bottom:105px;right:24px}
        #lwSwitch {
          top:18px;right:18px;border-radius:12px;width:auto;height:auto;
          padding:10px 13px;pointer-events:auto;
        }
        #lwHint {
          position:absolute;top:20px;left:50%;transform:translateX(-50%);
          color:white;background:rgba(0,0,0,.6);padding:8px 12px;
          border-radius:9px;font-size:12px;white-space:nowrap;
        }
        #lwMapBox {
          position:absolute;top:15px;left:15px;width:150px;height:150px;
          border:2px solid #e6bd65;border-radius:12px;overflow:hidden;
          background:rgba(5,15,20,.85);pointer-events:none;
        }
        #lwMapTitle {
          position:absolute;top:3px;left:0;right:0;color:white;
          font:bold 10px Arial;text-align:center;text-shadow:1px 1px 2px black;z-index:2;
        }
        #lwMap {width:100%;height:100%;display:block}
        #lwPlaceName {
          position:absolute;top:175px;left:15px;max-width:190px;
          padding:7px 9px;border-radius:7px;color:white;
          background:rgba(0,0,0,.7);font:bold 11px Arial;pointer-events:none;
        }
        @media(max-width:600px) {
          #lwMapBox {width:112px;height:112px;top:8px;left:8px}
          #lwPlaceName {top:126px;left:8px;max-width:145px;font-size:10px}
          #lwHint {top:8px;font-size:10px;max-width:48vw;white-space:normal;text-align:center}
          #lwStick {width:100px;height:100px;left:14px;bottom:14px}
          #lwKnob {left:27px;top:27px;width:42px;height:42px}
          .lwAction {width:55px;height:55px;font-size:11px}
          #lwSprint {bottom:18px;right:80px}
          #lwJump {bottom:82px;right:14px}
          #lwSwitch {top:8px;right:8px}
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

      this.mapCanvas = document.getElementById("lwMap");
      this.mapContext = this.mapCanvas.getContext("2d");
      this.locationLabel = document.getElementById("lwPlaceName");

      document.getElementById("lwMale").onclick = () => this.select("male");
      document.getElementById("lwFemale").onclick = () => this.select("female");
      document.getElementById("lwSwitch").onclick = () => this.showSelection();

      this.bindJoystick();
      this.bindHoldButton("lwSprint", value => this.sprint = value);

      document.getElementById("lwJump").addEventListener("pointerdown", e => {
        e.preventDefault();
        if (this.selected && this.onGround) {
          this.jumpVelocity = 4.8;
          this.onGround = false;
        }
      });

      this.showSelection();
    },

    showSelection() {
      if (!this.uiBuilt) return;

      document.getElementById("lwSelect").style.display = "grid";
      const controls = document.getElementById("lwControls");
      controls.classList.remove("lw-active");
      controls.style.display = "none";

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
      this.cameraYaw = 0;

      document.getElementById("lwSelect").style.display = "none";

      const controls = document.getElementById("lwControls");
      controls.classList.add("lw-active");
      controls.style.display = "block";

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

        knob.style.transform = "translate(" + dx + "px," + dy + "px)";
        P.moveX = dx / max;
        P.moveZ = dy / max;
      }

      pad.addEventListener("pointerdown", e => {
        e.preventDefault();
        active = true;
        if (pad.setPointerCapture) pad.setPointerCapture(e.pointerId);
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

    updateCamera() {
      if (!this.selected || !this.camera) return;

      const p = this.selected.object.position;
      const yaw = this.cameraYaw || 0;
      const distance = 6.2;

      this.camera.position.set(
        p.x - Math.sin(yaw) * distance,
        p.y + 2.8,
        p.z - Math.cos(yaw) * distance
      );

      this.camera.lookAt(p.x, p.y + 1.25, p.z);
    },

    updateMap() {
      if (!this.mapContext || !this.selected) return;

      const ctx = this.mapContext;
      const w = this.mapCanvas.width;
      const h = this.mapCanvas.height;
      const scale = 0.42;
      const p = this.selected.object.position;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#172a25";
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(w / 2 - p.x * scale, h / 2 - p.z * scale);
      ctx.strokeStyle = "#59636a";
      ctx.lineWidth = 9;

      for (let n = -300; n <= 300; n += 60) {
        ctx.beginPath();
        ctx.moveTo(n * scale, -300 * scale);
        ctx.lineTo(n * scale, 300 * scale);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-300 * scale, n * scale);
        ctx.lineTo(300 * scale, n * scale);
        ctx.stroke();
      }

      this.places.forEach(place => {
        ctx.fillStyle = "#e6bd65";
        ctx.fillRect(place.x * scale - 4, place.z * scale - 4, 8, 8);
      });
      ctx.restore();

      ctx.save();
ctx.translate(w / 2, h / 2);
ctx.rotate(-this.cameraYaw);
      ctx.fillStyle = "#35d8ff";
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(-8, 9);
      ctx.lineTo(0, 5);
      ctx.lineTo(8, 9);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      let nearest = null;
      let nearestDistance = Infinity;

      this.places.forEach(place => {
        const dx = place.x - p.x;
        const dz = place.z - p.z;
        const distance = Math.sqrt(dx * dx + dz * dz);

        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = place;
        }
      });

      if (nearest && this.locationLabel) {
        this.locationLabel.textContent =
          nearest.name + " • " + Math.round(nearestDistance) + "m";
      }
    },

    isMovementBlocked(dx, dz) {
      if (!this.scene || !this.selected) return false;

      const origin = this.selected.object.position.clone();
      origin.y += 0.9;

      const direction = new T.Vector3(dx, 0, dz);
      if (direction.lengthSq() < 0.0001) return false;

      direction.normalize();
      this.collisionRaycaster.set(origin, direction);
      this.collisionRaycaster.far = 1.15;

      const hits = this.collisionRaycaster.intersectObjects(
        this.scene.children, true
      );

      return hits.some(hit => {
        if (!hit.object.visible) return false;

        let parent = hit.object;
        while (parent) {
          if (parent === this.selected.object) return false;
          parent = parent.parent;
        }

        return hit.distance < 1.05 && hit.point.y > 0.15;
      });
    },

    updatePlayerCharacters(delta, camera) {
      if (!this.ready || !this.selected) return;

      this.camera = camera || this.camera;
      const dt = Math.min(Math.max(delta || 0, 0), 0.05);
      if (!dt) return;

      const character = this.selected;
      const obj = character.object;

      const forward = new T.Vector3(
        -Math.sin(this.cameraYaw), 0, -Math.cos(this.cameraYaw)
      );
      const right = new T.Vector3(
        Math.cos(this.cameraYaw), 0, -Math.sin(this.cameraYaw)
      );

      const move = new T.Vector3()
        .addScaledVector(right, this.moveX)
        .addScaledVector(forward, -this.moveZ);

      const moving = move.lengthSq() > 0.01;
      const running = moving && this.sprint;

      if (moving) {
        move.normalize();

        const speed = running ? 6.2 : 3.5;
        const stepX = move.x * speed * dt;
        const stepZ = move.z * speed * dt;

        if (!this.isMovementBlocked(stepX, 0)) obj.position.x += stepX;
        if (!this.isMovementBlocked(0, stepZ)) obj.position.z += stepZ;

        const targetYaw = Math.atan2(move.x, move.z);
        let difference = targetYaw - obj.rotation.y;

        while (difference > Math.PI) difference -= Math.PI * 2;
        while (difference < -Math.PI) difference += Math.PI * 2;

        obj.rotation.y += difference * Math.min(1, dt * 10);
      }

      if (!this.onGround) {
        this.jumpVelocity -= 12 * dt;
        obj.position.y += this.jumpVelocity * dt;

        if (obj.position.y <= 0) {
          obj.position.y = 0;
          this.jumpVelocity = 0;
          this.onGround = true;
        }
      }

      this.proceduralWalk(character, dt, moving, running);
      this.changeAnimation(character, running ? "run" : moving ? "walk" : "idle");
      this.mixers.forEach(mixer => mixer.update(dt));

      this.updateCamera();

      this.mapUpdateTimer += dt;
      if (this.mapUpdateTimer >= 0.2) {
        this.mapUpdateTimer = 0;
        this.updateMap();
      }
    }
  };

  api.playerCharacters = P;

  api.addPlayerCharacters = function (scene) {
    return P.addPlayerCharacters(scene);
  };

  api.updatePlayerCharacters = function (delta, camera) {
    return P.updatePlayerCharacters(delta, camera);
  };

  api.showPlayerSelection = function () {
    return P.showSelection();
  };

  console.log("Little World PlayerCharacters V14 ready ❤️");
})();
