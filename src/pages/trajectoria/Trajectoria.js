import MenuTitle from "../../components/MenuTitle";
import ProjectesButton from "../../components/ProjectesButton";
import TrajectoriaTemplate from "../../components/TrajectoriaTemplate";
import TrajectoriaInclouInfo from "../../components/TrajectoriaInclouInfo";
import motivacio from "../../assets/motivacio.png";
import intro from "../../assets/intro.png";
import demarquiaMotivacio from "../../assets/demarquia_motivacio.jpg";
import demarquiaIntro from "../../assets/demarquia_intro.jpg";
import reflexions from "../../assets/reflexions.png";
import "./Trajectoria.css";
import LlibreComponent from "../../components/LlibreComponent";
import { FaCheck } from "react-icons/fa";
import { FiX } from "react-icons/fi";
import { useState } from "react";
import Dialog from "../../components/Dialog";
import llibres from "../../data/llibres";

// Source: Llibre Principia, §7.1.2 (Trajectòria · pop-up "Més informació").
const mesInformacio = [
  {
    title: "L'Origen",
    text: "Tot va començar a les aules de batxillerat, fruit d'un Treball de Recerca i de la necessitat de trobar una tasca amb impacte real. Som un projecte aixecat des de zero, sense recursos econòmics però amb la determinació de transformar pensaments desendreçats en realitat. Creiem que les petites iniciatives tenen el poder de canviar les grans estructures de poder.",
  },
  {
    title: "De la Idea al Col·lectiu",
    text: "El que va néixer com una inquietud individual s'ha convertit en una unió de persones compromeses amb la transformació social. Ens hem agrupat per fabricar les eines que facin possible que la veu ciutadana deixi de ser un silenci dins les urnes buides. Som un equip de joves que posem la tecnologia i el coneixement jurídic al servei de la gent.",
  },
  {
    title: "Pressió al Sector Públic",
    text: "El nostre propòsit és pressionar les administracions perquè assumeixin la seva responsabilitat i siguin coherents amb els valors que proclamen. No ens limitem a denunciar les mancances; oferim solucions concretes i viables per democratitzar les institucions. Volem actuar com a grup d'interès per forçar el compliment dels Drets Humans i els ODS.",
  },
  {
    title: "Una Visió de Futur",
    text: "Tenim una visió clara: si el sector públic no actua o no ens fa cas, estem disposats a assumir nosaltres el rol per suplir aquestes mancances. Aspirem a tenir la capacitat operativa per executar directament les tasques i serveis que avui estan desatesos. Som agents polítics que no només proposen i pressionen, sinó que també assumeixen responsabilitats.",
  },
];

const motivacioText =
  "La raó fonamental de Principia neix de la necessitat de democratitzar les eines digitals que governen la vida pública i facilitar eines que posin la ciutadania al centre.";
const introText =
  "Entén desde un inci com s’inicia un projecte com Principia, desde la base ideològica a la construcció d’un projecte viable.";

// The timeline stages and their chapters (images as in Figma TRAJECTORIA).
const etapes = [
  {
    title: "Principia",
    subtitle: "Història i valors de la cooperativa",
    items: [
      { title: "Motivació", description: motivacioText, img: motivacio },
      { title: "Introducció", description: introText, img: intro },
    ],
  },
  {
    title: "Demarquia",
    subtitle: "La plataforma que posa la ciutadania a governar processos col·lectius.",
    items: [
      { title: "Motivació", description: motivacioText, img: demarquiaMotivacio },
      { title: "Introducció", description: introText, img: demarquiaIntro },
    ],
  },
];

