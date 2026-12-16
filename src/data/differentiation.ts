import { Award, Clock, Monitor, User, type LucideIcon } from 'lucide-react';

/**
 * Représente un point de différenciation clé de M2A Automation.
 */
export interface DifferentiationItem {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
}

export const differentiationItems: DifferentiationItem[] = [
  {
    id: 'experience-15-ans',
    icon: Clock,
    title: "15 ans d'expérience",
    description:
      'Expert en automatisme et systèmes industriels avec une solide expérience en gestion de projets internationaux',
  },
  {
    id: 'expertise-multi-constructeurs',
    icon: Award,
    title: 'Expertise multi-constructeurs',
    description:
      'Maîtrise complète Siemens (TIA Portal, STEP 7), Schneider (Unity Pro, PL7) et Rockwell (RSLogix)',
  },
  {
    id: 'supervision-motion-control',
    icon: Monitor,
    title: 'Supervision & Motion Control',
    description:
      'WinCC, FactoryTalk, Vijeo Designer et solutions de motion control (SIMOTION, Altivar, PowerFlex)',
  },
  {
    id: 'formation-support',
    icon: User,
    title: 'Formation & Support',
    description:
      'Accompagnement des équipes techniques, rédaction de documentation et formation utilisateurs',
  },
];
