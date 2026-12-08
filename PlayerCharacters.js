
/* LITTLE WORLD ❤️
   PLAYER CHARACTERS V2
   Unique male and female faces
   NPC system untouched
*/

(function () {
  "use strict";

  const T = window.THREE;
  const api = window.LittleWorld = window.LittleWorld || {};

  if (!T || !T.GLTFLoader) {
    console.error("PlayerCharacters: THREE or GLTFLoader missing");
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

    setColor: function (material, color) {
      if (!material) return;

      const list = Array.isArray(material)
        ? material
        : [material];

      list.forEach(function (mat) {
        if (mat && mat.color) {
          mat = mat.clone();
          mat.color.set(color);
        }
      });
    },

    styleFace: function (root, gender) {
      const male = gender === "male";

      const colors = male
        ? {
            skin: 0xb97955,
            hair: 0x17151c,
            eyes: 0x69401f,
            brows: 0x211713,
            mouth: 0x713d35
          }
        : {
            skin: 0xd89a78,
            hair: 0x54271d,
            eyes: 0x42634a,
            brows: 0x49251d,
            mouth: 0x984d58
          };

      root.traverse(function (obj) {
        if (!obj.isMesh) return;

        const name = (obj.name || "").toLowerCase();

        let color = null;

        if (
          name === "head" ||
          name.indexOf("ear") !== -1 ||
          name === "nose" ||
          name.indexOf("neck") !== -1
        ) {
          color = colors.skin;
        }

        if (
          name.indexOf("hair") !== -1 ||
          name === "beard"
        ) {
          color = colors.hair;
        }

        if (name.indexOf("iris") !== -1) {
          color = colors.eyes;
        }

        if (name.indexOf("brow") !== -1) {
          color = colors.brows;
        }

        if (name.indexOf("mouth") !== -1) {
          color = colors.mouth;
        }

        if (color !== null) {
          const original = obj.material;

          if (Array.isArray(original)) {
            obj.material = original.map(function (mat) {
              const copy = mat.clone();
              if (copy.color) copy.color.set(color);
              return copy;
            });
          } else if (original) {
            obj.material = original.clone();
            if (obj.material.color) {
              obj.material.color.set(color);
            }
          }
        }

        obj.castShadow = false;
        obj.receiveShadow = false;
        obj.frustumCulled = true;
      });
    },

    prepare: function (root, gender) {
      let meshes = 0;

      root.traverse(function (obj) {
        if (obj.isMesh) meshes++;
      });

      if (!meshes) {
        throw new Error(gender + " model mein mesh nahi mila");
      }

      this.styleFace(root, gender);

      root.updateMatrixWorld(true);

      let bounds = new T.Box3().setFromObject(root);
      const size = new T.Vector3();
      const center = new T.Vector3();

      bounds.getSize(size);

      if (!isFinite(size.y) || size.y < 0.05) {
        throw new Error(gender + " model ki height invalid hai");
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
        const loader = new T.GLTFLoader();

        loader.load(
          model.url,

          function (gltf) {
            try {
              if (!gltf || !gltf.scene) {
                throw new Error(model.name + " model empty hai");
              }

              const root = Players.prepare(
                gltf.scene,
                model.name
              );

              root.position.set(model.x, 0, model.z);
              root.rotation.y = Math.PI;

              Players.scene.add(root);

              if (gltf.animations && gltf.animations.length) {
                const mixer = new T.AnimationMixer(root);
                mixer.clipAction(gltf.animations[0]).play();
                Players.mixers.push(mixer);
              }

              Players.characters.push({
                name: model.name,
                object: root
              });

              console.log("Main character loaded:", model.name);
              resolve(root);

            } catch (error) {
              reject(error);
            }
          },

          undefined,
          reject
        );
      });
    },

    addPlayerCharacters: function (scene) {
      if (!scene || !scene.isScene) return false;

      if (this.scene === scene && (this.loading || this.ready)) {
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
        Players.loading = false;
        Players.ready = Players.characters.length > 0;

        const failed = results.filter(function (r) {
          return r.status === "rejected";
        });

        if (failed.length) {
          Players.error = failed.map(function (r) {
            return String(r.reason);
          }).join("; ");

          console.error("Character loading issue:", Players.error);
        }

        console.log(
          "Unique main characters ready:",
          Players.characters.length + "/2"
        );
      });

      return true;
    },

    updatePlayerCharacters: function (delta) {
      const dt = Math.min(Math.max(delta || 0, 0), 0.1);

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

  console.log("Little World PlayerCharacters V2 ready ❤️");

})();
       
