/**
 * Représente un client partenaire affiché dans la bannière de confiance.
 */
export interface ClientItem {
  id: string;
  name: string;
  logo: string;
  /** Indique si le logo nécessite un fond clair pour conserver sa lisibilité. */
  hasLightBackground: boolean;
}

export const CLIENT_FALLBACK_LOGO = '/images/clients/fallback-client.svg';

export const clients: ClientItem[] = [
  {
    id: 'mcphy-energy',
    name: 'McPhy Energy',
    logo: '/mcphy-logo.png',
    hasLightBackground: false,
  },
  {
    id: 'airbus',
    name: 'Airbus',
    logo: '/airbus-logo.png',
    hasLightBackground: true,
  },
  {
    id: 'vinci',
    name: 'Vinci',
    logo: '/vinci-logo.png',
    hasLightBackground: false,
  },
  {
    id: 'actemium',
    name: 'Actemium',
    logo: '/actemium-logo.png',
    hasLightBackground: false,
  },
  {
    id: 'storengy',
    name: 'Storengy',
    logo: '/storengy-logo.png',
    hasLightBackground: false,
  },
  {
    id: 'beumer-group',
    name: 'Beumer Group',
    logo: '/beumer-group-logo.png',
    hasLightBackground: false,
  },
  {
    id: 'michelin',
    name: 'Michelin',
    logo: '/michelin-logo.png',
    hasLightBackground: false,
  },
];
