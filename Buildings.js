
/* ==========================================
   LITTLE WORLD ❤️
   BUILDINGS.JS V14
   COMPLETE CITY BUILDING SYSTEM
   Three.js r128
   Mobile Optimized
   ========================================== */

(function () {
  "use strict";

  const T = window.THREE;

  if (!T) {
    console.error("Buildings.js: Three.js load nahi hua.");
    return;
  }

  const api = window.LittleWorld = window.LittleWorld || {};

  const city = new T.Group();
  city.name = "LittleWorld_City_Buildings_V14";

  const materialCache = {};
  const geometryCache = {};
  const batches = {};
  const signs = [];
  const dummy = new T.Object3D();
  const worldMatrix = new T.Matrix4();

  let built = false;

  /* MATERIALS */

  function material(color, roughness, metalness) {
    const key = color + "_" + roughness + "_" + metalness;

    if (!materialCache[key]) {
      materialCache[key] = new T.MeshStandardMaterial({
        color: color,
        roughness: roughness === undefined ? 0.82 : roughness,
        metalness: metalness === undefined ? 0 : metalness
      });
    }

    return materialCache[key];
  }

  const cream = material(0xd9cbb5);
  const white = material(0xe5e1d7);
  const dark = material(0x30383c);
  const gold = material(0xb18a4b, 0.42, 0.3);
  const glass = material(0x63899b, 0.24, 0.2);
  const concrete = material(0xaaa79d);

  /* GEOMETRY CACHE */

  function geometry(w, h, d) {
    const key = w + "_" + h + "_" + d;

    if (!geometryCache[key]) {
      geometryCache[key] = new T.BoxGeometry(w, h, d);
    }

    return geometryCache[key];
  }

  /* INSTANCED BUILDING PARTS */

  function addPart(parent, w, h, d, mat, x, y, z) {
    const geo = geometry(w, h, d);
    const key = geo.uuid + "_" + mat.uuid;

    if (!batches[key]) {
      batches[key] = {
        geometry: geo,
        material: mat,
        records: []
      };
    }

    dummy.position.set(x, y, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();

    batches[key].records.push({
      parent: parent,
      matrix: dummy.matrix.clone()
    });
  }

  function box(g, w, h, d, mat, x, y, z) {
    addPart(g, w, h, d, mat, x, y, z);
  }

  /* SIGNBOARD */

  function sign(g, label, width, background, foreground) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;

    const ctx = canvas.getContext("2d");

    ctx.fillStyle = background;
    ctx.fillRect(0, 0, 512, 128);

    ctx.strokeStyle = "#c6a15c";
    ctx.lineWidth = 7;
    ctx.strokeRect(4, 4, 504, 120);

    ctx.fillStyle = foreground;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = label.length > 20
      ? "bold 30px Arial"
      : "bold 42px Arial";

    ctx.fillText(label.toUpperCase(), 256, 65, 475);

    const texture = new T.CanvasTexture(canvas);
    texture.minFilter = T.LinearFilter;
    texture.magFilter = T.LinearFilter;

    if (T.sRGBEncoding !== undefined) {
      texture.encoding = T.sRGBEncoding;
    }

    const board = new T.Mesh(
      new T.PlaneGeometry(width, width * 0.25),
      new T.MeshBasicMaterial({
        map: texture,
        side: T.DoubleSide
      })
    );

    board.position.set(0, 7, 8.2);
    board.castShadow = false;
    board.receiveShadow = false;

    g.add(board);
    signs.push(board);
  }

  /* WINDOW DETAILS */

  function windows(g, width, height, depth, floors, columns) {
    const frame = material(0x343b40);
    const pane = material(0x6c91a3, 0.24, 0.2);
    const trim = material(0xd9d2c4);

    for (let floor = 0; floor < floors; floor++) {
      const y = 1.8 + floor * 3;

      for (let col = 0; col < columns; col++) {
        const x = columns === 1
          ? 0
          : -width / 2 + 2.5 +
            col * ((width - 5) / (columns - 1));

        box(g, 2.15, 1.85, 0.16,
          frame, x, y, depth / 2 + 0.08);

        box(g, 1.92, 1.62, 0.07,
          pane, x, y, depth / 2 + 0.18);

        box(g, 0.06, 1.7, 0.08,
          trim, x, y, depth / 2 + 0.23);

        box(g, 2, 0.06, 0.08,
          trim, x, y, depth / 2 + 0.23);
      }
    }
  }

  /* HOUSE */

  function house(x, z, style) {
    const g = new T.Group();

    const colors = [
      0xd9cbb5, 0xc6d1c8, 0xd5b9a7,
      0xc6b9a8, 0xe0d8c6, 0xbfc6c0
    ];

    const roofs = [
      0x65483a, 0x485c69, 0x805440,
      0x50584d, 0x674b4b, 0x4c5d48
    ];

    const wall = material(colors[style % colors.length]);
    const roof = material(roofs[style % roofs.length]);

    box(g, 19, 7, 16, wall, 0, 3.5, 0);
    box(g, 20, 0.4, 17, roof, 0, 7.2, 0);

    if (style % 2 === 0) {
      box(g, 8, 3, 8, wall, -3, 8.7, -1);
      box(g, 9, 0.3, 9, roof, -3, 10.3, -1);
    } else {
      box(g, 7, 2.5, 7, roof, 3, 8.5, -1);
    }

    windows(g, 18, 7, 16, 2, 3);

    box(g, 3.2, 4.2, 0.25,
      material(0x49372e), 0, 2.1, 8.1);

    box(g, 7, 0.3, 2.5, roof, 0, 3.3, 8.3);

    box(g, 20, 0.35, 1.2,
      roof, 0, 0.2, 8.4);

    finish(g, x, z);
  }

  /* APARTMENT */

  function apartment(x, z, style) {
    const g = new T.Group();

    const colors = [
      0xc4b7a4, 0xa9b8bc, 0xd0c5b3,
      0xb6aaa1, 0xb8c0b0, 0xb3a8b4
    ];

    const wall = material(colors[style % colors.length]);
    const trim = material(0x55483e);

    const floors = 4 + style % 4;
    const height = floors * 3.2;
    const width = 20;
    const depth = 17;

    box(g, width, height, depth,
      wall, 0, height / 2, 0);

    box(g, width + 0.8, 0.35, depth + 0.8,
      trim, 0, height + 0.2, 0);

    windows(g, width, height, depth, floors, 4);

    for (let f = 0; f < floors; f++) {
      box(g, width + 0.25, 0.12, depth + 0.25,
        trim, 0, 3.1 + f * 3.2, 0);
    }

    if (style % 2 === 0) {
      box(g, 8, 1.8, 7, trim,
        0, height + 1.1, -1);
    }

    finish(g, x, z);
  }

  /* OFFICE TOWER */

  function officeTower(x, z, style) {
    const g = new T.Group();

    const colors = [
      0x8fa5ad, 0xa8aaa7, 0x9baeb6,
      0xb7b4a9, 0x9daeb0
    ];

    const wall = material(colors[style % colors.length]);
    const frame = material(0x303c46);
    const pane = material(0x547d91, 0.22, 0.25);

    const floors = 7 + style % 4;
    const height = floors * 3.4;

    box(g, 21, height, 18,
      wall, 0, height / 2, 0);

    for (let f = 0; f < floors; f++) {
      const y = 1.9 + f * 3.4;

      box(g, 18, 1.9, 0.16,
        pane, 0, y, 9.08);

      for (let px = -8; px <= 8; px += 4) {
        box(g, 0.12, 2.1, 0.2,
          frame, px, y, 9.2);
      }

      box(g, 21.3, 0.12, 18.3,
        frame, 0, f * 3.4 + 3.2, 0);
    }

    box(g, 22, 0.55, 19,
      frame, 0, height + 0.3, 0);

    finish(g, x, z);
  }

  /* SKYSCRAPER */

  function skyscraper(x, z, style) {
    const g = new T.Group();

    const pane = material(0x547b8c, 0.2, 0.25);
    const frame = material(0x303b44);
    const stone = material(0xc4c4bb);

    const floors = 12 + style % 5;
    const height = floors * 3.3;

    box(g, 20, height, 20,
      pane, 0, height / 2, 0);

    for (let px = -9; px <= 9; px += 4.5) {
      box(g, 0.2, height, 0.22,
        frame, px, height / 2, 10.1);
    }

    for (let f = 1; f < floors; f++) {
      box(g, 20.2, 0.1, 20.2,
        frame, 0, f * 3.3, 0);
    }

    box(g, 22, 2.5, 22,
      stone, 0, 1.25, 0);

    box(g, 10, 2.5, 10,
      frame, 0, height + 1.25, 0);

    if (style % 2 === 0) {
      box(g, 12, 0.4, 12,
        gold, 0, height + 2.6, 0);
    }

    finish(g, x, z);
  }

  /* SHOP */

  function shop(x, z, name, style) {
    const g = new T.Group();

    const walls = [
      0xc6b9a7, 0xb6c4c5, 0xd1b8a8,
      0xb6c2b4, 0xc7c0b1
    ];

    const accents = [
      0x315e87, 0x9b493c, 0x3d806d,
      0x873f52, 0x4d648d
    ];

    const wall = material(walls[style % walls.length]);
    const accent = material(accents[style % accents.length]);
    const frame = material(0x303a40);
    const pane = material(0x7098a9, 0.25, 0.16);

    box(g, 20, 9, 15, wall, 0, 4.5, 0);
    box(g, 20.5, 0.35, 15.5,
      accent, 0, 9.2, 0);

    box(g, 13, 4, 0.2,
      frame, -1, 2.5, 7.62);

    box(g, 12.6, 3.7, 0.08,
      pane, -1, 2.5, 7.75);

    box(g, 3, 4, 0.2,
      frame, 7.5, 2.5, 7.62);

    box(g, 2.6, 3.7, 0.08,
      pane, 7.5, 2.5, 7.75);

    sign(g, name, 17, "#263d53", "#ffffff");

    finish(g, x, z);
  }

  /* DJ DRY FRUITS & NIMKO */

  function djShop(x, z) {
    const g = new T.Group();

    const black = material(0x211d1b, 0.65, 0.15);
    const bronze = material(0x8b6035, 0.5, 0.3);
    const wood = material(0x68452e);

    box(g, 23, 10, 18, black, 0, 5, 0);
    box(g, 24, 0.6, 19, bronze, 0, 10.2, 0);

    box(g, 16, 4.5, 0.2,
      dark, -1, 2.8, 9.1);

    box(g, 15.5, 4.1, 0.08,
      glass, -1, 2.8, 9.22);

    box(g, 4, 4.8, 0.25,
      wood, 9, 2.5, 9.1);

    box(g, 24, 0.4, 2.2,
      bronze, 0, 5.4, 9.7);

    for (const px of [-5, 0, 5]) {
      box(g, 2.4, 0.16, 1,
        wood, px, 1.4, 8.3);

      box(g, 2.4, 0.16, 1,
        wood, px, 2.5, 8.3);

      box(g, 2.4, 0.16, 1,
        wood, px, 3.6, 8.3);
    }

    sign(
      g,
      "DJ DRY FRUITS & NIMKO",
      21,
      "#191514",
      "#f3d49b"
    );

    finish(g, x, z);
  }

  /* GRAND CITY MALL */

  function mall(x, z) {
    const g = new T.Group();

    box(g, 30, 14, 23,
      material(0xb9c0bf), 0, 7, 0);

    box(g, 9, 10, 17,
      material(0xc7c1b4), -19, 5, -1);

    box(g, 9, 10, 17,
      material(0xb5c1c0), 19, 5, -1);

    box(g, 27, 8, 0.2,
      dark, 0, 4.8, 11.7);

    box(g, 26, 7.6, 0.08,
      glass, 0, 4.8, 11.85);

    box(g, 31, 0.5, 24,
      gold, 0, 14.3, 0);

    sign(g, "GRAND CITY MALL",
      22, "#263d53", "#ffffff");

    finish(g, x, z);
  }

  /* CITY HOSPITAL */

  function hospital(x, z) {
    const g = new T.Group();

    box(g, 23, 14, 20,
      material(0xd6d8d1), 0, 7, 0);

    box(g, 8, 10, 15,
      material(0xc2d1d3), -15, 5, -1);

    box(g, 8, 10, 15,
      material(0xc2d1d3), 15, 5, -1);

    for (const px of [-7, 0, 7]) {
      box(g, 3.2, 3, 0.15,
        glass, px, 5, 10.1);
    }

    box(g, 4, 4.5, 0.2,
      material(0x303b42), 0, 2.5, 10.2);

    box(g, 3.5, 0.7, 0.3,
      material(0xb93238), 0, 9.5, 10.3);

    sign(g, "CITY HOSPITAL",
      17, "#f4f4ed", "#b52d35");

    finish(g, x, z);
  }

  /* CITY SCHOOL */

  function school(x, z) {
    const g = new T.Group();

    box(g, 27, 9, 20,
      material(0xcbbda7), 0, 4.5, 0);

    box(g, 9, 10, 15,
      material(0xd4c8b3), 0, 5, -2);

    box(g, 28, 0.55, 21,
      material(0x8c4c3e), 0, 9.3, 0);

    for (const px of [-9, -3, 3, 9]) {
      box(g, 2.8, 2.6, 0.15,
        glass, px, 4.8, 10.1);
    }

    sign(g, "CITY SCHOOL",
      17, "#24466a", "#ffffff");

    finish(g, x, z);
  }

  /* FUEL STATION */

  function fuelStation(x, z) {
    const g = new T.Group();

    const red = material(0xc63836);

    box(g, 25, 0.6, 20,
      red, 0, 6.3, 0);

    box(g, 22, 0.3, 17,
      white, 0, 5.9, 0);

    for (const px of [-10, 10]) {
      for (const pz of [-7, 7]) {
        box(g, 0.55, 5.8, 0.55,
          white, px, 2.9, pz);
      }
    }

    for (const px of [-6, 0, 6]) {
      box(g, 1.8, 2.6, 1.2,
        white, px, 1.4, 0);

      box(g, 1.3, 0.7, 0.12,
        dark, px, 2, 0.63);
    }

    sign(g, "FUEL STATION",
      18, "#bd3434", "#ffffff");

    finish(g, x, z);
  }

  /* HOTEL */

  function hotel(x, z, style) {
    const g = new T.Group();

    const floors = 6 + style % 4;
    const height = floors * 3.2;

    box(g, 21, height, 18,
      material(style % 2 ? 0xc9c1b2 : 0xb5c0c1),
      0, height / 2, 0);

    windows(g, 21, height, 18, floors, 3);

    box(g, 22, 0.5, 19,
      dark, 0, height + 0.25, 0);

    finish(g, x, z);
  }

  /* ROYAL SIYAL HOUSE */

  function siyAlHouse(x, z) {
    const g = new T.Group();

    const royalCream = material(0xd8c9ad);
    const royalWhite = material(0xeee5d4);
    const roof = material(0x51443a);

    box(g, 20, 11, 19,
      royalCream, 0, 5.5, 0);

    box(g, 10, 8, 16,
      royalWhite, -14, 4, 0);

    box(g, 10, 8, 16,
      royalWhite, 14, 4, 0);

    box(g, 12, 5, 12,
      royalWhite, 0, 12.5, -1);

    box(g, 22, 0.6, 21,
      gold, 0, 11.2, 0);

    box(g, 12.5, 0.5, 12.5,
      gold, 0, 15.2, -1);

    box(g, 12, 0.65, 12,
      roof, 0, 15.8, -1);

    for (const px of [-4, -2, 2, 4]) {
      box(g, 0.55, 7, 0.55,
        royalWhite, px, 3.5, 10);
    }

    box(g, 3.5, 4.5, 0.3,
      material(0x342a24), 0, 2.25, 9.7);

    for (const px of [-7, 7]) {
      box(g, 2.5, 3, 0.15,
        glass, px, 5.5, 9.65);
    }

    sign(g, "SIYAL HOUSE",
      17, "#28231d", "#f2d59b");

    finish(g, x, z);
  }

  /* FINISH BUILDING */

  function finish(g, x, z) {
    g.position.set(x, 0, z);
    city.add(g);
  }

  /* CREATE INSTANCED MESHES */

  function finalizeBatches() {
    city.updateMatrixWorld(true);

    Object.keys(batches).forEach(function (key) {
      const batch = batches[key];
      const count = batch.records.length;

      if (!count) return;

      const mesh = new T.InstancedMesh(
        batch.geometry,
        batch.material,
        count
      );

      mesh.name = "BuildingParts_Instanced";
      mesh.castShadow = false;
      mesh.receiveShadow = false;

      for (let i = 0; i < count; i++) {
        const record = batch.records[i];

        record.parent.updateMatrixWorld(true);

        worldMatrix.multiplyMatrices(
          record.parent.matrixWorld,
          record.matrix
        );

        mesh.setMatrixAt(i, worldMatrix);
      }

      mesh.instanceMatrix.needsUpdate = true;

      if (mesh.computeBoundingSphere) {
        mesh.computeBoundingSphere();
      }

      city.add(mesh);
    });
  }

  /* BUILD COMPLETE CITY */

  function buildCity() {
    if (built) return;

    const centers = [];

    for (let p = -270; p <= 270; p += 60) {
      centers.push(p);
    }

    const shopNames = [
      "CITY MART",
      "CITY PHARMACY",
      "FASHION HOUSE",
      "TECH WORLD",
      "GROCERY STORE",
      "LITTLE CAFE",
      "MOBILE ZONE",
      "BOOK SHOP",
      "SUPERMARKET",
      "BAKERY"
    ];

    let style = 0;

    for (let zi = 0; zi < centers.length; zi++) {
      for (let xi = 0; xi < centers.length; xi++) {
        const x = centers[xi];
        const z = centers[zi];

        style++;

        if (x === 30 && z === 30) {
          siyAlHouse(x, z);

        } else if (x === -90 && z === 30) {
          mall(x, z);

        } else if (x === 90 && z === -90) {
          hospital(x, z);

        } else if (x === -150 && z === -90) {
          school(x, z);

        } else if (x === 150 && z === 90) {
          fuelStation(x, z);

        } else if (x === -30 && z === 90) {
          djShop(x, z);

        } else {
          const pattern = (xi * 7 + zi * 11) % 10;
          const downtown =
            Math.abs(x) <= 150 && Math.abs(z) <= 150;

          if (downtown && pattern === 0) {
            skyscraper(x, z, style);

          } else if (downtown && pattern === 1) {
            officeTower(x, z, style);

          } else if (pattern === 2 || pattern === 7) {
            hotel(x, z, style);

          } else if (pattern === 3 || pattern === 8) {
            shop(
              x,
              z,
              shopNames[(xi + zi * 3) % shopNames.length],
              style
            );

          } else if (pattern === 4 || pattern === 9) {
            apartment(x, z, style);

          } else {
            house(x, z, style);
          }
        }
      }
    }

    finalizeBatches();
    built = true;

    console.log(
      "Little World: Buildings V14 ready",
      centers.length * centers.length,
      "building locations"
    );
  }

  /* PUBLIC API */

  api.buildings = city;

  api.addBuildings = function (scene) {
    if (!scene || !scene.isScene) {
      console.error("Buildings.js: Valid Three.js scene nahi mili.");
      return false;
    }

    try {
      buildCity();

      if (city.parent !== scene) {
        scene.add(city);
      }

      return true;

    } catch (error) {
      console.error("Buildings.js error:", error);
      return false;
    }
  };

})();
           
