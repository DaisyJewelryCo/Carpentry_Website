import { createRoot } from "react-dom/client";
import { BrandProvider } from "@/contexts/BrandContext";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <BrandProvider>
    <App />
  </BrandProvider>
);
