"""Independent checks for authored board tasks and generated print artifacts."""
from pathlib import Path
import json, re, hashlib
from pypdf import PdfReader
from pypdf.generic import ContentStream

ROOT=Path(__file__).resolve().parents[2]
VALID=re.compile(r'^[a-h][1-8]$')
TYPES={'square-colors','orientation','path','line-types','diagonal-choice','read-square','place-squares','read-and-color','paint-line'}

def xy(s):
    assert VALID.fullmatch(s),f'Invalid square {s}'
    return ord(s[0])-97,int(s[1])-1

def shade(s):
    f,r=xy(s);return 'dunkel' if (f+r)%2==0 else 'hell'

def axis_squares(axis,seed):
    f,r=xy(seed)
    assert axis in ['file','rank','diagonal']
    return [chr(97+x)+str(y+1) for x in range(8) for y in range(8) if (x==f if axis=='file' else y==r if axis=='rank' else x-y==f-r)]

def validate_source(data):
    assert data['schemaVersion']==1 and data['revision']>=1
    assert data['deckId']=='mini-01' and data['curriculumModule']=='M01'
    assert data['orientation']=='white' and data['boardMode']=='teaching-empty'
    assert len(data['sheets'])==5
    ids=[]
    for i,s in enumerate(data['sheets'],1):
        ids.append(s['id']);assert len(s['tasks'])==2
        for field in ['goal','example','remember']:assert s[field].strip()
        for field in ['prompt','rubric','support']:assert s['transfer'][field].strip()
        for field in ['show','ask','misconception','parent']:assert s['teaching'][field].strip()
        boards=[s['exampleBoard']]
        if 'board' in s['transfer']:boards.append(s['transfer']['board'])
        for t in s['tasks']:
            ids.append(t['id']);assert t['type'] in TYPES
            assert all(t.get(k) for k in ['title','prompt','response','answer','why'])
            b=t.get('board',{});boards.append(b);a=t['answer'];typ=t['type']
            if typ=='square-colors':assert a==[shade(m['square']) for m in b['marks']]
            elif typ=='orientation':assert a=='B'
            elif typ=='path':
                f,r=xy(b['marks'][0]['square'])
                for step in t['path']:
                    assert abs(step['dx'])+abs(step['dy'])==1 and isinstance(step['steps'],int) and step['steps']>0
                    for _ in range(step['steps']):
                        f+=step['dx'];r+=step['dy'];assert 0<=f<8 and 0<=r<8,'Path leaves board'
                assert a==chr(97+f)+str(r+1),'Incorrect path destination'
                assert not b.get('arrows'),'Prompt must not contain answer route'
            elif typ=='line-types':
                computed=[]
                for arrow in b['arrows']:
                    x,y=xy(arrow['from']);u,v=xy(arrow['to'])
                    computed.append('Linie' if x==u and y!=v else 'Reihe' if y==v and x!=u else 'Diagonale' if abs(x-u)==abs(y-v) else 'ungültig')
                assert a==computed
            elif typ=='diagonal-choice':
                x,y=xy(b['marks'][0]['square']);accepted=[m['square'] for m in b['marks'][1:] if abs(x-xy(m['square'])[0])==abs(y-xy(m['square'])[1]) and (x,y)!=xy(m['square'])]
                assert accepted==[a]
            elif typ=='read-square':assert a==b['marks'][0]['square']
            elif typ=='place-squares':assert len(set(a.values()))==2;[xy(v) for v in a.values()];assert not b.get('marks')
            elif typ=='read-and-color':assert a=={'square':b['marks'][0]['square'],'color':shade(b['marks'][0]['square'])}
            elif typ=='paint-line':
                assert set(a)==set(axis_squares(t['axis'],b['marks'][0]['square'])) and len(a)==len(set(a));assert not b.get('paint')
                label={'blue':'blau','green':'grün','violet':'violett'}[t['paintColor']];assert label in t['prompt']
        for b in boards:
            assert bool(b.get('coordinates'))==(i>=4),'Notation introduced out of order'
            for m in b.get('marks',[]):xy(m['square']);assert m['shape'] in {'ring','triangle','square'}
            for a in b.get('arrows',[]):xy(a['from']);xy(a['to']);assert a['from']!=a['to']
    assert len(ids)==len(set(ids)),'Repeated worksheet/task IDs'
    assert data.get('rhyme') and len(data['craft']['steps'])==4
    assert len(data['interactive'])==3 and len({t['id'] for t in data['interactive']})==3
    for task in data['interactive']:assert set(task['targetSquares'])==set(axis_squares(task['axis'],task['seed'])) and len(task['targetSquares'])==len(set(task['targetSquares']))
    guide=data['topicGuide'];assert guide['title'] and guide['routine'] and guide['craftSummary'] and len(guide['cards'])==6
    for item in guide['cards']:
        assert item['title'] and item['text'] and item['board']
        for mark in item['board'].get('marks',[]):xy(mark['square'])
        for arrow in item['board'].get('arrows',[]):xy(arrow['from']);xy(arrow['to'])

