/* LITTLE WORLD ❤️ PLAYER CHARACTERS V25 FIXED
   Male: Athletic_man (4).fbx
   Female: Athletic_man (3).fbx
   Three.js r128 + FBXLoader
*/
(function () {
  "use strict";

  const T = window.THREE;
  const api = window.LittleWorld = window.LittleWorld || {};

  if (!T) {
    console.error("Three.js load nahi hua.");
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
    walkTime: 0,
    uiBuilt: false,
    mapCanvas: null,
    mapContext: null,
    locationLabel: null,
    mapUpdateTimer: 0,

    places: [
      {name:"SIYAL HOUSE",x:30,z:30},
      {name:"GRAND CITY MALL",x:-90,z:30},
      {name:"CITY HOSPITAL",x:90,z:-90},
      {name:"CITY SCHOOL",x:-150,z:-90},
      {name:"FUEL STATION",x:150,z:90},
      {name:"D.J DRY FRUITS & NIMKO",x:-30,z:90},
      {name:"CITY PHARMACY",x:90,z:30},
      {name:"LITTLE CAFE",x:-30,z:-30},
      {name:"FASHION HOUSE",x:150,z:-30},
      {name:"TECH WORLD",x:-150,z:30}
    ],

    models: [
      {
        name:"male",
        url:"./Athletic_man%20(4).fbx",
        height:1.72,
        x:0
      },
      {
        name:"female",
        url:"./Athletic_man%20(3).fbx",
        height:1.62,
        x:0
      }
    ],

        loadModel(model) {
      return new Promise((resolve, reject) => {
        if (!T.FBXLoader) {
          reject(new Error(
            "FBXLoader load nahi hua. index.html mein FBXLoader.js check karein."
          ));
          return;
        }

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
              animations: object.animations || []
            });
          },
          undefined,
          error => {
            console.error("FBX error:", model.url, error);

            const detail = error && error.message
              ? error.message
              : String(error || "Unknown FBX loading error");

            reject(new Error(
              model.name.toUpperCase() +
              " model load nahi hua: " +
              model.url +
              " | Details: " + detail
            ));
          }
        );
      });
    },

        const loader = new T.FBXLoader();

        loader.load(
          model.url,
          object => {
            if (!object || !object.isObject3D) {
              reject(new Error(model.name + " FBX model empty hai."));
              return;
            }

            loadModel(model) {
  return new Promise((resolve, reject) => {

    if (!T.FBXLoader) {
      reject(new Error(
        "FBXLoader load nahi hua. index.html mein FBXLoader.js check karein."
      ));
      return;
    }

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
          animations: object.animations || []
        });
      },

      undefined,

      error => {
        console.error("FBX error:", model.url, error);

        const detail =
          error && error.message
            ? error.message
            : String(error || "Unknown FBX loading error");

        console.error("FBX ERROR DETAILS:", detail);

        reject(new Error(
          model.name.toUpperCase() +
          " model load nahi hua: " +
          model.url +
          " | Details: " +
          detail
        ));
      }
    );
  });
},

    prepare(root,model) {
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

          materials.forEach(material => {
            if (material) {
              material.side = T.FrontSide;
              material.needsUpdate = true;
            }
          });
        }
      });

      if (!meshCount) {
        throw new Error(model.name + " model mein mesh nahi mila.");
      }

      root.rotation.set(0,0,0);
      root.updateMatrixWorld(true);

      let bounds = new T.Box3().setFromObject(root);
      const size = new T.Vector3();
      const center = new T.Vector3();

      bounds.getSize(size);

      if (!isFinite(size.y) || size.y < 0.1) {
        throw new Error(model.name + " model ki height invalid hai.");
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

    setupAnimations(root,clips) {
      const rig = {
        mixer:null,
        actions:{},
        activeAction:null,
        procedural:true
      };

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

      if (!walk && !run && !idle) return rig;

      rig.mixer = new T.AnimationMixer(root);
      rig.procedural = false;

      if (walk) rig.actions.walk = rig.mixer.clipAction(walk);
      if (run) rig.actions.run = rig.mixer.clipAction(run);
      if (idle) rig.actions.idle = rig.mixer.clipAction(idle);

      const first =
        rig.actions.idle ||
        rig.actions.walk ||
        rig.actions.run;

      if (first) {
        first.play();
        rig.activeAction = first;
      }

      return rig;
    },

    changeAnimation(character,type) {
      if (!character || !character.rig || character.rig.procedural) {
        return;
      }

      const rig = character.rig;
      let next = rig.actions[type];

      if (!next && type === "run") {
        next = rig.actions.walk;
      }

      if (!next && type === "idle") {
        next = rig.actions.idle || rig.actions.walk;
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

    async loadOne(model) {
      const loaded = await this.loadModel(model);
      const root = this.prepare(loaded.root,model);

      root.position.x += model.x;
      root.position.z = 0;

      root.visible = false;

      const groundY = root.position.y;
      const rig = this.setupAnimations(root,loaded.animations);

      this.scene.add(root);

      if (rig.mixer) {
        this.mixers.push(rig.mixer);
      }

      this.characters.push({
        name:model.name,
        object:root,
        rig:rig,
        groundY:groundY
      });
    },

    addPlayerCharacters(scene,camera) {
      if (!scene || !scene.isScene) return false;

      if (this.scene === scene && (this.loading || this.ready)) {
        this.camera = camera || this.camera;
        return true;
      }

      this.scene = scene;
      this.camera = camera || this.camera;
      this.loading = true;
      this.ready = false;
      this.error = null;
      this.characters = [];
      this.mixers = [];

      if (!T.FBXLoader) {
        this.loading = false;
        this.error =
          "FBXLoader load nahi hua. index.html scripts check karein.";

        console.error(this.error);

        window.dispatchEvent(
          new CustomEvent("lw-players-error",{
            detail:this.error
          })
        );

        return true;
      }

      Promise.allSettled(
        this.models.map(model => this.loadOne(model))
      )
      .then(results => {
        const failures = results
          .map((result,index) =>
            result.status === "rejected"
              ? this.models[index].name.toUpperCase() + ": " +
                (result.reason.message || String(result.reason))
              : null
          )
          .filter(Boolean);

        if (failures.length || this.characters.length !== 2) {
          throw new Error(
            failures.join(" || ") || "Dono models load nahi hue."
          );
        }

        this.ready = true;
        this.loading = false;

        this.buildUI();

        window.dispatchEvent(
          new CustomEvent("lw-players-ready")
        );

        console.log("Little World PlayerCharacters V25 ready ❤️");
      })
      .catch(error => {
        this.error = error.message || String(error);
        this.loading = false;
        this.ready = false;

        console.error("Player loading error:",error);

        window.dispatchEvent(
          new CustomEvent("lw-players-error",{
            detail:this.error
          })
        );
      });

      return true;
    },

    buildUI() {
      if (this.uiBuilt || !document.body) return;

      this.uiBuilt = true;

      const style = document.createElement("style");

      style.textContent = `
        #lwSelect{
          position:fixed;
          z-index:100001;
          left:50%;
          top:50%;
          transform:translate(-50%,-50%);
          display:none;
          gap:12px;
          padding:18px;
          background:rgba(8,20,29,.95);
          border:1px solid #d9b86c;
          border-radius:16px;
          color:white;
          text-align:center;
          font:bold 15px Arial;
          min-width:260px;
        }

        #lwSelect button{
          border:0;
          border-radius:10px;
          padding:13px 18px;
          background:#e6bd65;
          color:#14202a;
          font-weight:bold;
          font-size:16px;
        }

        #lwControls{
          position:fixed;
          z-index:90;
          inset:0;
          display:none;
          pointer-events:none;
          font-family:Arial;
        }

        #lwStick{
          position:absolute;
          left:22px;
          bottom:22px;
          width:116px;
          height:116px;
          border-radius:50%;
          background:rgba(255,255,255,.16);
          border:2px solid rgba(255,255,255,.55);
          pointer-events:auto;
          touch-action:none;
        }

        #lwKnob{
          position:absolute;
          left:33px;
          top:33px;
          width:46px;
          height:46px;
          border-radius:50%;
          background:rgba(230,189,101,.9);
          border:2px solid white;
          pointer-events:none;
        }

        .lwAction{
          position:absolute;
          right:22px;
          border-radius:50%;
          width:62px;
          height:62px;
          background:rgba(15,30,40,.82);
          color:white;
          border:2px solid #e6bd65;
          font-weight:bold;
          pointer-events:auto;
          touch-action:none;
        }

        #lwSprint{
          bottom:28px;
          right:96px;
        }

        #lwJump{
          bottom:105px;
          right:24px;
        }

        #lwSwitch{
          top:18px;
          right:18px;
          border-radius:12px;
          width:auto;
          height:auto;
          padding:10px 13px;
          pointer-events:auto;
        }

        #lwHint{
          position:absolute;
          top:20px;
          left:50%;
          transform:translateX(-50%);
          color:white;
          background:rgba(0,0,0,.6);
          padding:8px 12px;
          border-radius:9px;
          font-size:12px;
          white-space:nowrap;
        }

        #lwMapBox{
          position:absolute;
          top:15px;
          left:15px;
          width:150px;
          height:150px;
          border:2px solid #e6bd65;
          border-radius:12px;
          overflow:hidden;
          background:rgba(5,15,20,.85);
          pointer-events:none;
        }

        #lwMapTitle{
          position:absolute;
          top:3px;
          left:0;
          right:0;
          color:white;
          font:bold 10px Arial;
          text-align:center;
          z-index:2;
        }

        #lwMap{
          width:100%;
          height:100%;
          display:block;
        }

        #lwPlaceName{
          position:absolute;
          top:175px;
          left:15px;
          max-width:190px;
          padding:7px 9px;
          border-radius:7px;
          color:white;
          background:rgba(0,0,0,.7);
          font:bold 11px Arial;
          pointer-events:none;
        }

        @media(max-width:600px){
          #lwMapBox{
            width:112px;
            height:112px;
            top:8px;
            left:8px;
          }

          #lwPlaceName{
            top:126px;
            left:8px;
            max-width:145px;
            font-size:10px;
          }

          #lwHint{
            top:8px;
            font-size:10px;
            max-width:48vw;
            white-space:normal;
            text-align:center;
          }

          #lwStick{
            width:100px;
            height:100px;
            left:14px;
            bottom:14px;
          }

          #lwKnob{
            left:27px;
            top:27px;
            width:42px;
            height:42px;
          }

          .lwAction{
            width:55px;
            height:55px;
            font-size:11px;
          }

          #lwSprint{
            bottom:18px;
            right:80px;
          }

          #lwJump{
            bottom:82px;
            right:14px;
          }

          #lwSwitch{
            top:8px;
            right:8px;
          }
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

        <div id="lwStick">
          <div id="lwKnob"></div>
        </div>

        <button class="lwAction" id="lwSprint">RUN</button>
        <button class="lwAction" id="lwJump">JUMP</button>
        <button class="lwAction" id="lwSwitch">CHANGE</button>
      `;

      document.body.appendChild(controls);

      this.mapCanvas = document.getElementById("lwMap");
      this.mapContext = this.mapCanvas.getContext("2d");
      this.locationLabel = document.getElementById("lwPlaceName");

      document.getElementById("lwMale").onclick = () => {
        this.select("male");
      };

      document.getElementById("lwFemale").onclick = () => {
        this.select("female");
      };

      document.getElementById("lwSwitch").onclick = () => {
        this.showSelection();
      };

      this.bindJoystick();

      this.bindHoldButton("lwSprint",value => {
        this.sprint = value;
      });

      document.getElementById("lwJump")
        .addEventListener("pointerdown",e => {
          e.preventDefault();

          if (this.selected && this.onGround) {
            this.jumpVelocity = 4.8;
            this.onGround = false;
          }
        });

      this.showSelection();
    },

    showSelection() {
      if (!this.uiBuilt || !this.ready) return;

      document.getElementById("lwSelect").style.display = "grid";
      document.getElementById("lwControls").style.display = "none";

      this.moveX = 0;
      this.moveZ = 0;
      this.sprint = false;

      this.characters.forEach(character => {
        character.object.visible = false;
      });

      this.selected = null;
    },

    select(name) {
      const found = this.characters.find(c => c.name === name);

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
      this.walkTime = 0;
      this.cameraYaw = 0;

      document.getElementById("lwSelect").style.display = "none";
      document.getElementById("lwControls").style.display = "block";

      this.changeAnimation(found,"idle");
      this.updateCamera();
      this.updateMap();
    },

    bindHoldButton(id,callback) {
      const el = document.getElementById(id);

      const down = e => {
        e.preventDefault();
        callback(true);
      };

      const up = e => {
        e.preventDefault();
        callback(false);
      };

      el.addEventListener("pointerdown",down);
      el.addEventListener("pointerup",up);
      el.addEventListener("pointercancel",up);
      el.addEventListener("lostpointercapture",up);
    },

    bindJoystick() {
      const pad = document.getElementById("lwStick");
      const knob = document.getElementById("lwKnob");
      let active = false;

      function setPosition(e) {
        const rect = pad.getBoundingClientRect();

        let dx = e.clientX - (rect.left + rect.width / 2);
        let dy = e.clientY - (rect.top + rect.height / 2);

        const max = Math.min(rect.width,rect.height) * 0.36;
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

      pad.addEventListener("pointerdown",e => {
        e.preventDefault();
        active = true;

        if (pad.setPointerCapture) {
          pad.setPointerCapture(e.pointerId);
        }

        setPosition(e);
      });

      pad.addEventListener("pointermove",e => {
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

      pad.addEventListener("pointerup",end);
      pad.addEventListener("pointercancel",end);
      pad.addEventListener("lostpointercapture",end);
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

      this.camera.lookAt(
        p.x,
        p.y + 1.25,
        p.z
      );
    },

    updateMap() {
      if (!this.mapContext || !this.selected) return;

      const ctx = this.mapContext;
      const w = this.mapCanvas.width;
      const h = this.mapCanvas.height;
      const scale = 0.42;
      const p = this.selected.object.position;

      ctx.clearRect(0,0,w,h);
      ctx.fillStyle = "#172a25";
      ctx.fillRect(0,0,w,h);

      ctx.save();

      ctx.translate(
        w / 2 - p.x * scale,
        h / 2 - p.z * scale
      );

      ctx.strokeStyle = "#59636a";
      ctx.lineWidth = 9;

      for (let n = -300; n <= 300; n += 60) {
        ctx.beginPath();
        ctx.moveTo(n * scale,-300 * scale);
        ctx.lineTo(n * scale,300 * scale);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-300 * scale,n * scale);
        ctx.lineTo(300 * scale,n * scale);
        ctx.stroke();
      }

      this.places.forEach(place => {
        ctx.fillStyle = "#e6bd65";
        ctx.fillRect(
          place.x * scale - 4,
          place.z * scale - 4,
          8,
          8
        );
      });

      ctx.restore();

      ctx.save();
      ctx.translate(w / 2,h / 2);
      ctx.rotate(-this.cameraYaw);

      ctx.fillStyle = "#35d8ff";
      ctx.beginPath();
      ctx.moveTo(0,-12);
      ctx.lineTo(-8,9);
      ctx.lineTo(0,5);
      ctx.lineTo(8,9);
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
        this.locationLabel.textContent = nearest.name;
      } else if (this.locationLabel) {
        this.locationLabel.textContent = "City";
      }
    },

    update(dt) {
      if (!this.ready) return;

      dt = Math.min(Math.max(Number(dt) || 0.016, 0), 0.05);

      this.mixers.forEach(mixer => {
        mixer.update(dt);
      });

      const character = this.selected;
      if (!character || !character.object) return;

      const player = character.object;

      const moveX = Number(this.moveX) || 0;
      const moveZ = Number(this.moveZ) || 0;

      const moving = Math.hypot(moveX, moveZ) > 0.08;
      const running = !!this.sprint && moving;

      if (moving) {
        const speed = running ? 7 : 3.5;
        const forward = -moveZ;
        const side = moveX;
        const yaw = this.cameraYaw || 0;

        const sin = Math.sin(yaw);
        const cos = Math.cos(yaw);

        const dx = (side * cos + forward * sin) * speed * dt;
        const dz = (side * sin - forward * cos) * speed * dt;

        let blocked = false;

        if (typeof this.isMovementBlocked === "function") {
          blocked = this.isMovementBlocked(dx, dz);
        }

        if (!blocked) {
          player.position.x += dx;
          player.position.z += dz;

          if (Math.abs(dx) + Math.abs(dz) > 0.0001) {
            player.rotation.y = Math.atan2(dx, dz);
          }
        }
      }

      if (!this.onGround) {
        this.jumpVelocity -= 12 * dt;
        player.position.y += this.jumpVelocity * dt;

        if (player.position.y <= character.groundY) {
          player.position.y = character.groundY;
          this.jumpVelocity = 0;
          this.onGround = true;
        }
      }
      
      this.changeAnimation(character, running ? "run" : moving ? "walk" : "idle");
      this.updateCamera();

      this.mapUpdateTimer = (this.mapUpdateTimer || 0) + dt;

      if (this.mapUpdateTimer >= 0.3) {
        this.mapUpdateTimer = 0;
        this.updateMap();
      }
    },
    isMovementBlocked(dx, dz) {
      if (!this.scene || !this.selected || !this.selected.object) {
        return false;
      }

      const player = this.selected.object;
      const nextX = player.position.x + dx;
      const nextZ = player.position.z + dz;

      if (typeof this.collisionCheck === "function") {
        return !!this.collisionCheck(nextX, nextZ);
      }

      return false;
    }
  };

  api.playerCharacters = P;

  api.addPlayerCharacters = function(scene, camera) {
    return P.addPlayerCharacters(scene, camera);
  };

  api.showPlayerSelection = function() {
    P.showSelection();
  };

  window.PlayerCharacters = P;

  console.log("Little World PlayerCharacters V25 registered ❤️");
})();
