import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  MessageSquare,
  Send,
  Shield,
} from 'lucide-react';
import { getContactConfig } from '@/config/contact';
import {
  ContactSubmissionError,
  submitContactForm,
  type ContactFormPayload,
} from '@/services/contactService';

type FormField = keyof ContactFormPayload;
type FormErrors = Partial<Record<FormField, string>>;

interface SubmitFeedback {
  type: 'success' | 'error';
  message: string;
}

const INITIAL_FORM_DATA: ContactFormPayload = {
  nom: '',
  societe: '',
  email: '',
  message: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const projectHighlights = [
  {
    icon: FileText,
    title: 'Étude sur cahier des charges',
    description:
      'Décrivez votre besoin technique, vos équipements cibles ou vos contraintes de production via le formulaire dédié.',
  },
  {
    icon: Clock,
    title: 'Réponse structurée',
    description:
      'Chaque demande de devis est analysée afin de vous proposer un accompagnement adapté à votre projet industriel.',
  },
  {
    icon: Shield,
    title: 'Confidentialité des échanges',
    description:
      "Les informations transmises sont utilisées exclusivement pour l'étude et le suivi de votre demande.",
  },
];

function validateContactForm(data: ContactFormPayload): FormErrors {
  const errors: FormErrors = {};

  if (!data.nom.trim()) {
    errors.nom = 'Veuillez renseigner votre nom.';
  }

  if (!data.societe.trim()) {
    errors.societe = 'Veuillez renseigner le nom de votre société.';
  }

  const trimmedEmail = data.email.trim();
  if (!trimmedEmail) {
    errors.email = 'Veuillez renseigner votre adresse email.';
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Veuillez saisir une adresse email valide.';
  }

  if (!data.message.trim()) {
    errors.message = 'Veuillez décrire votre projet dans le message.';
  }

  return errors;
}

const Contact = () => {
  const { whatsappUrl } = getContactConfig();
  const [formData, setFormData] = useState<ContactFormPayload>(INITIAL_FORM_DATA);
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<SubmitFeedback | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const fieldName = e.target.name as FormField;
    const { value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [fieldName]: value,
    }));

    if (fieldErrors[fieldName]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[fieldName];
        return next;
      });
    }

    if (feedback) {
      setFeedback(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) {
      return;
    }

    const validationErrors = validateContactForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setFeedback(null);
      return;
    }

    setFieldErrors({});
    setFeedback(null);
    setIsSubmitting(true);

    try {
      await submitContactForm(formData);
      setFormData(INITIAL_FORM_DATA);
      setFeedback({
        type: 'success',
        message:
          'Votre demande de devis a bien été envoyée. Notre équipe vous recontactera prochainement.',
      });
    } catch (error) {
      const errorMessage =
        error instanceof ContactSubmissionError
          ? error.message
          : "Une erreur inattendue s'est produite lors de l'envoi. Veuillez réessayer.";
      setFeedback({
        type: 'error',
        message: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 scroll-mt-20 bg-black relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-gradient-to-tr from-yellow-500/20 to-transparent"></div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-orbitron font-bold text-white mb-6">
            Contactez <span className="text-yellow-500">M2A Automation</span>
          </h2>
          <div className="h-1 w-24 bg-gradient-to-r from-yellow-500 to-yellow-300 mx-auto mb-6"></div>
          <p className="text-lg sm:text-xl text-gray-400 max-w-3xl mx-auto">
            15 ans d&apos;expérience à votre service. Parlons de votre projet d&apos;automatisation !
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Informations d'accompagnement */}
          <div className="space-y-8">
            <div>
              <h3 className="text-2xl font-orbitron font-bold text-white mb-6">
                Parlons de votre projet
              </h3>

              <div className="space-y-6">
                {projectHighlights.map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start space-x-4 p-4 bg-gray-900 border border-gray-700 rounded-xl"
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-yellow-400 rounded-full flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-6 h-6 text-black" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-white font-semibold mb-1">{item.title}</p>
                      <p className="text-gray-400 text-sm leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* WhatsApp conditionnel */}
            {whatsappUrl && (
              <div className="bg-gradient-to-br from-green-800 to-green-700 rounded-2xl p-6 text-white">
                <div className="flex items-center space-x-4">
                  <MessageSquare className="w-8 h-8 flex-shrink-0" aria-hidden="true" />
                  <div>
                    <h4 className="font-bold text-lg">Contact WhatsApp</h4>
                    <p className="text-green-50">Prise de contact immédiate</p>
                  </div>
                </div>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center justify-center bg-white text-green-800 px-6 py-3 rounded-lg font-bold hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-green-800"
                >
                  Ouvrir WhatsApp
                </a>
              </div>
            )}
          </div>

          {/* Formulaire */}
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 sm:p-8">
            <h3 className="text-2xl font-orbitron font-bold text-white mb-6">
              Demande de devis
            </h3>

            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="contact-nom"
                    className="block text-gray-300 font-medium mb-2"
                  >
                    Nom *
                  </label>
                  <input
                    id="contact-nom"
                    type="text"
                    name="nom"
                    autoComplete="name"
                    value={formData.nom}
                    onChange={handleChange}
                    required
                    aria-required="true"
                    aria-invalid={Boolean(fieldErrors.nom)}
                    aria-describedby={fieldErrors.nom ? 'contact-nom-error' : undefined}
                    className={`w-full px-4 py-3 bg-gray-800 border rounded-lg text-white focus:outline-none focus:ring-1 transition-colors ${
                      fieldErrors.nom
                        ? 'border-red-500 focus:border-red-400 focus:ring-red-400'
                        : 'border-gray-600 focus:border-yellow-500 focus:ring-yellow-500'
                    }`}
                    placeholder="Votre nom"
                  />
                  {fieldErrors.nom && (
                    <p id="contact-nom-error" role="alert" className="mt-1.5 text-sm text-red-400">
                      {fieldErrors.nom}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-societe"
                    className="block text-gray-300 font-medium mb-2"
                  >
                    Société *
                  </label>
                  <input
                    id="contact-societe"
                    type="text"
                    name="societe"
                    autoComplete="organization"
                    value={formData.societe}
                    onChange={handleChange}
                    required
                    aria-required="true"
                    aria-invalid={Boolean(fieldErrors.societe)}
                    aria-describedby={
                      fieldErrors.societe ? 'contact-societe-error' : undefined
                    }
                    className={`w-full px-4 py-3 bg-gray-800 border rounded-lg text-white focus:outline-none focus:ring-1 transition-colors ${
                      fieldErrors.societe
                        ? 'border-red-500 focus:border-red-400 focus:ring-red-400'
                        : 'border-gray-600 focus:border-yellow-500 focus:ring-yellow-500'
                    }`}
                    placeholder="Nom de votre société"
                  />
                  {fieldErrors.societe && (
                    <p
                      id="contact-societe-error"
                      role="alert"
                      className="mt-1.5 text-sm text-red-400"
                    >
                      {fieldErrors.societe}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-gray-300 font-medium mb-2"
                >
                  Email *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  aria-required="true"
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                  className={`w-full px-4 py-3 bg-gray-800 border rounded-lg text-white focus:outline-none focus:ring-1 transition-colors ${
                    fieldErrors.email
                      ? 'border-red-500 focus:border-red-400 focus:ring-red-400'
                      : 'border-gray-600 focus:border-yellow-500 focus:ring-yellow-500'
                  }`}
                  placeholder="Votre adresse email professionnelle"
                />
                {fieldErrors.email && (
                  <p id="contact-email-error" role="alert" className="mt-1.5 text-sm text-red-400">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-gray-300 font-medium mb-2"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  aria-required="true"
                  aria-invalid={Boolean(fieldErrors.message)}
                  aria-describedby={
                    fieldErrors.message ? 'contact-message-error' : undefined
                  }
                  rows={5}
                  className={`w-full px-4 py-3 bg-gray-800 border rounded-lg text-white focus:outline-none focus:ring-1 transition-colors resize-none ${
                    fieldErrors.message
                      ? 'border-red-500 focus:border-red-400 focus:ring-red-400'
                      : 'border-gray-600 focus:border-yellow-500 focus:ring-yellow-500'
                  }`}
                  placeholder="Décrivez votre projet d'automatisation..."
                ></textarea>
                {fieldErrors.message && (
                  <p
                    id="contact-message-error"
                    role="alert"
                    className="mt-1.5 text-sm text-red-400"
                  >
                    {fieldErrors.message}
                  </p>
                )}
              </div>

              {feedback && (
                <div
                  role={feedback.type === 'error' ? 'alert' : 'status'}
                  aria-live={feedback.type === 'error' ? 'assertive' : 'polite'}
                  className={`p-4 rounded-lg border flex items-start space-x-3 ${
                    feedback.type === 'success'
                      ? 'bg-green-950/60 border-green-500/60 text-green-200'
                      : 'bg-red-950/60 border-red-500/60 text-red-200'
                  }`}
                >
                  {feedback.type === 'success' ? (
                    <CheckCircle2
                      className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertCircle
                      className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <p className="text-sm leading-relaxed">{feedback.message}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                className="w-full bg-gradient-to-r from-yellow-500 to-yellow-400 text-black px-8 py-4 rounded-lg font-bold text-lg transition-all duration-300 hover:from-yellow-400 hover:to-yellow-300 hover:shadow-lg hover:shadow-yellow-500/25 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center space-x-2 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:ring-offset-2 focus:ring-offset-gray-900"
              >
                {isSubmitting ? (
                  <>
                    <Loader2
                      className="w-5 h-5 animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                    <span>Envoi en cours...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" aria-hidden="true" />
                    <span>Envoyer la demande</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
