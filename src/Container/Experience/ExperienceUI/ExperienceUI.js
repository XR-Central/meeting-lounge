import React, { useEffect, useState } from "react";
import "./ExperienceUI.css";

import { List, ListItem, ListItemButton } from "@mui/material";
import Options from "./Assets/options.png";
import optionsSelected from "./Assets/optionsSelected.png";

import { store } from "../../../Redux/redux";
import Bar from "./UI_Components/Bar/Bar";
import MenuComponent from "./UI_Components/Menu/Menu";
import { useSnackbar } from "notistack";

function ExperienceUI({
  isloading,
  setopenModal,
  startAnim,
  takeSelfie,
  width,
  currentMesh,
  setwidth,
}) {
  const [audioMuted, setaudioMuted] = useState(true);
  const [content, setcontent] = useState(null);
  const [isBottom, setisBottom] = useState(false);

  const [videoMuted, setvideoMuted] = useState(true);
  const [anchorEl, setAnchorEl] = useState(null);
  const [target, settarget] = useState(null);

  const { enqueueSnackbar } = useSnackbar();

  const handleClose = () => {
    setAnchorEl(null);
    settarget(null);
  };

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
    settarget(event.target.id);
  };

  const onClose = () => {
    setopenModal(false);
  };

  useEffect(() => {
    window["enqueueSnackbar"] = enqueueSnackbar;
  }, []);

  const menu = () => {
    return (
      <List style={{ padding: 0, textTransform: "capitalize" }}>
        <ListItemButton
          id="menuOption"
          button
          onClick={() => {
            takeSelfie();
          }}
        >
          Take Selfie
        </ListItemButton>
      </List>
    );
  };

  return (
    <div className="experienceUI_root">
      <MenuComponent
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        Content={content}
        width={width}
        isBottom={isBottom}
        handleClose={handleClose}
      />

      <Bar
        audioMuted={audioMuted}
        videoMuted={videoMuted}
        startAnim={startAnim}
        takeSelfie={takeSelfie}
        handleClick={handleClick}
        setcontent={setcontent}
        setwidth={setwidth}
        setisBottom={setisBottom}
        currentMesh={currentMesh}
      />
    </div>
  );
}

export default ExperienceUI;
