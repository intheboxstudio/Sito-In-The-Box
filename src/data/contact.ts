/**
 * Every way the site asks for contact, in one place.
 *
 * WhatsApp Business is the primary action: the hero button, the close and the
 * footer all read from here. The number is in international form, no plus and
 * no spaces, as wa.me wants it.
 */

const WHATSAPP_NUMBER: string | null = "393516803185";

const WHATSAPP_MESSAGE =
  "Ciao Marco, ho visto il sito e vorrei parlarti di un progetto.";

export const CONTACT = {
  email: "intheboxstudio.smm@gmail.com",
  phoneDisplay: "+39 351 680 3185",
  linkedin: "https://www.linkedin.com/in/intheboxstudio/",
  city: "Reggio Emilia",
  whatsapp: WHATSAPP_NUMBER
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`
    : null,
  get primaryHref() {
    return this.whatsapp ?? "/contatti";
  },
  get primaryLabel() {
    return this.whatsapp ? "Scrivimi su WhatsApp" : "Parliamo del tuo progetto";
  },
} as const;
