import { MdFamilyRestroom } from "react-icons/md";
import { FaHammer, FaPeopleRoof } from "react-icons/fa6";
import {
  FaBalanceScale,
  FaLeaf,
  FaHeadSideVirus,
  FaTractor,
} from "react-icons/fa";
import { BsFillBuildingsFill } from "react-icons/bs";

// Source: Llibre Principia, §7.1.2 (Pestanya principal i Els nostres valors).
// `summary` is the short text on the home page; `description` the full text on /valors.
const valors = [
  {
    id: "educacio",
    icon: MdFamilyRestroom,
    title: "Educació",
    summary: "Els valors de l’escola, com a base educativa i ètica.",
    description:
      "Traslladem les \"normes del pati\" a la societat: compartir, respectar i ajudar qui ha caigut. Creiem en l'empatia i la justícia que aprenem de petits per resoldre conflictes parlant. L’escola ens ensenya que tothom mereix dignitat i que ningú ha de ser exclòs. Aquests valors educatius són els pilars del nostre compromís social futur. Volem que la cooperació i la solidaritat de l'aula siguin el motor d'un món millor.",
  },
  {
    id: "ods",
    icon: FaHammer,
    title: "ODS",
    summary: "Marc universal de justícia i equitat per a les nostres accions.",
    description:
      "Els ODS són un marc global impulsat per les Nacions Unides que defineix 17 objectius per garantir un futur sostenible, just i equitatiu. Ens proporcionen una guia concreta per abordar reptes com la pobresa, la desigualtat, el canvi climàtic, l’educació de qualitat, la igualtat de gènere o la sostenibilitat ambiental. A Principia els interpretem com un compromís pràctic: una manera d’assegurar que els nostres projectes contribueixen a transformar estructures i millorar la vida de les persones.",
  },
  {
    id: "drets-humans",
    icon: FaBalanceScale,
    title: "Drets Humans",
    summary: "Drets reconeguts universalment i els quals volem reivindicar.",
    description:
      "Els Drets Humans constitueixen el marc universal que garanteix la dignitat, la llibertat i la igualtat de totes les persones. Inclouen drets civils, polítics, socials, econòmics i culturals que han de ser protegits per qualsevol institució democràtica. Per a Principia, els Drets Humans no són només un referent normatiu, sinó una obligació moral: tota proposta, model o projecte ha de reforçar-los, ampliar-los i garantir que ningú en quedi exclòs.",
  },
  {
    id: "ess",
    icon: FaLeaf,
    title: "Economia Social i Solidària",
    summary: "Model de producció i relació econòmica que guia l’organització.",
    description:
      "Prioritzem el bé comú per sobre del benefici individual mitjançant la solidaritat i el suport mutu. Apostem per una sostenibilitat integral que respecti els límits ecològics del planeta. Creiem en la presa de decisions horitzontal, la transparència i la rotació de càrrecs. Posem la vida al centre de l’activitat econòmica, integrant la perspectiva feminista i les cures. Volem transformar l’economia actual construint mercats socials que combatin les desigualtats.",
  },
  {
    id: "municipalisme",
    icon: BsFillBuildingsFill,
    title: "Municipalisme",
    summary: "Expressió de sobirania local i democràcia de proximitat.",
    description:
      "Creiem que les grans transformacions socials neixen de la vida quotidiana i l’organització comunitària. El municipi és l’espai on es detecten les necessitats reals i es construeix confiança. Defensem la sobirania local: el dret dels pobles a decidir sobre els seus recursos i serveis. Apostem per construir des de baix una nova manera de fer política arrelada en la proximitat. El municipalisme és la nostra eina per democratitzar les decisions ciutadanes.",
  },
  {
    id: "marc-pensament-accio",
    icon: FaHeadSideVirus,
    title: "Marc de Pensament i Acció",
    summary: "Integra conceptes essencials no recollits pels altres principis.",
    description:
      "Principia neix per reconciliar la justícia social amb la realitat, trencant el miratge d'un sistema que ens vol muts. Volem fabricar les eines perquè la participació ciutadana deixi de ser un silenci dins les urnes. Apostem per una dignitat universal basada en tres pilars: Treball, Habitatge i Menjar. Posem la tecnologia al servei de les persones per reduir l'esforç vital i augmentar el benestar. Som agents polítics que proposen, construeixen i assumeixen responsabilitats transformadores.",
  },
  {
    id: "produccio-consum",
    icon: FaTractor,
    title: "Producció i Consum Responsable",
    summary: "Pilar de sostenibilitat i arrelament territorial.",
    description:
      "Defensem el producte local com a motor d'ocupació de qualitat i distribució de la riquesa. Apostem per la sobirania alimentària i l'agroecologia per connectar productores i consumidores amb respecte. Impulsem l’ocupació verda mitjançant la regeneració d’àrees degradades i espais de biodiversitat. Regulem de manera sostenible els sectors primaris per garantir el benestar animal i l'estalvi d'aigua. Treballem per una alimentació lliure de microplàstics i productes contaminants.",
  },
  {
    id: "cooperativisme",
    icon: FaPeopleRoof,
    title: "Cooperativisme",
    summary: "Estructura organitzativa i cultural que guia les nostres accions.",
    description:
      "Som una cooperativa de treball sense ànim de lucre que transforma la unió de persones en força de canvi. Entenem el treball com una eina de creació col·lectiva, no com un mecanisme d’explotació. Ens organitzem amb una governança participativa on l'autoritat resideix en les decisions del sistema. Construïm aliances amb altres cooperatives per enfortir l'autonomia col·lectiva i el suport mutu. Creiem que la cooperació és la via més viable per fabricar el futur que ens pertany.",
  },
];

export default valors;
