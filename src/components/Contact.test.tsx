import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Contact from '@/components/Contact';

async function fillValidContactForm(user: ReturnType<typeof userEvent.setup>) {
  const nomInput = screen.getByLabelText(/^Nom \*/i);
  const societeInput = screen.getByLabelText(/^Société \*/i);
  const emailInput = screen.getByLabelText(/^Email \*/i);
  const messageInput = screen.getByLabelText(/^Message \*/i);

  await user.type(nomInput, 'Nadia');
  await user.type(societeInput, 'Mécatronique Gamma');
  await user.type(emailInput, 'nadia@gamma.exemple');
  await user.type(messageInput, 'Rétrofit armoire électrique');

  return { nomInput, societeInput, emailInput, messageInput };
}

describe('Contact', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("n'expose aucune coordonnée personnelle, mention de pays ou lien factice #", () => {
    vi.stubEnv('VITE_WHATSAPP_URL', '');
    const { container } = render(<Contact />);

    expect(container.textContent).not.toMatch(/contact@m2a-automation\.com/i);
    expect(container.textContent).not.toMatch(/\+216/);
    expect(container.textContent).not.toMatch(/Tunis/i);
    expect(container.textContent).not.toMatch(/Tunisie/i);

    const links = container.querySelectorAll('a');
    links.forEach((link) => {
      const href = link.getAttribute('href') ?? '';
      expect(href).not.toBe('#');
      expect(href).not.toMatch(/^mailto:/i);
      expect(href).not.toMatch(/^tel:/i);
    });
  });

  it("masque intégralement le bloc WhatsApp lorsque l'URL est absente ou invalide", () => {
    vi.stubEnv('VITE_WHATSAPP_URL', '');
    const { rerender } = render(<Contact />);
    expect(screen.queryByText(/Contact WhatsApp/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Ouvrir WhatsApp/i })).not.toBeInTheDocument();

    vi.stubEnv('VITE_WHATSAPP_URL', 'javascript:alert(1)');
    rerender(<Contact />);
    expect(screen.queryByText(/Contact WhatsApp/i)).not.toBeInTheDocument();
  });

  it('affiche un lien externe sécurisé WhatsApp lorsque VITE_WHATSAPP_URL est valide', () => {
    vi.stubEnv('VITE_WHATSAPP_URL', 'https://wa.me/message/M2A_ALIAS');
    render(<Contact />);

    const whatsappLink = screen.getByRole('link', { name: /Ouvrir WhatsApp/i });
    expect(whatsappLink).toHaveAttribute('href', 'https://wa.me/message/M2A_ALIAS');
    expect(whatsappLink).toHaveAttribute('target', '_blank');
    expect(whatsappLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('valide les champs requis et le format email avant tout envoi', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('VITE_CONTACT_FORM_ENDPOINT', 'https://api.exemple/contact');

    render(<Contact />);

    await user.click(screen.getByRole('button', { name: /Envoyer la demande/i }));

    expect(screen.getByText(/Veuillez renseigner votre nom/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Veuillez renseigner le nom de votre société/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Veuillez renseigner votre adresse email/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Veuillez décrire votre projet dans le message/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^Nom \*/i)).toHaveAttribute('aria-invalid', 'true');
    expect(fetchMock).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/^Nom \*/i), 'Sami');
    await user.type(screen.getByLabelText(/^Société \*/i), 'Usine Alpha');
    await user.type(screen.getByLabelText(/^Email \*/i), 'adresse-invalide');
    await user.type(screen.getByLabelText(/^Message \*/i), 'Projet SCADA');
    await user.click(screen.getByRole('button', { name: /Envoyer la demande/i }));

    expect(
      screen.getByText(/Veuillez saisir une adresse email valide/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^Email \*/i)).toHaveAttribute('aria-invalid', 'true');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("affiche un état de chargement, confirme l'envoi et réinitialise le formulaire", async () => {
    const user = userEvent.setup();
    vi.stubEnv('VITE_CONTACT_FORM_ENDPOINT', 'https://api.exemple/contact');

    let resolveFetch!: (value: Response) => void;
    const pendingFetch = new Promise<Response>((resolve) => {
      resolveFetch = resolve;
    });
    const fetchMock = vi.fn().mockReturnValue(pendingFetch);
    vi.stubGlobal('fetch', fetchMock);

    render(<Contact />);

    const nomInput = screen.getByLabelText(/^Nom \*/i);
    const societeInput = screen.getByLabelText(/^Société \*/i);
    const emailInput = screen.getByLabelText(/^Email \*/i);
    const messageInput = screen.getByLabelText(/^Message \*/i);

    await user.type(nomInput, 'Leila');
    await user.type(societeInput, 'Atelier Industriel');
    await user.type(emailInput, 'leila@atelier.exemple');
    await user.type(messageInput, 'Automatisation presse hydraulique');

    await user.click(screen.getByRole('button', { name: /Envoyer la demande/i }));

    const loadingButton = screen.getByRole('button', { name: /Envoi en cours/i });
    expect(loadingButton).toBeDisabled();
    expect(loadingButton).toHaveAttribute('aria-busy', 'true');

    resolveFetch(new Response(JSON.stringify({ ok: true }), { status: 200 }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(
        /Votre demande de devis a bien été envoyée/i
      );
    });

    expect(nomInput).toHaveValue('');
    expect(societeInput).toHaveValue('');
    expect(emailInput).toHaveValue('');
    expect(messageInput).toHaveValue('');
  });

  it("affiche une erreur explicite sans effacer les saisies en cas d'échec", async () => {
    const user = userEvent.setup();
    vi.stubEnv('VITE_CONTACT_FORM_ENDPOINT', 'https://api.exemple/contact');

    const fetchMock = vi.fn().mockResolvedValue(
      new Response('Service Unavailable', { status: 503 })
    );
    vi.stubGlobal('fetch', fetchMock);

    render(<Contact />);

    const nomInput = screen.getByLabelText(/^Nom \*/i);
    const societeInput = screen.getByLabelText(/^Société \*/i);
    const emailInput = screen.getByLabelText(/^Email \*/i);
    const messageInput = screen.getByLabelText(/^Message \*/i);

    await user.type(nomInput, 'Karim');
    await user.type(societeInput, 'Industrie Beta');
    await user.type(emailInput, 'karim@beta.exemple');
    await user.type(messageInput, 'Migration automate');

    await user.click(screen.getByRole('button', { name: /Envoyer la demande/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/statut 503/i);
    });

    expect(nomInput).toHaveValue('Karim');
    expect(societeInput).toHaveValue('Industrie Beta');
    expect(emailInput).toHaveValue('karim@beta.exemple');
    expect(messageInput).toHaveValue('Migration automate');
  });

  it("déclare les attributs autocomplete d'identité sur les champs nom, société et email", () => {
    render(<Contact />);

    expect(screen.getByLabelText(/^Nom \*/i)).toHaveAttribute('autocomplete', 'name');
    expect(screen.getByLabelText(/^Société \*/i)).toHaveAttribute(
      'autocomplete',
      'organization'
    );
    expect(screen.getByLabelText(/^Email \*/i)).toHaveAttribute('autocomplete', 'email');
  });

  it('affiche une erreur NETWORK_ERROR en cas de rejet fetch tout en conservant les saisies', async () => {
    const user = userEvent.setup();
    vi.stubEnv('VITE_CONTACT_FORM_ENDPOINT', 'https://api.exemple/contact');
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    vi.stubGlobal('fetch', fetchMock);

    render(<Contact />);

    const { nomInput, societeInput, emailInput, messageInput } =
      await fillValidContactForm(user);

    await user.click(screen.getByRole('button', { name: /Envoyer la demande/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        /Impossible de contacter le service d'envoi\. Vérifiez votre connexion et réessayez\./i
      );
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(nomInput).toHaveValue('Nadia');
    expect(societeInput).toHaveValue('Mécatronique Gamma');
    expect(emailInput).toHaveValue('nadia@gamma.exemple');
    expect(messageInput).toHaveValue('Rétrofit armoire électrique');
    expect(
      screen.getByRole('button', { name: /Envoyer la demande/i })
    ).not.toBeDisabled();
  });

  it.each([
    { label: 'vide', endpoint: '' },
    { label: 'invalide', endpoint: 'javascript:alert(1)' },
  ])(
    "affiche une erreur ENDPOINT_NOT_CONFIGURED lorsque VITE_CONTACT_FORM_ENDPOINT est $label et conserve les saisies",
    async ({ endpoint }) => {
      const user = userEvent.setup();
      vi.stubEnv('VITE_CONTACT_FORM_ENDPOINT', endpoint);
      const fetchMock = vi.fn();
      vi.stubGlobal('fetch', fetchMock);

      render(<Contact />);

      const { nomInput, societeInput, emailInput, messageInput } =
        await fillValidContactForm(user);

      await user.click(screen.getByRole('button', { name: /Envoyer la demande/i }));

      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent(
          /Le service d'envoi du formulaire n'est pas configuré\./i
        );
      });

      expect(fetchMock).not.toHaveBeenCalled();
      expect(nomInput).toHaveValue('Nadia');
      expect(societeInput).toHaveValue('Mécatronique Gamma');
      expect(emailInput).toHaveValue('nadia@gamma.exemple');
      expect(messageInput).toHaveValue('Rétrofit armoire électrique');
    }
  );

  it("efface uniquement l'erreur et aria-invalid du champ modifié par l'utilisateur", async () => {
    const user = userEvent.setup();
    render(<Contact />);

    await user.click(screen.getByRole('button', { name: /Envoyer la demande/i }));

    const nomInput = screen.getByLabelText(/^Nom \*/i);
    const societeInput = screen.getByLabelText(/^Société \*/i);
    const emailInput = screen.getByLabelText(/^Email \*/i);
    const messageInput = screen.getByLabelText(/^Message \*/i);

    expect(nomInput).toHaveAttribute('aria-invalid', 'true');
    expect(societeInput).toHaveAttribute('aria-invalid', 'true');
    expect(emailInput).toHaveAttribute('aria-invalid', 'true');
    expect(messageInput).toHaveAttribute('aria-invalid', 'true');

    await user.type(nomInput, 'Sami');

    expect(nomInput).toHaveAttribute('aria-invalid', 'false');
    expect(nomInput).not.toHaveAttribute('aria-describedby');
    expect(screen.queryByText(/Veuillez renseigner votre nom/i)).not.toBeInTheDocument();

    expect(societeInput).toHaveAttribute('aria-invalid', 'true');
    expect(
      screen.getByText(/Veuillez renseigner le nom de votre société/i)
    ).toBeInTheDocument();
    expect(emailInput).toHaveAttribute('aria-invalid', 'true');
    expect(
      screen.getByText(/Veuillez renseigner votre adresse email/i)
    ).toBeInTheDocument();
    expect(messageInput).toHaveAttribute('aria-invalid', 'true');
    expect(
      screen.getByText(/Veuillez décrire votre projet dans le message/i)
    ).toBeInTheDocument();

    await user.type(emailInput, 'sami@exemple.fr');

    expect(emailInput).toHaveAttribute('aria-invalid', 'false');
    expect(emailInput).not.toHaveAttribute('aria-describedby');
    expect(
      screen.queryByText(/Veuillez renseigner votre adresse email/i)
    ).not.toBeInTheDocument();
    expect(societeInput).toHaveAttribute('aria-invalid', 'true');
    expect(messageInput).toHaveAttribute('aria-invalid', 'true');
  });
});
