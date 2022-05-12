import React, { Component } from "react";
import * as BABYLON from "babylonjs";
import "babylonjs-loaders";

import mainModel from "../../assets/XRC New Lounge(For Mobile).glb";
import zone from "../../assets/MeetnGreet_Mobile.glb";

import BabylonScene from "./Scene";
import type { SceneEventArgs } from "./Scene";
import { enableNavigation, pointerEvents } from "./Navigation";
import {
  inputController,
  keyboardEvents,
  localPlayer,
  spawnLocalPlayer,
} from "./Player";
import { onAnimPlayed, socket } from "./Multiplayer/Network";
import {
  joinCall,
  startScreenShare,
} from "../AgoraVideoService/agoraVideoService";
import { store } from "../../Redux/redux";
import { UPDATE_ZONE } from "../../Redux/actions/userDataAction";

export let currentSelectedMesh = null;
export let screenShareonMesh = null;
export let currentLoadedModel = null;
export let loadZone1 = null;
export let loadZone2 = null;
export let resetTexture = null;
export let resetMeshEvents = null;

type Props = {
  setopenModal: any,
  setModalContent: any,
  setModalfullScreen: any,
  setcolor: any,
  setisloading: any,
  setpercent: any,
  setModalContent: any,
  setcurrentMesh: any,
};

class Viewer extends Component<Props, {}> {
  constructor(props) {
    super(props);

    this.canvas = "";
    this.engine = "";
    this.scene = "";
    this.camera = "";
    this.light = "";
    this.height = "";
    screenShareonMesh = this.screenShareonMesh;
    loadZone1 = this.setupScene;
    loadZone2 = this.setupZone;
    resetTexture = this.resetTextureonMesh;
    resetMeshEvents = this.resetActionManager;
    this.state = {};
  }
  onSceneMount = (e: SceneEventArgs) => {
    const { canvas, scene, engine } = e;
    this.canvas = canvas;
    this.engine = engine;
    this.scene = scene;

    this.setupCamera();
    this.setupLights();

    pointerEvents(this.scene, this.camera);
    keyboardEvents(this.scene);

    spawnLocalPlayer(socket.id, this.camera, this.scene).then(() => {
      this.setupScene();
      joinCall("mainChannel");
    });

    engine.hideLoadingUI();

    document.onkeydown = (e) => {
      if (e.key === "z") {
        currentSelectedMesh = null;
        this.setupZone();
      }
      if (e.key === "x") {
        currentSelectedMesh = null;
        this.setupScene();
      }
    };

    engine.runRenderLoop(() => {
      if (scene) {
        scene.render();
        inputController(this.camera, scene);
        if (localPlayer) {
          if (localPlayer.parent.position.y != this.height) {
            localPlayer.parent.position.y = this.height;
          }
        }
      }
    });
  };

  setupCamera = () => {
    this.camera = new BABYLON.ArcRotateCamera(
      "Camera",
      1.57,
      1.4,
      9,
      new BABYLON.Vector3(0, 2, 30),
      this.scene
    );
    this.camera.attachControl(this.canvas, false);
    // this.camera.checkCollisions = true;
    this.camera.fov = 1;
    this.camera.minZ = 0;
    this.camera.upperRadiusLimit = 7.5;
    this.camera.lowerRadiusLimit = 7.5;
    this.camera.keysUp.pop(38);
    this.camera.keysDown.pop(40);
    this.camera.keysLeft.pop(37);
    this.camera.keysRight.pop(39);

    this.camera.keysLeft.push(68);
    this.camera.keysRight.push(65);
  };

  setupLights = () => {
    const light = new BABYLON.HemisphericLight(
      "light1",
      new BABYLON.Vector3(0, 1, 0),
      this.scene
    );
    light.intensity = 0.7;

    const images = [
      "./skybox/nx.jpg",
      "./skybox/py.jpg",
      "./skybox/nz.jpg",
      "./skybox/px.jpg",
      "./skybox/ny.jpg",
      "./skybox/pz.jpg",
    ];

    const envTex = new BABYLON.CubeTexture.CreateFromImages(images, this.scene);
    this.scene.environmentIntensity = 1.6;

    const skybox = this.scene.createDefaultSkybox(envTex, true, 10000);
    skybox.material.reflectionTexture.rotationY = 3;
  };

  startAnimation = (animName) => {
    for (let index = 0; index < localPlayer.animations.length; index++) {
      const element = localPlayer.animations[index];
      if (element.name === animName) {
        element.play(false);
        onAnimPlayed(animName);
        localPlayer["currentAnim"] = index;
        element.onAnimationGroupEndObservable.add(() => {
          const idleAnim = localPlayer.animations.find(
            (anim) => anim.name === "Idle"
          );
          idleAnim.play(true);
        });
      } else {
        element.stop();
      }
    }
  };

  takeSelfie = () => {
    BABYLON.ScreenshotTools.CreateScreenshot(
      this.engine,
      this.camera,
      {
        width: this.engine.getRenderWidth(),
        height: this.engine.getRenderHeight(),
      },
      (selfie) => {
        this.fade(document.getElementById("studio"), 1000);

        setTimeout(() => {
          this.download(selfie, "selfie.png");
        }, 1250);
      }
    );
  };

