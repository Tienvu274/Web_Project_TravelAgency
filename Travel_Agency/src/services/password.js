const iterations = 120000
const encoder = new TextEncoder()
const toHex = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')

async function derive(password, salt) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    key,
    256,
  )
  return toHex(new Uint8Array(bits))
}

export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  return `pbkdf2$${iterations}$${toHex(salt)}$${await derive(password, salt)}`
}

export async function verifyPassword(password, encoded) {
  if (typeof password !== 'string' || typeof encoded !== 'string') return false
  const parts = encoded.split('$')
  const [algorithm, count, salt, expected] = parts
  if (
    parts.length !== 4 ||
    algorithm !== 'pbkdf2' ||
    count !== String(iterations) ||
    !/^[a-f0-9]{32}$/.test(salt) ||
    !/^[a-f0-9]{64}$/.test(expected)
  )
    return false
  const saltBytes = Uint8Array.from(salt.match(/.{2}/g), (byte) => parseInt(byte, 16))
  return (await derive(password, saltBytes)) === expected
}
