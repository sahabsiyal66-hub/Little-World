/* LITTLE WORLD ❤️
   GROUND.JS — REALISTIC GRASS PARK V3.3
   Three.js r128 compatible
   Realistic grass texture added
   Existing park layout preserved
*/

(function () {
"use strict";

const T = window.THREE;

if (!T) {
  console.error("Ground.js: Three.js not loaded");
  return;
}

window.LittleWorld = window.LittleWorld || {};

const ground = new T.Group();
ground.name = "LittleWorld_MainPark_V3_3";

/* PARK LOCATION */

const PX = 35;
const PZ = -25;
const Y = -0.43;

/* REALISTIC GRASS TEXTURE */

const grassTexture = new T.TextureLoader().load(
  "./realistic_grass_2k.jpg?v=1",
  function (texture) {
    texture.wrapS = T.RepeatWrapping;
    texture.wrapT = T.RepeatWrapping;
    texture.repeat.set(18, 16);

    if (T.sRGBEncoding !== undefined) {
      texture.encoding = T.sRGBEncoding;
    }

    texture.needsUpdate = true;
    console.log("Realistic grass texture loaded ❤️");
  },
  undefined,
  function () {
    console.warn("Grass texture not found. Using green fallback.");
  }
);

grassTexture.wrapS = T.RepeatWrapping;
grassTexture.wrapT = T.RepeatWrapping;
grassTexture.repeat.set(18, 16);

const grass = new T.MeshStandardMaterial({
  map: grassTexture,
  color: 0xb9c9ad,
  roughness: 1,
  metalness: 0
});

const freshGrass = new T.MeshStandardMaterial({
  map: grassTexture,
  color: 0xc5d9b4,
  roughness: 1
});

const darkGrass = new T.MeshStandardMaterial({
  map: grassTexture,
  color: 0x536e48,
  roughness: 1
});

/* CONNECTING TERRAIN TEXTURE */

const connectorTexture = grassTexture.clone();
connectorTexture.repeat.set(90, 3);

const connectorGrass = new T.MeshStandardMaterial({
  map: connectorTexture,
  color: 0xb9c9ad,
  roughness: 1,
  metalness: 0
});

const soil = new T.MeshStandardMaterial({
  color: 0x795638,
  roughness: 1
});

const pathMat = new T.MeshStandardMaterial({
  color: 0xb9aa8d,
  roughness: 0.95
});

const stone = new T.MeshStandardMaterial({
  color: 0x77736b,
  roughness: 0.9
});

const wood = new T.MeshStandardMaterial({
  color: 0x684329,
  roughness: 0.85
});

const metal = new T.MeshStandardMaterial({
  color: 0x303b42,
  metalness: 0.55,
  roughness: 0.45
});

const water = new T.MeshStandardMaterial({
  color: 0x55b9d0,
  roughness: 0.2,
  metalness: 0.2
});

const leaves = [
  new T.MeshStandardMaterial({
    color: 0x285c2d,
    roughness: 1
  }),
  new T.MeshStandardMaterial({
    color: 0x397a37,
    roughness: 1
  }),
  new T.MeshStandardMaterial({
    color: 0x4b873c,
    roughness: 1
  })
];

const flowers = [
  new T.MeshStandardMaterial({color:0xe84b72}),
  new T.MeshStandardMaterial({color:0xffd34e}),
  new T.MeshStandardMaterial({color:0xffffff}),
  new T.MeshStandardMaterial({color:0xb66be0})
];

const lampGlow = new T.MeshStandardMaterial({
  color: 0xffe2a0,
  emissive: 0xffbd62,
  emissiveIntensity: 1
});

/* SHARED GEOMETRIES */

const boxGeo = new T.BoxGeometry(1,1,1);
const sphereGeo = new T.SphereGeometry(1,10,8);
const trunkGeo = new T.CylinderGeometry(0.18,0.27,3.2,8);
const crownGeo = new T.SphereGeometry(1,10,8);
const flowerGeo = new T.SphereGeometry(0.15,6,5);
const poleGeo = new T.CylinderGeometry(0.07,0.11,4.2,7);
const lampGeo = new T.SphereGeometry(0.2,8,6);

/* HELPERS */

function addMesh(geo,mat,x,y,z,sx,sy,sz,cast) {
  const m = new T.Mesh(geo,mat);

  m.position.set(x,y,z);
  m.scale.set(sx||1,sy||1,sz||1);

  m.castShadow = cast !== false;
  m.receiveShadow = true;

  ground.add(m);
  return m;
}

function box(x,y,z,sx,sy,sz,mat) {
  return addMesh(
    boxGeo,mat,x,y,z,sx,sy,sz
  );
}

function patch(w,d,mat,x,z,y) {
  const m = new T.Mesh(
    new T.PlaneGeometry(w,d),
    mat
  );

  m.rotation.x = -Math.PI/2;
  m.position.set(
    x,
    y===undefined ? Y : y,
    z
  );

  m.receiveShadow = true;
  ground.add(m);

  return m;
}

/* MAIN PARK LAWN */

patch(58,52,grass,PX,PZ);

/* GREEN LAWN DETAILS */

patch(12,10,freshGrass,PX-17,PZ-15,Y+0.005);
patch(12,10,freshGrass,PX+17,PZ+15,Y+0.005);
patch(10,12,freshGrass,PX+17,PZ-15,Y+0.005);
patch(10,12,freshGrass,PX-17,PZ+15,Y+0.005);

/* STONE WALKING TRACKS */

patch(4,52,pathMat,PX,PZ,Y+0.025);
patch(58,4,pathMat,PX,PZ,Y+0.026);

/* SIDE WALKING TRACKS */

patch(2.5,36,pathMat,PX-13,PZ,Y+0.025);
patch(2.5,36,pathMat,PX+13,PZ,Y+0.025);

patch(46,2.5,pathMat,PX,PZ-13,Y+0.025);
patch(46,2.5,pathMat,PX,PZ+13,Y+0.025);

/* CENTRAL FOUNTAIN PLAZA */

addMesh(
  new T.CylinderGeometry(4.3,4.6,0.28,24),
  stone,
  PX,Y+0.14,PZ
);

addMesh(
  new T.CylinderGeometry(3.9,3.9,0.10,24),
  water,
  PX,Y+0.34,PZ,
  1,1,1,false
);

addMesh(
  new T.CylinderGeometry(0.85,1.15,0.8,14),
  stone,
  PX,Y+0.72,PZ
);

addMesh(
  new T.CylinderGeometry(0.28,0.5,0.45,12),
  metal,
  PX,Y+1.3,PZ
);

addMesh(
  sphereGeo,
  water,
  PX,Y+1.75,PZ,
  0.28,0.42,0.28,false
);

/* FLOWER GARDENS */

function flowerBed(x,z,w,d,seed) {
  patch(w,d,soil,x,z,Y+0.035);

  box(x,Y+0.17,z-d/2,w,0.18,0.18,stone);
  box(x,Y+0.17,z+d/2,w,0.18,0.18,stone);
  box(x-w/2,Y+0.17,z,0.18,0.18,d,stone);
  box(x+w/2,Y+0.17,z,0.18,0.18,d,stone);

  for(let i=0;i<5;i++) {
    for(let j=0;j<3;j++) {
      const fx=x-w*0.36+i*w*0.18;
      const fz=z-d*0.3+j*d*0.3;

      const material =
        flowers[(i+j+seed)%flowers.length];

      addMesh(
        flowerGeo,
        material,
        fx,Y+0.34,fz,
        0.8,0.8,0.8
      );
    }
  }
}

flowerBed(PX-8,PZ-8,8,4.5,0);
flowerBed(PX+8,PZ-8,8,4.5,1);
flowerBed(PX-8,PZ+8,8,4.5,2);
flowerBed(PX+8,PZ+8,8,4.5,3);

/* DECORATIVE TREES */

function tree(x,z,s,type) {
  addMesh(
    trunkGeo,
    wood,
    x,Y+1.6*s,z,
    s,s,s
  );

  if(type==="cone") {
    for(let i=0;i<3;i++) {
      addMesh(
        new T.ConeGeometry(
          1.35*s-i*0.22*s,
          2*s,
          8
        ),
        leaves[i],
        x,Y+(2.8+i*0.8)*s,z
      );
    }
  } else {
    addMesh(
      crownGeo,
      leaves[0],
      x,Y+3.5*s,z,
      1.65*s,1.4*s,1.65*s
    );

    addMesh(
      crownGeo,
      leaves[1],
      x-0.7*s,Y+3.25*s,z+0.3*s,
      1.0*s,1.0*s,1.0*s
    );

    addMesh(
      crownGeo,
      leaves[2],
      x+0.7*s,Y+3.35*s,z-0.3*s,
      1.0*s,1.0*s,1.0*s
    );
  }
}

/* TREE BORDER */

tree(PX-24,PZ-20,1.15,"round");
tree(PX-24,PZ,0.95,"round");
tree(PX-24,PZ+20,1.15,"round");

tree(PX+24,PZ-20,1.15,"round");
tree(PX+24,PZ,0.95,"round");
tree(PX+24,PZ+20,1.15,"round");

tree(PX-15,PZ-22,0.85,"cone");
tree(PX+15,PZ-22,0.85,"cone");
tree(PX-15,PZ+22,0.85,"cone");
tree(PX+15,PZ+22,0.85,"cone");

/* PARK BENCHES */

function bench(x,z,rotation) {
  const g = new T.Group();

  g.position.set(x,Y,z);
  g.rotation.y = rotation||0;

  const seat = new T.Mesh(boxGeo,wood);
  seat.position.set(0,0.65,0);
  seat.scale.set(1.9,0.16,0.65);
  g.add(seat);

  const back = new T.Mesh(boxGeo,wood);
  back.position.set(0,1.1,-0.27);
  back.scale.set(1.9,0.75,0.14);
  g.add(back);

  [-0.7,0.7].forEach(function(side) {
    const leg = new T.Mesh(boxGeo,metal);

    leg.position.set(side,0.3,0);
    leg.scale.set(0.12,0.65,0.48);

    g.add(leg);
  });

  g.traverse(function(o) {
    if(o.isMesh) {
      o.castShadow=true;
      o.receiveShadow=true;
    }
  });

  ground.add(g);
}

bench(PX-5,PZ-4,0);
bench(PX+5,PZ+4,Math.PI);
bench(PX-5,PZ+4,0);
bench(PX+5,PZ-4,Math.PI);

/* PARK LIGHTS */

function lamp(x,z) {
  addMesh(
    poleGeo,
    metal,
    x,Y+2.1,z
  );

  box(
    x+0.35,Y+3.65,z,
    0.75,0.12,0.12,
    metal
  );

  addMesh(
    lampGeo,
    lampGlow,
    x+0.7,Y+3.65,z,
    0.65,0.55,0.65,false
  );
}

lamp(PX-18,PZ-10);
lamp(PX+18,PZ-10);
lamp(PX-18,PZ+10);
lamp(PX+18,PZ+10);
lamp(PX-5,PZ-23);
lamp(PX+5,PZ+23);

/* PARK ENTRANCE */

box(
  PX,Y+1.5,PZ-27,
  15,0.35,0.35,
  stone
);

box(
  PX-7,Y+0.8,PZ-27,
  0.35,1.6,0.35,
  stone
);

box(
  PX+7,Y+0.8,PZ-27,
  0.35,1.6,0.35,
  stone
);

/* OUTER PARK BORDER */

patch(
  58,0.5,darkGrass,
  PX,PZ-25.7,Y+0.01
);

patch(
  58,0.5,darkGrass,
  PX,PZ+25.7,Y+0.01
);

patch(
  0.5,52,darkGrass,
  PX-28.7,PZ,Y+0.01
);

patch(
  0.5,52,darkGrass,
  PX+28.7,PZ,Y+0.01
);

/* CONNECTING GREEN TERRAIN */

patch(360,9,connectorGrass,0,-170);
patch(360,9,connectorGrass,0,170);
patch(9,360,connectorGrass,-170,0);
patch(9,360,connectorGrass,170,0);

/* EXPORT */

window.LittleWorld.ground = ground;

window.LittleWorld.addGround = function(scene) {
  if(!scene || !scene.isScene) {
    console.error(
      "Ground.js: Valid Three.js scene required"
    );
    return false;
  }

  if(ground.parent!==scene) {
    scene.add(ground);
  }

  return true;
};

console.log(
  "Little World: Realistic Grass Park V3.3 loaded ❤️"
);

})();
