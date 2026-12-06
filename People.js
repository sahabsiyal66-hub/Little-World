
/* =========================================================
   LITTLE WORLD ❤️
   PEOPLE MODULE V8 - COMPLETE
   Three.js r128
   Sidewalk pedestrian routes
   Natural body parts and walking animation
   ========================================================= */

(function () {
  "use strict";

  const THREE = window.THREE;

  if (!THREE) {
    console.error("People.js ERROR: Three.js load nahi hua.");
    return;
  }

  // Register module immediately.
  window.LittleWorld = window.LittleWorld || {};

  const api = window.LittleWorld;

  api.addPeople = addPeople;
  api.updatePeople = updatePeople;

  // Actual sidewalk top height from Roads.js.
  const FLOOR_Y = -0.205;

  const PEOPLE_COUNT = 100;
  const SIDEWALK_OFFSET = 8.2;

  const parts = [];
  const agents = [];

  let scene = null;
  let initialized = false;

  const dummy = new THREE.Object3D();

  // ---------------------------------------------------------
  // GEOMETRIES
  // ---------------------------------------------------------

  const geo = {
    torso: new THREE.CylinderGeometry(0.19, 0.15, 0.58, 12),
    pelvis: new THREE.SphereGeometry(0.16, 12, 10),
    neck: new THREE.CylinderGeometry(0.055, 0.065, 0.13, 10),

    head: new THREE.SphereGeometry(0.115, 16, 12),
    hair: new THREE.SphereGeometry(0.12, 14, 10),

    eye: new THREE.SphereGeometry(0.012, 8, 6),
    brow: new THREE.BoxGeometry(0.035, 0.008, 0.012),

    shoulder: new THREE.SphereGeometry(0.075, 10, 8),

    arm: new THREE.CylinderGeometry(0.045, 0.035, 0.48, 10),
    hand: new THREE.SphereGeometry(0.045, 10, 8),

    leg: new THREE.CylinderGeometry(0.065, 0.045, 0.76, 10),
    shoe: new THREE.BoxGeometry(0.14, 0.08, 0.26),

    pony: new THREE.CylinderGeometry(0.025, 0.035, 0.20, 8)
  };

  // Move limb geometry so its pivot stays at the shoulder/hip.
  geo.arm.translate(0, -0.24, 0);
  geo.leg.translate(0, -0.38, 0);

  // ---------------------------------------------------------
  // MATERIALS
  // ---------------------------------------------------------

  function mat(color, roughness) {
    return new THREE.MeshStandardMaterial({
      color: color,
      roughness: roughness === undefined ? 0.85 : roughness,
      metalness: 0
    });
  }

  const materials = {
    skin: [
      mat(0xc58c68),
      mat(0xe0ad86),
      mat(0x9c674b),
      mat(0xd49b76)
    ],

    hair: [
      mat(0x211811),
      mat(0x38251c),
      mat(0x514033),
      mat(0x171717)
    ],

    shirts: [
      mat(0x2462a2),
      mat(0x9c443b),
      mat(0x387653),
      mat(0xb38a36),
      mat(0x554b86),
      mat(0xdddddd),
      mat(0x333b46),
      mat(0x9b527d)
    ],

    pants: [
      mat(0x263b59),
      mat(0x303030),
      mat(0x514b43),
      mat(0x243c36),
      mat(0x77716a)
    ],

    shoes: [
      mat(0x292929),
      mat(0xeeeeee),
      mat(0x68452f),
      mat(0x343e4c)
    ],

    eyes: mat(0x17120f),
    brows: mat(0x30231b)
  };

  // ---------------------------------------------------------
  // SIDEWALK ROUTES
  // ---------------------------------------------------------

  function createSidewalkRoutes() {
    const routes = [];

    const blocks = [
      [-60, 0],
      [0, 60]
    ];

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

  const SIDEWALK_ROUTES = createSidewalkRoutes();

  // ---------------------------------------------------------
  // INSTANCED MESH CREATION
  // ---------------------------------------------------------

  function createPart(name, geometry, material) {
    const mesh = new THREE.InstancedMesh(
      geometry,
      material,
      PEOPLE_COUNT
    );

    mesh.name = "People_" + name;
    mesh.count = PEOPLE_COUNT;
    mesh.frustumCulled = false;

    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    scene.add(mesh);
    parts.push(mesh);

    return mesh;
  }

  function makeNode(parent, x, y, z) {
    const node = new THREE.Object3D();

    node.position.set(x, y, z);
    parent.add(node);

    return node;
  }

  // ---------------------------------------------------------
  // PEDESTRIAN MESHES
  // ---------------------------------------------------------

  function createMeshes() {
    const definitions = [
      ["torso", geo.torso],
      ["pelvis", geo.pelvis],
      ["neck", geo.neck],
      ["head", geo.head],
      ["hair", geo.hair],

      ["leftEye", geo.eye, materials.eyes],
      ["rightEye", geo.eye, materials.eyes],

      ["leftBrow", geo.brow, materials.brows],
      ["rightBrow", geo.brow, materials.brows],

      ["leftShoulder", geo.shoulder],
      ["rightShoulder", geo.shoulder],

      ["leftArm", geo.arm],
      ["rightArm", geo.arm],

      ["leftHand", geo.hand],
      ["rightHand", geo.hand],

      ["leftLeg", geo.leg],
      ["rightLeg", geo.leg],

      ["leftShoe", geo.shoe],
      ["rightShoe", geo.shoe],

      ["pony", geo.pony]
    ];

    const meshes = {};

    definitions.forEach(function (definition) {
      const name = definition[0];
      const geometry = definition[1];

      const material =
        definition[2] || mat(0xffffff);

      meshes[name] = createPart(
        name,
        geometry,
        material
      );
    });

    return meshes;
  }

  // ---------------------------------------------------------
  // CREATE ONE PEDESTRIAN
  // ---------------------------------------------------------

  function makeAgent(i, meshes) {
    const female = i % 2 === 1;

    const skin =
      materials.skin[i % materials.skin.length];

    const hair =
      materials.hair[i % materials.hair.length];

    const shirt =
      materials.shirts[i % materials.shirts.length];

    const pants =
      materials.pants[i % materials.pants.length];

    const shoes =
      materials.shoes[i % materials.shoes.length];

    const route =
      SIDEWALK_ROUTES[i % SIDEWALK_ROUTES.length];

    const root = new THREE.Object3D();

    const routeIndex = i % route.length;
    const start = route[routeIndex];

    root.position.set(
      start.x,
      FLOOR_Y,
      start.z
    );

    scene.add(root);

    const body = makeNode(root, 0, 0, 0);

    // Body
    const torso = makeNode(body, 0, 1.13, 0);
    const pelvis = makeNode(body, 0, 0.79, 0);
    pelvis.scale.set(1.15, 0.85, 0.9);

    const neck = makeNode(body, 0, 1.48, 0);
    const head = makeNode(body, 0, 1.63, 0);

    const hairNode = makeNode(
      head,
      0,
      0.045,
      -0.018
    );

    // Arms and shoulders
    const leftShoulder = makeNode(
      body,
      -0.205,
      1.37,
      0
    );

    const rightShoulder = makeNode(
      body,
      0.205,
      1.37,
      0
    );

    const leftArm = makeNode(
      leftShoulder,
      0,
      0,
      0
    );

    const rightArm = makeNode(
      rightShoulder,
      0,
      0,
      0
    );

    const leftHand = makeNode(
      leftArm,
      0,
      -0.49,
      0
    );

    const rightHand = makeNode(
      rightArm,
      0,
      -0.49,
      0
    );

    // Legs and shoes
    const leftLeg = makeNode(
      body,
      -0.085,
      0.80,
      0
    );

    const rightLeg = makeNode(
      body,
      0.085,
      0.80,
      0
    );

    const leftShoe = makeNode(
      leftLeg,
      0,
      -0.755,
      0.055
    );

    const rightShoe = makeNode(
      rightLeg,
      0,
      -0.755,
      0.055
    );

    // Face
    const leftEye = makeNode(
      head,
      -0.045,
      0.005,
      0.105
    );

    const rightEye = makeNode(
      head,
      0.045,
      0.005,
      0.105
    );

    const leftBrow = makeNode(
      head,
      -0.045,
      0.029,
      0.105
    );

    const rightBrow = makeNode(
      head,
      0.045,
      0.029,
      0.105
    );

    const pony = makeNode(
      head,
      0,
      -0.025,
      -0.105
    );

    const nodes = {
      torso: torso,
      pelvis: pelvis,
      neck: neck,
      head: head,
      hair: hairNode,

      leftEye: leftEye,
      rightEye: rightEye,

      leftBrow: leftBrow,
      rightBrow: rightBrow,

      leftShoulder: leftShoulder,
      rightShoulder: rightShoulder,

      leftArm: leftArm,
      rightArm: rightArm,

      leftHand: leftHand,
      rightHand: rightHand,

      leftLeg: leftLeg,
      rightLeg: rightLeg,

      leftShoe: leftShoe,
      rightShoe: rightShoe,

      pony: pony
    };

    const colorMeshes = {
      torso: shirt,
      pelvis: pants,
      neck: skin,
      head: skin,
      hair: hair,

      leftShoulder: shirt,
      rightShoulder: shirt,

      leftArm: shirt,
      rightArm: shirt,

      leftHand: skin,
      rightHand: skin,

      leftLeg: pants,
      rightLeg: pants,

      leftShoe: shoes,
      rightShoe: shoes,

      pony: hair
    };

    const agent = {
      root: root,
      body: body,
      nodes: nodes,
      meshes: meshes,

      index: i,
      female: female,

      colorMeshes: colorMeshes,

      route: route,
      routeIndex: routeIndex,
      routeDirection: i % 2 === 0 ? 1 : -1,

      speed: 0.65 + (i % 5) * 0.12,

      hunger: (i * 17) % 100,
      energy: 45 + (i * 13) % 55,
      social: (i * 11) % 100,

      mode: "walk",
      pause: 0,

      phase: i * 0.7
    };

    // Apply instance colors.
    Object.keys(colorMeshes).forEach(function (key) {
      meshes[key].setColorAt(
        i,
        colorMeshes[key].color
      );
    });

    const faceColor = new THREE.Color(0xffffff);

    [
      "leftEye",
      "rightEye",
      "leftBrow",
      "rightBrow"
    ].forEach(function (key) {
      meshes[key].setColorAt(i, faceColor);
    });

    // Hide ponytail for male pedestrians.
    if (!female) {
      nodes.pony.scale.set(
        0.001,
        0.001,
        0.001
      );
    }

    root.updateMatrixWorld(true);

    agents.push(agent);
  }

  // ---------------------------------------------------------
  // CREATE ALL PEDESTRIANS
  // ---------------------------------------------------------

  function makeAgents() {
    const meshes = createMeshes();

    for (let i = 0; i < PEOPLE_COUNT; i++) {
      makeAgent(i, meshes);
    }

    Object.values(meshes).forEach(function (mesh) {
      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }

      mesh.material.needsUpdate = true;
    });
  }

  // ---------------------------------------------------------
  // ROUTE MOVEMENT
  // ---------------------------------------------------------

  function getNextWaypoint(agent) {
    const count = agent.route.length;

    agent.routeIndex += agent.routeDirection;

    if (agent.routeIndex >= count) {
      agent.routeIndex = 0;
    }

    if (agent.routeIndex < 0) {
      agent.routeIndex = count - 1;
    }

    return agent.route[agent.routeIndex];
  }

  function updateRouteMovement(agent, delta) {
    if (agent.pause > 0) {
      agent.pause -= delta;
      agent.mode = "talk";
      return;
    }

    agent.mode = "walk";

    const target = agent.route[agent.routeIndex];

    if (!target) return;

    const dx = target.x - agent.root.position.x;
    const dz = target.z - agent.root.position.z;

    const distance = Math.hypot(dx, dz);

    if (distance < 0.6) {
      getNextWaypoint(agent);

      // Small natural pauses at some corners.
      if (agent.index % 9 === 0) {
        agent.pause = 1.1;
        agent.mode = "idle";
      }

      return;
    }

    const step = Math.min(
      distance,
      agent.speed * delta
    );

    const moveX = dx / distance;
    const moveZ = dz / distance;

    agent.root.position.x += moveX * step;
    agent.root.position.z += moveZ * step;

    // Face the direction of travel.
    agent.root.rotation.y = Math.atan2(
      moveX,
      moveZ
    );
  }

  // ---------------------------------------------------------
  // PEDESTRIAN AI
  // ---------------------------------------------------------

  function updateAI(agent, delta) {
    agent.hunger = Math.min(
      100,
      agent.hunger + delta * 0.55
    );

    agent.energy = Math.max(
      0,
      agent.energy - delta * 0.18
    );

    agent.social = Math.min(
      100,
      agent.social + delta * 0.12
    );

    updateRouteMovement(agent, delta);
  }

  // ---------------------------------------------------------
  // NATURAL WALKING ANIMATION
  // ---------------------------------------------------------

  function updatePose(agent, time) {
    const n = agent.nodes;

    const walking =
      agent.pause <= 0 &&
      agent.mode === "walk";

    const swing = walking
      ? Math.sin(
          time * 7 + agent.phase
        ) * 0.48
      : 0;

    // Opposite arm and leg movement.
    n.leftArm.rotation.x = -swing;
    n.rightArm.rotation.x = swing;

    n.leftLeg.rotation.x = swing;
    n.rightLeg.rotation.x = -swing;

    // Arms slightly outward from torso.
    // Corrected rotation signs requested by user.
    n.leftArm.rotation.z = 0.055;
    n.rightArm.rotation.z = -0.055;

    // Shoulders follow arm movement.
    n.leftShoulder.rotation.x = -swing * 0.18;
    n.rightShoulder.rotation.x = swing * 0.18;

    // Natural hand movement.
    n.leftHand.rotation.x = -swing * 0.18;
    n.rightHand.rotation.x = swing * 0.18;

    if (agent.mode === "talk") {
      n.leftArm.rotation.x =
        -0.7 + Math.sin(time * 4) * 0.15;

      n.rightArm.rotation.x =
        -0.55 + Math.sin(time * 3) * 0.18;

      n.head.rotation.y =
        Math.sin(time * 2.5) * 0.18;

      n.head.rotation.x =
        Math.sin(time * 3) * 0.06;
    } else {
      n.head.rotation.y = 0;
      n.head.rotation.x = 0;
    }

    // Gentle body bounce.
    agent.body.position.y = walking
      ? Math.abs(
          Math.sin(time * 7 + agent.phase)
        ) * 0.025
      : 0;
  }

  // ---------------------------------------------------------
  // INSTANCE MATRIX UPDATE
  // ---------------------------------------------------------

  function renderInstances() {
    agents.forEach(function (agent) {
      agent.root.updateMatrixWorld(true);

      Object.keys(agent.nodes).forEach(function (key) {
        const node = agent.nodes[key];
        const mesh = agent.meshes[key];

        if (!mesh) return;

        node.updateWorldMatrix(true, false);

        dummy.matrix.copy(node.matrixWorld);

        mesh.setMatrixAt(
          agent.index,
          dummy.matrix
        );
      });
    });

    parts.forEach(function (mesh) {
      mesh.instanceMatrix.needsUpdate = true;

      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }
    });
  }

  // ---------------------------------------------------------
  // PUBLIC FUNCTIONS
  // ---------------------------------------------------------

  function addPeople(worldScene) {
    if (initialized) return;

    if (!worldScene || !worldScene.isScene) {
      throw new Error(
        "People.js: Invalid scene"
      );
    }

    scene = worldScene;

    try {
      makeAgents();

      renderInstances();

      initialized = true;

      console.log(
        "People module initialized:",
        agents.length
      );

    } catch (error) {
      console.error(
        "People module initialization failed:",
        error
      );

      throw error;
    }
  }

  function updatePeople(delta) {
    if (!initialized) return;

    const dt = Math.min(
      delta || 0.016,
      0.05
    );

    const time = performance.now() * 0.001;

    agents.forEach(function (agent) {
      updateAI(agent, dt);
      updatePose(agent, time);
    });

    // Simple pedestrian interaction.
    for (let i = 0; i < agents.length; i++) {
      const a = agents[i];

      if (
        a.pause > 0 ||
        a.mode !== "walk"
      ) {
        continue;
      }

      for (
        let j = i + 1;
        j < agents.length;
        j++
      ) {
        const b = agents[j];

        if (
          b.pause > 0 ||
          b.mode !== "walk"
        ) {
          continue;
        }

        const dx =
          a.root.position.x -
          b.root.position.x;

        const dz =
          a.root.position.z -
          b.root.position.z;

        if (
          dx * dx + dz * dz <
          1.5 * 1.5
        ) {
          a.pause = 2.5;
          b.pause = 2.5;

          a.mode = "talk";
          b.mode = "talk";

          a.root.rotation.y = Math.atan2(
            -dx,
            -dz
          );

          b.root.rotation.y = Math.atan2(
            dx,
            dz
          );

          break;
        }
      }
    }

    renderInstances();
  }

  console.log(
    "People.js V8 registered successfully ❤️"
  );

})();
