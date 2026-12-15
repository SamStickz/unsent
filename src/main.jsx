import TextSizeProvider from "./lib/TextSizeProvider";
import { initializeNative, isNative } from "./lib/native";
import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import router from "./app/router";
import "./styles/index.css";
import "./styles/theme.css";
import "./styles/accessibility.css";
import InstallPrompt from "./components/InstallPrompt";
import LangProvider from "./lib/LangProvider";
import ThemeProvider from "./lib/ThemeProvider";

const nativeCleanup = initializeNative(router);
if (import.meta.hot) import.meta.hot.dispose(() => { nativeCleanup.then(cleanup => cleanup()); });

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider><TextSizeProvider><LangProvider>
      <RouterProvider router={router} />
      {!isNative && <InstallPrompt />}
    </LangProvider></TextSizeProvider></ThemeProvider>
  </React.StrictMode>,
);