  fade = (element, duration) => {
    (function increment(value = 0) {
      element.style.opacity = String(value);
      if (element.style.opacity !== "1") {
        setTimeout(() => {
          increment(value + 0.1);
        }, duration / 10);
      }
    })();
  };

  download = (dataurl, filename) => {
    const link = document.createElement("a");
    link.href = dataurl;
    link.download = filename;
    link.click();
  };

  setupScene = () => {
    if (currentLoadedModel) {
      let childMeshes = currentLoadedModel.getChildMeshes();
      childMeshes.forEach((mesh) => {
        mesh?.material?.dispose();
      });
      currentLoadedModel.dispose();
      currentLoadedModel = null;
    }
    BABYLON.SceneLoader.ImportMesh(
      "",
      mainModel,
      "",
      this.scene,
      (loadedMeshes) => {
        let rootMesh = loadedMeshes[0];
        currentLoadedModel = rootMesh;

        rootMesh.scaling = new BABYLON.Vector3(1.6, 1.6, -1.6);

        enableNavigation(rootMesh);
        this.height = 1.3;
        this.camera.alpha = 3.13;
        this.camera.beta = 1.5;
        localPlayer.parent.position = new BABYLON.Vector3(2, 1.3, -8.5);
        localPlayer.parent.rotation = new BABYLON.Vector3(0, -Math.PI / 2, 0);

        let meshes = [{ meshName: "MainScreen" }];
        meshes.forEach((mesh) => {
          const mat = new BABYLON.StandardMaterial(`${mesh.meshName}_mat`);
          let tv = this.scene.getMeshByName(mesh.meshName);
          let texture = new BABYLON.Texture(
            "/video thumbnailss.jpg",
            this.scene,
            false,
            false
          );
          mat.emissiveTexture = texture;
          tv.material = mat;
          tv["thumbnail"] = texture;
        });

        this.bindMeshInteraction(meshes);
        this.props.setisloading(false);
        // this.scene.debugLayer.show();
      },
      (e) => {
        this.props.setpercent(Math.floor((e.loaded / 4538368) * 100));
      }
    );
  };

  setupZone = () => {
    if (currentLoadedModel) {
      let childMeshes = currentLoadedModel.getChildMeshes();
      childMeshes.forEach((mesh) => {
        mesh?.material?.dispose();
      });
      currentLoadedModel.dispose();
      currentLoadedModel = null;
    }
    BABYLON.SceneLoader.ImportMesh("", zone, "", this.scene, (loadedMeshes) => {
      let rootMesh = loadedMeshes[0];
      rootMesh.position = new BABYLON.Vector3(0, 200, 0);
      localPlayer.parent.position = new BABYLON.Vector3(-0.246, 201.3, 3.019);
      localPlayer.parent.rotation = new BABYLON.Vector3.Zero();
      this.height = 201.3;
      this.camera.alpha = 1.57;
      this.camera.beta = 1.3;
      currentLoadedModel = rootMesh;
      enableNavigation(rootMesh);
      let meshes = [{ meshName: "Screen_A" }, { meshName: "Screen_B" }];
      meshes.forEach((mesh) => {
        const mat = new BABYLON.StandardMaterial(`${mesh.meshName}_mat`);
        let tv = this.scene.getMeshByName(mesh.meshName);
        let texture = new BABYLON.Texture(
          "/video thumbnailss.jpg",
          this.scene,
          false,
          false
        );
        mat.emissiveTexture = texture;
        tv["thumbnail"] = texture;
        tv.material = mat;
      });
      this.bindMeshInteraction(meshes);
      this.props.setisloading(false);
      // this.scene.debugLayer.show();
    });
  };

  bindMeshInteraction = (meshes) => {
    meshes.forEach((mesh) => {
      let tvMesh = this.scene.getMeshByName(mesh.meshName);
      tvMesh.actionManager = new BABYLON.ActionManager(this.scene);

      tvMesh.actionManager.registerAction(
        new BABYLON.ExecuteCodeAction(
          BABYLON.ActionManager.OnPickTrigger,
          (e) => {
            currentSelectedMesh = e.meshUnderPointer;
            if (!currentSelectedMesh.metadata["screenShared"])
              startScreenShare();
            // this.props.setcurrentMesh(currentSelectedMesh);
          }
        )
      );
    });
  };

  screenShareonMesh = (screenVidTrack, meshName) => {
    const screenshareMesh = this.scene.getMeshByName(meshName);
    if (screenshareMesh) {
      screenshareMesh.material.emissiveTexture = new BABYLON.VideoTexture(
        "screenShare",
        screenVidTrack._player.videoElement,
        this.scene,
        false,
        true
      );

      screenshareMesh.material.diffuseColor = BABYLON.Color3.Black();
      screenshareMesh.metadata["screenShared"] = true;
    }
  };

  resetTextureonMesh = (meshName) => {
    const screenshareMesh = this.scene.getMeshByName(meshName);

    if (screenshareMesh) {
      screenshareMesh.material.emissiveTexture = screenshareMesh.thumbnail;
      screenshareMesh.metadata["screenShared"] = false;
    }
  };

  resetActionManager = (meshName) => {
    const screenshareMesh = this.scene.getMeshByName(meshName);
    screenshareMesh.isPickable = false;
  };

  render() {
    return (
      <>
        <BabylonScene id="studio" onSceneMount={this.onSceneMount} />
      </>
    );
  }
}

export default Viewer;
