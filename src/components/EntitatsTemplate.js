import { useId, useState } from "react";
import ButtonTemplate from "./ButtonTemplate";
import Dialog from "./Dialog";
import { FiX } from "react-icons/fi";
import { MdArrowOutward } from "react-icons/md";
import "./EntitatsTemplate.css";

// "Llegir més" opens the full description; "Visitar web" links out when `url` is known.
const EntitatsTemplate = ({ logo1, logo2, title, subtitle, description, fullDescription, url, revealDelay = 0 }) => {
  const [open, setOpen] = useState(false);
  const titleId = useId();

  return (
    <div className="entitats-template-wrapper" data-reveal data-reveal-delay={revealDelay}>
      <div className="entitats-template-images">
        <img src={logo1} alt={`Logotip de ${title}`} />
        {logo2 && <img src={logo2} alt="" />}
      </div>
      <div className="entitats-template-info">
        <div className="entitats-template-title">{title}</div>
        <div className="entitats-template-subtitle">{subtitle}</div>
        <div className="entitats-template-description">{description}</div>
        {fullDescription && (
          <button
            type="button"
            className="entitats-template-subtitle left entitats-template-more"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
          >
            Llegir més<span className="sr-only"> sobre {title}</span>
          </button>
        )}
        <div className="entitats-template-button">
          <ButtonTemplate
            {...(url ? { as: "a", href: url, target: "_blank", rel: "noopener noreferrer" } : { type: "button" })}
            className="entitats-visit-button"
            text={"Visitar web"}
            icon={MdArrowOutward}
            background={"transparent"}
            border={"1px solid var(--primarydark-color)"}
            color={"var(--primarydark-color)"}
          />
        </div>
      </div>

      {open && (
        <Dialog
          onClose={() => setOpen(false)}
          labelledBy={titleId}
          backdropClassName="site-dialog-backdrop"
          className="site-dialog"
        >
          <div className="site-dialog-header">
            <h2 id={titleId} className="entitats-template-title">{title}</h2>
            <button type="button" className="site-dialog-close" onClick={() => setOpen(false)} aria-label="Tanca">
              <FiX />
            </button>
          </div>
          <div className="entitats-template-subtitle left">{subtitle}</div>
          <p className="entitats-template-description entitats-template-full">{fullDescription}</p>
        </Dialog>
      )}
    </div>
  );
};

export default EntitatsTemplate;
