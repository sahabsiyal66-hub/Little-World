
/* LITTLE WORLD ❤️
   PLAYER CHARACTERS V1
   Separate male + female main characters
   Existing NPCs remain untouched.
   Three.js r128
*/

(function () {
  "use strict";

  const T = window.THREE;
  const api = window.LittleWorld = window.LittleWorld || {};

  if (!T) {
    console.error("PlayerCharacters: THREE.js missing");
    return;
  }

  const Players = {
    scene: null,
    loading: false,
    ready: false,
    error: null,
    characters: [],
    mixers: [],

    models: [
      {
        name: "male",
        url: "./little-world-male.glb",
        x: -1.15,
        z: 0
      },
      {
        name: "female",
        url: "./little-world-female.glb",
        x: 1.15,
        z: 0
      }
    ],

    prepare: function (root, name) {
      let meshes = 0;

      root.traverse(function (obj) {
        if (!obj.isMesh) return;

        meshes++;
        obj.castShadow = false;
        obj.receiveShadow = false;
        obj.frustumCulled = true;
      });

      if (!meshes) {
        throw new Error(name + " model mein mesh nahi mila");
      }

      root.updateMatrixWorld(true);

      let bounds = new T.Box3().setFromObject(root);
      const size = new T.Vector3();
      const center = new T.Vector3();

      bounds.getSize(size);

      if (!isFinite(size.y) || size.y < 0.05) {
        throw new Error(name + " model ki height valid nahi");
      }

      root.scale.multiplyScalar(1.7 / size.y);
      root.updateMatrixWorld(true);

      bounds = new T.Box3().setFromObject(root);
      bounds.getCenter(center);

      root.position.x -= center.x;
      root.position.z -= center.z;
      root.position.y -= bounds.min.y;

      root.updateMatrixWorld(true);

      return root;
    },

    loadOne: function (model) {
      return new Promise(function (resolve, reject) {
        if (!T.GLTFLoader) {
          reject(new Error("GLTFLoader available nahi"));
          return;
        }

        const loader = new T.GLTFLoader();

        loader.load(
          model.url,

          function (gltf) {
            try {
              if (!gltf || !gltf.scene) {
                throw new Error(model.name + " GLB empty hai");
              }

              const root = Players.prepare(
                gltf.scene,
                model.name
              );

              root.position.set(model.x, 0, model.z);
              root.rotation.y = Math.PI;

              Players.scene.add(root);

              if (
                gltf.animations &&
                gltf.animations.length
              ) {
                const mixer = new T.AnimationMixer(root);

                const clip = gltf.animations.find(function (item) {
                  return /idle|stand/i.test(item.name || "");
                }) || gltf.animations[0];

                mixer.clipAction(clip).play();
                Players.mixers.push(mixer);
              }

              Players.characters.push({
                name: model.name,
                object: root
              });

              console.log(
                "Main character loaded:",
                model.name
              );

              resolve(root);

            } catch (error) {
              reject(error);
            }
          },

          function (event) {
            if (event.lengthComputable) {
              console.log(
                model.name + " main character:",
                Math.round(
                  event.loaded / event.total * 100
                ) + "%"
              );
            }
          },

          reject
        );
      });
    },

    addPlayerCharacters: function (scene) {
      if (!scene || !scene.isScene) {
        this.error = "Invalid scene";
        return false;
      }

      if (
        this.scene === scene &&
        (this.loading || this.ready)
      ) {
        return true;
      }

      this.scene = scene;
      this.loading = true;
      this.error = null;

      Promise.allSettled(
        this.models.map(function (model) {
          return Players.loadOne(model);
        })
      ).then(function (results) {
        const failed = results.filter(function (result) {
          return result.status === "rejected";
        });

        Players.loading = false;
        Players.ready = Players.characters.length > 0;

        if (failed.length) {
          Players.error = failed.map(function (result) {
            return result.reason && result.reason.message
              ? result.reason.message
              : String(result.reason);
          }).join("; ");

          console.error(
            "Player character load issue:",
            Players.error
          );
        }

        console.log(
          "Main characters ready:",
          Players.characters.length + "/2"
        );
      });

      return true;
    },

    updatePlayerCharacters: function (delta) {
      if (!this.mixers.length) return;

      const dt = Math.min(
        Math.max(delta || 0, 0),
        0.1
      );

      this.mixers.forEach(function (mixer) {
        mixer.update(dt);
      });
    },

    getStatus: function () {
      return {
        loading: this.loading,
        ready: this.ready,
        count: this.characters.length,
        error: this.error
      };
    }
  };

  api.playerCharacters = Players;

  api.addPlayerCharacters =
    Players.addPlayerCharacters.bind(Players);

  api.updatePlayerCharacters =
    Players.updatePlayerCharacters.bind(Players);

  console.log(
    "Little World PlayerCharacters V1 ready ❤️"
  );

})();
        
