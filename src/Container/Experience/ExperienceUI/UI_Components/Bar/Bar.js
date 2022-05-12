import React, { useState } from "react";
import videoLogo from "../../Assets/videoIcon.png";
import emojiLogo from "../../Assets/Emoji.png";
import Mic from "../../Assets/Mic.png";
import videoOff from "../../Assets/videoOff.png";
import micOff from "../../Assets/micOff.png";
import emojiselectedLogo from "../../Assets/emojiSelected.png";
import camera from "../../Assets/camera.png";

import "./Bar.css";
import { List, ListItem, ListItemButton, Tooltip } from "@mui/material";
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
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import {
  loadZone1,
  loadZone2,
  resetTexture,
  switchZone,
} from "../../../Viewer";
import { store } from "../../../../../Redux/redux";
import { UPDATE_ZONE } from "../../../../../Redux/actions/userDataAction";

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
  },
  {
    zoneName: "Atrium",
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
  const userCount = useSelector((state) => state.UserReducer.userCount);
  const selectedZone = useSelector((state) => state.UserReducer.zoneData);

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
        {selectedZone != "Atrium" && (
          <ListItem
            button
            onClick={() => {
              loadZone2();
              store.dispatch(UPDATE_ZONE("Atrium"));
            }}
          >
            Atrium
          </ListItem>
        )}
        {selectedZone != "Lounge" && (
          <ListItem
            button
            onClick={() => {
              loadZone1();
              store.dispatch(UPDATE_ZONE("Lounge"));
            }}
          >
            Lounge
          </ListItem>
        )}
      </List>
    );
  };

  return (
    <div>
      <div className="usersCount_container">
        <PersonOutlineIcon />
        <text style={{ fontWeight: "bold" }}>{userCount}</text>
      </div>
      <div className="left_container">
        <Tooltip
          placement="top"
          title={<text style={{ fontSize: "0.8rem" }}>Camera</text>}
          arrow
        >
          <button
            className="exp_BTN"
            onClick={() => {
              toggleVideo();
            }}
          >
            {videoMuted ? <VideocamOffIcon /> : <VideocamIcon />}
          </button>
        </Tooltip>

        <Tooltip
          placement="top"
          title={<text style={{ fontSize: "0.8rem" }}>Mic</text>}
          arrow
        >
          <button
            className="exp_BTN"
            onClick={() => {
              toggleAudio();
            }}
          >
            {audioMuted ? <MicOffIcon /> : <MicIcon />}
          </button>
        </Tooltip>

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
        <Tooltip
          placement="top"
          title={<text style={{ fontSize: "0.8rem" }}>Select Zone</text>}
          arrow
        >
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
        </Tooltip>

        <Tooltip
          placement="top"
          title={<text style={{ fontSize: "0.8rem" }}>Take Selfie</text>}
          arrow
        >
          <button
            className="exp_BTN"
            onClick={() => {
              takeSelfie();
            }}
          >
            {<CameraIcon />}
          </button>
        </Tooltip>

        <Tooltip
          placement="top"
          title={
            <text style={{ fontSize: "0.8rem" }}>Click to Play Emotes</text>
          }
          arrow
        >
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
        </Tooltip>
      </div>
    </div>
  );
}

export default Bar;
