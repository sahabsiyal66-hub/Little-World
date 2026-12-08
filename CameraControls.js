
/* LITTLE WORLD ❤️ GTA CAMERA CONTROLS V1 */
(function () {
  "use strict";

  const api = window.LittleWorld;
  const P = api && api.playerCharacters;

  if (!P) {
    console.error("PlayerCharacters.js pehle load karein.");
    return;
  }

  const originalBuildUI = P.buildUI;

  P.buildUI = function () {
    originalBuildUI.call(this);

    if (document.getElementById("lwLook")) return;

    const style = document.createElement("style");
    style.textContent = `
      #lwLook {
        position: fixed;
        z-index: 1;
        right: 0;
        top: 86px;
        bottom: 185px;
        width: 58vw;
        background: transparent;
        touch-action: none;
        pointer-events: auto;
        user-select: none;
      }

      #lwLookHint {
        position: absolute;
        right: 14px;
        top: 10px;
        padding: 7px 10px;
        border-radius: 8px;
        color: white;
        background: rgba(0,0,0,.45);
        font: bold 10px Arial;
        pointer-events: none;
      }

      #lwStick { z-index: 4; }
      .lwAction { z-index: 5; }
      #lwMapBox, #lwPlaceName, #lwHint { z-index: 3; }
    `;
    document.head.appendChild(style);

    const look = document.createElement("div");
    look.id = "lwLook";
    look.innerHTML =
      '<div id="lwLookHint">CAMERA SWIPE ↔</div>';

    document.getElementById("lwControls").appendChild(look);

    let activePointer = null;
    let lastX = 0;

    look.addEventListener("pointerdown", function (event) {
      if (activePointer !== null) return;

      activePointer = event.pointerId;
      lastX = event.clientX;

      look.setPointerCapture(event.pointerId);
      event.preventDefault();
    });

    look.addEventListener("pointermove", function (event) {
      if (activePointer !== event.pointerId) return;

      const dx = event.clientX - lastX;
      lastX = event.clientX;

      P.cameraYaw -= dx * 0.009;
      event.preventDefault();
    });

    function stopCamera(event) {
      if (activePointer === event.pointerId) {
        activePointer = null;
      }
    }

    look.addEventListener("pointerup", stopCamera);
    look.addEventListener("pointercancel", stopCamera);
    look.addEventListener("lostpointercapture", stopCamera);
  };

  P.updateCamera = function (dt) {
    if (!this.selected || !this.camera) return;

    const obj = this.selected.object;
    const p = obj.position;
    const yaw = this.cameraYaw || 0;
    const distance = 6.2;

    const desired = new window.THREE.Vector3(
      p.x - Math.sin(yaw) * distance,
      p.y + 2.8,
      p.z - Math.cos(yaw) * distance
    );

    if (dt >= 1 || !this.lastCameraPosition) {
      this.camera.position.copy(desired);
    } else {
      this.camera.position.lerp(
        desired,
        Math.min(1, dt * 7)
      );
    }

    this.lastCameraPosition = this.camera.position.clone();
    this.camera.lookAt(p.x, p.y + 1, p.z);
  };

  console.log("GTA camera controls ready.");
})();
    
