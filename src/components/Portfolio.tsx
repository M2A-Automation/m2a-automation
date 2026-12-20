import { useCallback, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import {
  PORTFOLIO_FALLBACK_IMAGE,
  portfolioProjects,
  type PortfolioProject,
} from '@/data/portfolio';
import PortfolioModal from './PortfolioModal';
import SafeImage from './SafeImage';

const ALL_TECHNOLOGIES_FILTER = 'Tous';

const availableTechnologies = [
  ALL_TECHNOLOGIES_FILTER,
  ...Array.from(new Set(portfolioProjects.flatMap((project) => project.technologies))),
];

const Portfolio = () => {
  const [activeTechnology, setActiveTechnology] = useState<string>(ALL_TECHNOLOGIES_FILTER);
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [triggerElement, setTriggerElement] = useState<HTMLElement | null>(null);

const filteredProjects = portfolioProjects.filter((project) =>
  activeTechnology === 'Tous' || project.technologies.includes(activeTechnology)
);
const resultCount = filteredProjects.length;
const resultLabel = `${resultCount} ${resultCount > 1 ? 'réalisations' : 'réalisation'}`
  const handleOpenProject = (project: PortfolioProject, trigger: HTMLButtonElement) => {
    setTriggerElement(trigger);
    setSelectedProject(project);
  };

  const handleCloseModal = useCallback(() => {
    setSelectedProject(null);
  }, []);

  return (
    <section id="realisations" className="py-20 scroll-mt-20 bg-gray-900 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-bl from-yellow-500 to-transparent"></div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        <div className="text-center mb-4">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-orbitron font-bold text-white mb-6">
            Nos <span className="text-yellow-500">Réalisations</span>
          </h2>
          <div className="h-1 w-24 bg-gradient-to-r from-yellow-500 to-yellow-300 mx-auto mb-6"></div>
          <p className="text-lg sm:text-xl text-gray-400 max-w-3xl mx-auto">
            Découvrez quelques-unes de nos réalisations marquantes dans l&apos;automatisation
            industrielle
          </p>
        </div>

        <div
          role="group"
          aria-label="Filtrer les réalisations par technologie"
          className="flex flex-wrap justify-center gap-3 mb-4"
        >
          {availableTechnologies.map((technology) => {
            const isSelected = activeTechnology === technology;

            return (
              <button
                key={technology}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveTechnology(technology)}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors duration-200 motion-reduce:transition-none focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${
                  isSelected
                    ? 'bg-yellow-500 text-black border-yellow-500 shadow-lg shadow-yellow-500/20'
                    : 'bg-gray-800 text-gray-300 border-gray-700 hover:border-yellow-500/60 hover:text-white'
                }`}
              >
                {technology}
              </button>
            );
          })}
        </div>
        <p aria-live="polite" aria-atomic="true" className="text-center text-gray-400 mb-8">{resultLabel}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="group bg-gray-800 border border-gray-700 rounded-2xl overflow-hidden transition-all duration-500 hover:border-yellow-500 hover:shadow-2xl hover:shadow-yellow-500/20 hover:-translate-y-2"
            >
              <div className="relative overflow-hidden">
                <SafeImage
                  src={project.image}
                  fallbackSrc={PORTFOLIO_FALLBACK_IMAGE}
                  alt={project.imageAlt}
                  className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute top-4 left-4 w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center">
                  <project.icon className="w-6 h-6 text-black" aria-hidden="true" />
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-xl font-orbitron font-bold text-white mb-3 group-hover:text-yellow-500 transition-colors">
                  {project.title}
                </h3>

                <p className="text-gray-400 mb-4 leading-relaxed group-hover:text-gray-300 transition-colors">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-4">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 bg-gray-700 text-gray-300 text-sm rounded-full border border-gray-600 group-hover:border-yellow-500/30 transition-colors"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={(event) => handleOpenProject(project, event.currentTarget)}
                  aria-label={`Voir les détails de ${project.title}`}
                  className="flex items-center text-yellow-500 hover:text-yellow-400 transition-colors group-hover:translate-x-2 duration-300 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 focus:ring-offset-gray-800 rounded-md"
                >
                  <span className="mr-2 font-medium">Voir les détails</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <PortfolioModal
        project={selectedProject}
        onClose={handleCloseModal}
        triggerElement={triggerElement}
      />
    </section>
  );
};

export default Portfolio;
