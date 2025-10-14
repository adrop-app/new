export function readLocalProfile(): { name?: string; phone?: string } {
  try {
    const raw = localStorage.getItem('adrop-profile')
    if (!raw) return {}
    const json = JSON.parse(raw)
    return { name: json?.name, phone: json?.phone }
  } catch { return {} }
}
