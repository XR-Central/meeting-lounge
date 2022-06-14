import * as BABYLON from "babylonjs";
import { pointerEvents, stopNavigation } from "./Navigation";

import * as GUI from "babylonjs-gui";
import { store } from "../../Redux/redux";
import { generateRandomPosition, joinRoom } from "./Multiplayer/Network";

var inputMap = {};

export let importedanimationGroups = [];

export let localPlayer;

// export let skeletonAnims = [];

let temp = [];

let runningAnim;
let runningBackwardsAnim;
let playerSkeleton = null;

export const spawnLocalPlayer = async (userid, camera, scene) => {
  const avatarConfig = store.getState().AvatarReducer;

  let gender = null;
  if (avatarConfig.Gender === 0) {
    gender = "male_armature_new.glb";
  } else {
    gender = "female_armature_new.glb";
  }

  // BABYLON.SceneLoader.ImportMesh(
  //   "",
  //   "Skeleton_1.glb",
  //   "",
  //   scene,
  //   (mesh, ps, skeleton, ags) => {
  //     skeleton1 = mesh[0].skeleton;
  //     ags.forEach((anims) => {
  //       skeletonAnims.push(anims);
  //     });
  //   }
  // );

  await BABYLON.SceneLoader.ImportMeshAsync("", "/", gender, scene, null).then(
    (loadedMesh) => {
      playerSkeleton = loadedMesh.skeletons[0];

      localPlayer = loadedMesh.meshes[0];

      BABYLON.SceneLoader.ImportMeshAsync("", "Skeleton_2.glb", "", scene).then(
        (meshes) => {
          const animSkeleton = meshes.skeletons[0];

          // skeletonAnims.push(...meshes.animationGroups);
          // localPlayer.animations = skeletonAnims;

          // const idleAnim = localPlayer.animations.find(
          //   (anim) => anim.name === "BREATHING_IDLE_ANIM"
          // );
          const animations = retargetAnims(localPlayer, meshes.animationGroups);

          localPlayer.animations = animations;
          const idleAnim = localPlayer.animations.find(
            (anim) => anim.name === "BREATHING_IDLE_ANIM"
          );
          idleAnim.play(true);
          runningAnim = localPlayer.animations.find(
            (anim) => anim.name === "WALKING_ANIM"
          );

          pointerEvents(scene, camera, runningAnim);

          animSkeleton.dispose();
          meshes.animationGroups.forEach((ag) => {
            ag.dispose();
          });
        }
      );

      joinRoom(
        scene,
        avatarConfig,
        "mr",
        store.getState().UserReducer.userData.Name
      );

      // setCharacter(localPlayer, avatarConfig);

      // localPlayer.scaling = new BABYLON.Vector3(0.17, 0.17, -0.17);
      localPlayer.name = "me";

      addNamePlate("Me", localPlayer, scene, true);

      localPlayer.rotation = new BABYLON.Vector3.Zero();

      const colliderMesh = BABYLON.MeshBuilder.CreateCapsule(
        userid,
        { height: 1.8 },
        scene
      );
      colliderMesh.checkCollisions = true;
      colliderMesh.isVisible = false;
      colliderMesh.addChild(localPlayer);
      colliderMesh.position = new BABYLON.Vector3(
        -1.119 + generateRandomPosition(-5, 5),
        2.5,
        -6.177 + generateRandomPosition(-5, 5)
      );

      colliderMesh.scaling = new BABYLON.Vector3(2.5, 2.5, 2.5);

      colliderMesh.rotation = new BABYLON.Vector3(0, 0, 0);

      colliderMesh.metadata = { videoAdded: false };

      localPlayer.position = new BABYLON.Vector3(0, -0.9, 0);
      localPlayer.rotation.y = 0;

      camera.lockedTarget = colliderMesh;
      camera.radius = 9;
      camera.lowerRadiusLimit = 9;
      camera.upperRadiusLimit = 9;
      camera.collisionRadius = new BABYLON.Vector3(0.05, 0.05, 0.05);

      camera.alpha = 3.13;
      camera.beta = 1.385;
      camera.lowerBetaLimit = 0;
      camera.upperBetaLimit = 1.5;

      BABYLON.SceneLoader.ImportMesh(
        "",
        "/clothes/F_TB_Lehenga.glb",
        "",
        scene,
<<<<<<< HEAD
        (mesh, particleSystems, skeleton, animationGroups) => {
          const nodes = mesh[0].getDescendants(true);
          const dress = nodes[0];

          nodes.forEach((child) => {
            if (child.name != "main" && child.name != dress.name) {
              child.skeleton = playerSkeleton;
              child.parent = dress;
              mesh?.skeleton?.dispose();
=======
        (mesh, ps, skeleton) => {
          skeleton[0].dispose();
          const temp = mesh[0];
          const nodes = temp.getChildren();
          nodes.forEach((child) => {
            if (child.name != "main") {
              child.getChildren().forEach((transformNode) => {
                temp.getChildMeshes().forEach((mesh) => {
                  if (mesh.name === transformNode.name) {
                    mesh.parent = child;
                    mesh.skeleton = playerSkeleton;
                    child.parent = localPlayer;
                  }
                });
              });
>>>>>>> 43af10bd364e28b376a52f0b16b1a111c8d45435
            }
          });

          dress.parent = localPlayer;
          dress.rotation = BABYLON.Vector3.Zero();
          dress.scaling = BABYLON.Vector3.One();
        }
      );
    }
  );
};

export const retargetAnims = (localPlayer, animations) => {
  const newAnimations = [];
  animations.forEach((animGroup) => {
    const newAnim = animGroup.clone(animGroup.name, (target) => {
      return localPlayer.getChildren(
        (node) => node.name === target.name,
        false
      )[0];
    });
    newAnimations.push(newAnim);
  });
  return newAnimations;
};

export const addNamePlate = (name, parent, scene, isLocalUser) => {
  var groundWidth = 1;
  var groundHeight = 1;

  var namePlate = BABYLON.MeshBuilder.CreatePlane(
    "namePlate",
    {
      width: groundWidth,
      height: groundHeight,
      sideOrientation: BABYLON.Mesh.DOUBLESIDE,
    },
    scene
  );
  namePlate.isPickable = false;

  //Adding VideoCircle
  const videoDisc = BABYLON.MeshBuilder.CreateDisc(
    "videoPlane",
    { radius: 1 },
    scene
  );

  const videoDiscMat = new BABYLON.StandardMaterial("video", scene);
  videoDisc.material = videoDiscMat;

  videoDiscMat.diffuseColor = BABYLON.Color3.Black();

  const children = parent.getChildTransformNodes();
  children.forEach((headRef) => {
    if (headRef.name === "mixamorig:HeadTop_End") {
      namePlate.setParent(headRef);
      videoDisc.setParent(headRef);
    }
  });

  videoDisc.position = new BABYLON.Vector3(0, -0.55, 0);
  videoDisc.rotation = BABYLON.Vector3.Zero();
  videoDisc.scaling = new BABYLON.Vector3(0.3, -0.3, 0.3);
  videoDisc.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;
  videoDisc.setEnabled(false);

  namePlate.position = new BABYLON.Vector3(0, -0.1, 0);
  namePlate.rotation = new BABYLON.Vector3(0, Math.PI, Math.PI);
  namePlate.scaling = new BABYLON.Vector3(0.6, 0.25, 0.2);

  //Create dynamic texture
  var advanceTexture = GUI.AdvancedDynamicTexture.CreateForMesh(
    namePlate,
    400,
    150,
    false,
    null,
    true
  );

  var panel = new GUI.Rectangle("name");
  panel.background = "#FFFFFF";
  panel.color = "#FFFFFF";
  panel.cornerRadius = 10;
  panel.height = "60%";
  panel.width = "78%";
  panel.clipChildren = false;
  panel.thickness = 4;
  panel.verticalAlignment = 0;
  panel.horizontalAlignment = 0;
  if (isLocalUser) {
    panel.horizontalAlignment = 2;
  }

  advanceTexture.addControl(panel);
  var textBlock = new GUI.TextBlock("name", name);
  textBlock.resizeToFit = true;
  textBlock.fontSize = "45px";
  textBlock.color = "#2B528A";
  textBlock.textWrapping = 2;
  textBlock.width = "90%";
  panel.addControl(textBlock);

  // const muteEllipse = new GUI.Ellipse("MicStatus");
  // if (isLocalUser) {
  //   muteEllipse.isVisible = false;
  // }
  // muteEllipse.width = "80px";
  // muteEllipse.height = "80px";
  // muteEllipse.horizontalAlignment = 1;
  // muteEllipse.verticalAlignment = 0;
  // muteEllipse.top = "7px";
  // muteEllipse.color = "#FFFFFF";
  // muteEllipse.thickness = 4;
  // advanceTexture.addControl(muteEllipse);

  // const muteImg = new GUI.Image("mute", muteButImg);
  // muteImg.width = "100%";
  // muteImg.height = "100%";
  // muteEllipse.addControl(muteImg);

  namePlate.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;
};

export const keyboardEvents = (scene) => {
  scene.actionManager = new BABYLON.ActionManager(scene);
  scene.actionManager.registerAction(
    new BABYLON.ExecuteCodeAction(
      BABYLON.ActionManager.OnKeyDownTrigger,
      function (evt) {
        inputMap[evt.sourceEvent.key] = evt.sourceEvent.type == "keydown";
      }
    )
  );
  scene.actionManager.registerAction(
    new BABYLON.ExecuteCodeAction(
      BABYLON.ActionManager.OnKeyUpTrigger,
      function (evt) {
        inputMap[evt.sourceEvent.key] = "";
        if (evt.sourceEvent.key === "w" || evt.sourceEvent.key == "W") {
          runningAnim.stop();
        }
      }
    )
  );
};

export const setCharacter = (rootMesh, avatarConfig) => {
  const meshes = rootMesh._children[0].getChildren();
  meshes.forEach((ch_mesh) => {
    switch (ch_mesh.name.split("_")[0]) {
      case "Hair":
        ch_mesh.setEnabled(false);
        if (ch_mesh.name.split("_")[1] == avatarConfig.Hair) {
          ch_mesh.setEnabled(true);
        }
        break;
      case "Top":
        ch_mesh.setEnabled(false);
        if (ch_mesh.name.split("_")[1] == avatarConfig.Top) {
          ch_mesh.setEnabled(true);
        }
        break;
      case "Bottom":
        ch_mesh.setEnabled(false);
        if (ch_mesh.name.split("_")[1] == avatarConfig.Bottom) {
          ch_mesh.setEnabled(true);
        }
        break;
      case "Eyeglass":
        ch_mesh.setEnabled(false);
        if (ch_mesh.name.split("_")[1] == avatarConfig.Eyeglass) {
          ch_mesh.setEnabled(true);
        }
        break;
      case "Beard":
        ch_mesh.setEnabled(false);
        if (ch_mesh.name.split("_")[1] == avatarConfig.Beard) {
          ch_mesh.setEnabled(true);
        }
        break;
      case "body":
        ch_mesh.material.albedoColor = BABYLON.Color3.FromHexString(
          avatarConfig.skinColor
        );
    }
  });
};

const speed = 0.01;

export const inputController = (camera, scene) => {
  var cameraForwardRayPosition = camera.getForwardRay().direction;
  var cameraForwardRayPositionWithoutY = new BABYLON.Vector3(
    cameraForwardRayPosition.x,
    0,
    cameraForwardRayPosition.z
  );

  var temp = new BABYLON.Vector3(
    -cameraForwardRayPosition.x,
    0,
    -cameraForwardRayPosition.z
  );
  if (inputMap["w"] || inputMap["W"]) {
    stopNavigation();
    localPlayer.parent.lookAt(
      localPlayer.parent.position.add(cameraForwardRayPositionWithoutY),
      0,
      0,
      0
    );
    localPlayer.parent.moveWithCollisions(
      new BABYLON.Vector3(
        cameraForwardRayPosition.x * speed * scene.getEngine().getDeltaTime(),
        0,
        cameraForwardRayPosition.z * speed * scene.getEngine().getDeltaTime()
      )
    );

    runningAnim.start(false, 1);
  }
  if (inputMap["s"] || inputMap["S"]) {
    stopNavigation();
    localPlayer.parent.lookAt(localPlayer.parent.position.add(temp), 0, 0, 0);
    localPlayer.parent.moveWithCollisions(
      new BABYLON.Vector3(
        cameraForwardRayPosition.x * -speed * scene.getEngine().getDeltaTime(),
        0,
        cameraForwardRayPosition.z * -speed * scene.getEngine().getDeltaTime()
      )
    );

    runningAnim.start(false, 1);
  }
};
