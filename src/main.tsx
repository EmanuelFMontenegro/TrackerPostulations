import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { RepositoryProvider } from "./app/RepositoryProvider";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RepositoryProvider>
      <App />
    </RepositoryProvider>
  </React.StrictMode>
);
