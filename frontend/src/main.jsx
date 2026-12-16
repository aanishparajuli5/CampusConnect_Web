import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import AuthProvider from "./context/authProvider.jsx";
import CampusProvider from "./context/campusProvider.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CampusProvider>
          <App />
        </CampusProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
