
/* =========================================================
   LITTLE WORLD ❤️
   CameraControls.js V5 FIXED
   Three.js r128 Compatible
   Smooth Mobile + PC Camera Controls
   ========================================================= */

(function () {
  "use strict";

  const api = window.LittleWorld = window.LittleWorld || {};

  const CameraControls = {
    version: 5,
    enabled: false,
    initialized: false,

    player: null,
    camera: null,
    element: null,

    pointerId: null,
    lastX: 0,
    lastY: 0,

    yaw: 0,
    pitch: 0,

    sensitivity: 0.005,
    verticalSensitivity: 0.003,

    minPitch: -0.18,
    maxPitch: 0.35,

    dragging: false,
    originalUpdateCamera: null,
    pitchOrigin: null,
    pitchDirection: null,

    init(camera, element, player) {
      if (this.initialized) {
        this.destroy();
      }

      this.camera = camera || null;
      this.element = element || document.querySelector("canvas");
      this.player = player || api.playerCharacters || null;

      if (!this.camera || !this.element) {
        console.warn("CameraControls: camera ya canvas nahi mila.");
        return false;
      }

      this.enabled = true;
      this.initialized = true;

      this.bindEvents();
      this.connectPlayer();

      console.log("Little World CameraControls V5 ready ❤️");

      return true;
    },

    connectPlayer() {
      this.player = this.player || api.playerCharacters || null;

      if (!this.player) return;

      if (typeof this.player.cameraYaw !== "number") {
        this.player.cameraYaw = 0;
      }

      this.yaw = this.player.cameraYaw;

      if (
        typeof this.player.updateCamera === "function" &&
        !this.originalUpdateCamera
      ) {
        const self = this;
        this.originalUpdateCamera =
          this.player.updateCamera;

        this.player.updateCamera = function (delta) {
          self.player = this;

          self.yaw = Number(this.cameraYaw) || 0;

          self.originalUpdateCamera.call(this, delta);

          self.applyPitch();
        };
      }
    },

    bindEvents() {
      const el = this.element;

      el.style.touchAction = "none";

      this.onPointerDown =
        this.handlePointerDown.bind(this);

      this.onPointerMove =
        this.handlePointerMove.bind(this);

      this.onPointerUp =
        this.handlePointerUp.bind(this);

      el.addEventListener(
        "pointerdown",
        this.onPointerDown,
        { passive: false }
      );

      window.addEventListener(
        "pointermove",
        this.onPointerMove,
        { passive: false }
      );

      window.addEventListener(
        "pointerup",
        this.onPointerUp,
        { passive: false }
      );

      window.addEventListener(
        "pointercancel",
        this.onPointerUp,
        { passive: false }
      );

      this.onContextMenu = function (event) {
        event.preventDefault();
      };

      el.addEventListener(
        "contextmenu",
        this.onContextMenu
      );
    },

    isControlElement(target) {
      if (!target || !target.closest) return false;

      return !!target.closest(
        "button, input, textarea, select, " +
        "#lwStick, #lwKnob, #lwControls, " +
        "#lwSelect, .lw-control, .lw-joystick"
      );
    },

    handlePointerDown(event) {
      if (!this.enabled) return;

      if (event.pointerType === "mouse" &&
          event.button !== 0) {
        return;
      }

      if (this.isControlElement(event.target)) {
        return;
      }

      this.pointerId = event.pointerId;
      this.lastX = event.clientX;
      this.lastY = event.clientY;
      this.dragging = true;
    },

    handlePointerMove(event) {
      if (!this.enabled || !this.dragging) return;

      if (event.pointerId !== this.pointerId) return;

      const dx = event.clientX - this.lastX;
      const dy = event.clientY - this.lastY;

      this.lastX = event.clientX;
      this.lastY = event.clientY;

      if (!Number.isFinite(dx) ||
          !Number.isFinite(dy)) {
        return;
      }

      const horizontal = Math.max(
        -100,
        Math.min(100, dx)
      );

      const vertical = Math.max(
        -100,
        Math.min(100, dy)
      );

      this.yaw -= horizontal * this.sensitivity;

      this.pitch +=
        vertical * this.verticalSensitivity;

      this.pitch = Math.max(
        this.minPitch,
        Math.min(this.maxPitch, this.pitch)
      );

      this.yaw = this.normalizeAngle(this.yaw);

      this.applyYaw();
      this.applyPitch();
    },

    handlePointerUp(event) {
      if (
        this.pointerId !== null &&
        event.pointerId !== this.pointerId
      ) {
        return;
      }

      this.dragging = false;
      this.pointerId = null;
    },

    normalizeAngle(angle) {
      while (angle > Math.PI) {
        angle -= Math.PI * 2;
      }

      while (angle < -Math.PI) {
        angle += Math.PI * 2;
      }

      return angle;
    },

    applyYaw() {
      this.player =
        this.player || api.playerCharacters || null;

      if (!this.player) return;

      this.player.cameraYaw = this.yaw;
    },

    applyPitch() {
      if (!this.camera || !this.player) return;

      const selected = this.player.selected;

      if (!selected || !selected.object) return;

      const position = selected.object.position;

      const distance = 6.2;
      const baseHeight = 2.8;
      const targetHeight = 1.25;

      const verticalOffset =
        Math.sin(this.pitch) * distance;

      const lookHeight = position.y + targetHeight;
      const candidateY = position.y + baseHeight + verticalOffset;
      const origin = this.pitchOrigin || (this.pitchOrigin = new window.THREE.Vector3());
      const direction = this.pitchDirection || (this.pitchDirection = new window.THREE.Vector3());

      origin.set(position.x, lookHeight, position.z);
      direction.set(
        this.camera.position.x - origin.x,
        candidateY - origin.y,
        this.camera.position.z - origin.z
      );

      const desiredDistance = direction.length();
      if (desiredDistance > 0.001) {
        direction.normalize();
        let safeDistance = desiredDistance;

        if (typeof this.player.getCollisionHits === "function") {
          const hits = this.player.getCollisionHits(
            origin,
            direction,
            desiredDistance
          );
          if (hits.length) {
            safeDistance = Math.max(0.65, hits[0].distance - 0.32);
          }
        }

        const finalDistance = Math.min(desiredDistance, safeDistance);
        this.camera.position.set(
          origin.x + direction.x * finalDistance,
          origin.y + direction.y * finalDistance,
          origin.z + direction.z * finalDistance
        );
      }

      this.camera.lookAt(
        position.x,
        lookHeight,
        position.z
      );
    },

    setSensitivity(value) {
      const number = Number(value);

      if (!Number.isFinite(number)) return;

      this.sensitivity = Math.max(
        0.001,
        Math.min(0.012, number)
      );
    },

    setEnabled(value) {
      this.enabled = !!value;
      this.dragging = false;
      this.pointerId = null;
    },

    reset() {
      this.yaw = 0;
      this.pitch = 0;

      this.applyYaw();
      this.applyPitch();
    },

    destroy() {
      if (this.element) {
        this.element.removeEventListener(
          "pointerdown",
          this.onPointerDown
        );

        this.element.removeEventListener(
          "contextmenu",
          this.onContextMenu
        );
      }

      window.removeEventListener(
        "pointermove",
        this.onPointerMove
      );

      window.removeEventListener(
        "pointerup",
        this.onPointerUp
      );

      window.removeEventListener(
        "pointercancel",
        this.onPointerUp
      );

      if (
        this.player &&
        this.originalUpdateCamera
      ) {
        this.player.updateCamera =
          this.originalUpdateCamera;
      }

      this.originalUpdateCamera = null;
      this.dragging = false;
      this.pointerId = null;
      this.initialized = false;
      this.enabled = false;
    }
  };

  api.CameraControls = CameraControls;
  window.CameraControls = CameraControls;

  console.log(
    "Little World CameraControls V5 registered ❤️"
  );

})();
