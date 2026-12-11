
/* LITTLE WORLD ❤️ GTA STYLE CITY MAP V1
   Actual city grid + roads + buildings + player GPS
   Three.js r128 | Lightweight Canvas Renderer
*/
(function () {
  "use strict";

  const api = window.LittleWorld;
  const P = api && api.playerCharacters;

  if (!P) {
    console.error("CityMap: PlayerCharacters.js nahi mili.");
    return;
  }

  const SIZE = 300;
  const CENTER = SIZE / 2;
  const ROAD_LINES = [];

  for (let p = -240; p <= 240; p += 60) {
    ROAD_LINES.push(p);
  }

  const BUILDING_CENTERS = [];

  for (let p = -270; p <= 270; p += 60) {
    BUILDING_CENTERS.push(p);
  }

  const ZOOMS = [100, 150, 220, 300];
  let zoomIndex = 1;
  let mapBox = null;
  let zoomButtons = null;

  function specialSize(x, z) {
    if (x === 30 && z === 30) return [20, 19];
    if (x === -90 && z === 30) return [48, 23];
    if (x === 90 && z === -90) return [38, 20];
    if (x === -150 && z === -90) return [28, 21];
    if (x === 150 && z === 90) return [25, 20];
    if (x === -30 && z === 90) return [23, 18];

    return [20, 17];
  }

  function mapPoint(x, z, player, scale) {
    return {
      x: CENTER + (x - player.x) * scale,
      y: CENTER + (z - player.z) * scale
    };
  }

  function drawRoads(ctx, player, scale) {
    ctx.lineCap = "butt";

    ROAD_LINES.forEach(z => {
      const y = mapPoint(0, z, player, scale).y;

      ctx.strokeStyle = "#b7b5a8";
      ctx.lineWidth = 18 * scale;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(SIZE, y);
      ctx.stroke();

      ctx.strokeStyle = "#292e32";
      ctx.lineWidth = 14 * scale;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(SIZE, y);
      ctx.stroke();

      ctx.strokeStyle = "#d8bd65";
      ctx.lineWidth = Math.max(0.6, 0.32 * scale);
      ctx.setLineDash([5 * scale, 7 * scale]);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(SIZE, y);
      ctx.stroke();
      ctx.setLineDash([]);
    });

    ROAD_LINES.forEach(x => {
      const px = mapPoint(x, 0, player, scale).x;

      ctx.strokeStyle = "#b7b5a8";
      ctx.lineWidth = 18 * scale;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, SIZE);
      ctx.stroke();

      ctx.strokeStyle = "#292e32";
      ctx.lineWidth = 14 * scale;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, SIZE);
      ctx.stroke();

      ctx.strokeStyle = "#d8bd65";
      ctx.lineWidth = Math.max(0.6, 0.32 * scale);
      ctx.setLineDash([5 * scale, 7 * scale]);
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, SIZE);
      ctx.stroke();
      ctx.setLineDash([]);
    });
  }

  function drawBuildings(ctx, player, scale) {
    BUILDING_CENTERS.forEach(x => {
      BUILDING_CENTERS.forEach(z => {
        const size = specialSize(x, z);
        const pos = mapPoint(x, z, player, scale);

        const w = size[0] * scale;
        const h = size[1] * scale;

        if (
          pos.x + w / 2 < 0 ||
          pos.x - w / 2 > SIZE ||
          pos.y + h / 2 < 0 ||
          pos.y - h / 2 > SIZE
        ) return;

        ctx.fillStyle = "#7b817e";
        ctx.fillRect(
          pos.x - w / 2,
          pos.y - h / 2,
          w,
          h
        );

        ctx.fillStyle = "#c2bda9";
        ctx.fillRect(
          pos.x - w / 2 + 1,
          pos.y - h / 2 + 1,
          Math.max(1, w - 2),
          Math.max(1, h - 2)
        );

        ctx.strokeStyle = "#555f5c";
        ctx.lineWidth = 1;
        ctx.strokeRect(
          pos.x - w / 2,
          pos.y - h / 2,
          w,
          h
        );

        ctx.fillStyle = "#82969a";
        ctx.fillRect(
          pos.x - w * 0.22,
          pos.y - h * 0.22,
          w * 0.44,
          h * 0.44
        );
      });
    });
  }

  function drawPOIs(ctx, player, scale) {
    const places = P.places || [];

    places.forEach(place => {
      const pos = mapPoint(place.x, place.z, player, scale);

      if (
        pos.x < -10 || pos.x > SIZE + 10 ||
        pos.y < -10 || pos.y > SIZE + 10
      ) return;

      const name = place.name.toUpperCase();

      let letter = name.charAt(0);

      if (name.includes("MALL")) letter = "M";
      else if (name.includes("HOSPITAL")) letter = "H";
      else if (name.includes("SCHOOL")) letter = "S";
      else if (name.includes("FUEL")) letter = "F";
      else if (name.includes("SIYAL")) letter = "S";
      else if (name.includes("DRY FRUITS")) letter = "D";
      else if (name.includes("PHARMACY")) letter = "P";
      else if (name.includes("CAFE")) letter = "C";
      else if (name.includes("FASHION")) letter = "F";
      else if (name.includes("TECH")) letter = "T";

      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#f0c96f";
      ctx.fill();

      ctx.strokeStyle = "#17242b";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "#18232b";
      ctx.font = "bold 7px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(letter, pos.x, pos.y + 0.3);
    });
  }

  function drawPlayer(ctx, playerObject) {
    ctx.save();
    ctx.translate(CENTER, CENTER);

    // Direction arrow
    ctx.rotate(-playerObject.rotation.y);

    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(9, 10);
    ctx.lineTo(0, 6);
    ctx.lineTo(-9, 10);
    ctx.closePath();

    ctx.fillStyle = "#36d9ff";
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();

    ctx.beginPath();
    ctx.arc(CENTER, CENTER, 17, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(54,217,255,.4)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function findNearest(player) {
    let nearest = null;
    let nearestDistance = Infinity;

    (P.places || []).forEach(place => {
      const dx = player.x - place.x;
      const dz = player.z - place.z;
      const distance = Math.sqrt(dx * dx + dz * dz);

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = place;
      }
    });

    return {
      place: nearest,
      distance: nearestDistance
    };
  }

  function drawMap() {
    const ctx = P.mapContext;
    const character = P.selected;

    if (!ctx || !character) return;

    const obj = character.object;
    const player = obj.position;
    const range = ZOOMS[zoomIndex];
    const scale = SIZE / (range * 2);

    ctx.clearRect(0, 0, SIZE, SIZE);

    ctx.save();

    // Round map clipping
    ctx.beginPath();
    ctx.arc(CENTER, CENTER, CENTER - 2, 0, Math.PI * 2);
    ctx.clip();

    // City ground
    ctx.fillStyle = "#354d3d";
    ctx.fillRect(0, 0, SIZE, SIZE);

    // Green city blocks
    ctx.fillStyle = "#496044";

    for (let x = -300; x <= 300; x += 60) {
      for (let z = -300; z <= 300; z += 60) {
        const pos = mapPoint(x, z, player, scale);

        ctx.fillRect(
          pos.x - 21 * scale,
          pos.y - 21 * scale,
          42 * scale,
          42 * scale
        );
      }
    }

    // Actual city roads
    drawRoads(ctx, player, scale);

    // Actual building positions
    drawBuildings(ctx, player, scale);

    // Named locations
    drawPOIs(ctx, player, scale);

    // Player position and direction
    drawPlayer(ctx, obj);

    // North indicator
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("N", CENTER, 18);

    ctx.restore();

    // Nearest location
    const nearest = findNearest(player);

    if (nearest.place && P.locationLabel) {
      P.locationLabel.textContent =
        nearest.distance < 35
          ? "YOU ARE AT: " + nearest.place.name
          : "NEAREST: " + nearest.place.name;
    }
  }

  function createZoomControls() {
    if (!mapBox || zoomButtons) return;

    zoomButtons = document.createElement("div");

    zoomButtons.id = "lwMapZoom";
    zoomButtons.innerHTML = `
      <button type="button" id="lwZoomIn">+</button>
      <button type="button" id="lwZoomOut">−</button>
    `;

    mapBox.appendChild(zoomButtons);

    const style = document.createElement("style");
    style.textContent = `
      #lwMapZoom {
        position:absolute;
        right:8px;
        bottom:8px;
        display:flex;
        flex-direction:column;
        gap:4px;
        z-index:10;
        pointer-events:auto;
      }

      #lwMapZoom button {
        width:25px;
        height:25px;
        border:1px solid #f3d38c;
        border-radius:50%;
        background:rgba(8,20,28,.88);
        color:white;
        font:bold 17px Arial;
        line-height:20px;
        padding:0;
        touch-action:manipulation;
      }

      #lwMapBox {
        border-radius:50% !important;
        border:3px solid #d9b86c !important;
        overflow:hidden !important;
        background:#354d3d !important;
        box-shadow:0 2px 14px rgba(0,0,0,.55);
        pointer-events:auto !important;
      }

      #lwMap {
        width:100% !important;
        height:100% !important;
        display:block !important;
      }

      #lwMapTitle {
        display:none !important;
      }

      #lwPlaceName {
        background:rgba(7,20,28,.88) !important;
        border:1px solid rgba(230,189,101,.7);
        color:#ffffff !important;
        border-radius:8px !important;
        padding:7px 9px !important;
      }

      @media (max-width:600px) {
        #lwMapBox {
          width:120px !important;
          height:120px !important;
        }
        #lwPlaceName {
          top:132px !important;
          left:8px !important;
          max-width:145px !important;
          font-size:9px !important;
        }
      }

      @media (min-width:601px) {
        #lwMapBox {
          width:158px !important;
          height:158px !important;
        }
      }
    `;

    document.head.appendChild(style);

    document.getElementById("lwZoomIn").addEventListener(
      "click",
      function (e) {
        e.stopPropagation();
        zoomIndex = Math.max(0, zoomIndex - 1);
        drawMap();
      }
    );

    document.getElementById("lwZoomOut").addEventListener(
      "click",
      function (e) {
        e.stopPropagation();
        zoomIndex = Math.min(ZOOMS.length - 1, zoomIndex + 1);
        drawMap();
      }
    );
  }

  function setupMap() {
    mapBox = document.getElementById("lwMapBox");

    if (!mapBox) {
      console.error("CityMap: lwMapBox nahi mila.");
      return;
    }

    P.mapCanvas = document.getElementById("lwMap");
    P.mapContext = P.mapCanvas
      ? P.mapCanvas.getContext("2d")
      : null;

    P.locationLabel = document.getElementById("lwPlaceName");

    if (!P.mapContext) {
      console.error("CityMap: Canvas context nahi mila.");
      return;
    }

    createZoomControls();
    drawMap();

    console.log("Little World GTA City Map V1 ready ❤️");
  }

  // Existing UI ko preserve karke map upgrade karo.
  const originalBuildUI = P.buildUI;

  P.buildUI = function () {
    originalBuildUI.call(this);
    setupMap();
  };

  // Existing update loop isi function ko call karta hai.
  P.updateMap = function () {
    drawMap();
  };

})();
