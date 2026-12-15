"""Offline CPU DistilBERT NER, one JSON request on stdin. No network or body logging."""
import json
import os
from pathlib import Path
import struct
import sys
import unicodedata

os.environ['OPENBLAS_NUM_THREADS'] = '2'
os.environ['OMP_NUM_THREADS'] = '2'
import numpy as np
from model_provision import FILES, ROOT, verify
from offsets import boundaries

def wordpieces(text, vocab):
    """Cased WordPiece with code-point spans. Control removal retains source offsets."""
    words = []
    chars = []
    def flush():
        if chars:
            words.append(chars.copy())
            chars.clear()
    for index, ch in enumerate(text):
        cat = unicodedata.category(ch)
        code = ord(ch)
        if ch.isspace():
            flush()
        elif cat in ('Cc', 'Cf') or ch in ('\0', '\ufffd'):
            continue
        elif cat.startswith('P') or 33 <= code <= 47 or 58 <= code <= 64 or 91 <= code <= 96 or 123 <= code <= 126 or 0x4e00 <= code <= 0x9fff:
            flush()
            words.append([(ch,index)])
        else:
            chars.append((ch,index))
    flush()
    pieces = []
    for word in words:
        value = ''.join(ch for ch,_ in word)
        start = 0
        parts = []
        while start < len(word) and len(word) <= 100:
            end = len(word)
            while end > start:
                piece = ('##' if start else '') + value[start:end]
                if piece in vocab:
                    break
                end -= 1
            if end == start:
                break
            parts.append((vocab[piece],word[start][1],word[end-1][1]+1))
            start = end
        if start < len(word):
            parts = [(vocab['[UNK]'], word[0][1], word[-1][1]+1)]
        pieces.extend(parts)
    return pieces

class LocalNER:
    def __init__(self):
        if not all(verify(ROOT / name) for name in FILES):
            raise ValueError('Model not provisioned or checksum mismatch')
        self.vocab = {t:i for i,t in enumerate((ROOT/'vocab.txt').read_text(encoding='utf-8').splitlines())}
        config = json.loads((ROOT/'config.json').read_text(encoding='utf-8'))
        self.labels = config['id2label']
        p = ROOT/'model.safetensors'
        with p.open('rb') as f:
            size = struct.unpack('<Q',f.read(8))[0]
            if size > 1_000_000:
                raise ValueError('Invalid model header')
            header = json.loads(f.read(size))
        self.w = {}
        for name, desc in header.items():
            if name == '__metadata__':
                continue
            a,b = desc['data_offsets']
            if desc['dtype'] != 'F32' or not 0 <= a < b <= p.stat().st_size - 8 - size:
                raise ValueError('Unsupported tensor')
            self.w[name] = np.memmap(p, dtype='<f4', mode='r', offset=8+size+a, shape=tuple(desc['shape']))

    def linear(self, x, prefix):
        return x @ self.w[prefix+'.weight'].T + self.w[prefix+'.bias']

    def norm(self, x, prefix):
        centered = x - np.mean(x, axis=-1, keepdims=True)
        return centered / np.sqrt(np.mean(centered*centered,axis=-1,keepdims=True)+1e-12) * self.w[prefix+'.weight'] + self.w[prefix+'.bias']

    def forward(self, ids):
        emb='distilbert.embeddings.'
        x=self.norm(self.w[emb+'word_embeddings.weight'][ids] + self.w[emb+'position_embeddings.weight'][:len(ids)],emb+'LayerNorm')
        for i in range(6):
            layer=f'distilbert.transformer.layer.{i}.'
            q,k,v=[self.linear(x,layer+'attention.'+name+'_lin').reshape(-1,12,64).transpose(1,0,2) for name in ('q','k','v')]
            attention=(q/8) @ k.transpose(0,2,1)
            attention=np.exp(attention-np.max(attention,axis=-1,keepdims=True))
            attention/=attention.sum(axis=-1,keepdims=True)
            context=(attention @ v).transpose(1,0,2).reshape(-1,768)
            x=self.norm(x+self.linear(context,layer+'attention.out_lin'),layer+'sa_layer_norm')
            h=self.linear(x,layer+'ffn.lin1')
            # tanh approximation to Gaussian error linear unit.
            h=.5*h*(1+np.tanh(.79788456*(h+.044715*h*h*h)))
            x=self.norm(x+self.linear(h,layer+'ffn.lin2'),layer+'output_layer_norm')
        logits=self.linear(x,'classifier')[1:-1]
        prob=np.exp(logits-np.max(logits,axis=-1,keepdims=True))
        return prob/prob.sum(axis=-1,keepdims=True)

    def predict(self,text):
        if not isinstance(text,str) or len(text.encode('utf-16-le'))>24000:
            raise ValueError('Document size limit')
        pieces=wordpieces(text,self.vocab)
        if len(pieces)>2048:
            raise ValueError('Model token limit exceeded')
        offsets=boundaries(text)
        spans=[]; active=None
        for start in range(0,len(pieces),192):
            left=max(0,start-32)
            chunk=pieces[left:start+224]
            probs=self.forward([self.vocab['[CLS]'],*[p[0] for p in chunk],self.vocab['[SEP]']])
            for j in range(start,min(start+192,len(pieces))):
                _,a,b=pieces[j]
                idx=int(probs[j-left].argmax())
                label=self.labels[str(idx)]
                if label=='O':
                    active=None
                    continue
                tag,kind=label.split('-',1)
                entity={'PER':'PERSON','ORG':'ORG','LOC':'LOCATION','DATE':'DATE'}[kind]
                confidence=float(probs[j-left,idx])
                if active and active['type']==entity and (tag=='I' or active['end']==offsets[a]) and not text[active_end:a].strip():
                    active['end']=offsets[b];active['confidence']=min(active['confidence'],confidence)
                else:
                    active={'type':entity,'start':offsets[a],'end':offsets[b],'confidence':confidence,'source':'davlan_distilbert','sources':['davlan_distilbert'],'reason_codes':['PRETRAINED_NER']}
                    spans.append(active)
                active_end=b
        return spans

def main():
    raw=sys.stdin.buffer.read(65537)
    if len(raw)>65536: raise ValueError('Request too large')
    request=json.loads(raw.decode('utf-8'))
    if not isinstance(request,dict) or set(request)!={'text'} or not isinstance(request['text'],str): raise ValueError('Invalid request')
    spans=LocalNER().predict(request['text'])
    print(json.dumps(spans,ensure_ascii=True,allow_nan=False))

if __name__=='__main__':
    try:
        main()
    except (OSError,ValueError,KeyError,TypeError,IndexError):
        print('Local model request rejected or verified model unavailable.',file=sys.stderr)
        sys.exit(2)
