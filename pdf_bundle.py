"""Pin and embed PDF.js into one terminable, network-disabled extraction worker."""
from pathlib import Path
import hashlib, json, re

def pdf_source():
    root = Path(__file__).resolve().parent
    vendor = root / 'vendor/pdfjs'
    manifest = json.loads((vendor/'provenance.json').read_text())
    parts = ["globalThis.fetch=()=>Promise.reject(Error('NETWORK_DISABLED'));globalThis.XMLHttpRequest=undefined;globalThis.WebSocket=undefined;console.log=console.warn=console.error=()=>{};"]
    for name in ('pdf.worker.min.mjs', 'pdf.min.mjs'):
        data = (vendor/name).read_bytes()
        assert hashlib.sha256(data).hexdigest() == manifest['files'][name]
        code = re.sub(r'export\{[^}]+\};\s*$', '', data.decode('utf8'))
        assert not re.search(r'export\{[^}]+\};\s*$', code)
        # No relative resources are loaded; classic workers also support file: offline pages.
        code = code.replace('import.meta.url', '"about:blank"')
        if name == 'pdf.worker.min.mjs':
            assert code.count('this.initializeFromPort(self)') == 1
            code = code.replace('this.initializeFromPort(self)', 'void 0')
        parts.append('(()=>{'+code+'})();')
    parts.append((root/'src/pdf-worker.js').read_text(encoding='utf8'))
    return 'const SATR_PDF_WORKER='+json.dumps('\n'.join(parts)).replace('</','<\\/')+';\n'
