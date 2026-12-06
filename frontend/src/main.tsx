import { createRoot } from "react-dom/client";
import App from "../App";
import { getOwnerToken } from "./utilities/session";
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/global.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Nie znaleziono elementu #root");
}

getOwnerToken();
createRoot(rootElement).render(<App />);
