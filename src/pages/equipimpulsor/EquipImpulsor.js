import MenuTitle from "../../components/MenuTitle";

import CvTemplate from "../../components/cvTemplate.js";
import teamMembers from "./teamMembers";
import "./EquipImpulsor.css";

function EquipImpulsor() {
  return (
    <div className="equip-impulsor">
      <MenuTitle
        title="EQUIP IMPULSOR"
        subtitle="Les persones que impulsen el canvi."
        description="L'equip impulsor de Principia coordina la transformació cap a una democràcia participativa digital. Està format per persones amb experiència en governança pública, desenvolupament de tecnologies civics i activisme comunitari. La seva missió és dissenyar i implementar eines com Demarquia per fomentar la transparència, la participació ciutadana i la col·laboració entre administracions i moviments socials."
        subdescription="Treballen per construir processos participatius, assessorant ajuntaments, cooperatives i organitzacions socials. L'equip combina metodologies de disseny col·laboratiu, estratègies tècniques i una orientació pedagògica per acompanyar canvis institucionals."
        backgroundColor="var(--background-color)"
        className="equip-hero"
      >
        {/* The dossier PDF is not available yet: the button is shown but does nothing. */}
        <div className="equip-hero-dossier">
          <p>Més informació sobre l'equip i el seu treball continu.</p>
          <button type="button" className="equip-hero-dossier-button" aria-disabled="true">
            Descarregar dossier
          </button>
        </div>
      </MenuTitle>
      <CvTemplate members={teamMembers} />

    </div>
  );
}

export default EquipImpulsor;
