import { services } from '@/data/services';

const Services = () => {
  return (
    <section id="services" className="py-20 scroll-mt-20 bg-black relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/20 to-transparent"></div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-orbitron font-bold text-white mb-6">
            Nos <span className="text-yellow-500">Services</span>
          </h2>
          <div className="h-1 w-24 bg-gradient-to-r from-yellow-500 to-yellow-300 mx-auto mb-6"></div>
          <p className="text-lg sm:text-xl text-gray-400 max-w-3xl mx-auto">
            Des solutions complètes d'automatisation industrielle adaptées à vos besoins spécifiques
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {services.map((service) => (
            <div
              key={service.id}
              className="group bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 rounded-2xl p-6 sm:p-8 transition-all duration-500 hover:border-yellow-500 hover:bg-gradient-to-br hover:from-yellow-500/10 hover:to-gray-800 hover:shadow-2xl hover:shadow-yellow-500/20 hover:-translate-y-1"
            >
              <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6">
                <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-yellow-400 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300 group-hover:rotate-3">
                  <service.icon className="w-8 h-8 text-black" aria-hidden="true" />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-xl sm:text-2xl font-orbitron font-bold text-white mb-4 group-hover:text-yellow-500 transition-colors">
                    {service.title}
                  </h3>

                  <p className="text-gray-400 mb-6 leading-relaxed group-hover:text-gray-300 transition-colors">
                    {service.description}
                  </p>

                  <ul className="space-y-2">
                    {service.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start text-gray-300 group-hover:text-gray-200 transition-colors"
                      >
                        <div
                          aria-hidden="true"
                          className="w-2 h-2 bg-yellow-500 rounded-full mr-3 mt-2 flex-shrink-0"
                        ></div>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
