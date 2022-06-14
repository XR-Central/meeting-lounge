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

    this.previousProps = {
      Gender: 0,
      Beard: 0,
      Eyeglass: 0,
      Hair: 0,
      Top: 0,
      Bottom: 0,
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
    this.loadModel();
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
        console.log(this.data);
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
        this.resetCharacter(mesh[0], skeleton[0]);
        this.scene.debugLayer.show();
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
    });
  };

  playIdleAnim = (animGroups) => {
    const idle = animGroups.find((anim) => anim.name === "BREATHING_IDLE_ANIM");
    idle.play(true);
  };

  resetCharacter = (character, skeleton) => {
    BABYLON.SceneLoader.ImportMesh(
      "",
      "clothes/male/M_Default.glb",
      "",
      this.scene,
      (mesh) => {
        console.log(mesh);
        const nodes = mesh[0].getDescendants(true);
        const dress = nodes[0];

        nodes.forEach((child) => {
          if (child.name != "main" && child.name != dress.name) {
            child.skeleton = skeleton;
            child.parent = dress;
            mesh?.skeleton?.dispose();
          }
        });

        dress.parent = character;
        dress.rotation = BABYLON.Vector3.Zero();
        dress.scaling = BABYLON.Vector3.One();
      }
    );
  };

  stopBabylonRenderLoop = () => {
    this.engine.stopRenderLoop();
  };

  switchProps = (propName, i) => {
    if (propName === "Gender") {
      this.genders[i].root.setEnabled(true);
      this.Holder.setEnabled(false);
      this.Holder = this.genders[i].root;
      this.resetCharacter();
      return;
    }
    this.Holder._children[0].getChildren().forEach((mesh) => {
      if (mesh.name == `${propName}_${this.previousProps[propName]}`) {
        mesh.setEnabled(false);
      }
    });
    this.Holder._children[0].getChildren().forEach((mesh) => {
      if (mesh.name === `${propName}_${i}`) {
        mesh.setEnabled(true);
        this.previousProps[propName] = i;
      }
    });
    // this.Holder.getChildMeshes().forEach((ch_mesh) => {
    //   if (ch_mesh.name == propName + `_${this.selectedProps[propName]}`) {
    //     ch_mesh.setEnabled(false);
    //   }
    // });

    // this.Holder._children[0].getChildren().forEach((mesh) => {
    //   if (mesh.name === `${propName}_${this.previousProps[propName]}`) {
    //     mesh.setEnabled(false);
    //     this.previousProps[propName] = i;
    //   }

    //   if (mesh.name === `${propName}_${i}`) {
    //     mesh.setEnabled(true);
    //   }
    // });

    // this.scene.getMeshByName(`${propName}_${this.selectedProps[propName]}`) ||
    //   this.scene.getTransformNodeByName(
    //     `${propName}_${this.selectedProps[propName]}`
    //   );
    // propMesh.setEnabled(false);
    // this.selectedProps[propName] = i;
    // propMesh =
    //   this.scene.getMeshByName(`${propName}_${i}`) ||
    //   this.scene.getTransformNodeByName(`${propName}_${i}`);
    // propMesh.setEnabled(true);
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
