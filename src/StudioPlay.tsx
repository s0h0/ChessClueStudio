import { useState, useCallback } from "react";
import { createPortal } from "react-dom";
import { Website } from "./product";
import product from "./product.css?inline";
import online from "./online/online.css?inline";
import academy from "./learning/academy.css?inline";
import feedback from "./feedback.css?inline";
import worksheets from "./worksheets/worksheets.css?inline";

// Keep Studio's global editor styles out of the independently usable game.
export default function StudioPlay({ mapRequest }: { mapRequest: number }) {
  const [root, setRoot] = useState<ShadowRoot | null>(null);
  const attach = useCallback((el: HTMLDivElement | null) => {
    if (el) setRoot(el.shadowRoot ?? el.attachShadow({ mode: "open" }));
  }, []);
  return (
    <div ref={attach} className="studio-play" lang="de">
      {root &&
        createPortal(
          <>
            <style>{product + online + academy + feedback + worksheets}</style>
            <Website embedded mapRequest={mapRequest} />
          </>,
          root,
        )}
    </div>
  );
}
