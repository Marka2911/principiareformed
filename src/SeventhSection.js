import { Link } from "react-router-dom";
import "./SeventhSection.css";
import valors from "./data/valors.js";

const columns = [valors.slice(0, 4), valors.slice(4)];

function SeventhSection() {
  return (
    <div className="seventh-section">
      <div className="seventh-section-wrapper">
        <div className="seventh-section-text-wrapper" data-reveal>
          <div className="seventh-section-text-title">ELS NOSTRES VALORS</div>
          <div className="seventh-section-text-subtitle">
            Allò en què creiem guia allò que construïm.{" "}
          </div>
          <div className="seventh-section-text-description">
            Ens definim a partir de vuit grans conceptes que interpretem com els
            fonaments dels nostres valors:
          </div>
          <Link key="valors" to="/valors" className="motion-link">
            Aprofundeix en els nostres valors →
          </Link>
        </div>
        {columns.map((column, columnIndex) => (
          <div
            className="seventh-section-valors-wrapper"
            key={columnIndex}
            data-reveal
            data-reveal-delay={columnIndex ? 70 : undefined}
          >
            {column.map(({ id, icon: Icon, title, summary }) => (
              <div className="seventh-section-valors" key={id}>
                <div className="seventh-section-left">
                  <Icon aria-hidden="true" />
                </div>

                <div className="seventh-section-right">
                  <div className="seventh-section-right-text-title">{title}</div>

                  <div className="seventh-section-right-text-description">
                    {summary}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default SeventhSection;
