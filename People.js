
/* =========================================================
   LITTLE WORLD - People.js V4
   Three.js r128
   100 slim male/female pedestrians
   Sidewalk walking + shop conversation pauses
   ========================================================= */

(function () {
  "use strict";

  const COUNT = 100;
  const FLOOR_Y = -0.47;
  const ROUTES = [-10.5, 10.5, -49.5, 49.5, -70.5, 70.5];

  const agents = [];
  let sceneRef = null;
  let meshes = {};
  let geometries = {};
  let materials = {};

  const SHOP_STOPS = [
    { x: -10.5, z: 30 },
    { x: 10.5, z: -30 },
    { x: 70.5, z: -90 }
  ];

  const shirtColors = [
    0x2866a8, 0x9b3f36, 0x347b55, 0xd0a34c,
    0x694b91, 0xeeeeee, 0x333e50, 0xb86c40,
    0x398b9b, 0x9a6680
  ];

  const pantsColors = [
    0x263c59, 0x343434, 0x53677a,
    0x4b493f, 0x202b39, 0x77716a
  ];

  const skinColors = [
    0xc58d69, 0xd6a17d, 0xa96f4e,
    0xe0b18d, 0x9b674c
  ];

  const hairColors = [
    0x211b18, 0x38251d, 0x49372b,
    0x171717, 0x60432e
  ];

  const shoeColors = [
    0xeeeeee, 0x222222, 0x9c9c9c,
    0x3c4c60
  ];

  function randomItem(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function makeMaterial(color) {
    const material = new THREE.MeshStandardMaterial({
      color: color,
      roughness: 0.82,
      metalness: 0.02
    });

    // Ensure material changes are applied.
    material.needsUpdate = true;
    return material;
  }

  function createMesh(name, geometry, material) {
    const mesh = new THREE.InstancedMesh(
      geometry,
      material,
      COUNT
    );

    mesh.name = "People_" + name;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    // Instance colors are supplied with setColorAt().
    mesh.material.vertexColors = false;
    mesh.material.needsUpdate = true;

    sceneRef.add(mesh);
    meshes[name] = mesh;
  }

  function makeNode(parent, position, scale) {
    const node = new THREE.Object3D();

    node.position.set(position[0], position[1], position[2]);
    node.scale.set(scale[0], scale[1], scale[2]);

    parent.add(node);
    return node;
  }

  function makePerson(index) {
    const female = Math.random() < 0.48;

    const root = new THREE.Object3D();

    const skin = randomItem(skinColors);
    const shirt = randomItem(shirtColors);
    const pants = randomItem(pantsColors);
    const hair = randomItem(hairColors);
    const shoes = randomItem(shoeColors);

    const bodyWidth = female ? 0.88 : 1;

    const person = {
      root: root,
      female: female,
      route: index % ROUTES.length,
      direction: Math.random() < 0.5 ? 1 : -1,
      z: -140 + Math.random() * 280,
      speed: 1.0 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      pause: 0,
      talk: false,
      nextShop: Math.floor(Math.random() * SHOP_STOPS.length),
      visitedShop: false,
      nodes: {}
    };

    root.position.set(
      ROUTES[person.route],
      FLOOR_Y,
      person.z
    );

    // Slim torso, shoulders and neck.
    person.nodes.torso = makeNode(
      root, [0, 1.16, 0], [bodyWidth, 1, 1]
    );

    person.nodes.neck = makeNode(
      root, [0, 1.55, 0], [1, 1, 1]
    );

    person.nodes.head = makeNode(
      root, [0, 1.70, 0], [1, 1, 1]
    );

    person.nodes.hair = makeNode(
      root, [0, 1.77, -0.015], [1, 1, 1]
    );

    // Long hair at the back for female pedestrians.
    person.nodes.longHair = makeNode(
      root, [0, 1.54, -0.085], [1, 1, 1]
    );

    // Shoulder pivots and arms.
    person.nodes.leftArm = makeNode(
      root, [-0.19 * bodyWidth, 1.42, 0], [1, 1, 1]
    );

    person.nodes.rightArm = makeNode(
      root, [0.19 * bodyWidth, 1.42, 0], [1, 1, 1]
    );

    // Hip pivots and legs.
    person.nodes.leftLeg = makeNode(
      root, [-0.085, 0.82, 0], [1, 1, 1]
    );

    person.nodes.rightLeg = makeNode(
      root, [0.085, 0.82, 0], [1, 1, 1]
    );

    // Legs extend down from the hip.
    person.nodes.leftLeg.position.y = 0.82;
    person.nodes.rightLeg.position.y = 0.82;

    // Shoes are children of the leg pivots:
    // they follow the legs and cannot detach while walking.
    person.nodes.leftShoe = makeNode(
      person.nodes.leftLeg, [0, -0.82, 0.035], [1, 1, 1]
    );

    person.nodes.rightShoe = makeNode(
      person.nodes.rightLeg, [0, -0.82, 0.035], [1, 1, 1]
    );

    // Add color to each pedestrian's instanced parts.
    meshes.torso.setColorAt(index, new THREE.Color(shirt));
    meshes.neck.setColorAt(index, new THREE.Color(skin));
    meshes.head.setColorAt(index, new THREE.Color(skin));
    meshes.hair.setColorAt(index, new THREE.Color(hair));
    meshes.longHair.setColorAt(index, new THREE.Color(hair));

    meshes.arms.setColorAt(index * 2, new THREE.Color(skin));
    meshes.arms.setColorAt(index * 2 + 1, new THREE.Color(skin));

    meshes.legs.setColorAt(index * 2, new THREE.Color(pants));
    meshes.legs.setColorAt(index * 2 + 1, new THREE.Color(pants));

    meshes.shoes.setColorAt(index * 2, new THREE.Color(shoes));
    meshes.shoes.setColorAt(index * 2 + 1, new THREE.Color(shoes));

    // Store colors and add root to the update list.
    person.root.rotation.y = person.direction > 0 ? 0 : Math.PI;
    person.skin = skin;
    person.shirt = shirt;
    person.pants = pants;
    person.hairColor = hair;
    person.shoeColor = shoes;

    agents.push(person);
  }

  function setupGeometry() {
    geometries.torso = new THREE.CylinderGeometry(
      0.145, 0.18, 0.62, 8
    );

    geometries.neck = new THREE.CylinderGeometry(
      0.055, 0.065, 0.14, 8
    );

    geometries.head = new THREE.SphereGeometry(
      0.105, 10, 8
    );

    geometries.hair = new THREE.SphereGeometry(
      0.112, 10, 7
    );

    geometries.longHair = new THREE.SphereGeometry(
      0.105, 9, 8
    );

    // Arms and legs use tapered cylinders.
    geometries.arms = new THREE.CylinderGeometry(
      0.043, 0.052, 0.52, 7
    );

    geometries.legs = new THREE.CylinderGeometry(
      0.055, 0.075, 0.78, 7
    );

    // Rounded shoes, not box-shaped.
    geometries.shoes = new THREE.SphereGeometry(
      1, 9, 7
    );
  }

  function setupMeshes() {
    createMesh("torso", geometries.torso, makeMaterial(0xffffff));
    createMesh("neck", geometries.neck, makeMaterial(0xffffff));
    createMesh("head", geometries.head, makeMaterial(0xffffff));
    createMesh("hair", geometries.hair, makeMaterial(0xffffff));
    createMesh("longHair", geometries.longHair, makeMaterial(0xffffff));

    // Two arms, two legs and two shoes per pedestrian.
    meshes.arms = new THREE.InstancedMesh(
      geometries.arms, makeMaterial(0xffffff), COUNT * 2
    );

    meshes.legs = new THREE.InstancedMesh(
      geometries.legs, makeMaterial(0xffffff), COUNT * 2
    );

    meshes.shoes = new THREE.InstancedMesh(
      geometries.shoes, makeMaterial(0xffffff), COUNT * 2
    );

    ["arms", "legs", "shoes"].forEach(function (name) {
      meshes[name].name = "People_" + name;
      meshes[name].instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      meshes[name].material.vertexColors = false;
      meshes[name].material.needsUpdate = true;
      sceneRef.add(meshes[name]);
    });
  }

  function updateMatrices() {
    const dummy = new THREE.Object3D();

    agents.forEach(function (person, index) {
      person.root.updateMatrixWorld(true);

      function put(name, node, slot) {
        node.updateMatrixWorld(true);

        if (slot === undefined) {
          meshes[name].setMatrixAt(index, node.matrixWorld);
        } else {
          meshes[name].setMatrixAt(index * 2 + slot, node.matrixWorld);
        }
      }

      put("torso", person.nodes.torso);
      put("neck", person.nodes.neck);
      put("head", person.nodes.head);
      put("hair", person.nodes.hair);
      put("longHair", person.nodes.longHair);

      put("arms", person.nodes.leftArm, 0);
      put("arms", person.nodes.rightArm, 1);

      put("legs", person.nodes.leftLeg, 0);
      put("legs", person.nodes.rightLeg, 1);

      put("shoes", person.nodes.leftShoe, 0);
      put("shoes", person.nodes.rightShoe, 1);
    });

    Object.keys(meshes).forEach(function (name) {
      const mesh = meshes[name];
      mesh.instanceMatrix.needsUpdate = true;

      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }

      // Apply material updates, including instance colors.
      mesh.material.needsUpdate = true;
    });
  }

  function shopPause(person, delta) {
    if (person.pause > 0) {
      person.pause -= delta;
      person.talk = true;
      return true;
    }

    const shop = SHOP_STOPS[person.nextShop];

    if (
      !person.visitedShop &&
      Math.abs(person.z - shop.z) < 1.4 &&
      Math.abs(ROUTES[person.route] - shop.x) < 0.2
    ) {
      // Some pedestrians stop near shops to chat.
      if (Math.random() < 0.62) {
        person.pause = 3.5 + Math.random() * 5;
        person.visitedShop = true;
        person.talk = true;
        return true;
      }
    }

    if (person.talk) {
      person.talk = false;
      person.nextShop = (person.nextShop + 1) % SHOP_STOPS.length;
    }

    return false;
  }

  function updatePeople(delta) {
    if (!agents.length) return;

    delta = Math.min(delta || 0, 0.05);

    agents.forEach(function (person) {
      if (!shopPause(person, delta)) {
        person.z += person.direction * person.speed * delta;

        if (person.z > 145) {
          person.z = 145;
          person.direction = -1;
          person.visitedShop = false;
        }

        if (person.z < -145) {
          person.z = -145;
          person.direction = 1;
          person.visitedShop = false;
        }
      }

      person.root.position.z = person.z;
      person.root.rotation.y =
        person.direction > 0 ? 0 : Math.PI;

      person.phase += delta * (person.talk ? 2 : 7);

      const swing = person.talk
        ? Math.sin(person.phase) * 0.08
        : Math.sin(person.phase) * 0.48;

      // Opposite arm and leg movement.
      person.nodes.leftArm.rotation.x = -swing;
      person.nodes.rightArm.rotation.x = swing;

      person.nodes.leftLeg.rotation.x = swing;
      person.nodes.rightLeg.rotation.x = -swing;

      // Small head/body movement while talking.
      person.nodes.head.rotation.y = person.talk
        ? Math.sin(person.phase * 0.7) * 0.18
        : 0;

      person.nodes.torso.rotation.z = person.talk
        ? Math.sin(person.phase) * 0.025
        : 0;
    });

    updateMatrices();
  }

  function addPeople(scene) {
    if (agents.length) return;

    sceneRef = scene;

    setupGeometry();
    setupMeshes();

    for (let i = 0; i < COUNT; i++) {
      makePerson(i);
    }

    updateMatrices();

    console.log("Little World: 100 pedestrians V4 loaded");
  }

  // Keep the existing World.js integration.
  window.LittleWorld = window.LittleWorld || {};
  window.LittleWorld.addPeople = addPeople;
  window.LittleWorld.updatePeople = updatePeople;

})();
