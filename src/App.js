import { Provider } from "react-redux";
import { store } from "./Redux/redux";
import CustomRoutes from "./Routes/CustomRoutes";
import { SnackbarProvider } from "notistack";

function App() {
  return (
    <SnackbarProvider
      maxSnack={3}
      anchorOrigin={{
        vertical: "top",
        horizontal: "right",
      }}
      hideIconVariant={true}
      style={{
        backgroundColor: "rgba(1, 48, 114,0.8)",
        backdropFilter: "saturate(180%) blur(2px)",
      }}
    >
      <Provider store={store}>
        <CustomRoutes />
      </Provider>
    </SnackbarProvider>
  );
}

export default App;
