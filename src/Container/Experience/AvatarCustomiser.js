import React, { Component } from "react";
import * as BABYLON from "babylonjs";
import "babylonjs-loaders";

import BabylonScene from "./Scene";
import type { SceneEventArgs } from "./Scene";
import { SceneLoader } from "babylonjs";
import { retargetAnims } from "./Player";

type Props = {};

class AvatarCustomiser extends Component<Props, {}> {
  constructor(props) {
    super(props);

    this.canvas = "";
    this.engine = "";
    this.scene = "";
    this.camera = "";
    this.light = "";
    this.state = {};

    this.data = "";

    this.genders = [
      {
        root: "",
      },
      {
        root: "",
      },
    ];

    this.resetClothes = [
      {
        T: null,
        B: null,
        H: null,
        Shoes: null,
      },
      {
        T: null,
        B: null,
        H: null,
        Shoes: null,
      },
    ];

    this.avatarConfig = {
      Gender: 0,
      Beard: 0,
      Eyeglass: 0,
      Hair: 0,
      T: 0,
      B: 0,
      skinColor: "#B87352",
    };
    this.Holder = "";
  }
  onSceneMount = (e: SceneEventArgs) => {
    const { canvas, scene, engine } = e;
    this.canvas = canvas;
    this.engine = engine;
    this.scene = scene;

    this.setupCamera();
    this.setupLights();
    this.fetchData();
    // this.loadModel();
    engine.hideLoadingUI();

    engine.runRenderLoop(() => {
      if (scene) {
        scene.render();
      }
    });
  };

  setupCamera = () => {
    this.camera = new BABYLON.ArcRotateCamera(
      "Camera",
      1.57,
      1.3,
      4.2,
      new BABYLON.Vector3(0, 1.7, 0),
      this.scene
    );
    this.camera.attachControl(this.canvas, false);
    this.camera.fov = 1;
    this.camera.minZ = 0;
    this.camera.upperRadiusLimit = 4.2;
    this.camera.lowerRadiusLimit = 4.2;
  };

  resetCamera = () => {
    this.camera.alpha = 1.57;
    this.camera.beta = 1.3;
  };

  fetchData = () => {
    fetch("/avatarData.json", {})
      .then((res) => res.json())
      .then((data) => {
        this.data = data;
        this.loadModel();
      });
  };

  setupLights = () => {
    const light = new BABYLON.HemisphericLight(
      "light1",
      new BABYLON.Vector3(0, 1, 0),
      this.scene
    );
    light.intensity = 1.5;
    this.scene.clearColor = BABYLON.Color3.White();
  };

  loadModel = () => {
    SceneLoader.ImportMesh(
      "",
      "/",
      "male_armature_new.glb",
      this.scene,
      (mesh, particleSystems, skeleton, animationGroups) => {
        this.genders[0].root = mesh[0];

        mesh[0].position = new BABYLON.Vector3(0, 0, 0);
        mesh[0].rotation = new BABYLON.Vector3(0, Math.PI, 0);
        mesh[0].scaling = new BABYLON.Vector3(2, 2, -2);
        mesh[0].animations.push(...animationGroups);

        this.importAnimsFromSkeleton(mesh[0]);

        const shadow = BABYLON.MeshBuilder.CreateDisc(
          "shadow",
          { radius: 0.5 },
          this.scene
        );
        shadow.parent = mesh[0];
        shadow.rotation = new BABYLON.Vector3(Math.PI / 2, Math.PI, 0);
        const shadowMat = new BABYLON.StandardMaterial("shadowMat", this.scene);
        shadow.material = shadowMat;
        this.Holder = mesh[0];
        this.avatarConfig.Gender = 0;
        this.scene.debugLayer.show();
        this.resetCharacter(mesh[0], 0);
      }
    );

    SceneLoader.ImportMesh(
      "",
      "/",
      "female_armature_new.glb",
      this.scene,
      (mesh, particleSystems, skeleton, animationGroups) => {
        this.genders[1].root = mesh[0];
        mesh[0].setEnabled(false);

        mesh[0].position = new BABYLON.Vector3(0, 0, 0);
        mesh[0].rotation = new BABYLON.Vector3(0, Math.PI, 0);
        mesh[0].scaling = new BABYLON.Vector3(2, 2, -2);
        mesh[0].animations.push(...animationGroups);

        this.importAnimsFromSkeleton(mesh[0]);

        const shadow = BABYLON.MeshBuilder.CreateDisc(
          "shadow",
          { radius: 0.5 },
          this.scene
        );
        shadow.parent = mesh[0];
        shadow.rotation = new BABYLON.Vector3(Math.PI / 2, Math.PI, 0);
        const shadowMat = new BABYLON.StandardMaterial("shadowMat", this.scene);
        shadow.material = shadowMat;
        this.resetCharacter(mesh[0], 1);
      }
    );
  };

  importAnimsFromSkeleton = (target) => {
    BABYLON.SceneLoader.ImportMeshAsync(
      "",
      "Skeleton_2.glb",
      "",
      this.scene
    ).then((meshes) => {
      const animSkeleton = meshes.skeletons[0];

      const animations = retargetAnims(target, meshes.animationGroups);

      target.animations = animations;
      const idleAnim = target.animations.find(
        (anim) => anim.name === "BREATHING_IDLE_ANIM"
      );
      idleAnim.play(true);

      animSkeleton.dispose();
      meshes.animationGroups.forEach((ag) => {
        ag.dispose();
      });
      meshes.meshes[0].dispose();
    });
  };

