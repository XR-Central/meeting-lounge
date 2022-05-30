import React, { Component } from "react";
import * as BABYLON from "babylonjs";
import "babylonjs-loaders";

import mainModel from "../../assets/Experience_Lounge4.glb";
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
import {
  generateRandomPosition,
  onAnimPlayed,
  socket,
} from "./Multiplayer/Network";
import {
  joinCall,
  startScreenShare,
} from "../AgoraVideoService/agoraVideoService";
import { store } from "../../Redux/redux";
import { UPDATE_ZONE } from "../../Redux/actions/userDataAction";
import DeviceDetector from "device-detector-js";

export let currentSelectedMesh = null;
export let screenShareonMesh = null;
export let currentLoadedModel = null;
export let loadZone1 = null;
export let loadZone2 = null;
export let resetTexture = null;
export let resetMeshEvents = null;
export let screenShared = false;

let materials = [
  { materialName: "Sofa_B", ambientTex: "/Sofa_B_AO.jpg" },
  { materialName: "Wooden_Plank", ambientTex: "/Wooden_Plank_AO.jpg" },
];

let unlitMaterials = [
  "Curtain_Unlit",
  "Fabrics_Unlit",
  "Plants_Unlit",
  "Shell_Unlit",
  "XRC_Logo_Unlit",
];

let meshes = [{ meshName: "MainScreen" }];

type Props = {
  setopenModal: any,
  setModalContent: any,
  setModalfullScreen: any,
  setcolor: any,
  setisloading: any,
  setisExpLoading: any,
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
    this.device = null;
    this.state = {};
  }
  onSceneMount = (e: SceneEventArgs) => {
    const { canvas, scene, engine } = e;
    this.canvas = canvas;
    this.engine = engine;
    this.scene = scene;

    this.setupCamera();
    this.setupLights();

    keyboardEvents(this.scene);

    spawnLocalPlayer(socket.id, this.camera, this.scene).then(() => {
      this.setupScene();
      joinCall("mainChannel");
    });

    this.props.setisExpLoading(true);

    engine.hideLoadingUI();

    engine.runRenderLoop(() => {
      if (scene) {
        scene.render();
        inputController(this.camera, scene);
        // if (localPlayer) {
        //   if (localPlayer.parent.position.y != this.height) {
        //     localPlayer.parent.position.y = this.height;
        //   }
        // }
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
    this.camera.checkCollisions = true;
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

    const deviceDetector = new DeviceDetector();
    const userAgent = window.navigator.userAgent;
    this.device = deviceDetector.parse(userAgent);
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
    if (screenShared) {
      window.enqueueSnackbar(
        "Please stop screen sharing and then try again !",
        {
          variant: "info",
          autoHideDuration: 4000,
        }
      );
      return;
    }
    if (currentLoadedModel) {
      let childMeshes = currentLoadedModel.getChildMeshes();
      childMeshes.forEach((mesh) => {
        mesh?.material?.dispose();
      });
      currentLoadedModel.dispose();
      currentLoadedModel = null;
    }
    this.props.setisExpLoading(true);
    BABYLON.SceneLoader.ImportMesh(
      "",
      mainModel,
      "",
      this.scene,
      (loadedMeshes) => {
        store.dispatch(UPDATE_ZONE("Lounge"));

        let rootMesh = loadedMeshes[0];
        currentLoadedModel = rootMesh;

        rootMesh.scaling = new BABYLON.Vector3(1.6, 1.6, -1.6);

        enableNavigation(rootMesh);
        this.height = 2.5;
        this.camera.alpha = 3.13;
        this.camera.beta = 1.5;
        localPlayer.parent.position = new BABYLON.Vector3(
          -7.494 + generateRandomPosition(-4, 4),
          2.5,
          -0.046 + generateRandomPosition(-4, 4)
        );
        localPlayer.parent.rotation = new BABYLON.Vector3(0, Math.PI / 2, 0);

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

        materials.forEach((element) => {
          let material = this.scene.getMaterialByName(element.materialName);
          let texture = new BABYLON.Texture(
            element.ambientTex,
            this.scene,
            true,
            false
          );
          material.ambientTexture = texture;
        });

        unlitMaterials.forEach((element) => {
          let material = this.scene.getMaterialByName(element);
          material.unlit = true;
        });

        this.bindMeshInteraction(meshes);
        this.props.setisExpLoading(false);

        // this.scene.debugLayer.show();
      },
      (e) => {
        this.props.setpercent(Math.floor((e.loaded / 2557528) * 100));
      }
    );
  };

  setupZone = () => {
    if (screenShared) {
      window.enqueueSnackbar(
        "Please stop screen sharing and then try again !",
        {
          variant: "info",
          autoHideDuration: 4000,
        }
      );
      return;
    }
    if (currentLoadedModel) {
      let childMeshes = currentLoadedModel.getChildMeshes();
      childMeshes.forEach((mesh) => {
        mesh?.material?.dispose();
      });
      currentLoadedModel.dispose();
      currentLoadedModel = null;
    }
    this.props.setisExpLoading(true);

    BABYLON.SceneLoader.ImportMesh(
      "",
      zone,
      "",
      this.scene,
      (loadedMeshes) => {
        store.dispatch(UPDATE_ZONE("Atrium"));

        let rootMesh = loadedMeshes[0];
        rootMesh.position = new BABYLON.Vector3(0, 200, 0);
        localPlayer.parent.position = new BABYLON.Vector3(
          -0.246 + generateRandomPosition(-4, 4),
          202.5,
          3.019 + generateRandomPosition(-4, 4)
        );
        localPlayer.parent.rotation = new BABYLON.Vector3(0, Math.PI, 0);
        this.height = 202.5;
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
        this.props.setisExpLoading(false);
      },
      (e) => {
        this.props.setisExpLoading(true);
      }
    );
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
            if (
              !currentSelectedMesh.metadata["screenShared"] &&
              !screenShared
            ) {
              if (this.device.device.type === "desktop") {
                startScreenShare();
                screenShared = true;
              } else {
                window.enqueueSnackbar(
                  "Please use desktop for screen share !",
                  {
                    variant: "info",
                    autoHideDuration: 4000,
                  }
                );
              }
            }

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
      screenShared = false;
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
