import MenuTitle from "../../components/MenuTitle";
import EntitatsTemplate from "../../components/EntitatsTemplate";
import imgJoves from "../../assets/joves.png";
import bloc4 from "../../assets/bloc4.png";
import upf from "../../assets/upfsolidaria.png";
import communia from "../../assets/communia.png";
import coopolis from "../../assets/coopolis.png";
import bcn from "../../assets/bcn.png";
import "./Entitats.css";

// Full descriptions ("Llegir més"): Llibre Principia, §7.1.2. Website links are still missing.

function Entitats() {
  return (
    <div className="entitats">
      <MenuTitle
        title="ENTITATS COL·LABORADORES"
        subtitle="Construïm amb qui comparteix la visió."
        description="Les entitats col·laboradores de Principia formen una xarxa plural i compromesa amb la innovació democràtica, la participació ciutadana i la construcció de models organitzatius més oberts, transparents i inclusius. Són organitzacions que aporten coneixement especialitzat, experiència pràctica i capacitat d'incidència, i que comparteixen la voluntat de transformar la relació entre ciutadania i institucions."
        subdescription="Aquestes entitats contribueixen a enriquir el projecte amb mirades diverses, suport tècnic, recerca aplicada i espais de prova que permeten validar noves eines i metodologies. La seva col·laboració garanteix que el desenvolupament de la plataforma i dels processos participatius mantingui un alt estàndard de qualitat, rigor i utilitat social."
        subestdescription="Treballar conjuntament amb elles ens permet connectar el món acadèmic, el teixit social i les administracions, generant un ecosistema que impulsa la participació real, la cultura democràtica i la innovació pública."
        backgroundColor="var(--background-color)"
        className="entitats-hero"
      />
      <div className="entitats-wrapper">
        <EntitatsTemplate
          logo1={imgJoves}
          logo2={bloc4}
          title={"ESSprendre AccESS JovESS i Bloc4BCN"}
          fullDescription={"El servei ESSprendre i AccESS que forma part de espai JovESS del Bloc4BCN ens han acompanyat en el procés de definició cooperativa, aportant suport comunitari, coneixement pràctic i una mirada crítica sobre les necessitats reals dels barris. La seva experiència ens ha ajudat a connectar el projecte amb les lluites quotidianes per l’accés als drets. Ens ha donat suport tècnic i estratègic en la definició de processos, compartint experiència en gestió col·lectiva i en la construcció d’eines digitals amb valors. La seva mirada ens ha ajudat a consolidar la viabilitat del projecte."}
          subtitle={
            "Suport comunitari, coneixement pràctic i una mirada crítica sobre les necessitats reals dels barris"
          }
          description={
            "El servei ESSprendre i AccESS que forma part de l'espai JovESS del Bloc4BCN ens han acompanyat en el procés de definició cooperativa, aportant suport comunitari, coneixement pràctic i una mirada crítica..."
          }
        />
        <EntitatsTemplate
          logo1={upf}
          revealDelay={70}
          title={"UPF Solidària"}
          fullDescription={"UPF Solidària ha estat un espai clau per vincular el nostre treball amb l’àmbit universitari, facilitant el reconeixement institucional i obrint camins per a la transferència de coneixement entre l’acadèmia i la pràctica cooperativa."}
          subtitle={"Prova pilot de Demarquia"}
          description={
            "UPF Solidària ha estat un espai clau per vincular el nostre treball amb l’àmbit universitari, facilitant el reconeixement institucional i obrint camins per a la transferència de coneixement entre l’acadèmia i la pràctica cooperativa..."
          }
        />
        <EntitatsTemplate
          logo1={communia}
          revealDelay={140}
          title={"Communia"}
          fullDescription={"Communia ha estat un suport essencial per al nostre projecte, aportant coneixement tècnic i cooperatiu en aquells àmbits informàtics que superaven les nostres capacitats internes. La seva col·laboració ha permès consolidar el desenvolupament dels programes digitals que donen forma a la nostra estructura cooperativa, especialment en punts crítics de programació, auditories i optimització de sistemes. Gràcies a la seva experiència, hem pogut avançar amb seguretat en la creació d’eines pròpies, resolent qüestions tècniques complexes i garantint la solidesa del nostre model digital. Aquesta relació no s’ha limitat a un suport puntual, sinó que ha estat una veritable aliança dins l’àmbit de l’Economia Social i Solidària, basada en la confiança mútua i en la voluntat compartida de construir tecnologia amb valors cooperatius. Amb Communia hem pogut validar processos, millorar la qualitat del nostre treball i reforçar la nostra autonomia tècnica, demostrant que la intercooperació és una via real per fer créixer projectes transformadors com el nostre."}
          subtitle={"Suport tècnic i cooperatiu en àmbits informàtics"}
          description={
            "Communia ha estat un suport essencial per al nostre projecte, aportant coneixement tècnic i cooperatiu en aquells àmbits informàtics que superaven les nostres capacitats internes. La seva col·laboració ha ... "
          }
        />
        <EntitatsTemplate
          logo1={coopolis}
          title={"Coòpolis"}
          fullDescription={"Coòpolis ens ha orientat en la formalització cooperativa i en l’accés a recursos públics, oferint acompanyament en la presentació de projectes, la definició jurídica i la connexió amb altres iniciatives transformadores."}
          subtitle={"Formalització de Principia"}
          description={
            "Coòpolis ens ha orientat en la formalització cooperativa i en l’accés a recursos públics, oferint acompanyament en la presentació de projectes, la definició jurídica i la connexió amb altres iniciatives transformadores..."
          }
        />
        <EntitatsTemplate
          logo1={bcn}
          revealDelay={70}
          title={"Ajuntament de Barcelona"}
          fullDescription={"El suport de l’Ajuntament de Barcelona a través de l’ENFORTIM ha estat un impuls decisiu per consolidar la nostra estructura cooperativa i avançar en el desenvolupament de les nostres eines digitals. Aquest ajut ens ha permès dedicar temps, recursos i estabilitat a un projecte que vol incidir directament en la qualitat democràtica i institucional de la ciutat. Per nosaltres, l’ENFORTIM no és només un finançament: és un reconeixement explícit que iniciatives com la nostra poden jugar un paper clau en la transformació pública."}
          subtitle={"Ajut ENFORTIM"}
          description={
            "El suport de l’Ajuntament de Barcelona a través de l’ENFORTIM ha estat un impuls decisiu per consolidar la nostra estructura cooperativa i avançar en el desenvolupament de les nostres eines digitals. Aquest ajut ens ha permès..."
          }
        />
      </div>
    </div>
  );
}

export default Entitats;
