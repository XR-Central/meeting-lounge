import React from "react";
import "./ExperienceLoadingScreen.css";
import Logo from "../LoadingScreen/Assets/XRLogo.png";

function ExperienceLoadingScreen() {
  return (
    <div className="loading_root">
      <div className="inner">
        <img src={Logo} />
      </div>
      <text>Preparing Your Environment</text>
    </div>
  );
}

export default ExperienceLoadingScreen;
