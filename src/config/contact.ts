export interface ContactEnv {
  readonly VITE_CONTACT_FORM_ENDPOINT?: string;
  readonly VITE_WHATSAPP_URL?: string;
  readonly VITE_LINKEDIN_URL?: string;
  readonly VITE_FACEBOOK_URL?: string;
}

export interface ContactConfig {
  readonly formEndpoint: string | undefined;
  readonly whatsappUrl: string | undefined;
  readonly linkedinUrl: string | undefined;
  readonly facebookUrl: string | undefined;
}

/**
 * Valide qu'une URL brute utilise uniquement le protocole HTTP ou HTTPS
 * et possède un nom d'hôte non vide.
 */
export function parseSafeHttpUrl(rawUrl: unknown): string | undefined {
  if (typeof rawUrl !== 'string') {
    return undefined;
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return undefined;
  }

  try {
    const parsed = new URL(trimmed);
    if (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      parsed.hostname.length > 0
    ) {
      return trimmed;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

/**
 * Lit et valide la configuration de contact depuis les variables d'environnement Vite.
 */
export function getContactConfig(env: ContactEnv = import.meta.env): ContactConfig {
  return {
    formEndpoint: parseSafeHttpUrl(env.VITE_CONTACT_FORM_ENDPOINT),
    whatsappUrl: parseSafeHttpUrl(env.VITE_WHATSAPP_URL),
    linkedinUrl: parseSafeHttpUrl(env.VITE_LINKEDIN_URL),
    facebookUrl: parseSafeHttpUrl(env.VITE_FACEBOOK_URL),
  };
}
