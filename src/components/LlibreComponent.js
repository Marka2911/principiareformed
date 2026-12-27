import { useState } from "react";
import "./LlibreComponent.css";
import ProjectesButton from "./ProjectesButton";
import { shareLink } from "../utils/share";

// With `pdf`, "Llegir publicació" opens the book and "Compartir" shares it.
// Without it the buttons are shown but do nothing yet.
const LlibreComponent = ({ title, subtitle, description, pdf }) => {
  const [status, setStatus] = useState("");
  const pdfUrl = pdf && new URL(pdf, window.location.origin).href;

  const share = async () => {
    try {
      const result = await shareLink({ title, text: description, url: pdfUrl });
      setStatus(result === "copied" ? "Enllaç copiat!" : "");
    } catch {
      setStatus("No s'ha pogut compartir. Torna-ho a provar.");
    }
  };

  return (
    <div className="llibre-component-wrapper" data-reveal>
      <div className="llibre-title">{title}</div>
      <div className="llibre-info">{subtitle}</div>
      <div className="llibre-info">{description}</div>
      <ProjectesButton
        text={"Llegir publicació"}
        firstBg={"var(--primarydark-color)"}
        firstProps={pdf ? { onClick: () => window.open(pdfUrl, "_blank", "noopener") } : undefined}
        secondBg={"transparent"}
        secondText={"Compartir"}
        secondProps={pdf ? { onClick: share } : undefined}
        border={"1px solid var(--primary-color)"}
        secondTextColor={"var(--primary-color)"}
      />
      {pdf && <div className="llibre-info" role="status">{status}</div>}
    </div>
  );
};

export default LlibreComponent;
