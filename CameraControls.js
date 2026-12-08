
/* LITTLE WORLD ❤️ GTA CAMERA + VISIBLE TOUCH CONTROLS V2 */
(function () {
  "use strict";

  const api = window.LittleWorld;
  const P = api && api.playerCharacters;

  if (!P) {
    console.error("PlayerCharacters.js load nahi hui.");
    return;
  }

  const originalBuildUI = P.buildUI;

  P.buildUI = function () {
    originalBuildUI.call(this);

    const controls = document.getElementById("lwControls");
    if (!controls || document.getElementById("lwLook")) return;

    const style = document.createElement("style");
    style.textContent = `
      #lwControls {
        position: fixed !important;
        z-index: 9999 !important;
        inset: 0 !important;
        pointer-events: none !important;
      }

      #lwLook {
        position: fixed;
        z-index: 1;
        right: 0;
        top: 78px;
        bottom: 174px;
        width: 56vw;
        background: transparent;
        touch-action: none;
        pointer-events: auto;
        user-select: none;
      }

      #lwLookHint {
        position: absolute;
        right: 12px;
        top: 8px;
        padding: 7px 10px;
        border-radius: 10px;
        color: white;
        background: rgba(0,0,0,.55);
        font: bold 10px Arial;
        pointer-events: none;
      }

      #lwStick {
        z-index: 20 !important;
        left: 20px !important;
        bottom: 18px !important;
        width: 122px !important;
        height: 122px !important;
        background: rgba(12,25,35,.65) !important;
        border: 3px solid white !important;
        box-shadow: 0 2px 12px rgba(0,0,0,.5);
      }

      #lwKnob {
        background: rgba(230,189,101,.96) !important;
        border: 2px solid white !important;
      }

      .lwAction {
        z-index: 22 !important;
        width: 66px !important;
        height: 66px !important;
        border: 2px solid #ffe09a !important;
        background: rgba(8,22,32,.94) !important;
        color: white !important;
        font-size: 12px !important;
        font-weight: 900 !important;
        box-shadow: 0 2px 12px rgba(0,0,0,.5);
      }

      #lwSprint {
        bottom: 18px !important;
        right: 94px !important;
      }

      #lwJump {
        bottom: 94px !important;
        right: 18px !important;
      }

      #lwSwitch {
        z-index: 24 !important;
        top: 14px !important;
        right: 14px !important;
        padding: 10px 12px !important;
        border-radius: 10px !important;
        width: auto !important;
        height: auto !important;
      }

      #lwMapBox, #lwPlaceName, #lwHint {
        z-index: 15 !important;
      }

      @media (max-height: 420px) {
        #lwStick {
          width: 108px !important;
          height: 108px !important;
          bottom: 12px !important;
        }

        #lwKnob {
          left: 29px !important;
          top: 29px !important;
        }

        #lwSprint {
          bottom: 12px !important;
          right: 88px !important;
        }

        #lwJump {
          bottom: 88px !important;
          right: 12px !important;
        }

        #lwLook {
          top: 64px;
          bottom: 158px;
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

    look.addEventListener("pointerdown", function (event) {
      if (activePointer !== null) return;

      activePointer = event.pointerId;
      lastX = event.clientX;

      if (look.setPointerCapture) {
        look.setPointerCapture(event.pointerId);
      }

      event.preventDefault();
    });

    look.addEventListener("pointermove", function (event) {
      if (activePointer !== event.pointerId) return;

      const dx = event.clientX - lastX;
      lastX = event.clientX;

      P.cameraYaw = (P.cameraYaw || 0) - dx * 0.008;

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

    // Camera player ke peeche rahega.
    const desired = new window.THREE.Vector3(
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

    this.lastCameraPosition = this.camera.position.clone();
    this.camera.lookAt(p.x, p.y + 1, p.z);
  };

  console.log("Little World GTA camera controls V2 ready ❤️");
})();
                          
