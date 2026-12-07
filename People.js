/* =========================================================
   LITTLE WORLD ❤️
   PEOPLE MODULE V9 - REAL FBX NPCs
   Three.js r128
   Uses the three Ara FBX models as ordinary pedestrians.
   ========================================================= */

(function () {
  "use strict";

  const THREE = window.THREE;
  if (!THREE) {
    console.error("People.js: Three.js load nahi hua.");
    return;
  }

  window.LittleWorld = window.LittleWorld || {};
  const api = window.LittleWorld;

  api.addPeople = addPeople;
  api.updatePeople = updatePeople;

  const FLOOR_Y = -0.205;
  const SIDEWALK_OFFSET = 8.2;
  const NPC_COUNT = 30;

  const MODEL_FILES = [
    "Athletic_man.fbx",
    "Athletic_man (1).fbx",
    "Athletic_man (2).fbx"
  ];

  const LIBRARY_URLS = [
    "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/curves/NURBSUtils.js",
    "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/curves/NURBSCurve.js",
    "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/curves/NURBSSurface.js",
    "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/FBXLoader.js",
    "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/utils/SkeletonUtils.js"
  ];

  let scene = null;
  let initialized = false;
  let loading = false;
  let ready = false;
  let loadError = null;

  const pedestrians = [];
  const mixers = [];
  const clock = new THREE.Clock();

  function createRoutes() {
    const routes = [];
    const blocks = [[-60, 0], [0, 60]];

    blocks.forEach(function (bx) {
      blocks.forEach(function (bz) {
        const left = bx[0] + SIDEWALK_OFFSET;
        const right = bx[1] - SIDEWALK_OFFSET;
        const top = bz[0] + SIDEWALK_OFFSET;
        const bottom = bz[1] - SIDEWALK_OFFSET;

        routes.push([
          { x: left, z: top },
          { x: right, z: top },
          { x: right, z: bottom },
          { x: left, z: bottom }
        ]);
      });
    });

    return routes;
  }

  const ROUTES = createRoutes();

  function loadScript(url) {
    return new Promise(function (resolve, reject) {
      const existing = Array.from(document.scripts).find(function (s) {
        return s.src === url;
      });

      if (existing && existing.dataset.loaded === "yes") {
        resolve();
        return;
      }

      const script = existing || document.createElement("script");

      function success() {
        script.dataset.loaded = "yes";
        resolve();
      }

      function failure() {
        reject(new Error("Library load nahi hui: " + url));
      }

      if (!existing) {
        script.src = url;
        script.async = false;
        document.head.appendChild(script);
      }

      script.addEventListener("load", success, { once: true });
      script.addEventListener("error", failure, { once: true });

      if (existing && window.THREE &&
          url.indexOf("SkeletonUtils") !== -1 &&
          THREE.SkeletonUtils) {
        resolve();
      }
    });
  }

  function loadLibraries() {
    return LIBRARY_URLS.reduce(function (chain, url) {
      return chain.then(function () {
        return loadScript(url);
      });
    }, Promise.resolve());
  }

  function loadFBX(file) {
    return new Promise(function (resolve, reject) {
      const loader = new THREE.FBXLoader();

      loader.load(
        encodeURI(file),
        function (object) {
          resolve(object);
        },
        undefined,
        function (error) {
          reject(new Error(
            file + " load nahi hui: " +
            (error && error.message ? error.message : error)
          ));
        }
      );
    });
  }

  function getWalkClip(clips) {
    if (!clips || !clips.length) return null;

    const walk = clips.find(function (clip) {
      return /walk|walking/i.test(clip.name || "");
    });

    const idle = clips.find(function (clip) {
      return /idle|stand/i.test(clip.name || "");
    });

    return walk || clips[0] || idle || null;
  }

  function prepareModel(source) {
    const model = THREE.SkeletonUtils
      ? THREE.SkeletonUtils.clone(source)
      : source.clone(true);

    model.traverse(function (object) {
      if (object.isMesh) {
        object.frustumCulled = false;
        object.castShadow = false;
        object.receiveShadow = false;

        if (object.material) {
          const mats = Array.isArray(object.material)
            ? object.material
            : [object.material];

          mats.forEach(function (material) {
            if (material) material.side = THREE.FrontSide;
          });
        }
      }
    });

    model.updateMatrixWorld(true);

    const bounds = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();

    bounds.getSize(size);
    bounds.getCenter(center);

    const originalHeight = Math.max(size.y, 0.001);
    const scale = 1.7 / originalHeight;

    model.scale.setScalar(scale);

    model.position.set(
      -center.x * scale,
      -bounds.min.y * scale,
      -center.z * scale
    );

    return model;
  }

  function makePedestrian(index, sources) {
    const route = ROUTES[index % ROUTES.length];
    const routeIndex = index % route.length;
    const start = route[routeIndex];

    const root = new THREE.Group();
    root.name = "RealPedestrian_" + index;
    root.position.set(start.x, FLOOR_Y, start.z);

    scene.add(root);

    const sourceIndex = index % sources.length;
    const source = sources[sourceIndex];

    const model = prepareModel(source.object);
    root.add(model);

    const mixer = new THREE.AnimationMixer(model);
    const clip = getWalkClip(source.animations);

    if (clip) {
      const action = mixer.clipAction(clip);
      action.play();
    }

    const agent = {
      root: root,
      model: model,
      mixer: mixer,
      route: route,
      routeIndex: routeIndex,
      routeDirection: index % 2 === 0 ? 1 : -1,
      speed: 0.72 + (index % 5) * 0.10,
      pause: 0,
      phase: index * 0.71,
      sourceIndex: sourceIndex
    };

    pedestrians.push(agent);
    mixers.push(mixer);
  }

  function nextWaypoint(agent) {
    agent.routeIndex += agent.routeDirection;

    if (agent.routeIndex >= agent.route.length) {
      agent.routeIndex = 0;
    }

    if (agent.routeIndex < 0) {
      agent.routeIndex = agent.route.length - 1;
    }
  }

  function updatePedestrian(agent, delta, time) {
    if (agent.pause > 0) {
      agent.pause -= delta;
      return;
    }

    const target = agent.route[agent.routeIndex];
    if (!target) return;

    const dx = target.x - agent.root.position.x;
    const dz = target.z - agent.root.position.z;
    const distance = Math.hypot(dx, dz);

    if (distance < 0.55) {
      nextWaypoint(agent);

      if (agent.root.userData.index % 8 === 0) {
        agent.pause = 1.0;
      }

      return;
    }

    const step = Math.min(distance, agent.speed * delta);
    const moveX = dx / distance;
    const moveZ = dz / distance;

    agent.root.position.x += moveX * step;
    agent.root.position.z += moveZ * step;

    agent.root.rotation.y = Math.atan2(moveX, moveZ);
  }

  function addPeople(worldScene) {
    if (initialized || loading) return;

    if (!worldScene || !worldScene.isScene) {
      throw new Error("People.js: Invalid Three.js scene.");
    }

    scene = worldScene;
    loading = true;

    loadLibraries()
      .then(function () {
        if (!THREE.FBXLoader) {
          throw new Error("FBXLoader available nahi hua.");
        }

        return Promise.all(MODEL_FILES.map(loadFBX));
      })
      .then(function (objects) {
        const sources = objects.map(function (object) {
          return {
            object: object,
            animations: object.animations || []
          };
        });

        for (let i = 0; i < NPC_COUNT; i++) {
          makePedestrian(i, sources);
          pedestrians[pedestrians.length - 1].root.userData.index = i;
        }

        ready = true;
        initialized = true;
        loading = false;

        console.log(
          "People V9: real FBX pedestrians ready ❤️",
          pedestrians.length
        );
      })
      .catch(function (error) {
        loading = false;
        loadError = error;

        console.error("People V9 FBX error:", error);

        console.error(
          "Check FBX filenames, GitHub file paths, internet, and FBX textures."
        );
      });

    return true;
  }

  function updatePeople(delta) {
    if (!ready) return;

    const dt = Math.min(delta || 0.016, 0.05);
    const time = clock.getElapsedTime();

    pedestrians.forEach(function (agent) {
      updatePedestrian(agent, dt, time);

      if (agent.mixer) {
        agent.mixer.update(dt);
      }
    });
  }

  api.getPeopleStatus = function () {
    return {
      loading: loading,
      ready: ready,
      count: pedestrians.length,
      error: loadError
        ? (loadError.message || String(loadError))
        : null
    };
  };

  console.log("People.js V9 registered successfully ❤️");
})();
