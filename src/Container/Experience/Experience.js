import React, { useEffect, useState, useRef } from "react";
import { redirecttoLandingPage } from "../../Constants/constants";
import LoadingScreen from "../LoadingScreen/LoadingScreen";
import ExperienceUI from "./ExperienceUI/ExperienceUI";
import Tutorial from "./ExperienceUI/UI_Components/Tutorial/Tutorial";
import Viewer from "./Viewer";

function Experience({ auth }) {
  const [percent, setpercent] = useState(0);
  const [isloading, setisloading] = useState(true);
  const [openModal, setopenModal] = useState(false);
  const [width, setwidth] = useState(null);

  const [modalContent, setModalContent] = useState(
    <Tutorial
      onClose={() => {
        setopenModal(false);
      }}
    />
  );
  const [modalfullScreeen, setModalfullScreen] = useState(false);
  const [color, setcolor] = useState("#53B0AE");
  const [currentMesh, setcurrentMesh] = useState(null);

  useEffect(() => {
    redirecttoLandingPage(auth);
  }, []);

  const ref = useRef();
  const startAnim = (name) => {
    ref.current.startAnimation(name);
  };

  const takeSelfie = () => {
    ref.current.takeSelfie();
  };

  return (
    <div>
      <Viewer
        setopenModal={setopenModal}
        setModalContent={setModalContent}
        setModalfullScreen={setModalfullScreen}
        setcolor={setcolor}
        ref={ref}
        setpercent={setpercent}
        setisloading={setisloading}
        setcurrentMesh={setcurrentMesh}
      />
      <ExperienceUI
        isloading={isloading}
        startAnim={startAnim}
        takeSelfie={takeSelfie}
        setwidth={setwidth}
        width={width}
        currentMesh={currentMesh}
      />
      <LoadingScreen percent={percent} isloading={isloading} />
    </div>
  );
}

export default Experience;
