import MenuTitle from "../../components/MenuTitle";
import "./Valors.css";
import ButtonLightBlue from "../../components/ButtonTemplate.js";
import ValorsTemplate from "../../components/ValorsTemplate.js";
import valors from "../../data/valors.js";
import valorsDetall from "../../data/valorsDetall.js";
import { Link } from "react-router-dom";

// §7.1.3: the suggestion opens Contacte with this text already in the message.
const suggeriment =
  "Hola, considero que hauríeu de tenir en compte dins dels vostres valors…";

function Valors() {
  return (
    <div className="valors">
      <MenuTitle
        title="ELS NOSTRES VALORS"
        subtitle="Allò en què creiem guia allò que construïm."
        description="A Principia justifiquem totes les nostres accions i avancem justificant-ho sempre amb els valors interns que ens mouen. A continuació trobaràs un resum dels nostres valors i la possibilitat de llegir-ne una explicació completa."
        backgroundColor="var(--background-color)"
        className="valors-hero"
      />
      <div className="valors-section-2">
        <div className="valors-section-2-info" data-reveal="fade">
          <div className="valors-info-title">Democràcia Participativa</div>
          <div className="valors-info-subtitle">
            {" "}
            A Principia considerem que el coneixement col·lectiu és una de les
            eines més potents i més desaprofitades. Si consideres que hauríem
            d'incorporar altres valors, o si algun està mal formulat, estarem
            encantats d'escoltar i integrar la teva opinió.
          </div>
          <Link
            to={`/contacte?missatge=${encodeURIComponent(suggeriment)}`}
            className="valors-info-button"
          >
            <ButtonLightBlue text={"Escriu un suggeriment"} as="span" className="valors-band-button" />
          </Link>
        </div>
        <div className="valors-section-2-button" data-reveal data-reveal-delay="70">
          <ButtonLightBlue
            as="a"
            href="/docs/valors-principia.pdf"
            download="Principia - Els nostres valors.pdf"
            text={"Descarrega PDF"}
            className="valors-band-button"
            background={"transparent"}
            border={"1px solid var(--background-color)"}
          />
        </div>
      </div>
      <div className="valors-section-3">
        {valors.map(({ id, icon: Icon, title, description }) => (
          <ValorsTemplate
            key={id}
            valorsLogo={<Icon aria-hidden="true" />}
            valorsTitle={title}
            valorsDescription={description}
            variables={valorsDetall[id]}
          />
        ))}
      </div>
    </div>
  );
}

export default Valors;
