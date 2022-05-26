import React, { useState } from "react";
import "./LandingPage.css";
import XRCLogo from "./Assets/XRCLogo.png";
import MetaQubeLogo from "./Assets/MetaQubeLogo.png";
import DialogBox from "../../Components/DialogBox/DialogBox";
import { IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useNavigate } from "react-router-dom";
import { store } from "../../Redux/redux";
import { ADD_USER_INFO } from "../../Redux/actions/userDataAction";
import FooterComponent from "./Footer/Footer";
import { color } from "@mui/system";

const Form = ({ setopenModal, setauth }) => {
  const navigate = useNavigate();
  const [name, setname] = useState("");
  return (
    <div className="form_root">
      <IconButton
        className="close_BTN"
        onClick={() => {
          setopenModal(false);
        }}
      >
        <CloseIcon />
      </IconButton>
      <div className="form_Holder">
        <label>Full Name</label>
        <input
          placeholder="Enter your Name"
          onChange={(e) => {
            setname(e.target.value);
          }}
        />
      </div>
      <button
        className="black_btn"
        disabled={name == ""}
        onClick={() => {
          store.dispatch(ADD_USER_INFO({ Name: name }));
          setauth(true);
          navigate("/avatar");
        }}
      >
        Enter Metaverse
      </button>
    </div>
  );
};

function LandingPage({ setauth }) {
  const [openModal, setopenModal] = useState(false);
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
      }}
    >
      <video
        src="/video thumbnail.mp4"
        autoPlay={true}
        muted={true}
        loop={true}
        style={{
          height: "100% ",
          width: "100%",
          position: "absolute",
          objectFit: "cover",
        }}
      ></video>

      <div
        className="landing_root"
        style={{ background: "transparent", position: "absolute" }}
      >
        <div className="landing_nav">
          <img src={XRCLogo} />
        </div>
        <div className="landing_center">
          <text className="landing_text">WELCOME TO</text>

          <text className="landing_text1">METAVERSE EXPERIENCE</text>

          <button
            className="BTN custom_BTN"
            onClick={() => {
              setopenModal(true);
            }}
          >
            LET’S BEGIN
          </button>
        </div>
        <div className="landing_Bottom">
          <img src={MetaQubeLogo} />
        </div>
      </div>
      <FooterComponent />

      <DialogBox
        open={openModal}
        maxWidth={"xs"}
        Content={<Form setopenModal={setopenModal} setauth={setauth} />}
        backgroundColor={"white"}
      />
    </div>
  );
}

export default LandingPage;
