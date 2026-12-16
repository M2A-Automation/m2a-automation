import { Database, Factory, Gauge, type LucideIcon } from 'lucide-react';

/**
 * Représente une réalisation industrielle présentée dans le portfolio et sa modale de détail.
 */
export interface PortfolioProject {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  technologies: string[];
  industrialContext: string;
  deployedSolution: string;
  benefits: string[];
}

export const PORTFOLIO_FALLBACK_IMAGE = '/images/portfolio/fallback-project.svg';

export const portfolioProjects: PortfolioProject[] = [
  {
    id: 'machines-speciales-automatisees',
    icon: Factory,
    title: 'Machines spéciales automatisées',
    description:
      "Mise en production de machines spéciales avec programmation automates et développement d'interfaces HMI personnalisées.",
    image: '/images/portfolio/machines-speciales.svg',
    imageAlt:
      'Schéma technique de machine spéciale automatisée avec automate programmable et pupitre IHM',
    technologies: ['TIA Portal', 'STEP 7', 'WinCC flexible'],
    industrialContext:
      "Lignes d'assemblage et postes de production sur-mesure nécessitant une cadence soutenue, une sécurité opérateur conforme et une traçabilité continue des cycles.",
    deployedSolution:
      'Architecture automate Siemens développée sous TIA Portal et STEP 7 avec supervision IHM WinCC flexible, gestion des modes de marche/arrêt et diagnostics guidés.',
    benefits: [
      "Réduction des temps d'arrêt grâce aux écrans d'aide au diagnostic",
      'Mise en service fiabilisée et reproductible sur site industriel',
      'Prise en main rapide par les équipes de production et de maintenance',
    ],
  },
  {
    id: 'vision-industrielle-controle',
    icon: Gauge,
    title: 'Vision industrielle & Contrôle',
    description:
      'Développement de systèmes de vision industrielle avec PulSoft S10 pour le contrôle qualité automatisé.',
    image: '/images/portfolio/vision-industrielle.svg',
    imageAlt:
      "Schéma technique d'un système de vision industrielle et de contrôle qualité automatisé",
    technologies: ['PulSoft S10', 'Unity Pro', 'Vijeo Designer'],
    industrialContext:
      'Contrôle qualité en ligne sur pièces manufacturées à haute cadence, exigeant la détection fiable de défauts dimensionnels et d’aspect sans ralentir le flux.',
    deployedSolution:
      'Intégration de capteurs de vision PulSoft S10 couplés aux automates Schneider Unity Pro et pupitres Vijeo Designer pour le tri automatique et le suivi des défauts.',
    benefits: [
      'Inspection à 100 % de la production avec seuils de tolérance paramétrables',
      'Baisse significative des non-conformités en sortie de ligne',
      'Traçabilité temps réel des lots et indicateurs qualité sur IHM',
    ],
  },
  {
    id: 'motion-control-variateurs',
    icon: Database,
    title: 'Motion Control & Variateurs',
    description:
      'Intégration de solutions de motion control avec variateurs Altivar, PowerFlex et systèmes SIMOTION Scout.',
    image: '/images/portfolio/motion-control.svg',
    imageAlt:
      'Schéma technique de synchronisation multi-axes et commande de variateurs industriels',
    technologies: ['SIMOTION Scout', 'Altivar', 'PowerFlex'],
    industrialContext:
      'Applications de convoyage synchronisé, de positionnement multi-axes et de régulation de couple demandant précision dynamique et continuité de service.',
    deployedSolution:
      'Paramétrage et synchronisation d’axes sous SIMOTION Scout avec variateurs de vitesse Altivar et PowerFlex interconnectés via bus de terrain industriel temps réel.',
    benefits: [
      'Synchronisation fluide des axes et suppression des à-coups mécaniques',
      'Optimisation énergétique des motorisations en régime variable',
      'Maintenance préventive facilitée par la remontée centralisée des défauts',
    ],
  },
];
