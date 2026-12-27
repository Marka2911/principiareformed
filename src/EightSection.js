import useCopyToClipboard from "./hooks/useCopyToClipboard";
import { EMAIL, HANDLE, SOCIAL_URLS } from "./data/contacte";
import { Link } from "react-router-dom";
import ButtonTemplate from "./components/ButtonTemplate";
import "./EightSection.css";
import logo1 from "./assets/mail.png";
import logo2 from "./assets/insta.png";
import logo3 from "./assets/tiktok.png";
import logo4 from "./assets/x.png";
import logo5 from "./assets/youtube.png";
const valors = [
  {
    logo: logo1,
    title: "EMAIL",
    description: EMAIL,
  },
  {
    logo: logo2,
    title: "INSTAGRAM",
    url: SOCIAL_URLS.instagram,
    description: HANDLE,
  },
  {
    logo: logo3,
    title: "TIKTOK",
    url: SOCIAL_URLS.tiktok,
    description: HANDLE,
  },
  {
    logo: logo4,
    title: "X / TWITTER",
    url: SOCIAL_URLS.x,
    description: HANDLE,
  },
  {
    logo: logo5,
    title: "YOUTUBE",
    url: SOCIAL_URLS.youtube,
    description: HANDLE,
  },
];

function EightSection() {
  const { status: copyStatus, copy } = useCopyToClipboard();
  const copyMessage = {
    copied: "Adreça de correu copiada!",
    error: "No s'ha pogut copiar el correu. Torna-ho a provar.",
  }[copyStatus] ?? "";
  const copyEmail = () => copy(valors[0].description);

  return (
    <div className="eighth-section">
      <div className="eighth-section-wrapper">
        <div className="eighth-section-text-wrapper" data-reveal>
          <div className="eighth-section-text-title">CONTACTE</div>
          <div className="eighth-section-text-subtitle">
            Vols col·laborar o saber-ne més?
          </div>
          <div className="eighth-section-text-description">
            Si vols col·laborar, participar en projectes o consultar l'arxiu,
            contacta'ns via correu electrònic o a les nostres xarxes socials.
          </div>
        </div>
        <div className="eighth-section-contact-wrapper" data-reveal="fade" data-reveal-delay="70">
          {valors.map((valor, index) => {
            const Contact = valor.url ? "a" : "button";
            return (
            <Contact
              key={index}
              className="eighth-section-contact-item"
              {...(valor.url
                ? { href: valor.url, target: "_blank", rel: "noopener noreferrer" }
                : { type: "button", onClick: copyEmail, "aria-label": "Copia l'adreça de correu" })}
            >
              <div className="eighth-section-contact-logo-wrapper">
                <img src={valor.logo} alt={valor.title} />
              </div>
              <div className="eighth-section-contact-text-wrapper">
                <div className="eighth-section-contact-title">
                  {valor.title}
                </div>
                <div className="eighth-section-contact-description">
                  {valor.description}
                </div>
              </div>
            </Contact>
            );
          })}
          <div role="status" aria-live="polite">{copyMessage}</div>
        </div>
        {/* Figma HOME_TABLET / HOME_MOBILE only. */}
        <ButtonTemplate
          as={Link}
          to="/contacte"
          text="Contacta amb nosaltres"
          className="eighth-section-contact-button"
        />
      </div>
    </div>
  );
}

export default EightSection;
