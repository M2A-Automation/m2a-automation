import { CLIENT_FALLBACK_LOGO, clients } from '@/data/clients';
import SafeImage from './SafeImage';

const BANNER_LOOPS = ['first', 'second'] as const;

const ClientsBanner = () => {
  return (
    <section className="py-12 bg-gray-800 border-y border-gray-700 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-8">
          <p className="text-gray-400 text-sm font-medium tracking-wider uppercase">
            Ils nous font confiance
          </p>
        </div>

        <div className="relative">
          <div className="flex animate-scroll">
            {BANNER_LOOPS.map((loopKey) =>
              clients.map((client) => (
                <div
                  key={`${loopKey}-${client.id}`}
                  aria-hidden={loopKey === 'second' ? true : undefined}
                  className={`flex-shrink-0 mx-4 sm:mx-8 flex items-center justify-center h-20 w-36 sm:w-48 group cursor-pointer ${
                    client.hasLightBackground ? 'bg-white rounded-xl p-4' : ''
                  }`}
                >
                  <SafeImage
                    src={client.logo}
                    fallbackSrc={CLIENT_FALLBACK_LOGO}
                    alt={`${client.name} logo`}
                    className={`object-contain group-hover:scale-110 transition-all duration-500 ease-out ${
                      client.hasLightBackground
                        ? 'h-12 w-auto'
                        : 'h-12 opacity-70 group-hover:opacity-100'
                    }`}
                  />
                </div>
              ))
            )}
          </div>

          {/* Gradients de fondu sur les côtés */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 w-12 sm:w-24 md:w-32 h-full bg-gradient-to-r from-gray-800 to-transparent z-10"
          ></div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 w-12 sm:w-24 md:w-32 h-full bg-gradient-to-l from-gray-800 to-transparent z-10"
          ></div>
        </div>
      </div>
    </section>
  );
};

export default ClientsBanner;
