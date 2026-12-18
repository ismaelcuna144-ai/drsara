export const WHATSAPP_PHONE = '244928464665';
export const DEFAULT_WHATSAPP_MESSAGE =
  'Olá Dra. Sara, gostaria de saber mais sobre o acompanhamento e agendar uma consulta.';

export function getWhatsAppUrl(customMessage?: string): string {
  const text = encodeURIComponent(customMessage || DEFAULT_WHATSAPP_MESSAGE);
  const digits = WHATSAPP_PHONE.replace(/\D/g, '');
  if (digits.length >= 9) {
    return `https://wa.me/${digits}?text=${text}`;
  }
  return `https://api.whatsapp.com/send?text=${text}`;
}

export const INSTAGRAM_URL = 'https://www.instagram.com/dra_sara_/';
export const THREADS_URL = 'https://www.threads.com/@dra_sara_';
export const LINKTREE_URL = 'https://linktr.ee/sara_bernardo';

export const IMAGES = {
  heroPortrait:
    '/assets/aistudio/869847620_1747814540685637_4922999068561515695_n_8345b84d.jpg',
  aboutStudio:
    '/assets/aistudio/724782988_122097031353365871_6124753637375975941_n_1cc87641.jpg',
} as const;
