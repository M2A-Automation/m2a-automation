import { getContactConfig } from '@/config/contact';

export interface ContactFormPayload {
  nom: string;
  societe: string;
  email: string;
  message: string;
}

export type ContactSubmissionErrorCode =
  | 'ENDPOINT_NOT_CONFIGURED'
  | 'HTTP_ERROR'
  | 'NETWORK_ERROR';

export class ContactSubmissionError extends Error {
  readonly code: ContactSubmissionErrorCode;
  readonly status?: number;

  constructor(
    message: string,
    code: ContactSubmissionErrorCode,
    status?: number
  ) {
    super(message);
    this.name = 'ContactSubmissionError';
    this.code = code;
    this.status = status;
  }
}

/**
 * Envoie une demande de devis au format JSON vers l'endpoint configuré.
 */
export async function submitContactForm(payload: ContactFormPayload): Promise<void> {
  const { formEndpoint } = getContactConfig();

  if (!formEndpoint) {
    throw new ContactSubmissionError(
      "Le service d'envoi du formulaire n'est pas configuré.",
      'ENDPOINT_NOT_CONFIGURED'
    );
  }

  const parsedUrl = new URL(formEndpoint);
  const accessKey = parsedUrl.searchParams.get('access_key');
  const targetUrl = accessKey
    ? `${parsedUrl.origin}${parsedUrl.pathname}`
    : formEndpoint;

  const bodyPayload: Record<string, string> = {
    nom: payload.nom.trim(),
    societe: payload.societe.trim(),
    email: payload.email.trim(),
    message: payload.message.trim(),
  };

  if (accessKey) {
    bodyPayload.access_key = accessKey;
    bodyPayload.name = bodyPayload.nom;
    bodyPayload.subject = 'Nouvelle demande de devis — M2A Automation';
  }

  let response: Response;
  try {
    response = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(bodyPayload),
    });
  } catch {
    throw new ContactSubmissionError(
      "Impossible de contacter le service d'envoi. Vérifiez votre connexion et réessayez.",
      'NETWORK_ERROR'
    );
  }

  if (!response.ok) {
    throw new ContactSubmissionError(
      `L'envoi de votre demande a échoué (statut ${response.status}). Veuillez réessayer.`,
      'HTTP_ERROR',
      response.status
    );
  }
}
