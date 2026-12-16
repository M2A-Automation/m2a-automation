import { describe, expect, it } from 'vitest';
import { getContactConfig, parseSafeHttpUrl } from '@/config/contact';

describe('contact config', () => {
  it('accepte uniquement les URL http et https valides', () => {
    expect(parseSafeHttpUrl('https://wa.me/message/TEST123')).toBe(
      'https://wa.me/message/TEST123'
    );
    expect(parseSafeHttpUrl('  http://localhost:8080/contact  ')).toBe(
      'http://localhost:8080/contact'
    );
  });

  it('rejette les valeurs vides, relatives ou à schéma dangereux', () => {
    expect(parseSafeHttpUrl(undefined)).toBeUndefined();
    expect(parseSafeHttpUrl('')).toBeUndefined();
    expect(parseSafeHttpUrl('   ')).toBeUndefined();
    expect(parseSafeHttpUrl('#')).toBeUndefined();
    expect(parseSafeHttpUrl('/api/contact')).toBeUndefined();
    expect(parseSafeHttpUrl('javascript:alert(1)')).toBeUndefined();
    expect(parseSafeHttpUrl('mailto:test@example.com')).toBeUndefined();
    expect(parseSafeHttpUrl('tel:+123456')).toBeUndefined();
    expect(parseSafeHttpUrl('data:text/html,<script>alert(1)</script>')).toBeUndefined();
  });

  it('construit la configuration en filtrant les URL invalides', () => {
    const config = getContactConfig({
      VITE_CONTACT_FORM_ENDPOINT: 'https://api.exemple/devis',
      VITE_WHATSAPP_URL: 'javascript:void(0)',
      VITE_LINKEDIN_URL: 'https://www.linkedin.com/company/exemple',
      VITE_FACEBOOK_URL: '',
    });

    expect(config).toEqual({
      formEndpoint: 'https://api.exemple/devis',
      whatsappUrl: undefined,
      linkedinUrl: 'https://www.linkedin.com/company/exemple',
      facebookUrl: undefined,
    });
  });
});
