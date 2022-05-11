import { Dialog } from "@mui/material";
import React from "react";
import "./DialogBox.css";
import CloseIcon from "@mui/icons-material/Close";

function DialogBox({
  Content,
  open,
  backgroundColor,
  maxWidth,
  iframe,
  setopen,
  oniFrameClose,
  fullScreen,
}) {
  return (
    <Dialog
      fullScreen={fullScreen}
      maxWidth={maxWidth ? maxWidth : "xs"}
      fullWidth
      PaperProps={{
        style: {
          backgroundColor: backgroundColor
            ? backgroundColor
            : "rgba(235, 242, 250,0.8)",
          padding: fullScreen ? 0 : "1em",
          backdropFilter: "saturate(180%) blur(2px)",
          overflow: "hidden",
        },
      }}
      open={open}
    >
      {iframe ? (
        <>
          <button
            className="closeBTN_dialog"
            onClick={() => {
              setopen(false);
              if (oniFrameClose) {
                oniFrameClose();
              }
            }}
          >
            <CloseIcon
              fontSize="small"
              style={{ color: "black", backgroundColor: "white" }}
            />
          </button>
          <iframe
            src={Content}
            frameBorder="0"
            allowFullScreen={true}
            className="iframe_class"
          ></iframe>
        </>
      ) : (
        <div className="Content-Container">{Content}</div>
      )}
    </Dialog>
  );
}

export default DialogBox;