  playIdleAnim = (animGroups) => {
    const idle = animGroups.find((anim) => anim.name === "BREATHING_IDLE_ANIM");
    idle.play(true);
  };

  resetCharacter = async (character, genderIndex) => {
    const skeleton = character.getChildMeshes()[0].skeleton;
    const Genders = Object.keys(this.data.Gender);
    const clothKeys = Object.keys(this.resetClothes[genderIndex]);

    clothKeys.forEach(async (clothObj) => {
      if (this.resetClothes[genderIndex][clothObj] == null) {
        const importedAssetContainer =
          await BABYLON.SceneLoader.LoadAssetContainerAsync(
            `clothes/${this.data.Gender[Genders[genderIndex]][clothObj][0]}`,
            "",
            this.scene
          );
        const ch_Nodes = character.getDescendants(true);
        ch_Nodes.forEach((child) => {
          if (
            child.name.includes(`_${clothObj}_`) ||
            child.name.includes("_TB_")
          ) {
            child.dispose();
          }
        });
        this.resetClothes[genderIndex][clothObj] = importedAssetContainer;
      }

      const importedAsset = this.resetClothes[genderIndex][
        clothObj
      ].instantiateModelsToScene((s) => s, false, { doNotInstantiate: true });

      const nodes = importedAsset.rootNodes[0].getDescendants(true);
      const dress = nodes[0];

      nodes.forEach((child) => {
        if (child.name != "main" && child.name != dress.name) {
          console.log(child);
          child.skeleton = skeleton;
          child.parent = dress;
        }
      });

      dress.parent = character;
      dress.rotation = BABYLON.Vector3.Zero();
      dress.scaling = BABYLON.Vector3.One();
      importedAsset.skeletons[0].dispose();
      importedAsset.rootNodes[0].dispose();
    });

    // const importedAsset2 = await BABYLON.SceneLoader.ImportMeshAsync(
    //   "",
    //   `clothes/${this.data.Gender[Genders[genderIndex]].B[0]}`,
    //   "",
    //   this.scene
    // );
    // // ch_Nodes.forEach((child) => {
    // //   if (child.name.includes("_B_") || child.name.includes("_TB_")) {
    // //     child.dispose();
    // //   }
    // // });
    // const nodes2 = importedAsset2.meshes[0].getDescendants(true);
    // const dress2 = nodes2[0];

    // nodes2.forEach((child) => {
    //   if (child.name != "main" && child.name != dress2.name) {
    //     child.skeleton = skeleton;
    //     child.parent = dress2;
    //   }
    // });

    // dress2.parent = character;
    // dress2.rotation = BABYLON.Vector3.Zero();
    // dress2.scaling = BABYLON.Vector3.One();
    // importedAsset2.skeletons[0].dispose();
    // importedAsset2.meshes[0].dispose();
  };

  stopBabylonRenderLoop = () => {
    this.engine.stopRenderLoop();
  };

  switchProps = async (propName, i) => {
    if (propName === "Gender") {
      this.genders[i].root.setEnabled(true);
      this.Holder.setEnabled(false);
      this.Holder = this.genders[i].root;
      this.avatarConfig.Gender = i;

      // await this.resetCharacter(this.genders[i].root, i);
      return;
    }
    const skeleton = this.Holder.getChildMeshes()[0].skeleton;
    const Genders = Object.keys(this.data.Gender);
    const meshUrl = `clothes/${
      this.data.Gender[Genders[this.avatarConfig.Gender]][propName][i]
    }`;
    const importedAsset = await BABYLON.SceneLoader.ImportMeshAsync(
      "",
      meshUrl,
      "",
      this.scene
    );

    const nodes = importedAsset.meshes[0].getDescendants(true);
    const dress = nodes.filter((value) => value.name != "main")[0];
    let ch_Nodes = this.Holder.getDescendants(true);

    const promises = [];
    const propNameInitial = propName;
    ch_Nodes.forEach((child) => {
      if (child.name.includes("_TB_") && !meshUrl.includes("_TB_")) {
        promises.push(
          this.resetCharacter(this.Holder, this.avatarConfig.Gender)
        );
      }
    });
    await Promise.all(promises);

    ch_Nodes = this.Holder.getDescendants(true);
    ch_Nodes.forEach((child) => {
      if (
        child.name.includes(`_${propNameInitial}_`) ||
        child.name.includes("_TB_")
      ) {
        child.dispose();
      }
      if (
        meshUrl.includes("_TB_") &&
        (child.name.includes("_T_") || child.name.includes("_B_"))
      ) {
        child.dispose();
      }
    });

    nodes.forEach((child) => {
      if (child.name != "main" && child.name != dress.name) {
        child.skeleton = skeleton;
        child.parent = dress;
      }
    });

    dress.parent = this.Holder;
    dress.rotation = BABYLON.Vector3.Zero();
    dress.scaling = BABYLON.Vector3.One();
    importedAsset.skeletons[0].dispose();
    importedAsset.meshes[0].dispose();
  };

  changeSkinColor = (color) => {
    this.Holder.getChildMeshes().forEach((mesh) => {
      if (mesh.name.includes("BASE")) {
        mesh.material.albedoColor =
          BABYLON.Color3.FromHexString(color).toLinearSpace();
      }
    });
  };

  render() {
    return <BabylonScene id="model_Render" onSceneMount={this.onSceneMount} />;
  }
}

export default AvatarCustomiser;
