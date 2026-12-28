import { createRoot } from "react-dom/client";
import { Website } from "./product";
import "./product.css";
import "./online/online.css";
import "./learning/academy.css";

createRoot(document.getElementById("game")!).render(<Website />);
