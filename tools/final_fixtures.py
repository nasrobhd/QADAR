"""Generate disposable synthetic parser/security fixtures, never training data."""
from pathlib import Path
import zipfile
from pypdf import PdfWriter
out=Path('.tools/final-fixtures');out.mkdir(parents=True,exist_ok=True)
ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main'
def part(kind,text):return f'<w:{kind} xmlns:w="{ns}"><w:p><w:r><w:t>{text}</w:t></w:r></w:p></w:{kind}>'
def write(name,body=None,extras=None):
    with zipfile.ZipFile(out/name,'w',zipfile.ZIP_DEFLATED) as z:
        z.writestr('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>')
        z.writestr('word/document.xml',body or part('document','متن اصطناعي 😀 é'))
        for key,value in (extras or {}).items():z.writestr(key,value)
write('all-parts.docx',extras={'word/header1.xml':part('hdr','header@example.invalid'),'word/footer1.xml':part('ftr','تذييل'),'word/footnotes.xml':part('footnotes','حاشية'),'word/endnotes.xml':part('endnotes','note finale'),'word/comments.xml':part('comments','commentaire')})
write('revisions.docx',f'<w:document xmlns:w="{ns}"><w:ins><w:r><w:t>changed</w:t></w:r></w:ins></w:document>')
write('dtd.docx',f'<!DOCTYPE document [<!ENTITY x "secret">]><w:document xmlns:w="{ns}"><w:p>&x;</w:p></w:document>')
write('macro.docx',extras={'word/vbaProject.bin':'not executable'})
write('traversal.docx',extras={'../escape.xml':'no extraction'})
write('bomb.docx',part('document','x'*200000))
write('broken-xml.docx','<bad>')
write('altchunk.docx',f'<w:document xmlns:w="{ns}"><w:altChunk/></w:document>')
b=bytearray((out/'all-parts.docx').read_bytes());b[-1]=255;(out/'corrupt.docx').write_bytes(b)
for name,count,password in [('blank.pdf',1,False),('pages.pdf',41,False),('encrypted.pdf',1,True)]:
    w=PdfWriter()
    for i in range(count):w.add_blank_page(width=200,height=200)
    if password:w.encrypt('synthetic-test-only')
    w.write(out/name)
print('Generated synthetic parser fixtures')
