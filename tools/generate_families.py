"""Build a small independent synthetic development resource. Never reads benchmark splits."""
from pathlib import Path
import json, re, unicodedata
from difflib import SequenceMatcher
from offsets import to_python, to_utf16

out = Path(__file__).resolve().parents[1]/'data'/'families-v2'
families = {
 'train': [
 ('branch','kyc','fr','Bonjour,\nMerci de confirmer les coordonnées de {PERSON} avant la mise à jour du dossier.\nAdresse : {ADDRESS}\nContact : {EMAIL}'),
 ('call','dispute','mixed','📎 شكوى من {PERSON_AR} بخصوص retrait.\nرقم العميل: {CUSTOMER_ID}\nعاودوا عيطوا إلى {PERSON_AR} اليوم.'),
 ('portal','transfer','ar','إشعار تحويل\nالمستفيد: {PERSON_AR}\nرقم الحساب : {ACCOUNT}\nالمبلغ ١٨٠٠٠ دج'),
 ('notice','closure','fr','Les agences ferment à 16 h. Les virements resteront disponibles en ligne.'),
 ('teller','repeat','fr','Mme {PERSON} demande un reçu. Merci de répondre à {PERSON} par courriel ({EMAIL}).')],
 'dev': [
 ('post','postal','mixed','🔒 Bonjour, واش راه صاري في التحويل؟\nCCP : {CCP}\nالعنوان: {ADDRESS_AR}\nالعميل {PERSON_AR}'),
 ('ocr','scan','ar','صُورة تجريبية من طلب مراجعة\nرقم التعريف الوطني：{NIN}\nقدمته السيدة {PERSON_AR}'),
 ('memo','public','fr','Note interne — la référence publique 000 000 123 concerne le catalogue des tarifs. Aucun dossier client.'),
 ('fraud','callback','fr','Le rappel a échoué. Retenter demain auprès de {PERSON}.\nAdresse : {ADDRESS}\nÉcrire à {EMAIL} en cas de nouvel échec.'),
 ('archive','long','mixed','تدقيق داخلي\n'+'Le relevé a été rapproché du journal. Les écritures en attente seront revues lundi.\n'*32+'اسم المؤسسة: {ORG}\nتواصلوا مع {PERSON_AR} ثم أبلغوا {PERSON_AR}.')]
}
names = {'train':['Élora Ben-Fictif','Tilio Sans-Réel','Maë Demoïde'],
         'dev':['Lénie Hors-Test','Noriel Ben-Imaginaire','Aléa Zéroconte']}
arabic = {'train':['نور بنت الافتراض','مروان الوهمي','ياسمين دون حقيقة'],
          'dev':['عَبير بنت الاختبار','عبد النور المتخيّل','سهى أم المثال']}
def render(split, template, i):
    prefix = 'A' if split=='train' else 'B'
    values = dict(PERSON=names[split][i],PERSON_AR=arabic[split][i],
        ADDRESS=f'{i+1}, impasse des '+('Mirages' if split=='train' else 'Licornes')+' fictives',
        ADDRESS_AR=f'{i+3} حي الغيوم الافتراضي',EMAIL=f'demo-{prefix}{i}@example.invalid',
        ACCOUNT='0000 0000 0000 00'+str(i),CUSTOMER_ID=f'FICT-{i}00',
        NIN='٠٠٠٠\u200b٠٠٠٠ ٠٠٠٠ ٠٠٠٠ ٠'+str(i),CCP=f'0000 000{i} clé 00',ORG='مؤسسة الكوكب الخيالي')
    text='';entities=[];pos=0
    for m in re.finditer(r'\{(\w+)\}',template):
        key=m[1];value=values[key]
        text+=template[pos:m.start()];pos=m.end()
        a=len(text);text+=value;b=len(text)
        entities.append(dict(start_utf16=to_utf16(text,a),end_utf16=to_utf16(text,b),
                             label=key.removesuffix('_AR'),value=value))
    text+=template[pos:]
    for e in entities:
        assert text[to_python(text,e['start_utf16']):to_python(text,e['end_utf16'])]==e['value']
    return text,entities

def signature(s):
    return re.sub(r'[\W\d_]+',' ',unicodedata.normalize('NFKC',re.sub(r'\{\w+\}',' TAG ',s)).casefold()).strip()

def main():
    for col in (0,1):
        assert not {r[col] for r in families['train']} & {r[col] for r in families['dev']}
    for *_,a in families['train']:
        for *_,b in families['dev']:
            if SequenceMatcher(None,signature(a),signature(b),autojunk=False).ratio()>=0.8:
                raise ValueError('Near-duplicate across template families')
    out.mkdir(exist_ok=True,parents=True)
    values=set()
    for split,templates in families.items():
        rows=[]
        for source,family,lang,template in templates:
            for i in range(3 if '{' in template else 1):
                text,entities=render(split,template,i)
                for e in entities:
                    if split=='train':values.add(e['value'])
                    elif e['value'] in values:raise ValueError('Cross-split value')
                rows.append(dict(id=f'{split}-{source}-{i}',source=source,family=family,language=lang,text=text,entities=entities))
        (out/(split+'.jsonl')).write_text(''.join(json.dumps(r,ensure_ascii=False)+'\n' for r in rows),encoding='utf-8',newline='\n')
        print(split,len(rows),'fictional rows')
if __name__=='__main__':
    main()
