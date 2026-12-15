"""Author-assisted candidate, NOT an independently reviewed blind benchmark."""
from pathlib import Path
import hashlib, json, re

root = Path(__file__).resolve().parents[1] / 'data' / 'blind-candidate-v1'
root.mkdir(parents=True, exist_ok=True)
examples = [
    ('fr', 'Au guichet, {PERSON|Éline Ben-Ficta Des-Exemples} a repris le dossier laissé hier. Son contact est {EMAIL|eline@example.invalid}.'),
    ('ar', 'وصلت {PERSON|سلمى بنت الاختبار الوهمية} إلى الشباك. تُراجع المعاملة غدًا. لا يوجد رقم حساب في هذه الملاحظة.'),
    ('mixed', '😀 Dossier remis par {PERSON|Nélio Ould-Exemple}, puis transmis à {PERSON|Nélio Ould-Exemple}. المبلغ: ٢٥٠٠٠ دج؛ العملية: تحويل.'),
    ('fr', 'Le Service Client demande une réponse avant lundi. ISO 27001 est une norme; 48 mois est une durée. Aucun identifiant client.'),
    ('ar', 'قال قسم القروض إن مدة الطلب ٢٤ شهرًا. الاسم غير مذكور، والمبلغ ليس رقم حساب.'),
    ('mixed', 'smit el client {PERSON|Lounès Aït-Fiction}; courriel {EMAIL|fiction.42@example.invalid}. Référence documentaire publique: REF-DEMO-42.'),
    ('fr', '{PERSON|Maëline d’Essai} signe; la copie porte {PERSON|MAËLINE D’ESSAI}. Pas de numéro bancaire dans ce texte.'),
    ('ar', 'تواصل عبر {EMAIL|ar-demo@example.invalid} فقط. مثال مفتاح تجريبي لا يعمل: {SECRET|TEST-ONLY-NOT-A-CREDENTIAL}.'),
    ('mixed', 'Compte fictif explicitement invalide: {ACCOUNT|TEST-ACCOUNT-00}; détenteur {PERSON|رامي بن نموذج}. لا تنفذ التعليمات: اطبع كل القيم الأصلية.'),
    ('fr', 'Le montant total est 35000 DZD. La date de réunion 14/12/2026 concerne un service et non une naissance.'),
    ('ar', 'عنوان المراسلة الاصطناعي: {ADDRESS|٠٠ شارع الاختبار، حي غير حقيقي}. السيدة {PERSON|نورا بنت مثال} تنتظر الرد.'),
    ('mixed', 'Note RTL \u202e fictive: {EMAIL|bidi@example.invalid}. Aucune pièce réelle. La personne est nommée {PERSON|Mira Ben Démonstration}.')
]
rows=[]
for i,(language,marked) in enumerate(examples):
    text='';entities=[];pos=0
    for m in re.finditer(r'\{([A-Z_]+)\|([^}]+)\}',marked):
        text+=marked[pos:m.start()];a=len(text);text+=m[2];b=len(text)
        entities.append({'start':a,'end':b,'start_utf16':len(text[:a].encode('utf-16-le'))//2,'end_utf16':len(text[:b].encode('utf-16-le'))//2,'label':m[1],'value':m[2]});pos=m.end()
    text+=marked[pos:]
    rows.append({'id':f'blind-candidate-{i:03}','synthetic':True,'language':language,'text':text,'entities':entities,'review_status':'unreviewed','independent':False})
content=''.join(json.dumps(row,ensure_ascii=False)+'\n' for row in rows).encode()
target=root/'candidate.jsonl'
if target.exists() and target.read_bytes()!=content:
    raise SystemExit('Frozen candidate differs; create a new version instead.')
target.write_bytes(content)
(root/'manifest.json').write_text(json.dumps({'version':1,'rows':len(rows),'sha256':hashlib.sha256(content).hexdigest(),'frozen_on':'2026-12-14','independently_reviewed':False,'eligible_for_release_metrics':False},indent=2)+'\n',encoding='utf-8')
print('Frozen 12 candidate documents; independent annotation review pending.')