def validate_files(data):
    base=ROOT/'public/worksheets/mini-01'
    for path in (ROOT/'public/worksheets').rglob('*'):
        assert not path.name.startswith('.') and not path.is_symlink(),'Unexpected public worksheet entry'
    counts={'worksheets.pdf':5,'solutions.pdf':5,'presentation.pdf':1,'../grundpruefung-zertifikat.pdf':1,**{f'sheet-{i:02}.pdf':1 for i in range(1,6)}}
    for name,count in counts.items():
        reader=PdfReader(base/name);assert len(reader.pages)==count
        fingerprint=hashlib.sha256((ROOT/'design/worksheets/mini-01.json').read_bytes()+(ROOT/'design/worksheets/build.py').read_bytes()+(ROOT/'public/worksheets/brand/chessclue-logo.png').read_bytes()+(ROOT/'public/worksheets/brand/unicorn.png').read_bytes()+(ROOT/'public/kdp/art/mascot-print.png').read_bytes()).hexdigest()
        assert reader.metadata.subject=='Worksheet source SHA-256: '+fingerprint,'PDF needs regeneration'
        for page in reader.pages:
            w,h=float(page.mediabox.width)*25.4/72,float(page.mediabox.height)*25.4/72
            expected=(297,210) if name=='../grundpruefung-zertifikat.pdf' else (210,297)
            assert abs(w-expected[0])<.01 and abs(h-expected[1])<.01
            assert 'ChessClue' in page.extract_text()
            assert any(operator in [b'rg',b'RG'] and len(set(float(v) for v in operands))>1 for operands,operator in ContentStream(page.get_contents(),reader).operations),'Missing colour graphics'
            assert page['/Resources'].get('/XObject'),'Missing brand graphics'
            assert not page.get('/Annots'),'Unexpected links or forms in print PDF'
    import fitz
    for name in counts:
        doc=fitz.open(base/name)
        for p in doc:
            for block in p.get_text('dict')['blocks']:
                for line in block.get('lines',[]):
                    for span in line['spans']:
                        x0,y0,x1,y1=span['bbox'];assert x0>=11.9*72/25.4 and x1<=p.rect.width-11.9*72/25.4
                        assert y0>=11.9*72/25.4 and y1<=p.rect.height-11.9*72/25.4
    # Canonical source and previews/download registry must describe the same revision.
    manifest=json.loads((ROOT/'src/worksheets/catalogue.json').read_text())
    assert manifest['revision']==data['revision'] and manifest['deckId']==data['deckId']
    assert manifest['sourceFingerprint']==fingerprint
    assert manifest['title']==data['title'] and manifest['objective']==data['objective'] and manifest['status']==data['status']
    assert manifest['base']=='worksheets/mini-01/' and len(manifest['sheets'])==5
    assert [(d['id'],d['file'],d['pages']) for d in manifest['documents']]==[('worksheets','worksheets.pdf',5),('solutions','solutions.pdf',5),('presentation','presentation.pdf',1)]
    assert manifest['interactive']==data['interactive'] and manifest['rhyme']==data['rhyme'] and manifest['craft']==data['craft'] and manifest['topicGuide']==data['topicGuide']
    cert=manifest['certificate'];assert cert['file']=='../grundpruefung-zertifikat.pdf' and cert['pages']==1
    assert hashlib.sha256((base/cert['file']).read_bytes()).hexdigest()==cert['sha256']
    for k in ['title','exam','statement','instruction']:assert cert[k]==data['certificate'][k]
    certtext=PdfReader(base/cert['file']).pages[0].extract_text()
    assert all(t in certtext for t in ['ZERTIFIKAT','Schach-Grundprüfung','Name','Ort / Datum','Unterschrift'])
    for d in manifest['documents']:assert hashlib.sha256((base/d['file']).read_bytes()).hexdigest()==d['sha256']
    for i,(src,entry) in enumerate(zip(data['sheets'],manifest['sheets']),1):
        for field in ['id','title','subtitle','goal','example','remember']:assert entry[field]==src[field],f'Stale registry {field}'
        assert entry['transfer']==src['transfer']['prompt']
        assert entry['tasks']==[{k:t[k] for k in ['title','prompt','response']} for t in src['tasks']]
        assert entry['file']==f'sheet-{i:02}.pdf' and entry['preview']==f'preview-{i:02}.png'
        assert hashlib.sha256((base/entry['preview']).read_bytes()).hexdigest()==entry['previewSha256']
        assert hashlib.sha256((base/entry['file']).read_bytes()).hexdigest()==entry['pdfSha256']
        assert 'answer' not in json.dumps(entry,ensure_ascii=False)
    print('PASS: ten closed tasks including colouring, three interactive patterns, five transfer rubrics, one A4 guide, colour/brand graphics, source/registry and text bounds.')

if __name__=='__main__':
    source=json.loads((ROOT/'design/worksheets/mini-01.json').read_text());validate_source(source);validate_files(source)
