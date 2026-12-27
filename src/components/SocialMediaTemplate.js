import { HANDLE } from "../data/contacte";
import "./SocialMediaTemplate.css"

const SocialMediaTemplate = ({icon, title, url}) => {
    return ( <div className="social-media-template">
        <div className="contacte-email-title-small-icon" aria-hidden="true">
            {icon}
        </div>
        <div className="sm-text-name">
            <div className="sm-title">
                {title}
            </div>
            <div className="contacte-email-title-small">
                {HANDLE}
            </div>
        </div>
        <div className="sm-button-open">
            <a
                className="sm-button-open-style"
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Obrir ${title} de Principia (s'obre en una pestanya nova)`}
            >
                Obrir
            </a>
        </div>
    </div> );
}

export default SocialMediaTemplate;
