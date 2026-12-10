
/* LITTLE WORLD ❤️ CAMERA COLLISION FIX V3 */
(function () {
  "use strict";

  const api = window.LittleWorld;
  const P = api && api.playerCharacters;
  const T = window.THREE;

  if (!P || !T) {
    console.error("CameraControls: required system missing.");
    return;
  }

  const originalBuildUI = P.buildUI;

  P.buildUI = function () {
    originalBuildUI.call(this);

    const controls = document.getElementById("lwControls");
    if (!controls || document.getElementById("lwLook")) return;

    const style = document.createElement("style");

    style.textContent = `
      #lwLook {
        position:fixed;
        z-index:10;
        right:0;
        top:75px;
        bottom:165px;
        width:55vw;
        background:transparent;
        touch-action:none;
        pointer-events:auto;
        user-select:none;
      }

      #lwLookHint {
        position:absolute;
        right:12px;
        top:8px;
        padding:6px 9px;
        border-radius:8px;
        color:white;
        background:rgba(0,0,0,.45);
        font:10px Arial;
        pointer-events:none;
      }

      #lwStick { z-index:20 !important; }
      .lwAction { z-index:22 !important; }
      #lwMapBox, #lwPlaceName, #lwHint {
        z-index:15 !important;
      }

      @media (max-width:600px) {
        #lwLook {
          top:65px;
          bottom:145px;
        }
      }
    `;

    document.head.appendChild(style);

    const look = document.createElement("div");
    look.id = "lwLook";
    look.innerHTML =
      '<div id="lwLookHint">RIGHT SIDE DRAG = CAMERA</div>';

    controls.appendChild(look);

    let activePointer = null;
    let lastX = 0;

    look.addEventListener("pointerdown", function (e) {
      if (activePointer !== null) return;

      activePointer = e.pointerId;
      lastX = e.clientX;

      if (look.setPointerCapture) {
        look.setPointerCapture(e.pointerId);
      }

      e.preventDefault();
    });

    look.addEventListener("pointermove", function (e) {
      if (activePointer !== e.pointerId) return;

      const dx = e.clientX - lastX;
      lastX = e.clientX;

      P.cameraYaw = (P.cameraYaw || 0) - dx * 0.008;

      e.preventDefault();
    });

    function stopCamera(e) {
      if (activePointer === e.pointerId) {
        activePointer = null;
      }
    }

    look.addEventListener("pointerup", stopCamera);
    look.addEventListener("pointercancel", stopCamera);
    look.addEventListener("lostpointercapture", stopCamera);
  };

  const raycaster = new T.Raycaster();
  const direction = new T.Vector3();
  const target = new T.Vector3();
  const desired = new T.Vector3();

  function belongsToPlayer(object, player) {
    let current = object;

    while (current) {
      if (current === player) return true;
      current = current.parent;
    }

    return false;
  }

  P.updateCamera = function (dt) {
    if (!this.selected || !this.camera || !this.scene) return;

    const player = this.selected.object;
    const p = player.position;

    const yaw = this.cameraYaw || 0;
    const distance = 6.2;

    target.set(
      p.x,
      p.y + 1.15,
      p.z
    );

    desired.set(
      p.x - Math.sin(yaw) * distance,
      p.y + 2.8,
      p.z + Math.cos(yaw) * distance
    );

    direction.subVectors(desired, target);

    const fullDistance = direction.length();

    if (fullDistance > 0) {
      direction.normalize();

      raycaster.set(target, direction);
      raycaster.near = 0.15;
      raycaster.far = fullDistance;

      const hits = raycaster.intersectObjects(
        this.scene.children,
        true
      );

      let blocked = false;

      for (let i = 0; i < hits.length; i++) {
        const hit = hits[i];

        if (!hit.object.visible) continue;

        if (belongsToPlayer(hit.object, player)) {
          continue;
        }

        if (hit.distance < fullDistance) {
          const safeDistance = Math.max(
            0.35,
            hit.distance - 0.45
          );

          desired.copy(target).addScaledVector(
            direction,
            safeDistance
          );

          blocked = true;
          break;
        }
      }

      if (blocked) {
        this.camera.position.copy(desired);
      } else if (!this.lastCameraPosition) {
        this.camera.position.copy(desired);
      } else {
        const smooth = Math.min(
          1,
          Math.max(0, dt || 0) * 9
        );

        this.camera.position.lerp(desired, smooth);
      }
    }

    this.camera.lookAt(
      p.x,
      p.y + 1,
      p.z
    );

    this.lastCameraPosition =
      this.camera.position.clone();
  };

  if (P.camera) {
    P.camera.near = 0.1;
    P.camera.updateProjectionMatrix();
  }

  console.log("Little World camera collision V3 ready ❤️");

})();
