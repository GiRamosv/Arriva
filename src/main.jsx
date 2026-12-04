import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles/global.css";
import "./styles/auth.css";
import "./styles/figma.css";
import { aplicarVisao, visaoAtual } from "./utils/visao";

aplicarVisao(visaoAtual().id);
ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
