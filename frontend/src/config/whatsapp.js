// Digits only, with country code. Example: 919876543210
export const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '')
export const CONTACT_EMAIL = (import.meta.env.VITE_CONTACT_EMAIL || '').trim()

export function getWhatsAppLink(message = 'Hello! I would like to discuss a website project.') {
  if (!WHATSAPP_NUMBER) return 'https://wa.me/?text=' + encodeURIComponent(message)
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}
