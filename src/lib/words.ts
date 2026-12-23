/** Every sentence in the app is written twice: English and Taglish. */
export type Text = { en: string; tl: string };
export type Language = keyof Text;

export const L = (en: string, tl: string): Text => ({ en, tl });
