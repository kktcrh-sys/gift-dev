/** Digits only, e.g. "+91 98765 43210" -> "919876543210" (what wa.me expects). */
const digits = (value: string) => value.replace(/\D/g, '')

export const whatsappHref = (number?: string | null, text?: string) => {
  if (!number) return null
  const query = text ? `?text=${encodeURIComponent(text)}` : ''
  return `https://wa.me/${digits(number)}${query}`
}

export const telHref = (phone?: string | null) => {
  if (!phone) return null
  const cleaned = phone.replace(/[^\d+]/g, '')
  return cleaned ? `tel:${cleaned}` : null
}
