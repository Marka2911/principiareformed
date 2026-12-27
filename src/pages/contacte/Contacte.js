import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import MenuTitle from "../../components/MenuTitle";
import ProjectesButton from "../../components/ProjectesButton";
import Line from "../../components/Line";
import "./Contacte.css";
import SocialMediaTemplate from "../../components/SocialMediaTemplate";
import useCopyToClipboard from "../../hooks/useCopyToClipboard";
import { ADDRESS, EMAIL, HANDLE, SOCIAL_URLS, mailtoLink } from "../../data/contacte";
import { FaInstagram, FaTiktok } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { AiOutlineYoutube } from "react-icons/ai";
import { BsCopy } from "react-icons/bs";

const COPY_MESSAGES = { copied: "Copiat!", error: "No s'ha pogut copiar. Torna-ho a provar." };

// The form has no backend: it opens the visitor's mail program with the message ready.
export function buildMail(form) {
  const field = (name) => (form.get(name) || "").toString().trim();
  const lines = [`Nom: ${field("nom")}`];
  if (field("organitzacio")) lines.push(`Organització / Cooperativa: ${field("organitzacio")}`);
  lines.push(`Correu electrònic: ${field("correu")}`, "", field("missatge"));
  if (form.get("butlleti")) lines.push("", "Vull rebre el butlletí i actualitzacions de projectes.");
  return mailtoLink({ subject: field("assumpte") || "Contacte des de la web", body: lines.join("\n") });
}

function Contacte() {
  const [searchParams] = useSearchParams();
  const initialMessage = searchParams.get("missatge") || "";
  const [sent, setSent] = useState(false);
  const email = useCopyToClipboard({ resetAfter: 2000 });
  const handle = useCopyToClipboard({ resetAfter: 2000 });

  const submit = (event) => {
    event.preventDefault();
    window.location.href = buildMail(new FormData(event.currentTarget));
    setSent(true);
  };

  return (
    <div className="contacte">
      <MenuTitle
        title="CONTACTE"
        subtitle="Vols col·laborar o saber-ne més?"
        description="Si vols saber més sobre el projecte, col·laborar-hi o explorar possibles sinergies, estem a la teva disposició. L'equip respon de manera propera i àgil per facilitar qualsevol consulta, proposta o necessitat relacionada amb la plataforma i els seus processos. Escriu-nos i t'acompanyarem en allò que necessitis."
      backgroundColor="var(--background-color)"
        className="contacte-hero"
      />
      <div className="contacte-info-wrapper">
        <div className="contacte-info-email">
          <div className="contacte-email-title" data-reveal>Contacta amb Principia</div>
          <div className="llibre-info" data-reveal="fade" data-reveal-delay="70">
            Ens interessa escoltar iniciatives, col·laboracions i consultes
            tècniques. Omple el formulari i et respondrem.
          </div>
          <form
            className="contacte-email-formulari-wrapper"
            data-reveal="fade"
            onSubmit={submit}
            onReset={() => setSent(false)}
          >
            <div className="contacte-email-formulari">
              <label className="formulari-template">
                <span className="formulari-template-text">Nom complet</span>
                <input className="forumlari-template-input" name="nom" placeholder="Anna Puig" autoComplete="name" required />
              </label>
              <label className="formulari-template">
                <span className="formulari-template-text">Organització / Cooperativa (Opcional)</span>
                <input className="forumlari-template-input" name="organitzacio" placeholder="Cooperativa La Fàbrica" autoComplete="organization" />
              </label>
            </div>
            <div className="contacte-email-formulari">
              <label className="formulari-template">
                <span className="formulari-template-text">Correu electrònic</span>
                <input className="forumlari-template-input" name="correu" type="email" placeholder="exemple@domini.cat" autoComplete="email" required />
              </label>
              <label className="formulari-template">
                <span className="formulari-template-text">Assumpte</span>
                <input className="forumlari-template-input" name="assumpte" placeholder="Col·laboració amb Demarquia / Demanda tècnica" />
              </label>
            </div>
            <div className="contacte-email-formulari">
              <label className="formulari-template">
                <span className="formulari-template-text">Missatge</span>
                <textarea
                  className="forumlari-template-input-message"
                  name="missatge"
                  rows={4}
                  placeholder="Explica breument la teva proposta, necessitat o consulta..."
                  defaultValue={initialMessage}
                  required
                />
              </label>
            </div>
            <label className="contacte-formulari-checkbox">
              <input type="checkbox" name="butlleti" />
              <span className="llibre-info">
                Vull rebre el butlletí i actualitzacions de projectes
              </span>
            </label>
            <ProjectesButton
              text={"Enviar missatge"}
              firstBg={"var(--primary-color)"}
              firstProps={{ type: "submit" }}
              secondBg={"transparent"}
              secondText={"Restablir"}
              secondProps={{ type: "reset" }}
              secondTextColor={"var(--primarydark-color)"}
              border={"1px solid var(--primarydark-color)"}
            />
            <p className="llibre-info" role="status">
              {sent &&
                `S'ha obert el teu programa de correu amb el missatge preparat. Si no s'obre, escriu-nos a ${EMAIL}.`}
            </p>
            <Line></Line>
          </form>
          <div className="contacte-email-title-small" data-reveal>
            Altres formes de contacte
          </div>
          <div className="llibre-info">
            Correu electrònic principal: <a className="contacte-link" href={mailtoLink()}>{EMAIL}</a>
          </div>
        </div>
        <div className="contacte-info-other-info">
          <div className="other-info-wrapper" data-reveal="fade" data-reveal-delay="70">
            <div className="contacte-email-title-small">Ubicació</div>
            <div className="llibre-info">Adreça: {ADDRESS}</div>
            <div className="other-info-img">
              <iframe
                className="other-info-map"
                title={`Mapa: ${ADDRESS}`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(ADDRESS)}&z=16&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </div>
          <div className="other-info-wrapper" data-reveal="fade">
            <div className="contacte-email-title-small">Adreça electrònica</div>
            <button
              type="button"
              className="llibre-info contacte-link contacte-copy"
              onClick={() => email.copy(EMAIL)}
              aria-label={`Copia l'adreça ${EMAIL}`}
            >
              {EMAIL}
            </button>
            <span className="llibre-info" role="status">{COPY_MESSAGES[email.status]}</span>
          </div>
          <div className="other-info-wrapper" data-reveal="fade">
            <div className="contacte-email-title-small">Segueix-nos</div>
            <div className="llibre-info">
              Troba'ns a totes les xarxes com {HANDLE}
            </div>
            <div className="other-info-social-media">
              <SocialMediaTemplate title="INSTAGRAM" icon={<FaInstagram />} url={SOCIAL_URLS.instagram} />
              <SocialMediaTemplate title="TIKTOK" icon={<FaTiktok />} url={SOCIAL_URLS.tiktok} />
              <SocialMediaTemplate title="X / TWITTER" icon={<FaXTwitter />} url={SOCIAL_URLS.x} />
              <SocialMediaTemplate title="YOUTUBE" icon={<AiOutlineYoutube />} url={SOCIAL_URLS.youtube} />
            </div>
          </div>
          <div className="other-info-wrapper">
            <button type="button" className="other-info-button-wrapper" onClick={() => handle.copy(HANDLE)}>
              <BsCopy className="a-big-icon" aria-hidden="true" />
              Copia @{HANDLE}
            </button>
            <span className="llibre-info" role="status">{COPY_MESSAGES[handle.status]}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Contacte;
