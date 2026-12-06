
/* LITTLE WORLD ❤️
   PEOPLE.JS V3 — 100 CITY PEDESTRIANS
   Fixed colors, connected feet and walking animation
   Three.js r128
*/

(function () {
"use strict";

const T = window.THREE;

if (!T) {
  console.error("People.js: Three.js must load first");
  return;
}

const api = window.LittleWorld = window.LittleWorld || {};
const COUNT = 100;

const group = new T.Group();
group.name = "LittleWorld_People_100";

const geo = {
  torso: new T.BoxGeometry(0.48, 0.68, 0.27),
  head: new T.SphereGeometry(0.19, 8, 6),
  hair: new T.SphereGeometry(0.198, 8, 5),
  arm: new T.CylinderGeometry(0.065, 0.078, 0.36, 6),
  leg: new T.CylinderGeometry(0.082, 0.095, 0.40, 6),
  shoe: new T.BoxGeometry(0.13, 0.075, 0.23),
  skirt: new T.CylinderGeometry(0.18, 0.26, 0.32, 8)
};

/* Skin, shirt, trousers, hair and shoes. */
const palettes = [
  [0xb97851,0x2f7191,0x303a49,0x29221e,0xffffff],
  [0xd09a70,0x8d4c43,0x343d35,0x34251e,0xf5f5f5],
  [0x8d573c,0x557c50,0x343c51,0x211b18,0xe8e8e8],
  [0xc88b65,0x8c7aaf,0x45434b,0x30251f,0xffffff],
  [0xa96d4d,0xd1a34b,0x354a5c,0x211d1a,0xf5f5f5],
  [0xd6a47c,0x456a9a,0x3e3b38,0x48352a,0xffffff],
  [0x9b6548,0x9a6b43,0x263b50,0x241b17,0xececec],
  [0xc98e6b,0x497b78,0x493c52,0x30231f,0xffffff],
  [0xe0b18a,0x9b536c,0x343a48,0x38271f,0xf5f5f5],
  [0x87563d,0x5675a5,0x3d4145,0x211b19,0xffffff]
];

/* Sidewalk routes around city roads. */
const routes = [];

[-68.2,-51.8,-8.2,8.2,51.8,68.2].forEach(x => {
  routes.push([
    {x:x,z:-145},
    {x:x,z:-70},
    {x:x,z:0},
    {x:x,z:70},
    {x:x,z:145}
  ]);
});

[-68.2,-51.8,-8.2,8.2,51.8,68.2].forEach(z => {
  routes.push([
    {x:-145,z:z},
    {x:-70,z:z},
    {x:0,z:z},
    {x:70,z:z},
    {x:145,z:z}
  ]);
});

/* Ground level: matches the city ground. */
const floorY = -0.47;

const agents = [];
const dummy = new T.Object3D();

function makeInstanced(geometry, count) {

  const material = new T.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.88
  });

  const mesh = new T.InstancedMesh(
    geometry,
    material,
    count
  );

  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled = false;

  group.add(mesh);

  return mesh;
}

/* Instanced meshes keep rendering efficient. */
const meshes = {
  torso: makeInstanced(geo.torso, COUNT),
  head: makeInstanced(geo.head, COUNT),
  hair: makeInstanced(geo.hair, COUNT),
  arms: makeInstanced(geo.arm, COUNT * 2),
  legs: makeInstanced(geo.leg, COUNT * 2),
  shoes: makeInstanced(geo.shoe, COUNT * 2),
  skirts: makeInstanced(geo.skirt, COUNT)
};

function setColor(mesh, index, value) {
  mesh.setColorAt(index, new T.Color(value));
}

function setMatrix(mesh, index, root, pos, rot, scale) {

  dummy.position.set(pos[0], pos[1], pos[2]);
  dummy.rotation.set(rot[0], rot[1], rot[2]);
  dummy.scale.set(scale[0], scale[1], scale[2]);

  dummy.updateMatrix();

  const rootMatrix = new T.Matrix4()
    .makeRotationY(root.yaw);

  rootMatrix.setPosition(root.x, root.y, root.z);
  rootMatrix.multiply(dummy.matrix);

  mesh.setMatrixAt(index, rootMatrix);
}