function Trajectoria() {
  const [infoOpen, setInfoOpen] = useState(false);
  const scrollToPublicacions = () =>
    document.getElementById("publicacions")?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="trajectoria">
      <MenuTitle
        title="TRAJECTÒRIA"
        subtitle="Explora com construïm eines per a la democràcia participativa."
        description="Explora les publicacions públiques, adquireix el nostre llibre de referència i recorre la nostra trajectòria amb contingut multimèdia i resums per capítols. Aquí trobaràs el que necessites per comprendre com construïm eines digitals per a la democràcia participativa."
        className="trajectoria-hero"
        buttons
        text={"Veure publicacions"}
        firstBg="var(--primary-color)"
        secondText={"Més informació"}
        secondBg={"transparent"}
        border={"1px solid var(--titles-color)"}
        secondTextColor={"var(--titles-color)"}
        firstProps={{ onClick: scrollToPublicacions }}
        secondProps={{ onClick: () => setInfoOpen(true), "aria-haspopup": "dialog" }}
      />

      <section className="trajectoria-wrapper">
        <h2 className="trajectoria-title" data-reveal>Trajectoria</h2>

        <div className="trajectoria-timeline">
          {etapes.map(({ title, subtitle, items }) => (
            <div className="trajectoria-etapa" key={title}>
              <div className="trajectoria-wrapper-title">
                <span className="trajectoria-dot" aria-hidden="true"></span>
                <h3 className="trajectoria-title-style" data-reveal>{title}</h3>
                <span className="trajectoria-see-more">Veure més...</span>
              </div>
              <div className="trajectoria-subtitle" data-reveal="fade" data-reveal-delay="70">
                {subtitle}
              </div>
              {items.map((item) => (
                <TrajectoriaTemplate key={item.title} {...item} />
              ))}
            </div>
          ))}
          <span className="trajectoria-see-more trajectoria-see-more-end">Veure més...</span>
        </div>
      </section>
      <section className="publicacions-wrapper" id="publicacions">
        <div className="publicacions-wrapper-title" data-reveal>
          <h2 className="trajectoria-title">Publicacions públiques</h2>
          <div className="trajectoria-subtitle">Últimes publicacions</div>
        </div>
        <div className="publicacions-llibres">
          {llibres.map((llibre) => (
            <LlibreComponent key={llibre.title} title={llibre.title} subtitle={llibre.subtitle} description={llibre.description} pdf={llibre.pdf} />
          ))}
        </div>
        <div className="publicaions-wrapper-llibres-publicacions" data-reveal="fade" data-reveal-delay="70">
          <div className="publicaions-img-wrapper">
            <img src={reflexions} alt=""></img>
          </div>
          <div className="publicacions-all-info-wrapper">
            <h3 className="publicacions-title">
              Reflexions: Una Utopia o un possible futur?
            </h3>
            <div className="publicacions-description">
              Un llibre que recull les reflexions durant la construcció de les
              eines, processos i experiències de Principia per construir
              institucions participatives i sostenibles.
            </div>
            <div className="publicacions-price">28,00 €</div>
            <ProjectesButton
              text={"Comprar llibre"}
              firstBg={"var(--primary-color)"}
              secondBg={"transparent"}
              secondText={"Vista prèvia"}
              secondTextColor={"var(--primarydark-color)"}
              border={"1px solid var(--primarydark-color)"}
            />
            <div className="publicacions-inclou">Inclou:</div>
            <TrajectoriaInclouInfo
              icon={<FaCheck />}
              text="Capítols sobre participació, transparència i tecnologia cívica"
            />
            <TrajectoriaInclouInfo
              icon={<FaCheck />}
              text="Reflexions que han portat a realitzar aquest camí"
            />
            <TrajectoriaInclouInfo
              icon={<FaCheck />}
              text="Entendre com s’ha arribat fins aquí"
            />
          </div>
        </div>
      </section>
      {infoOpen && (
        <Dialog
          onClose={() => setInfoOpen(false)}
          labelledBy="trajectoria-info-title"
          backdropClassName="site-dialog-backdrop"
          className="site-dialog"
        >
          <div className="site-dialog-header">
            <h2 id="trajectoria-info-title" className="trajectoria-title">Més informació</h2>
            <button type="button" className="site-dialog-close" onClick={() => setInfoOpen(false)} aria-label="Tanca">
              <FiX />
            </button>
          </div>
          <ol className="trajectoria-info-list">
            {mesInformacio.map(({ title, text }) => (
              <li key={title}>
                <h3 className="trajectoria-template-title">{title}</h3>
                <p className="trajectoria-template-description">{text}</p>
              </li>
            ))}
          </ol>
        </Dialog>
      )}
    </div>
  );
}

export default Trajectoria;
