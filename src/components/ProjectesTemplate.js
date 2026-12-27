import { useId, useState } from "react";
import { FaCheck } from "react-icons/fa";
import "./ProjectesTemplate.css";
import ProjectesButton from "./ProjectesButton.js";
import { IoIosRadioButtonOn } from "react-icons/io";
import Line from "./Line.js";
import Dialog from "./Dialog.js";
import { shareLink } from "../utils/share";
import { mailtoLink } from "../data/contacte";

const ProjectesTemplate = ({
  backgroundColor,
  title,
  subtitle,
  boxLogo,
  boxTitle,
  boxSubtitle,
  boxSubtitleActive,
  boxSubtitleBg,
  boxBordered = false,
  boxDescription,
  boxItemTitle,
  boxWhatToDoFirst,
  boxItemTitleSecond,
  boxWhatToDoSecond,
  boxItemTitleThird,
  boxWhatToDoThird,
  boxButtonIcon,
  boxButtonTitle,
  boxButtonDescription,
  boxOtherButtonIcon,
  boxOtherButtonTitle,
  boxOtherButtonDescription,
  boxNotFunciontingButtonText,
  boxUrl,
}) => {
  const [detallAmpliat, setDetallAmpliat] = useState(false);
  const [shareStatus, setShareStatus] = useState("");
  const popupTitleId = useId();
  const slug = boxTitle.toLowerCase().replace(/\s+/g, "-");

  const share = async () => {
    try {
      const result = await shareLink({
        title: `${boxTitle} · Principia`,
        text: boxDescription,
        url: `${window.location.origin}/projectes#${slug}`,
      });
      setShareStatus(result === "copied" ? "Enllaç copiat!" : "");
    } catch {
      setShareStatus("No s'ha pogut compartir. Torna-ho a provar.");
    }
  };

  const whatToDo = [
    {
      title: boxItemTitle,
      description: boxWhatToDoFirst,
    },
    {
      title: boxItemTitleSecond,
      description: boxWhatToDoSecond,
    },
    {
      title: boxItemTitleThird,
      description: boxWhatToDoThird,
    },
  ];

  // With an address, "Instal·la't la app" and "Obrir Online" open the project in a new tab.
  const LeftButton = boxUrl ? "a" : "button";
  const linkProps = boxUrl
    ? { href: boxUrl, target: "_blank", rel: "noopener noreferrer" }
    : { type: "button" };

  const renderProjectBox = (isPopup = false) => {
    return (
      <div
        className={`projectes-box${boxBordered ? " projectes-box-bordered" : ""}${isPopup ? " projectes-box-popup" : ""}`}
        id={isPopup ? undefined : slug}
        data-reveal={isPopup ? undefined : "fade"}
      >
        <div className="projectes-box-image-wrapper">
          <img src={boxLogo} alt="Logo" />
        </div>

        <div className="projectes-box-text-wrapper">
          <div className="box-title" id={isPopup ? popupTitleId : undefined}>
            {boxTitle}
          </div>

          <div
            className="box-subtitle"
            style={{ backgroundColor: boxSubtitleBg }}
          >
            <IoIosRadioButtonOn style={{ color: boxSubtitleActive }} />

            {boxSubtitle}
          </div>

          <div className="box-description">{boxDescription}</div>

          <div className="box-que-faras">Què hi podràs fer?</div>

          <div className="box-to-do-wrapper">
            {whatToDo.map((item, index) => (
              <div className="box-to-do-text" key={index}>
                <FaCheck className="box-to-do-icon" aria-hidden="true" />
                <p className="box-to-do-line">
                  <span className="box-to-do-title">{item.title.trim()}</span>{" "}
                  <span className="box-to-do-description">{item.description}</span>
                </p>
              </div>
            ))}
          </div>

          <Line />

          <div className="box-button-wrapper">
            {boxNotFunciontingButtonText !== undefined ? (
              <a
                className="box-button-left box-button-notify"
                href={mailtoLink({
                  subject: `Avisa'm quan ${boxTitle} estigui disponible`,
                  body: `Hola, vull rebre un avís per correu electrònic quan ${boxTitle} estigui disponible.`,
                })}
              >
                <div className="box-button-left-text">
                  <div className="box-butotn-left-text-title">
                    {boxNotFunciontingButtonText}
                  </div>
                </div>
              </a>
            ) : (
              <div className="box-button-left-wrapper">
                <LeftButton className="box-button-left" {...linkProps}>
                  <div className="box-button-left-icon">{boxButtonIcon}</div>

                  <div className="box-button-left-text">
                    <div className="box-butotn-left-text-title">
                      {boxButtonTitle}
                    </div>

                    <div className="box-button-left-text-subtitle">
                      {boxButtonDescription}
                    </div>
                  </div>
                </LeftButton>
                <span className="box-button-or">o</span>
                <LeftButton className="box-button-left" {...linkProps}>
                  <div className="box-button-left-icon">
                    {boxOtherButtonIcon}
                  </div>

                  <div className="box-button-left-text">
                    <div className="box-butotn-left-text-title">
                      {boxOtherButtonTitle}
                    </div>

                    <div className="box-button-left-text-subtitle">
                      {boxOtherButtonDescription}
                    </div>
                  </div>
                </LeftButton>
              </div>
            )}

            <ProjectesButton
              text={isPopup ? "Tancar" : "Veure detall"}
              firstBg="var(--primarydark-color)"
              firstProps={{
                onClick: () => setDetallAmpliat(!isPopup),
                "aria-haspopup": isPopup ? undefined : "dialog",
              }}
              secondText="Compartir"
              secondBg="var(--primary-color)"
              secondProps={{ onClick: share }}
            />
          </div>
          <div className="box-share-status" role="status">{shareStatus}</div>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="projectes-template" style={{ backgroundColor }}>
        <div className="projectes-title" data-reveal>Projectes {title}</div>

        <div className="projectes-subtitle" data-reveal="fade" data-reveal-delay="70">{subtitle}</div>

        {renderProjectBox()}
      </div>

      {detallAmpliat && (
        <Dialog
          onClose={() => setDetallAmpliat(false)}
          labelledBy={popupTitleId}
          backdropClassName="projectes-popup-overlay"
          className="projectes-popup-container"
        >
          {renderProjectBox(true)}
        </Dialog>
      )}
    </>
  );
};

export default ProjectesTemplate;
