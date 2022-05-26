import AgoraRTC from "agora-rtc-sdk-ng";
import { getVideoToken } from "../../API/API";
import {
  REMOTE_USER,
  UPDATE_LOCAL_AGORA_DATA,
  REMOTE_USER_LEFT,
  RESET_VIDEO_REDUCER,
} from "../../Redux/actions/agoraVideoAction";
import { store } from "../../Redux/redux";
import { addAgoraVideo, disableVideo } from "../Experience/Multiplayer/Network";
import {
  currentSelectedMesh,
  resetTexture,
  screenShareonMesh,
} from "../Experience/Viewer";

let localTracks = {
  audioTrack: "",
  videoTrack: "",
  screenVideoTrack: null,
  screenAudioTrack: null,
};

const options = {
  APP_ID: null,
  TOKEN: null,
  CHANNEL: null,
  uid: null,
  container: null,
};
const client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
let screenClient = null;

AgoraRTC.setLogLevel(3);
const handleErr = (err) => {};

let { APP_ID, TOKEN, CHANNEL, uid, container } = options;

export const joinCall = async (channel) => {
  container = document.getElementById("container");
  const userData = store.getState().UserReducer.userData;
  uid = userData.sId;
  CHANNEL = channel;
  await getVideoToken(uid, CHANNEL).then((data) => {
    APP_ID = data.app_id;
    TOKEN = data.token;
  });
  await client.join(APP_ID, CHANNEL, TOKEN, uid).catch(handleErr);
  registerListeners();
  await initialiseAudio();
  await initialiseVideo();
};

const registerListeners = () => {
  AgoraRTC.onMicrophoneChanged = (info) => {
    AgoraRTC.getMicrophones().then((e) => {
      localTracks.audioTrack
        .setDevice(e[0].deviceId)
        .then(() => {
          console.log("set device success");
        })
        .catch((e) => {
          console.log("set device error", e);
        });
    });
  };
  client.on("user-published", handleUserjoined);
  client.on("user-left", handleUserLeft);
  client.on("user-unpublished", handleUnpublished);
  client.on("user-joined", (user) => {});
};

const initialiseAudio = async () => {
  try {
    localTracks.audioTrack = await AgoraRTC.createMicrophoneAudioTrack({
      AEC: true,
      ANS: true,
    });
    store.dispatch(
      UPDATE_LOCAL_AGORA_DATA({
        audioMuted: false,
        audioTrack: localTracks.audioTrack,
        MicPermission: true,
      })
    );
    client.publish(localTracks.audioTrack).then(async () => {
      await toggleAudio();
    });
  } catch {
    store.dispatch(
      UPDATE_LOCAL_AGORA_DATA({
        audioMuted: true,
        audioTrack: undefined,
        MicPermission: false,
      })
    );
  }
};

const initialiseVideo = async () => {
  try {
    localTracks.videoTrack = await AgoraRTC.createCameraVideoTrack();
    localTracks.videoTrack.play(document.getElementById("myVideo"));
    store.dispatch(
      UPDATE_LOCAL_AGORA_DATA({
        videoMuted: false,
        videoTrack: localTracks.videoTrack,
        CamPermission: true,
      })
    );
    client.publish(localTracks.videoTrack).then(async () => {
      await toggleVideo();
    });
  } catch (e) {
    console.log(e);
    store.dispatch(
      UPDATE_LOCAL_AGORA_DATA({
        videoMuted: true,
        videoTrack: undefined,
        CamPermission: false,
      })
    );
  }
};

const handleUserjoined = async (user, mediatype) => {
  await client.subscribe(user, mediatype);
  if (mediatype == "video") {
    const temp = document.createElement("div");
    temp.id = user.uid;
    container.append(temp);
    user?.videoTrack?.play(temp);
    if (user.uid.includes("||screenShare")) {
      console.log(`ScreenShare by ${user.uid}`);
      const meshName = user.uid.split("||")[1];
      screenShareonMesh(user.videoTrack, meshName);
      return;
    }
    store.dispatch(
      REMOTE_USER({
        userID: user.uid,
        videoTrack: user.videoTrack,
        videoMuted: false,
      })
    );
    addAgoraVideo(user.uid, user?.videoTrack);
  } else if (mediatype == "audio") {
    user.audioTrack.play();
    store.dispatch(
      REMOTE_USER({
        userID: user.uid,
        audioTrack: user.audioTrack,
        audioMuted: false,
      })
    );
  }
};

