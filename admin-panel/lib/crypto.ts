// Simple AES-GCM wrapper for encrypting/decrypting JSON secrets
// NOTE: For demo/dev only. In production, store the key in env/KeyVault/KMS and rotate regularly.

import crypto from 'crypto'

const ALG = 'aes-256-gcm'

export function getSecretKey(): Buffer {
  const key = process.env.INTEGRATIONS_SECRET_KEY || 'dev-secret-key-32-bytes__________'
  // Ensure 32 bytes
  return crypto.createHash('sha256').update(key).digest()
}

export function encryptJSON(obj: any, key: Buffer = getSecretKey()): string {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv(ALG, key, iv)
  const plaintext = Buffer.from(JSON.stringify(obj), 'utf8')
  const enc = Buffer.concat([cipher.update(plaintext), cipher.final()])
  const tag = cipher.getAuthTag()
  return Buffer.concat([iv, tag, enc]).toString('base64')
}

export function decryptJSON(payload: string, key: Buffer = getSecretKey()): any {
  const buf = Buffer.from(payload, 'base64')
  const iv = buf.subarray(0, 12)
  const tag = buf.subarray(12, 28)
  const enc = buf.subarray(28)
  const decipher = crypto.createDecipheriv(ALG, key, iv)
  decipher.setAuthTag(tag)
  const dec = Buffer.concat([decipher.update(enc), decipher.final()])
  return JSON.parse(dec.toString('utf8'))
}