function routePoint(route, t) {

  const total = route.length - 1;
  const scaled = t * total;

  const segment = Math.min(
    total - 1,
    Math.floor(scaled)
  );

  const f = scaled - segment;

  const a = route[segment];
  const b = route[segment + 1];

  return {
    x: a.x + (b.x - a.x) * f,
    z: a.z + (b.z - a.z) * f
  };
}

/* Create 100 people across the city. */
function makeAgents() {

  for (let i = 0; i < COUNT; i++) {

    const palette = palettes[
      (i * 7 + i % 3) % palettes.length
    ];

    const routeIndex = i % routes.length;
    const route = routes[routeIndex];

    let t;

    if (i < 12) {
      t = 0.43 + (i % 4) * 0.045;
    } else {
      t = (
        Math.floor(i / routes.length) * 0.113 +
        (i % 7) * 0.019
      ) % 0.94 + 0.025;
    }

    if (i % 2 === 1) {
      t = 1 - t;
    }

    const p = routePoint(route, t);

    const female = (
      i % 5 === 1 ||
      i % 5 === 3
    );

    const agent = {
      x: p.x + (i % 3 - 1) * 0.55,
      z: p.z + (i % 4 - 1.5) * 0.38,
      yaw: 0,

      routeIndex: routeIndex,
      target: Math.min(4, Math.floor(t * 4) + 1),

      speed: 0.55 + (i % 6) * 0.10,
      phase: i * 1.731,

      wait: i % 9 === 0
        ? 2.5 + (i % 4)
        : 0,

      female: female,
      palette: palette
    };

    const next = route[
      Math.min(agent.target, route.length - 1)
    ];

    agent.yaw = Math.atan2(
      next.x - agent.x,
      next.z - agent.z
    );

    agents.push(agent);

    setColor(meshes.torso, i, palette[1]);
    setColor(meshes.head, i, palette[0]);
    setColor(meshes.hair, i, palette[3]);
    setColor(meshes.skirts, i, palette[1]);

    for (let side = 0; side < 2; side++) {

      const index = i * 2 + side;

      setColor(meshes.arms, index, palette[1]);
      setColor(meshes.legs, index, palette[2]);
      setColor(meshes.shoes, index, palette[4]);
    }
  }

  Object.values(meshes).forEach(mesh => {
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  });

  updateMatrices(0);
}

