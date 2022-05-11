import React, { useState } from "react";
import videoLogo from "../../Assets/videoIcon.png";
import emojiLogo from "../../Assets/Emoji.png";
import Mic from "../../Assets/Mic.png";
import videoOff from "../../Assets/videoOff.png";
import micOff from "../../Assets/micOff.png";
import emojiselectedLogo from "../../Assets/emojiSelected.png";
import camera from "../../Assets/camera.png";

import "./Bar.css";
import { List, ListItem, ListItemButton } from "@mui/material";
import { useSelector } from "react-redux";
import {
  startScreenShare,
  stopScreenShare,
  toggleAudio,
  toggleVideo,
} from "../../../../AgoraVideoService/agoraVideoService";
import MicIcon from "@mui/icons-material/Mic";
import MicOffIcon from "@mui/icons-material/MicOff";
import VideocamIcon from "@mui/icons-material/Videocam";
import VideocamOffIcon from "@mui/icons-material/VideocamOff";
import CameraIcon from "@mui/icons-material/Camera";
import AddReactionIcon from "@mui/icons-material/AddReaction";
import PresentToAllIcon from "@mui/icons-material/PresentToAll";
import CancelPresentationIcon from "@mui/icons-material/CancelPresentation";
import MapsHomeWorkIcon from "@mui/icons-material/MapsHomeWork";
import {
  loadZone1,
  loadZone2,
  resetTexture,
  switchZone,
} from "../../../Viewer";

const reactions = [
  {
    name: "Victory",
    anim: "Victory Idle",
  },
  {
    name: "Dance",
    anim: "Dancing Twerk",
  },
  {
    name: "Hiphop",
    anim: "Hip Hop Dancing",
  },
  {
    name: "Jumping jacks",
    anim: "Jumping Jacks",
  },
  {
    name: "Reaction",
    anim: "Reacting",
  },
  {
    name: "Clap",
    anim: "Standing Clap",
  },
  {
    name: "Taunt",
    anim: "Taunt Gesture",
  },
];

const zonesData = [
  {
    zoneName: "Lounge",
    onclick: () => {
      loadZone1();
    },
  },
  {
    zoneName: "Atrium",
    onclick: () => {
      loadZone2();
    },
  },
];

function Bar({
  setcontent,
  setwidth,
  setisBottom,
  target,
  handleClick,
  currentMesh,
  startAnim,
  takeSelfie,
}) {
  const userData = useSelector((state) => state.UserReducer.userData);

  const videoMuted = useSelector(
    (state) => state.VideoReducer.localAgoraData.videoMuted
  );
  const audioMuted = useSelector(
    (state) => state.VideoReducer.localAgoraData.audioMuted
  );

  const [screenSharing, setscreenSharing] = useState(false);

  const Emoji = () => {
    return (
      <List style={{ padding: 0 }}>
        {reactions.map((e) => (
          <ListItem
            key={e.name}
            button
            onClick={() => {
              startAnim(e.anim);
            }}
          >
            {e.name}
          </ListItem>
        ))}
      </List>
    );
  };

  const zones = () => {
    return (
      <List style={{ padding: 0 }}>
        {zonesData.map((e) => (
          <ListItem key={e.zoneName} button onClick={e.onclick}>
            {e.zoneName}
          </ListItem>
        ))}
      </List>
    );
  };

  return (
    <div>
      <div className="left_container">
        <button
          className="exp_BTN"
          onClick={() => {
            toggleVideo();
          }}
        >
          {videoMuted ? <VideocamOffIcon /> : <VideocamIcon />}
        </button>

        <button
          className="exp_BTN"
          onClick={() => {
            toggleAudio();
          }}
        >
          {audioMuted ? <MicOffIcon /> : <MicIcon />}
        </button>
        {currentMesh && (
          <button
            className="exp_BTN"
            onClick={() => {
              if (!screenSharing) {
                startScreenShare(setscreenSharing);
                return;
              }
              stopScreenShare(setscreenSharing);
            }}
          >
            {screenSharing ? <CancelPresentationIcon /> : <PresentToAllIcon />}
          </button>
        )}
      </div>
      <div className="right_container">
        <button
          className="exp_BTN"
          onClick={(e) => {
            handleClick(e);
            setcontent(zones);
            setwidth("8em");
            setisBottom(true);
          }}
        >
          {<MapsHomeWorkIcon />}
        </button>
        <button
          className="exp_BTN"
          onClick={() => {
            takeSelfie();
          }}
        >
          {<CameraIcon />}
        </button>
        <button
          id="Emoji"
          className="exp_BTN"
          onClick={(e) => {
            handleClick(e);
            setcontent(Emoji);
            setwidth("8em");
            setisBottom(true);
          }}
        >
          {<AddReactionIcon />}
        </button>
      </div>
    </div>
  );
}

export default Bar;
