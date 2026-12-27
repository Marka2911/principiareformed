import { useId, useState } from "react";
import ButtonTemplate from "./ButtonTemplate";
import { FiPlay } from "react-icons/fi";
import "./ValorsTemplate.css";

function Variable({ number, title, text }) {
  return (
    <li className="valors-detall-item">
      <span className="valors-detall-title">
        {number}. {title}
      </span>{" "}
      {text}
    </li>
  );
}

// Enumerated list of the variables that make up one value (§7.1.3 "Llegir més").
function ValorsDetall({ id, variables }) {
  return (
    <ul className="valors-detall" id={id}>
      {variables.map((variable) =>
        variable.items ? (
          <li className="valors-detall-group" key={variable.number}>
            <span className="valors-detall-group-title">
              {variable.number}. {variable.title}
            </span>
            <ul>
              {variable.items.map((item) => (
                <Variable key={item.number} {...item} />
              ))}
            </ul>
          </li>
        ) : (
          <Variable key={variable.number} {...variable} />
        )
      )}
    </ul>
  );
}

const ValorsTemplate = ({ valorsLogo, valorsTitle, valorsDescription, variables = [], videoUrl }) => {
  const [open, setOpen] = useState(false);
  const detallId = useId();

  return (
    <div className="valors-template">
      <div className="valors-template-wrapper">
        <div className="valors-template-info" data-reveal>
          <div className="valors-template-upper">
            <div className="valors-template-logo">{valorsLogo}</div>
            <div className="valors-template-text">
              <div className="valors-template-text-title">{valorsTitle}</div>
              <div className="valors-template-text-description">
                {valorsDescription}
              </div>
            </div>
          </div>
          <div className="valors-template-lower">
            {variables.length > 0 && (
              <ButtonTemplate
                type="button"
                text={open ? "Llegir menys" : "Llegir més"}
                className="valors-template-button"
                aria-expanded={open}
                aria-controls={detallId}
                onClick={() => setOpen((value) => !value)}
              />
            )}
            {/* Tablet and mobile show a button instead of the video frame. Until the
                video is published it is shown but does nothing. */}
            {videoUrl ? (
              <ButtonTemplate
                as="a"
                href={videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                text="Veure Vídeo"
                className="valors-template-button valors-template-video-button"
              />
            ) : (
              <ButtonTemplate
                type="button"
                text="Veure Vídeo"
                aria-disabled="true"
                className="valors-template-button valors-template-video-button"
              />
            )}
          </div>
        </div>

        <div
          className="valors-template-video"
          aria-hidden={videoUrl ? undefined : "true"}
          data-reveal="fade"
          data-reveal-delay="70"
        >
          {videoUrl ? (
            <iframe
              src={videoUrl}
              title={`Vídeo: ${valorsTitle}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          ) : (
            <FiPlay className="valors-template-video-play" aria-hidden="true" />
          )}
        </div>
      </div>
      {open && <ValorsDetall id={detallId} variables={variables} />}
    </div>
  );
};

export default ValorsTemplate;
