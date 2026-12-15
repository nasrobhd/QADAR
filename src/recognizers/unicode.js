// Detection views preserve boundaries in the original JavaScript UTF-16 string.
const SatrUnicode = (() => {
  function mapped(raw) {
    let text = "";
    const starts = [], ends = [];
    let offset = 0;
    for (const char of raw) {
      const start = offset;
      offset += char.length;
      if (/[\u061c\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff\u0640\u064b-\u065f\u0670]/u.test(char)) {
        if (ends.length) ends[ends.length - 1] = offset;
        continue;
      }
      let part = char.replace(/[٠-٩۰-۹]/u, c => String(c.charCodeAt(0) % 16))
        .replace(/[آأإٱ]/u, "ا").replace(/[يی]/u,"ي").replace(/[ک]/u,"ك")
        .replace(/[\u00a0\u202f]/u, " ").replace(/[‐‑–]/u, "-");
      text += part;
      for (let i = 0; i < part.length; i++) { starts.push(start); ends.push(offset); }
    }
    return {text, starts, ends};
  }
  function language(segment) {
    const ar = /\p{Script=Arabic}/u.test(segment);
    const latin = /\p{Script=Latin}/u.test(segment);
    if (ar && latin) return "mixed";
    if (ar) return "ar";
    if (/\b(?:wach|smit|rah|dossier ta3|ch7al|nta|rani|bghit)\b/iu.test(segment)) return "darija";
    if (/\b(?:account|customer|statement|loan|address|borrower|deposit|transaction dispute|please|the)\b/iu.test(segment)) return "en";
    return latin ? "fr" : "und";
  }
  return Object.freeze({mapped, language});
})();
