
/* ==========================================
   LITTLE WORLD ❤️
   CITY OBJECTS V18
   ANDROID PERFORMANCE OPTIMIZATION
   Three.js r128
   Original tree colours preserved
   ========================================== */

(function () {
"use strict";

const T = window.THREE;

if (!T) {
  console.error("CityObjects: THREE missing");
  return;
}

const api = window.LittleWorld =
  window.LittleWorld || {};

const city = new T.Group();
city.name = "LittleWorld_CityObjects_V18";

/* MATERIALS */

function mat(color, roughness) {
  return new T.MeshStandardMaterial({
    color: color,
    roughness: roughness === undefined ? 0.9 : roughness,
    metalness: 0
  });
}

function boxGeo(w,h,d) {
  return new T.BoxGeometry(w,h,d);
}

const barkTextureCanvas = document.createElement("canvas");
barkTextureCanvas.width = 128;
barkTextureCanvas.height = 128;

const barkCtx = barkTextureCanvas.getContext("2d");
barkCtx.fillStyle = "#65432b";
barkCtx.fillRect(0,0,128,128);

for (let i=0;i<500;i++) {
  const shade = 35 + Math.random()*35;
  barkCtx.fillStyle =
    "rgb("+shade+","+shade*0.65+","+shade*0.38+")";
  barkCtx.fillRect(Math.random()*128,0,1,128);
}

const barkTexture = new T.CanvasTexture(barkTextureCanvas);
barkTexture.wrapS = T.RepeatWrapping;
barkTexture.wrapT = T.RepeatWrapping;
barkTexture.encoding = T.sRGBEncoding;

const barkMat = new T.MeshStandardMaterial({
  color:0x5c3a21,
  map:barkTexture,
  roughness:1
});

const leafMat = new T.MeshStandardMaterial({
  color:0x2d6a27,
  roughness:0.92,
  emissive:0x173b12,
  emissiveIntensity:0.15
});

const lightLeafMat = new T.MeshStandardMaterial({
  color:0x3b8233,
  roughness:0.92,
  emissive:0x1b4015,
  emissiveIntensity:0.15
});

const darkLeafMat = new T.MeshStandardMaterial({
  color:0x245522,
  roughness:0.95,
  emissive:0x102c0d,
  emissiveIntensity:0.15
});

const metalMat = mat(0x343b40);
const tyreMat = mat(0x17191c);
const glassMat = mat(0x9db9c7,0.3);
const lampMat = new T.MeshStandardMaterial({
  color:0xffe4a6,
  emissive:0xffbd55,
  emissiveIntensity:0.4
});

/* SHARED GEOMETRIES */

const treeTrunkGeo = new T.CylinderGeometry(
  0.18,0.34,4.7,8,4
);

const treeRootGeo = new T.CylinderGeometry(
  0.025,0.12,0.9,5
);

const treeBranchGeo = new T.CylinderGeometry(
  0.025,0.09,1.9,5
);

const crownGeo = new T.SphereGeometry(1,10,8);

const palmTrunkGeo = new T.CylinderGeometry(
  0.20,0.34,8,9,5
);

const palmFrondGeo = new T.BufferGeometry();

(function makeFrond() {
  const vertices = [];
  const indices = [];
  const segments = 12;
  const length = 4.8;
  const width = 0.48;

  for (let i=0;i<=segments;i++) {
    const t=i/segments;
    const y=-length*0.48*t*t;
    const x=length*t;
    const w=Math.sin(Math.PI*t)*width*(1-t*0.35);

    vertices.push(x,y,-w,x,y,w);

    if (i<segments) {
      const n=i*2;
      indices.push(n,n+1,n+2,n+1,n+3,n+2);
    }
  }

  palmFrondGeo.setAttribute(
    "position",
    new T.Float32BufferAttribute(vertices,3)
  );

  palmFrondGeo.setIndex(indices);
  palmFrondGeo.computeVertexNormals();
})();

const dummy = new T.Object3D();

/* BATCHED TREE PARTS */

const treeBatches = {};

function addInstance(key,geometry,material,x,y,z,sx,sy,sz,rx,ry,rz) {
  if (!treeBatches[key]) {
    treeBatches[key] = {
      geometry:geometry,
      material:material,
      matrices:[]
    };
  }

  dummy.position.set(x,y,z);
  dummy.rotation.set(rx||0,ry||0,rz||0);
  dummy.scale.set(sx,sy,sz);
  dummy.updateMatrix();

  treeBatches[key].matrices.push(dummy.matrix.clone());
}

/* CITY GRID */

const centers = [
  -270,-210,-150,-90,-30,
  30,90,150,210,270
];

const roads = [
  -240,-180,-120,-60,0,
  60,120,180,240
];

const footprints = [];

function footprint(x,z,n) {
  let w=11;
  let back=10;
  let front=10;

  if (x===30 && z===30) {
    w=22; back=12; front=20;
  } else if (x===-90 && z===30) {
    w=24; back=14; front=14;
  } else if (x===90 && z===-90) {
    w=19; back=12; front=12;
  } else if (x===-150 && z===-90) {
    w=15; back=12; front=15;
  } else if (x===150 && z===90) {
    w=14; back=12; front=12;
  } else if (x===-30 && z===90) {
    w=12; back=10; front=13;
  } else {
    const p=n%5;
    if (p===0) { w=10; back=9; front=11; }
    if (p===1) { w=10; back=9; front=14; }
    if (p===2) { w=11; back=10; front=10; }
    if (p>=3) { w=12; back=10; front=10; }
  }

  return {x,z,w,back,front};
}

let index=0;

centers.forEach(x => {
  centers.forEach(z => {
    footprints.push(footprint(x,z,index++));
  });
});

/* PLACEMENT SAFETY */

const placedTrees = [];

function nearRoad(x,z) {
  for (const p of roads) {
    if (Math.abs(x-p)<14) return true;
    if (Math.abs(z-p)<14) return true;
  }
  return false;
}

function nearBuilding(x,z) {
  for (const b of footprints) {
    if (
      Math.abs(x-b.x)<b.w+4 &&
      z>b.z-b.back-4 &&
      z<b.z+b.front+4
    ) return true;
  }
  return false;
}

function validTree(x,z) {
  if (nearRoad(x,z)) return false;
  if (nearBuilding(x,z)) return false;

  for (const p of placedTrees) {
    const dx=x-p.x;
    const dz=z-p.z;
    if (dx*dx+dz*dz<64) return false;
  }

  return true;
}

/* TREE DESIGN - BATCHED */

function createTree(x,z,scale) {
  const s=scale;

  addInstance(
    "treeTrunk",treeTrunkGeo,barkMat,
    x,-0.5+2.35*s,z,
    s,s,s
  );

  for (let i=0;i<3;i++) {
    const a=i*Math.PI*2/3;

    addInstance(
      "treeRoot",treeRootGeo,barkMat,
      x+Math.cos(a)*0.30*s,
      -0.5+0.18*s,
      z+Math.sin(a)*0.30*s,
      s,s,s,
      -Math.sin(a)*0.55,0,Math.cos(a)*0.55
    );

    addInstance(
      "treeBranch",treeBranchGeo,barkMat,
      x+Math.cos(a)*0.72*s,
      -0.5+4.05*s,
      z+Math.sin(a)*0.72*s,
      s,s,s,
      Math.sin(a)*0.9,0,-Math.cos(a)*0.9
    );
  }

  const crowns = [
    [0,5.25,0,1.05,0.95,1,leafMat],
    [-0.9,5.05,0.15,0.85,0.78,0.9,lightLeafMat],
    [0.9,5.2,-0.2,0.92,0.82,0.88,lightLeafMat],
    [0.15,6.05,0.15,0.9,0.82,0.9,darkLeafMat],
    [-0.65,5.85,0.75,0.82,0.75,0.78,lightLeafMat],
    [0.75,5.65,-0.75,0.85,0.78,0.82,leafMat],
    [-1.15,5.65,-0.45,0.68,0.7,0.72,darkLeafMat],
    [1.2,5.75,0.55,0.72,0.68,0.74,lightLeafMat]
  ];

  crowns.forEach((p,i) => {
    const key="crown"+i;

    addInstance(
      key,crownGeo,p[6],
      x+p[0]*s,
      -0.5+p[1]*s,
      z+p[2]*s,
      p[3]*s,p[4]*s,p[5]*s,
      0,i*0.71,0
    );
  });
}

/* PALM TREE - LIGHTER MESH COUNT */

function createPalm(x,z,scale) {
  const s=scale;

  addInstance(
    "palmTrunk",palmTrunkGeo,barkMat,
    x,-0.5+4*s,z,
    s,s,s
  );

  for (let i=0;i<9;i++) {
    const angle=Math.PI*2*i/9;

    const frond = new T.Mesh(
      palmFrondGeo,
      i%2===0 ? leafMat : lightLeafMat
    );

    frond.position.set(x,-0.5+7.85*s,z);
    frond.rotation.y=angle;
    frond.rotation.z=-0.08;
    frond.scale.setScalar(s);
    frond.frustumCulled=true;

    city.add(frond);
  }

  addInstance(
    "palmCrown",crownGeo,darkLeafMat,
    x,-0.5+8*s,z,
    0.32*s,0.32*s,0.32*s
  );
}

/* PLACE TREES */

let treeCount=0;
let palmCount=0;

footprints.forEach((b,n) => {
  const candidates=[
    {x:b.x-b.w-5,z:b.z-b.back*0.35},
    {x:b.x+b.w+5,z:b.z-b.back*0.35},
    {x:b.x-b.w*0.48,z:b.z-b.back-5},
    {x:b.x+b.w*0.48,z:b.z-b.back-5}
  ];

  for (let i=0;i<candidates.length;i++) {
    const p=candidates[i];

    if (!validTree(p.x,p.z)) continue;

    const scale=0.9+((n+i)%4)*0.08;

    if ((n+i)%3===0) {
      createPalm(p.x,p.z,scale);
      palmCount++;
    } else {
      createTree(p.x,p.z,scale);
      treeCount++;
    }

    placedTrees.push(p);
    break;
  }
});

/* FINALIZE TREE INSTANCES */

Object.keys(treeBatches).forEach(key => {
  const batch=treeBatches[key];
  const mesh=new T.InstancedMesh(
    batch.geometry,
    batch.material,
    batch.matrices.length
  );

  mesh.name="Batched_"+key;
  mesh.castShadow=false;
  mesh.receiveShadow=false;

  batch.matrices.forEach((matrix,i) => {
    mesh.setMatrixAt(i,matrix);
  });

  mesh.instanceMatrix.needsUpdate=true;
  mesh.frustumCulled=true;
  city.add(mesh);
});

/* STREETLIGHTS - REDUCED COUNT */

function createStreetLight(x,z,rotation) {
  const group=new T.Group();

  const pole=new T.Mesh(
    new T.CylinderGeometry(0.09,0.14,7,6),
    metalMat
  );
  pole.position.y=3.5;
  group.add(pole);

  const arm=new T.Mesh(
    boxGeo(1.4,0.10,0.10),
    metalMat
  );
  arm.position.set(0.65,6.85,0);
  group.add(arm);

  const lamp=new T.Mesh(
    boxGeo(0.8,0.18,0.4),
    lampMat
  );
  lamp.position.set(1.2,6.75,0);
  group.add(lamp);

  group.position.set(x,-0.5,z);
  group.rotation.y=rotation||0;
  city.add(group);
}

for (let z=-240;z<=240;z+=120) {
  for (let x=-180;x<=180;x+=120) {
    if (!nearBuilding(x,z-10)) {
      createStreetLight(x,z-10,0);
    }
  }
}

/* PARKED CARS - SHARED GEOMETRY */

const carColors=[
  0x253e65,0x8c3030,0x777777,0xd1b16a,
  0x263d32,0xb8b8b8,0x29334a,0x9a642e
];

const carBodyGeo=boxGeo(4.2,0.85,2);
const carTopGeo=boxGeo(2.25,0.85,1.65);
const wheelGeo=new T.CylinderGeometry(0.42,0.42,0.22,8);

function createCar(x,z,color,rotation) {
  const group=new T.Group();
  const bodyMat=mat(color,0.38);

  const body=new T.Mesh(carBodyGeo,bodyMat);
  body.position.y=0.95;
  group.add(body);

  const top=new T.Mesh(carTopGeo,bodyMat);
  top.position.set(-0.25,1.72,0);
  group.add(top);

  const windows=new T.Mesh(
    boxGeo(1.8,0.58,1.68),
    glassMat
  );
  windows.position.set(-0.25,1.75,0);
  group.add(windows);

  [-1.25,1.25].forEach(wx => {
    [-1,1].forEach(wz => {
      const wheel=new T.Mesh(wheelGeo,tyreMat);
      wheel.rotation.x=Math.PI/2;
      wheel.position.set(wx,0.48,wz);
      group.add(wheel);
    });
  });

  group.position.set(x,-0.5,z);
  group.rotation.y=rotation||0;
  city.add(group);
}

let carIndex=0;

for (let z=-210;z<=210;z+=120) {
  for (let x=-210;x<=210;x+=120) {
    const px=x+19;
    const pz=z+10;

    if (!nearBuilding(px,pz)) {
      createCar(
        px,pz,
        carColors[carIndex%carColors.length],
        Math.PI/2
      );
      carIndex++;
    }
  }
}

/* TRAFFIC LIGHTS - REDUCED */

const signalHousing=mat(0x20272b,0.55);
const signalPole=mat(0x343b40,0.7);

const signalRed=new T.MeshBasicMaterial({color:0xff1717});
const signalYellow=new T.MeshBasicMaterial({color:0xffc928});
const signalGreen=new T.MeshBasicMaterial({color:0x19e65b});
const signalOff=new T.MeshBasicMaterial({color:0x303638});

const signalPoleGeo=new T.CylinderGeometry(0.09,0.13,4.8,6);
const signalBoxGeo=boxGeo(0.72,1.75,0.42);
const signalLensGeo=new T.SphereGeometry(0.145,7,6);

function createTrafficLight(x,z,rotation,active) {
  const group=new T.Group();

  const pole=new T.Mesh(signalPoleGeo,signalPole);
  pole.position.y=1.9;
  group.add(pole);

  const housing=new T.Mesh(signalBoxGeo,signalHousing);
  housing.position.y=4.15;
  group.add(housing);

  const colors=[
    {y:4.68,name:"red",mat:signalRed},
    {y:4.15,name:"yellow",mat:signalYellow},
    {y:3.62,name:"green",mat:signalGreen}
  ];

  colors.forEach(c => {
    const lens=new T.Mesh(
      signalLensGeo,
      c.name===active ? c.mat : signalOff
    );
    lens.position.set(0,c.y,0.235);
    group.add(lens);
  });

  group.position.set(x,-0.5,z);
  group.rotation.y=rotation||0;
  city.add(group);
}

const intersections=[-240,0,240];

intersections.forEach(x => {
  intersections.forEach(z => {
    createTrafficLight(x-9.5,z-9.5,Math.PI/2,"red");
    createTrafficLight(x+9.5,z-9.5,0,"green");
  });
});

/* EXPORT */

api.cityObjects=city;

api.addCityObjects=function(scene) {
  if (!scene || !scene.isScene) {
    console.error("CityObjects: Valid scene required");
    return false;
  }

  if (city.parent!==scene) {
    scene.add(city);
  }

  return true;
};

console.log(
  "Little World CityObjects V18 optimized ❤️",
  {
    trees:treeCount,
    palms:palmCount,
    cars:carIndex
  }
);

})();
     
