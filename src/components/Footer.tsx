import { ArrowRight, Facebook, Linkedin } from 'lucide-react';
import { getContactConfig } from '@/config/contact';

const footerServices = [
  'Études & Programmation',
  'Supervision & Vision',
  'Mise en service & Dépannage',
  'Réseaux & Communication',
];

const Footer = () => {
  const { linkedinUrl, facebookUrl } = getContactConfig();
  const hasSocialLinks = Boolean(facebookUrl || linkedinUrl);
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 border-t border-gray-700">
      <div className="container mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Logo et signature */}
          <div>
            <div className="flex items-center space-x-2 mb-4 group transition-all duration-300">
              <img
                src="/logo-m2a.png"
                alt="M2A Automation Logo"
                loading="lazy"
                decoding="async"
                className="h-16 w-auto drop-shadow-[0_0_6px_rgba(234,179,8,0.6)] group-hover:scale-105 group-hover:drop-shadow-[0_0_10px_rgba(234,179,8,0.9)] transition-all duration-300"
              />
              <div className="ml-2">
                <div className="font-orbitron font-bold text-xl tracking-wider">
                  <span className="text-yellow-500 drop-shadow-[0_0_4px_rgba(234,179,8,0.9)]">
                    M2A{' '}
                  </span>
                  <span className="text-white drop-shadow-[0_0_4px_rgba(234,179,8,0.4)]">
                    Automation
                  </span>
                </div>
              </div>
            </div>
            <p className="text-gray-400 italic text-lg mb-4">
              « Automatiser mieux, c&apos;est automatiser juste. »
            </p>
            <p className="text-gray-400 text-sm">
              Solutions d&apos;automatisation industrielle sur-mesure
            </p>
          </div>

          {/* Services */}
          <div>
            <h2 className="text-white font-orbitron font-bold text-lg mb-4">Nos Services</h2>
            <ul className="space-y-2 text-gray-400">
              {footerServices.map((serviceTitle) => (
                <li key={serviceTitle}>
                  <a
                    href="#services"
                    className="hover:text-yellow-500 transition-colors inline-block focus:outline-none focus:text-yellow-500 focus:underline focus:ring-2 focus:ring-yellow-500 rounded-sm"
                  >
                    {serviceTitle}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h2 className="text-white font-orbitron font-bold text-lg mb-4">Contact</h2>
            <p className="text-gray-400 leading-relaxed mb-4">
              Un projet d&apos;automatisation, de supervision ou de mise en service ? Échangeons
              via notre formulaire dédié.
            </p>
            <a
              href="#contact"
              className="inline-flex items-center space-x-2 text-yellow-500 hover:text-yellow-400 font-medium transition-colors focus:outline-none focus:underline focus:ring-2 focus:ring-yellow-500 rounded-sm"
            >
              <span>Demander un devis</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>

            {hasSocialLinks && (
              <div className="flex space-x-4 mt-6">
                {facebookUrl && (
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook M2A Automation"
                    className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-gray-400 hover:bg-yellow-500 hover:text-black transition-all focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                  >
                    <Facebook className="w-5 h-5" aria-hidden="true" />
                  </a>
                )}
                {linkedinUrl && (
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn M2A Automation"
                    className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-gray-400 hover:bg-yellow-500 hover:text-black transition-all focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                  >
                    <Linkedin className="w-5 h-5" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 text-center">
          <p className="text-gray-400">
            © {currentYear} M2A Automation. Tous droits réservés. | Automatisation industrielle
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
