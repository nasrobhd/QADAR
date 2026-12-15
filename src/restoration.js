// Five-minute in-memory vault. Issued tokens carry a fresh random document namespace.
const SatrRestoration = (() => {
  const ttl = 300000
  const placeholder = /^\[([A-Z][A-Z0-9_]{0,36})_(\d+)\]$/
  const tokenLike = /\[[A-Z][A-Z0-9_]{0,100}\]/g

  function create(raw, hits, options = {}) {
    if (typeof raw !== 'string' || !raw || raw.length > 12000 || !Array.isArray(hits)) throw Error('INVALID_INPUT')
    const namespace = Array.from(crypto.getRandomValues(new Uint8Array(12)), n => n.toString(16).padStart(2, '0')).join('').toUpperCase()
    const values = new Map(), aliases = new Map()
    let cursor = 0, text = '', checked = ''
    for (const hit of hits) {
      const {a, b, token} = hit
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < cursor || b <= a || b > raw.length || typeof token !== 'string') throw Error('INVALID_SPAN')
      const gap = raw.slice(cursor, a)
      checked += gap + token
      text += gap
      const match = token.match(placeholder)
      if (match && (hit.action === undefined || hit.action === 'PSEUDONYMIZE')) {
        if (['SECRET','PASSWORD','PIN','CVV','PRIVATE_KEY','API_KEY','AUTHENTICATION_SECRET'].includes(hit.t)) throw Error('SENSITIVE_TYPE_DENIED')
        const original = raw.slice(a, b)
        // Two distinct spellings mapped to a common label cannot be unambiguously restored.
        if (aliases.has(token) && aliases.get(token) !== original) throw Error('AMBIGUOUS_TOKEN')
        aliases.set(token, original)
        const issued = '[SATR_' + namespace + '_' + match[1] + '_' + match[2] + ']'
        if (raw.includes(issued)) throw Error('TOKEN_COLLISION')
        values.set(issued, original)
        text += issued
      } else {
        text += token
      }
      cursor = b
    }
    checked += raw.slice(cursor)
    text += raw.slice(cursor)
    if (text.length > 12000) throw Error('OUTPUT_LIMIT')
    if (!values.size || (options.expectedText !== undefined && options.expectedText !== checked)) throw Error('REVIEW_MISMATCH')
    const expiresAt = Date.now() + ttl
    let closed = false
    function clear() {
      closed = true
      values.clear()
      clearTimeout(timer)
    }
    const timer = setTimeout(clear, ttl)
    timer.unref?.()
    function restore(response, consent) {
      if (closed || Date.now() >= expiresAt) {clear(); throw Error('SESSION_EXPIRED')}
      if (consent?.approved !== true) throw Error('APPROVAL_REQUIRED')
      if (typeof response !== 'string' || !response || response.length > 64000) throw Error('INVALID_RESPONSE')
      const residue = response.replace(tokenLike, token => {
        if (!values.has(token)) throw Error('UNKNOWN_TOKEN')
        return ''
      })
      if (/\[SATR_/i.test(residue)) throw Error('UNKNOWN_TOKEN')
      let restoredSize = response.length
      return response.replace(tokenLike, token => {
        const original = values.get(token)
        restoredSize += original.length - token.length
        if (restoredSize > 128000) throw Error('OUTPUT_LIMIT')
        return original
      })
    }
    return Object.freeze({text, expiresAt, clear, restore})
  }
  return Object.freeze({create})
})()
if (typeof module !== 'undefined' && module.exports) module.exports = SatrRestoration
