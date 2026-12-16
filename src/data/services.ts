import { Monitor, Settings, Shield, Wrench, type LucideIcon } from 'lucide-react';

/**
 * Représente un service d'automatisation industrielle proposé par M2A Automation.
 */
export interface ServiceItem {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
  features: string[];
}

export const services: ServiceItem[] = [
  {
    id: 'etudes-programmation',
    icon: Settings,
    title: 'Études & Programmation',
    description:
      "Études de projets électriques et d'automatisme, conception de programmes pour automates, IHM et SCADA",
    features: [
      'TIA Portal & STEP 7 (Siemens)',
      'Unity Pro & PL7 (Schneider)',
      'RSLogix (Rockwell)',
      'SEE Electrical (DAO)',
    ],
  },
  {
    id: 'supervision-vision',
    icon: Monitor,
    title: 'Supervision & Vision',
    description:
      'Développement de solutions de supervision et systèmes de vision industrielle pour le contrôle qualité',
    features: [
      'WinCC flexible (Siemens)',
      'Vijeo Designer (Schneider)',
      'FactoryTalk (Rockwell)',
      'PulSoft S10 (Vision)',
    ],
  },
  {
    id: 'mise-en-service-depannage',
    icon: Shield,
    title: 'Mise en service & Dépannage',
    description:
      "Mise en production de machines spéciales, supervision électrique et dépannage d'installations",
    features: [
      'Mise en service machines',
      'Dépannage en production',
      'Supervision électrique',
      'Support technique',
    ],
  },
  {
    id: 'reseaux-communication',
    icon: Wrench,
    title: 'Réseaux & Communication',
    description:
      "Expertise en réseaux industriels et systèmes de communication pour l'intégration complète",
    features: [
      'PROFIBUS DP & PROFINET',
      'DeviceNet & ControlNet',
      'Ethernet & WLAN',
      'Fibre optique',
    ],
  },
];
