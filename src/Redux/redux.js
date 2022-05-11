import { applyMiddleware, createStore } from "redux";
import logger from "redux-logger";
import thunk from "redux-thunk";
import { combineReducers } from "redux";
import { userReducer } from "./reducer/userDataReducer";
import { avatarReducer } from "./reducer/avatarReducer";
import { videoReducer } from "./reducer/agoraVideoReducer";

let middleware = [];
if (process.env.NODE_ENV === "development") {
  middleware = [...middleware, thunk, logger];
} else {
  middleware = [...middleware, thunk];
}

const combinedReducer = combineReducers({
  UserReducer: userReducer,
  AvatarReducer: avatarReducer,
  VideoReducer: videoReducer,
});
export const store = createStore(
  combinedReducer,
  applyMiddleware(...middleware)
);
