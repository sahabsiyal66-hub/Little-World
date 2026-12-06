
/* LITTLE WORLD ❤️
   PEOPLE.JS V1 — AUTONOMOUS CITY PEDESTRIANS
   Three.js r128 | Mobile-friendly low-poly characters
*/

(function () {
"use strict";

const T = window.THREE;

if (!T) {
  console.error("People.js: Three.js must load first");
  return;
}

const api = window.LittleWorld = window.LittleWorld || {};
const peopleGroup = new T.Group();
peopleGroup.name = "LittleWorld_People";

const geometry = {
  head: new T.SphereGeometry(0.25, 8, 6),
  hair: new T.SphereGeometry(0.255, 8, 5),
  hairCap: new T.BoxGeometry(0.34, 0.12, 0.34),
  torso: new T.BoxGeometry(0.52, 0.72, 0.30),
  upperArm: new T.CylinderGeometry(0.085, 0.105, 0.39, 6),
  lowerArm: new T.CylinderGeometry(0.065, 0.08, 0.34, 6),
  upperLeg: new T.CylinderGeometry(0.105, 0.12, 0.43, 6),
  lowerLeg: new T.CylinderGeometry(0.075, 0.09, 0.40, 6),
  shoe: new T.BoxGeometry(0.16, 0.10, 0.27)
};

const materials = {};

function mat(color) {
  if (!materials[color]) {
    materials[color] = new T.MeshStandardMaterial({
      color: color,
      roughness: 0.9
    });
  }
  return materials[color];
}

function addMesh(parent, geo, material, x, y, z) {
  const m = new T.Mesh(geo, material);
  m.position.set(x || 0, y || 0, z || 0);
  m.castShadow = false;
  m.receiveShadow = false;
  parent.add(m);
  return m;
}

function makeLimb(parent, geo, material, x, y) {
  const pivot = new T.Group();
  pivot.position.set(x, y, 0);
  parent.add(pivot);

  addMesh(pivot, geo, material, 0, -0.19, 0);
  return pivot;
}

/* Each pedestrian is an independent character group. */

function makePerson(style, index) {
  const root = new T.Group();
  root.name = "Pedestrian_" + index;

  const body = new T.Group();
  root.add(body);

  const skin = mat(style.skin);
  const shirt = mat(style.shirt);
  const pants = mat(style.pants);
  const hair = mat(style.hair);
  const shoes = mat(style.shoes);

  addMesh(body, geometry.torso, shirt, 0, 1.18, 0);
  addMesh(body, geometry.head, skin, 0, 1.78, 0);

  const hairMesh = addMesh(
    body, geometry.hair, hair, 0, 1.91, -0.025
  );
  hairMesh.scale.set(1, 0.55, 1);

  addMesh(body, geometry.hairCap, hair, 0, 1.99, -0.015);

  const leftArm = makeLimb(
    body, geometry.upperArm, shirt, -0.34, 1.43
  );
  const rightArm = makeLimb(
    body, geometry.upperArm, shirt, 0.34, 1.43
  );

  const leftForearm = makeLimb(
    leftArm, geometry.lowerArm, skin, 0, -0.36
  );
  const rightForearm = makeLimb(
    rightArm, geometry.lowerArm, skin, 0, -0.36
  );

  const leftLeg = makeLimb(
    body, geometry.upperLeg, pants, -0.14, 0.84
  );
  const rightLeg = makeLimb(
    body, geometry.upperLeg, pants, 0.14, 0.84
  );

  const leftShin = makeLimb(
    leftLeg, geometry.lowerLeg, pants, 0, -0.39
  );
  const rightShin = makeLimb(
    rightLeg, geometry.lowerLeg, pants, 0, -0.39
  );

  addMesh(leftShin, geometry.shoe, shoes, 0, -0.38, 0.065);
  addMesh(rightShin, geometry.shoe, shoes, 0, -0.38, 0.065);

  return {
    root: root,
    body: body,

    arms: [
      leftArm, rightArm,
      leftForearm, rightForearm
    ],

    legs: [
      leftLeg, rightLeg,
      leftShin, rightShin
    ],

    phase: index * 1.73,
    speed: 0.85 + (index % 4) * 0.12,
    state: "walk",
    wait: 0,
    route: [],
    target: 0,
    activityStop: null
  };
}

/* Different clothing and skin colours. */

const palettes = [
  {skin:0xb97851, shirt:0x2f7191, pants:0x303a49, hair:0x29221e, shoes:0x25282b},
  {skin:0xd09a70, shirt:0x8d4c43, pants:0x343d35, hair:0x34251e, shoes:0x292929},
  {skin:0x8d573c, shirt:0x557c50, pants:0x343c51, hair:0x211b18, shoes:0x302b25},
  {skin:0xc88b65, shirt:0x8c7aaf, pants:0x45434b, hair:0x30251f, shoes:0x292929},
  {skin:0xa96d4d, shirt:0xd1a34b, pants:0x354a5c, hair:0x211d1a, shoes:0x252525},
  {skin:0xd6a47c, shirt:0x456a9a, pants:0x3e3b38, hair:0x48352a, shoes:0x292929}
];

/*
  Sidewalk routes beside the main roads.
  Roads are centred around x/z = -60, 0, 60.
*/

const routes = [
  [{x:-66,z:-145},{x:-66,z:-65},{x:-66,z:-5},{x:-66,z:55},{x:-66,z:145}],
  [{x:-54,z:145},{x:-54,z:55},{x:-54,z:-5},{x:-54,z:-65},{x:-54,z:-145}],
  [{x:-6,z:-145},{x:-6,z:-65},{x:-6,z:-5},{x:-6,z:55},{x:-6,z:145}],
  [{x:6,z:145},{x:6,z:55},{x:6,z:-5},{x:6,z:-65},{x:6,z:-145}],
  [{x:54,z:-145},{x:54,z:-65},{x:54,z:-5},{x:54,z:55},{x:54,z:145}],
  [{x:66,z:145},{x:66,z:55},{x:66,z:-5},{x:66,z:-65},{x:66,z:-145}],
  [{x:-145,z:-66},{x:-65,z:-66},{x:-5,z:-66},{x:55,z:-66},{x:145,z:-66}],
  [{x:145,z:-54},{x:55,z:-54},{x:-5,z:-54},{x:-65,z:-54},{x:-145,z:-54}],
  [{x:-145,z:-6},{x:-65,z:-6},{x:-5,z:-6},{x:55,z:-6},{x:145,z:-6}],
  [{x:145,z:6},{x:55,z:6},{x:-5,z:6},{x:-65,z:6},{x:-145,z:6}],
  [{x:-145,z:54},{x:-65,z:54},{x:-5,z:54},{x:55,z:54},{x:145,z:54}],
  [{x:145,z:66},{x:55,z:66},{x:-5,z:66},{x:-65,z:66},{x:-145,z:66}]
];

/*
  Shop and hospital approaches based on Buildings.js V12:
  Food Point: (-30,30)
  Siyal Store: (30,-30)
  City Hospital: (90,-90)
*/

const destinations = [
  {
    name:"Food Point",
    route:[
      {x:-54,z:54},
      {x:-30,z:54},
      {x:-23,z:39}
    ]
  },
  {
    name:"Siyal Store",
    route:[
      {x:54,z:-6},
      {x:54,z:-21},
      {x:37,z:-21}
    ]
  },
  {
    name:"City Hospital",
    route:[
      {x:66,z:-66},
      {x:90,z:-66},
      {x:90,z:-79}
    ]
  }
];

const people = [];
let created = false;
let elapsed = 0;

function faceTarget(person, point) {
  const dx = point.x - person.root.position.x;
  const dz = point.z - person.root.position.z;

  person.root.rotation.y = Math.atan2(dx, dz);
}

function copyPoints(points) {
  return points.map(p => ({x:p.x, z:p.z}));
}

function chooseRoute(person, routeIndex) {
  const route = copyPoints(routes[routeIndex % routes.length]);

  if (routeIndex % 2) route.reverse();

  person.route = route;
  person.target = 1;
  person.activityStop = null;

  person.root.position.set(route[0].x, 0, route[0].z);
  faceTarget(person, route[1]);
}

/* Walking animation: opposite arm and leg movement. */

function walkingAnimation(person, time) {
  const swing = Math.sin(time * 7.2) * 0.48;

  person.legs[0].rotation.x = swing;
  person.legs[1].rotation.x = -swing;

  person.legs[2].rotation.x = Math.max(0, -swing) * 0.55;
  person.legs[3].rotation.x = Math.max(0, swing) * 0.55;

  person.arms[0].rotation.x = -swing * 0.72;
  person.arms[1].rotation.x = swing * 0.72;

  person.arms[2].rotation.x = -Math.max(0, swing) * 0.2;
  person.arms[3].rotation.x = -Math.max(0, -swing) * 0.2;

  person.body.position.y =
    0.025 + Math.abs(Math.sin(time * 14)) * 0.025;
}

/* Idle / waiting / shopping-style animation. */

function idleAnimation(person, time) {
  person.legs.forEach(function (leg) {
    leg.rotation.x *= 0.75;
  });

  person.arms[0].rotation.x = -0.12 + Math.sin(time * 1.7) * 0.04;
  person.arms[1].rotation.x = -0.12 - Math.sin(time * 1.7) * 0.04;

  person.arms[2].rotation.x = -0.12;
  person.arms[3].rotation.x = -0.12;

  person.body.position.y = Math.sin(time * 2) * 0.012;
}

function beginActivity(person, destination) {
  person.state = "activity";
  person.wait = 4 + (person.phase % 3);

  person.legs.forEach(function (leg) {
    leg.rotation.x = 0;
  });

  person.arms[0].rotation.x = -0.28;
  person.arms[1].rotation.x = -0.28;

  faceTarget(person, {
    x:destination.x,
    z:destination.z + 2
  });
}

/* Create individual pedestrians and their routes. */

function makePeople() {
  for (let i = 0; i < 12; i++) {
    const style = Object.assign({}, palettes[i % palettes.length]);
    const person = makePerson(style, i);

    chooseRoute(person, i);

    // Selected pedestrians visit real locations in the city.
    if (i === 2 || i === 6 || i === 10) {
      const destination = destinations[
        i === 2 ? 0 : (i === 6 ? 1 : 2)
      ];

      person.route = copyPoints(destination.route);
      person.target = 1;
      person.root.position.set(
        person.route[0].x,
        0,
        person.route[0].z
      );

      person.activityStop = {
        x:person.route[2].x,
        z:person.route[2].z
      };

      faceTarget(person, person.route[1]);
    }

    people.push(person);
    peopleGroup.add(person.root);
  }
}

/* Main AI update. Call this every frame. */

function updatePeople(delta) {
  if (!created) return;

  const dt = Math.min(Math.max(delta || 0, 0), 0.05);
  elapsed += dt;

  for (let i = 0; i < people.length; i++) {
    const person = people[i];

    if (person.state === "activity") {
      person.wait -= dt;
      idleAnimation(person, elapsed + person.phase);

      if (person.wait <= 0) {
        person.state = "walk";
        person.activityStop = null;

        // Continue walking on a new sidewalk route.
        chooseRoute(person, (i + 3) % routes.length);
      }

      continue;
    }

    const target = person.route[person.target];

    if (!target) {
      chooseRoute(person, (i + 5) % routes.length);
      continue;
    }

    const dx = target.x - person.root.position.x;
    const dz = target.z - person.root.position.z;
    const distance = Math.sqrt(dx * dx + dz * dz);

    if (distance < 0.7) {
      person.root.position.x = target.x;
      person.root.position.z = target.z;

      if (
        person.activityStop &&
        Math.abs(target.x - person.activityStop.x) < 0.2 &&
        Math.abs(target.z - person.activityStop.z) < 0.2
      ) {
        beginActivity(person, person.activityStop);
        person.activityStop = null;
      } else {
        person.target++;

        if (person.target >= person.route.length) {
          chooseRoute(person, (i + 2) % routes.length);
        } else {
          faceTarget(person, person.route[person.target]);
        }
      }

    } else {
      const step = Math.min(distance, person.speed * dt);

      person.root.position.x += (dx / distance) * step;
      person.root.position.z += (dz / distance) * step;

      faceTarget(person, target);
      walkingAnimation(person, elapsed + person.phase);
    }
  }
}

/* Public API for World.js. */

function addPeople(scene) {
  if (!scene || !scene.isScene) {
    console.error("People.js: Valid THREE.Scene required");
    return false;
  }

  if (!created) {
    makePeople();
    created = true;
    console.log("Little World: 12 pedestrians created ❤️");
  }

  if (peopleGroup.parent !== scene) {
    if (peopleGroup.parent) {
      peopleGroup.parent.remove(peopleGroup);
    }

    scene.add(peopleGroup);
  }

  return true;
}

api.people = peopleGroup;
api.addPeople = addPeople;
api.updatePeople = updatePeople;

console.log("People.js V1 ready ❤️");

})();
 
