import { afterEach, describe, expect, it, vi } from 'vitest';
import { ContactSubmissionError, submitContactForm } from '@/services/contactService';

const samplePayload = {
  nom: '  Amine  ',
  societe: '  Industrie Test  ',
  email: '  amine@entreprise.exemple  ',
  message: '  Besoin automatisation ligne A  ',
};

describe('contactService', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("lève une erreur explicite lorsque l'endpoint est absent", async () => {
    vi.stubEnv('VITE_CONTACT_FORM_ENDPOINT', '');

    await expect(submitContactForm(samplePayload)).rejects.toMatchObject({
      name: 'ContactSubmissionError',
      code: 'ENDPOINT_NOT_CONFIGURED',
    });
  });

  it("lève une erreur explicite lorsque l'endpoint est invalide", async () => {
    vi.stubEnv('VITE_CONTACT_FORM_ENDPOINT', 'javascript:alert(1)');

    await expect(submitContactForm(samplePayload)).rejects.toMatchObject({
      name: 'ContactSubmissionError',
      code: 'ENDPOINT_NOT_CONFIGURED',
    });
  });

  it('envoie les données nettoyées en POST JSON vers endpoint configuré', async () => {
    vi.stubEnv('VITE_CONTACT_FORM_ENDPOINT', 'https://api.exemple/contact');
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 200 })
    );
    vi.stubGlobal('fetch', fetchMock);

    await submitContactForm(samplePayload);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith('https://api.exemple/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        nom: 'Amine',
        societe: 'Industrie Test',
        email: 'amine@entreprise.exemple',
        message: 'Besoin automatisation ligne A',
      }),
    });
  });

  it('lève ContactSubmissionError avec code HTTP_ERROR si response.ok est faux', async () => {
    vi.stubEnv('VITE_CONTACT_FORM_ENDPOINT', 'https://api.exemple/contact');
    const fetchMock = vi.fn().mockResolvedValue(
      new Response('Server Error', { status: 500 })
    );
    vi.stubGlobal('fetch', fetchMock);

    let caughtError: unknown;
    try {
      await submitContactForm(samplePayload);
    } catch (error) {
      caughtError = error;
    }

    expect(caughtError).toBeInstanceOf(ContactSubmissionError);
    expect((caughtError as ContactSubmissionError).code).toBe('HTTP_ERROR');
    expect((caughtError as ContactSubmissionError).status).toBe(500);
  });

  it('lève ContactSubmissionError avec code NETWORK_ERROR si fetch échoue', async () => {
    vi.stubEnv('VITE_CONTACT_FORM_ENDPOINT', 'https://api.exemple/contact');
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    vi.stubGlobal('fetch', fetchMock);

    await expect(submitContactForm(samplePayload)).rejects.toMatchObject({
      name: 'ContactSubmissionError',
      code: 'NETWORK_ERROR',
    });
  });
});