const handleUnpublished = (user, mediaType) => {
  if (mediaType == "video") {
    document.getElementById(user.uid)?.remove();
    if (user.uid.includes("||screenShare")) {
      console.log(`ScreenShare stopped by ${user.uid}`);
      const meshName = user.uid.split("||")[1];
      resetTexture(meshName);
      return;
    }
    store.dispatch(
      REMOTE_USER({
        userID: user.uid,
        videoMuted: true,
      })
    );
    disableVideo(user.uid);
  } else {
    store.dispatch(
      REMOTE_USER({
        userID: user.uid,
        audioMuted: true,
      })
    );
  }
};

const handleUserLeft = (user) => {
  store.dispatch(REMOTE_USER_LEFT({ id: user.uid }));
};

const toggleAudio = async () => {
  if (store.getState().VideoReducer.localAgoraData.MicPermission) {
    if (localTracks.audioTrack.enabled) {
      await localTracks.audioTrack.setEnabled(false);
    } else {
      await localTracks.audioTrack.setEnabled(true);
    }
    store.dispatch(
      UPDATE_LOCAL_AGORA_DATA({
        audioMuted: !localTracks.audioTrack.enabled,
      })
    );
  }
};

const toggleVideo = async () => {
  if (store.getState().VideoReducer.localAgoraData.CamPermission) {
    if (localTracks.videoTrack.enabled) {
      await localTracks.videoTrack.setEnabled(false);
      disableVideo(uid);
    } else {
      await localTracks.videoTrack.setEnabled(true);
      addAgoraVideo(uid, localTracks.videoTrack);
    }
    store.dispatch(
      UPDATE_LOCAL_AGORA_DATA({
        videoMuted: !localTracks.videoTrack.enabled,
      })
    );
  }
};

export const startScreenShare = async () => {
  const uid = `${store.getState().UserReducer.userData.sId}||${
    currentSelectedMesh.name
  }||screenShare`;
  const CHANNEL = "mainChannel";

  let appID;
  let token;

  await getVideoToken(uid, CHANNEL).then((data) => {
    appID = data.app_id;
    token = data.token;
  });

  let screenTrack;

  screenClient = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });

  try {
    await screenClient.join(appID, CHANNEL, token, uid);

    screenTrack = await AgoraRTC.createScreenVideoTrack(
      {
        encoderConfig: "720p_2",
        optimizationMode: "detail",
      },
      "auto"
    );

    if (screenTrack) {
      if (screenTrack instanceof Array) {
        localTracks.screenVideoTrack = screenTrack[0];
        localTracks.screenAudioTrack = screenTrack[1];
      } else {
        localTracks.screenVideoTrack = screenTrack;
      }

      localTracks.screenVideoTrack.play("local-screen-share");

      if (localTracks.screenAudioTrack != null) {
        await screenClient.publish([
          localTracks.screenVideoTrack,
          localTracks.screenAudioTrack,
        ]);
      } else {
        await screenClient.publish([localTracks.screenVideoTrack]);
      }
    }

    localTracks.screenVideoTrack.on("track-ended", async () => {
      if (screenTrack) {
        currentSelectedMesh.material.emissiveTexture =
          currentSelectedMesh.thumbnail;
        screenClient.removeAllListeners();
        await screenClient.leave();
        localTracks.screenVideoTrack && localTracks.screenVideoTrack.close();
      }
    });
    return localTracks.screenVideoTrack;
  } catch (error) {
    const meshName = currentSelectedMesh.name;
    resetTexture(meshName);
    screenClient.removeAllListeners();
    await screenClient.leave();
    console.log("cancelled");
  }
};

export const stopScreenShare = async () => {
  console.log("stopped");
  screenClient.removeAllListeners();
  await screenClient.leave();
  localTracks.screenVideoTrack && localTracks.screenVideoTrack.close();
};

const leaveCall = async () => {
  store.dispatch(RESET_VIDEO_REDUCER());
  if (localTracks.videoTrack && localTracks.videoTrack.enabled) {
    await localTracks.videoTrack.setEnabled(false);
  }
  if (localTracks.audioTrack && localTracks.audioTrack.enabled) {
    await localTracks.audioTrack.setEnabled(false);
  }
  await client.leave();
};

export { toggleAudio, toggleVideo, leaveCall };
