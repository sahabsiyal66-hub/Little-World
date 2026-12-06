
/* LITTLE WORLD ❤️
   PEOPLE MODULE V6
   Compatible with WORLD MANAGER V5
   Three.js r128
*/

(function () {
  "use strict";

  const THREE = window.THREE;

  if (!THREE) {
    console.error("People.js ERROR: Three.js load nahi hua.");
    return;
  }

  // Register functions immediately.
  window.LittleWorld = window.LittleWorld || {};
  window.LittleWorld.addPeople = addPeople;
  window.LittleWorld.updatePeople = updatePeople;

  const FLOOR_Y = -0.47;
  const PEOPLE_COUNT = 100;
  const ROUTES = [10.5, -10.5, 49.5, -49.5, 70.5, -70.5];

  const shops = {
    food: { x: -30, z: 30 },
    store: { x: 30, z: -30 },
    rest: { x: 90, z: -90 }
  };

  const parts = [];
  const agents = [];

  let scene = null;
  let initialized = false;

  const geo = {
    torso: new THREE.CylinderGeometry(0.19, 0.14, 0.58, 8),
    neck: new THREE.CylinderGeometry(0.055, 0.065, 0.13, 7),
    head: new THREE.SphereGeometry(0.115, 12, 10),
    hair: new THREE.SphereGeometry(0.12, 10, 7),
    eye: new THREE.SphereGeometry(0.012, 6, 5),
    brow: new THREE.BoxGeometry(0.035, 0.008, 0.012),
    arm: new THREE.CylinderGeometry(0.045, 0.035, 0.48, 7),
    leg: new THREE.CylinderGeometry(0.065, 0.045, 0.76, 8),
    shoe: new THREE.BoxGeometry(0.14, 0.08, 0.26),
    pony: new THREE.CylinderGeometry(0.025, 0.035, 0.20, 6)
  };

  function mat(color, roughness = 0.85) {
    return new THREE.MeshStandardMaterial({
      color: color,
      roughness: roughness,
      metalness: 0
    });
  }

  const materials = {
    skin: [
      mat(0xc58c68), mat(0xe0ad86),
      mat(0x9c674b), mat(0xd49b76)
    ],

    hair: [
      mat(0x211811), mat(0x38251c),
      mat(0x514033), mat(0x171717)
    ],

    shirts: [
      mat(0x2462a2), mat(0x9c443b),
      mat(0x387653), mat(0xb38a36),
      mat(0x554b86), mat(0xdddddd),
      mat(0x333b46), mat(0x9b527d)
    ],

    pants: [
      mat(0x263b59), mat(0x303030),
      mat(0x514b43), mat(0x243c36),
      mat(0x77716a)
    ],

    shoes: [
      mat(0x292929), mat(0xeeeeee),
      mat(0x68452f), mat(0x343e4c)
    ],

    eyes: mat(0x17120f),
    brows: mat(0x30231b)
  };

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

  function makeAgents() {
    const definitions = [
      ["torso", geo.torso, null],
      ["neck", geo.neck, null],
      ["head", geo.head, null],
      ["hair", geo.hair, null],
      ["leftEye", geo.eye, materials.eyes],
      ["rightEye", geo.eye, materials.eyes],
      ["leftBrow", geo.brow, materials.brows],
      ["rightBrow", geo.brow, materials.brows],
      ["leftArm", geo.arm, null],
      ["rightArm", geo.arm, null],
      ["leftLeg", geo.leg, null],
      ["rightLeg", geo.leg, null],
      ["leftShoe", geo.shoe, null],
      ["rightShoe", geo.shoe, null],
      ["pony", geo.pony, null]
    ];

    const meshes = {};

    definitions.forEach(function (definition) {
      meshes[definition[0]] = createPart(
        definition[0],
        definition[1],
        definition[2] || mat(0xffffff)
      );
    });

    for (let i = 0; i < PEOPLE_COUNT; i++) {
      const female = i % 2 === 1;

      const skin = materials.skin[i % materials.skin.length];
      const hair = materials.hair[i % materials.hair.length];
      const shirt = materials.shirts[i % materials.shirts.length];
      const pants = materials.pants[i % materials.pants.length];
      const shoes = materials.shoes[i % materials.shoes.length];

      const root = new THREE.Object3D();

      root.position.set(
        ROUTES[i % ROUTES.length],
        FLOOR_Y,
        -140 + (i * 37 % 280)
      );

      scene.add(root);

      const body = makeNode(root, 0, 0, 0);

      const torso = makeNode(body, 0, 1.13, 0);
      const neck = makeNode(body, 0, 1.48, 0);
      const head = makeNode(body, 0, 1.63, 0);
      const hairNode = makeNode(head, 0, 0.045, -0.018);

      const leftArm = makeNode(body, -0.205, 1.37, 0);
      const rightArm = makeNode(body, 0.205, 1.37, 0);

      const leftLeg = makeNode(body, -0.085, 0.80, 0);
      const rightLeg = makeNode(body, 0.085, 0.80, 0);

      const leftShoe = makeNode(leftLeg, 0, -0.755, 0.055);
      const rightShoe = makeNode(rightLeg, 0, -0.755, 0.055);

      const leftEye = makeNode(head, -0.045, 0.005, 0.105);
      const rightEye = makeNode(head, 0.045, 0.005, 0.105);

      const leftBrow = makeNode(head, -0.045, 0.029, 0.105);
      const rightBrow = makeNode(head, 0.045, 0.029, 0.105);

      const pony = makeNode(head, 0, -0.025, -0.105);

      const nodes = {
        torso: torso,
        neck: neck,
        head: head,
        hair: hairNode,
        leftArm: leftArm,
        rightArm: rightArm,
        leftLeg: leftLeg,
        rightLeg: rightLeg,
        leftShoe: leftShoe,
        rightShoe: rightShoe,
        leftEye: leftEye,
        rightEye: rightEye,
        leftBrow: leftBrow,
        rightBrow: rightBrow,
        pony: pony
      };

      const colorMeshes = {
        torso: shirt,
        neck: skin,
        head: skin,
        hair: hair,
        leftArm: shirt,
        rightArm: shirt,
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
        route: ROUTES[i % ROUTES.length],
        direction: i % 2 ? 1 : -1,
        speed: 0.65 + (i % 5) * 0.12,
        hunger: (i * 17) % 100,
        energy: 45 + (i * 13) % 55,
        social: (i * 11) % 100,
        mode: "walk",
        target: null,
        pause: 0,
        think: (i % 5) * 0.4,
        phase: i * 0.7
      };

      agents.push(agent);

      Object.keys(colorMeshes).forEach(function (key) {
        meshes[key].setColorAt(
          i,
          colorMeshes[key].color
        );
      });

      // FIX: setColorAt requires THREE.Color, not a number.
      const faceColor = new THREE.Color(0xffffff);

      ["leftEye", "rightEye", "leftBrow", "rightBrow"].forEach(function (key) {
        meshes[key].setColorAt(i, faceColor);
      });

      if (!female) {
        nodes.pony.scale.set(0.001, 0.001, 0.001);
      }

      root.updateMatrixWorld(true);
    }

    Object.values(meshes).forEach(function (mesh) {
      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }

      mesh.material.needsUpdate = true;
    });
  }

  function setTarget(agent, target, mode) {
    agent.target = {
      x: target.x,
      z: target.z
    };

    agent.mode = mode;
  }

  function think(agent) {
    if (agent.hunger > 75) {
      setTarget(agent, shops.food, "food");
    } else if (agent.energy < 22) {
      setTarget(agent, shops.rest, "rest");
    } else if (agent.social > 72) {
      setTarget(agent, shops.store, "shopping");
    } else {
      agent.mode = "walk";
      agent.target = null;
    }
  }

  function updateAI(agent, delta) {
    agent.hunger = Math.min(100, agent.hunger + delta * 0.55);
    agent.energy = Math.max(0, agent.energy - delta * 0.18);
    agent.social = Math.min(100, agent.social + delta * 0.12);

    agent.think -= delta;

    if (agent.think <= 0) {
      think(agent);
      agent.think = 2.5 + (agent.index % 4);
    }

    if (agent.pause > 0) {
      agent.pause -= delta;
      agent.mode = "talk";
      return;
    }

    if (agent.target) {
      const dx = agent.target.x - agent.root.position.x;
      const dz = agent.target.z - agent.root.position.z;
      const distance = Math.hypot(dx, dz);

      if (distance < 1.2) {
        agent.pause = agent.mode === "food" ? 7 : 5;

        if (agent.mode === "food") agent.hunger = 8;
        if (agent.mode === "rest") agent.energy = 95;
        if (agent.mode === "shopping") agent.social = 10;

        agent.target = null;
      } else {
        const step = Math.min(distance, agent.speed * delta);

        agent.root.position.x += dx / distance * step;
        agent.root.position.z += dz / distance * step;

        agent.root.rotation.y = Math.atan2(dx, dz);
      }

      return;
    }

    agent.root.position.z += agent.direction * agent.speed * delta;

    if (agent.root.position.z > 145) agent.direction = -1;
    if (agent.root.position.z < -145) agent.direction = 1;

    agent.root.rotation.y = agent.direction > 0 ? Math.PI : 0;
  }

  function updatePose(agent, time) {
    const n = agent.nodes;

    const walking = agent.pause <= 0 && !agent.target;
    const swing = walking
      ? Math.sin(time * 7 + agent.phase) * 0.48
      : 0;

    n.leftArm.rotation.x = -swing;
    n.rightArm.rotation.x = swing;
    n.leftLeg.rotation.x = swing;
    n.rightLeg.rotation.x = -swing;

    if (agent.mode === "talk") {
      n.leftArm.rotation.x = -0.7 + Math.sin(time * 4) * 0.15;
      n.rightArm.rotation.x = -0.55 + Math.sin(time * 3) * 0.18;
      n.head.rotation.y = Math.sin(time * 2.5) * 0.18;
      n.head.rotation.x = Math.sin(time * 3) * 0.06;
    } else {
      n.head.rotation.y = 0;
      n.head.rotation.x = 0;
    }

    agent.body.position.y = walking
      ? Math.abs(Math.sin(time * 7 + agent.phase)) * 0.025
      : 0;
  }

  function renderInstances() {
    const dummy = new THREE.Object3D();

    agents.forEach(function (agent) {
      agent.root.updateMatrixWorld(true);

      Object.keys(agent.nodes).forEach(function (key) {
        const node = agent.nodes[key];
        const mesh = agent.meshes[key];

        if (!mesh) return;

        node.updateWorldMatrix(true, false);
        dummy.matrix.copy(node.matrixWorld);

        mesh.setMatrixAt(agent.index, dummy.matrix);
      });
    });

    parts.forEach(function (mesh) {
      mesh.instanceMatrix.needsUpdate = true;

      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }
    });
  }

  function addPeople(worldScene) {
    if (initialized) return;

    if (!worldScene || !worldScene.isScene) {
      throw new Error("People.js: Invalid scene");
    }

    scene = worldScene;

    try {
      makeAgents();
      renderInstances();
      initialized = true;

      console.log("People module initialized:", agents.length);

    } catch (error) {
      console.error("People module initialization failed:", error);
      throw error;
    }
  }

  function updatePeople(delta) {
    if (!initialized) return;

    const dt = Math.min(delta || 0.016, 0.05);
    const time = performance.now() * 0.001;

    agents.forEach(function (agent) {
      updateAI(agent, dt);
      updatePose(agent, time);
    });

    for (let i = 0; i < agents.length; i++) {
      const a = agents[i];

      if (a.pause > 0 || a.mode !== "walk") continue;

      for (let j = i + 1; j < agents.length; j++) {
        const b = agents[j];

        if (b.pause > 0 || b.mode !== "walk") continue;

        const dx = a.root.position.x - b.root.position.x;
        const dz = a.root.position.z - b.root.position.z;

        if (dx * dx + dz * dz < 1.5 * 1.5) {
          a.pause = 5;
          b.pause = 5;

          a.mode = "talk";
          b.mode = "talk";

          a.root.rotation.y = Math.atan2(-dx, -dz);
          b.root.rotation.y = Math.atan2(dx, dz);

          break;
        }
      }
    }

    renderInstances();
  }

  console.log("People.js registered successfully ❤️");

})();
   
