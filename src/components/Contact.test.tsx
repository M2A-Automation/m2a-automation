import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Contact from '@/components/Contact';

function getFormFields() {
  const nomInput = screen.getByPlaceholderText('Votre nom') as HTMLInputElement;
  const societeInput = screen.getByPlaceholderText(
    'Nom de votre société'
  ) as HTMLInputElement;
  const emailInput = screen.getByPlaceholderText(
    'votre.email@entreprise.com'
  ) as HTMLInputElement;
  const messageInput = screen.getByPlaceholderText(
    "Décrivez votre projet d'automatisation..."
  ) as HTMLTextAreaElement;
  const submitButton = screen.getByRole('button', { name: /envoyer la demande/i });
  const form = submitButton.closest('form') as HTMLFormElement;

  return { nomInput, societeInput, emailInput, messageInput, submitButton, form };
}

describe('Contact', () => {
  beforeEach(() => {
    vi.spyOn(window, 'alert').mockImplementation(() => {});
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('applique les contraintes de validation attendues sur tous les champs', () => {
    render(<Contact />);
    const { nomInput, societeInput, emailInput, messageInput } = getFormFields();

    expect(nomInput).toBeRequired();
    expect(societeInput).toBeRequired();
    expect(emailInput).toBeRequired();
    expect(emailInput).toHaveAttribute('type', 'email');
    expect(messageInput).toBeRequired();
  });

  it('rejette un formulaire incomplet sans déclencher la soumission', async () => {
    const user = userEvent.setup();
    render(<Contact />);
    const { nomInput, societeInput, submitButton, form } = getFormFields();

    await user.type(nomInput, 'Alice Martin');

    expect(societeInput.validity.valueMissing).toBe(true);
    expect(form.checkValidity()).toBe(false);

    await user.click(submitButton);

    expect(window.alert).not.toHaveBeenCalled();
  });

  it('rejette un email invalide sans déclencher la soumission', async () => {
    const user = userEvent.setup();
    render(<Contact />);
    const { nomInput, societeInput, emailInput, messageInput, submitButton, form } =
      getFormFields();

    await user.type(nomInput, 'Alice Martin');
    await user.type(societeInput, 'Industrie Alpha');
    await user.type(emailInput, 'email-invalide');
    await user.type(messageInput, 'Besoin d’un automate Siemens.');

    expect(emailInput.validity.typeMismatch).toBe(true);
    expect(emailInput.checkValidity()).toBe(false);
    expect(form.checkValidity()).toBe(false);

    await user.click(submitButton);

    expect(window.alert).not.toHaveBeenCalled();
  });

  it('soumet un formulaire valide et affiche la confirmation via window.alert', async () => {
    const user = userEvent.setup();
    render(<Contact />);
    const { nomInput, societeInput, emailInput, messageInput, submitButton, form } =
      getFormFields();

    await user.type(nomInput, 'Alice Martin');
    await user.type(societeInput, 'Industrie Alpha');
    await user.type(emailInput, 'alice.martin@alpha-industrie.com');
    await user.type(messageInput, 'Modernisation ligne SCADA.');

    expect(form.checkValidity()).toBe(true);

    await user.click(submitButton);

    expect(window.alert).toHaveBeenCalledTimes(1);
    expect(window.alert).toHaveBeenCalledWith(
      'Merci pour votre message ! Nous vous recontacterons rapidement.'
    );
  });
});
