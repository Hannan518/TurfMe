import { UIProvider } from "./context/UIContext.jsx";
import { AccountProvider } from "./context/AccountContext.jsx";

import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./styles/shadcn.css";
import "./styles/tokens.css";
import "./styles/global.css";
import "./styles/home.css";
import "./styles/playbook.css";
import "./styles/pages.css";
import "./styles/bookings.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AccountProvider>
        <UIProvider>
          <App />
        </UIProvider>
      </AccountProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
