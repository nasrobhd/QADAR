"""Bundle the supplied QADR visual identity without runtime network requests."""
from pathlib import Path
import base64
import re

ROOT = Path(__file__).resolve().parent


def font_css():
    folder = ROOT / 'src/brand/fonts'
    css = (folder / 'fonts.css').read_text(encoding='utf-8')
    def embed(match):
        path = folder / match.group(1)
        mime = 'font/woff2' if path.suffix == '.woff2' else 'font/ttf'
        return 'url(data:' + mime + ';base64,' + base64.b64encode(path.read_bytes()).decode() + ')'
    licenses = '\n'.join('/* ' + p.name + '\n' + p.read_text(encoding='utf-8').replace('*/', '* /') + '\n*/'
                         for p in sorted(folder.glob('*-OFL.txt')))
    return licenses + '\n' + re.sub(r'url\((qadr-[^)]+)\)', embed, css)


def mark():
    return (ROOT / 'src/brand/qadr.svg').read_text(encoding='utf-8').strip()


def application_css():
    return font_css() + ''.join((ROOT / ('src/' + name)).read_text(encoding='utf-8') for name in ('qadr.css', 'qadr-calm.css', 'workspace.css'))