/* Character positions and connected feet. */
function updateMatrices(time) {

  for (let i = 0; i < agents.length; i++) {

    const a = agents[i];

    const moving = a.wait <= 0;

    const swing = moving
      ? Math.sin(time * a.speed * 5 + a.phase) * 0.42
      : Math.sin(time * 1.4 + a.phase) * 0.035;

    const bob = moving
      ? Math.abs(
          Math.sin(time * a.speed * 10 + a.phase)
        ) * 0.025
      : 0.006 * Math.sin(time * 2 + a.phase);

    const root = {
      x: a.x,
      y: floorY,
      z: a.z,
      yaw: a.yaw
    };

    /* Torso. */
    setMatrix(
      meshes.torso,
      i,
      root,
      [0, 1.17 + bob, 0],
      [0, 0, 0],
      [1, 1, 1]
    );

    /* Head connected to torso. */
    setMatrix(
      meshes.head,
      i,
      root,
      [0, 1.72 + bob, 0],
      [0, 0, 0],
      [1, 1, 1]
    );

    /* Hair. */
    setMatrix(
      meshes.hair,
      i,
      root,
      [
        0,
        a.female ? 1.76 + bob : 1.83 + bob,
        -0.035
      ],
      [0, 0, 0],
      a.female
        ? [1.06, 1.35, 1.05]
        : [1.02, 0.62, 1.02]
    );

    /* Skirt for female characters. */
    setMatrix(
      meshes.skirts,
      i,
      root,
      [0, 0.72 + bob, 0],
      [0, 0, 0],
      a.female
        ? [1, 1, 1]
        : [0.001, 0.001, 0.001]
    );

    for (let side = 0; side < 2; side++) {

      const sign = side === 0 ? -1 : 1;
      const index = i * 2 + side;

      /*
        Arms:
        Left arm = -swing
        Right arm = +swing
      */
      const armSwing = swing * sign;

      /*
        Legs:
        Left leg = +swing
        Right leg = -swing
      */
      const legSwing = -swing * sign;

      setMatrix(
        meshes.arms,
        index,
        root,
        [sign * 0.30, 1.37 + bob, 0],
        [armSwing, 0, 0],
        [1, 1, 1]
      );

      /*
        Legs are lengthened so their upper ends
        meet the bottom of the torso.
      */
      setMatrix(
        meshes.legs,
        index,
        root,
        [sign * 0.13, 0.44, 0],
        [legSwing, 0, 0],
        [1, 1.9, 1]
      );

      /*
        Shoes connect to the bottom of the legs.
        Bottom of shoe = local ground level 0.
      */
      setMatrix(
        meshes.shoes,
        index,
        root,
        [sign * 0.13, 0.0375, 0.055],
        [legSwing, 0, 0],
        [1, 1, 1]
      );
    }
  }

  Object.values(meshes).forEach(mesh => {
    mesh.instanceMatrix.needsUpdate = true;
  });
}

let created = false;
let elapsed = 0;

/* Add pedestrians to scene. */
function addPeople(scene) {

  if (!scene || !scene.isScene) {
    console.error(
      "People.js: Valid THREE.Scene required"
    );
    return false;
  }

  if (!created) {
    makeAgents();
    created = true;

    console.log(
      "Little World: 100 pedestrians created ❤️"
    );
  }

  if (group.parent !== scene) {

    if (group.parent) {
      group.parent.remove(group);
    }

    scene.add(group);
  }

  return true;
}

/* Walking AI. */
function updatePeople(delta) {

  if (!created) return;

  const dt = Math.min(
    Math.max(delta || 0, 0),
    0.05
  );

  elapsed += dt;

  for (let i = 0; i < agents.length; i++) {

    const a = agents[i];

    if (a.wait > 0) {
      a.wait -= dt;
      continue;
    }

    const route = routes[a.routeIndex];
    let target = route[a.target];

    if (!target) {

      a.routeIndex = (
        a.routeIndex + 5 + i
      ) % routes.length;

      a.target = 0;

      target = routes[a.routeIndex][0];
    }

    const dx = target.x - a.x;
    const dz = target.z - a.z;

    const distance = Math.sqrt(
      dx * dx + dz * dz
    );

    if (distance < 0.85) {

      a.x = target.x;
      a.z = target.z;

      a.target++;

      if (a.target >= route.length) {

        a.routeIndex = (
          a.routeIndex + 3 + i
        ) % routes.length;

        a.target = 0;
      }

      const next = routes[a.routeIndex][a.target];

      if (next) {
        a.yaw = Math.atan2(
          next.x - a.x,
          next.z - a.z
        );
      }

      if (i % 11 === 0 && a.target === 2) {
        a.wait = 2.0 + (i % 4) * 0.6;
      }

    } else {

      const step = Math.min(
        distance,
        a.speed * dt
      );

      a.x += (dx / distance) * step;
      a.z += (dz / distance) * step;

      a.yaw = Math.atan2(dx, dz);
    }
  }

  updateMatrices(elapsed);
}

/* Public API for World.js. */
api.people = group;
api.addPeople = addPeople;
api.updatePeople = updatePeople;

console.log(
  "People.js V3 ready — 100 pedestrians ❤️"
);

})();
   
