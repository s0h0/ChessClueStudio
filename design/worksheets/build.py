"""Colourful worksheet and one-page teaching-support compositor."""
from pathlib import Path
import json, math, subprocess, hashlib
from copy import deepcopy
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.colors import Color, HexColor, black, white
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from pypdf import PdfReader

ROOT=Path(__file__).resolve().parents[2]
DATA=json.loads((ROOT/'design/worksheets/mini-01.json').read_text())
BRAND=ROOT/'public/worksheets/brand'
FINGERPRINT=hashlib.sha256((ROOT/'design/worksheets/mini-01.json').read_bytes()+Path(__file__).read_bytes()+(BRAND/'chessclue-logo.png').read_bytes()+(BRAND/'unicorn.png').read_bytes()+(ROOT/'public/kdp/art/mascot-print.png').read_bytes()).hexdigest()
OUT=ROOT/'public/worksheets/mini-01'
OUT.mkdir(parents=True,exist_ok=True)
for name,file in [('Regular','DejaVuSans.ttf'),('Bold','DejaVuSans-Bold.ttf')]:
    pdfmetrics.registerFont(TTFont(name,str(ROOT/'public'/file)))
HEIGHT=297
BOUNDS=[]
INK=HexColor('#30204e');PURPLE=HexColor('#68419a');TEAL=HexColor('#006e68')
PAPER=HexColor('#fffaf1');MINT=HexColor('#e8f5ef');LILAC=HexColor('#f0e9fb');PEACH=HexColor('#fff0df')
ACCENTS=[PURPLE,TEAL,HexColor('#b24f2e'),HexColor('#2558a3'),PURPLE]
PAINT_COLORS={'blue':'#b6cef7','green':'#bfe0ce','violet':'#d7c3ef'}

def text(c,x,y,value,size=10,font='Regular'):
    c.setFillColor(INK);c.setFont(font,size);c.drawString(x*mm,(HEIGHT-y)*mm,value)

def para(c,x,y,value,width,size=10.4,maxh=100,font='Regular'):
    style=ParagraphStyle('p',fontName=font,fontSize=size,leading=size*1.35,textColor=INK)
    p=Paragraph(escape(value).replace('\n','<br/>'),style)
    w,h=p.wrap(width*mm,maxh*mm)
    if h>maxh*mm+.05:raise ValueError(f'Text overflow {value[:65]}: {h/mm:.1f} > {maxh}')
    if y+h/mm>HEIGHT-9:raise ValueError('Text below safe area')
    BOUNDS.append((x,y,width,h/mm))
    p.drawOn(c,x*mm,(HEIGHT-y)*mm-h)
    return h/mm

def line(c,x,y,x2,y2,dash=None,width=.7):
    c.setStrokeColor(black);c.setLineWidth(width);c.setDash(dash or [])
    c.line(x*mm,(HEIGHT-y)*mm,x2*mm,(HEIGHT-y2)*mm);c.setDash([])

def panel(c,x,y,w,h,dashed=False,tint=None):
    c.setFillColor(tint or white);c.setStrokeColor(HexColor('#b9abc9'));c.setLineWidth(.65)
    c.setDash([3,2] if dashed else [])
    c.roundRect(x*mm,(HEIGHT-y-h)*mm,w*mm,h*mm,4*mm,fill=1,stroke=1);c.setDash([])

def star(c,x,y,size=2.5,color=None):
    c.setFillColor(color or HexColor('#f6c563'));p=c.beginPath()
    for i in range(10):
        a=-math.pi/2+i*math.pi/5;r=size if i%2==0 else size*.45
        px=(x+math.cos(a)*r)*mm;py=(HEIGHT-y-math.sin(a)*r)*mm
        if i==0:p.moveTo(px,py)
        else:p.lineTo(px,py)
    p.close();c.drawPath(p,fill=1,stroke=0)

def doodle(c,x,y):
    # A small happy pencil mascot, separate from the teaching diagram.
    c.saveState();c.translate(x*mm,(HEIGHT-y)*mm);c.rotate(-12)
    c.setLineWidth(1);c.setFillColor(white);c.setStrokeColor(black)
    c.roundRect(0,-12*mm,7*mm,12*mm,1*mm,fill=1,stroke=1)
    p=c.beginPath();p.moveTo(0,-12*mm);p.lineTo(3.5*mm,-17*mm);p.lineTo(7*mm,-12*mm);p.close();c.drawPath(p,fill=0,stroke=1)
    c.circle(2.2*mm,-4*mm,.4*mm,fill=1,stroke=0);c.circle(4.8*mm,-4*mm,.4*mm,fill=1,stroke=0)
    c.arc(2*mm,-8*mm,5*mm,-5*mm,180,180)
    c.restoreState()

def point(square,x,y,s):
    f=ord(square[0])-97;r=int(square[1])-1
    return (x+(f+.5)*s/8,y+(7-r+.5)*s/8)

def arrow(c,x,y,x2,y2,style='solid'):
    # White casing preserves a dark, shape-coded stroke on either square shade.
    line(c,x,y,x2,y2,width=3.0)
    c.setStrokeColor(white);c.setLineWidth(3.0);c.line(x*mm,(HEIGHT-y)*mm,x2*mm,(HEIGHT-y2)*mm)
    line(c,x,y,x2,y2,[4,2] if style=='dash' else [1,2] if style=='dot' else [],1.25)
    a=math.atan2(y2-y,x2-x);d=1.8
    line(c,x2,y2,x2-d*math.cos(a-.5),y2-d*math.sin(a-.5),width=1.1)
    line(c,x2,y2,x2-d*math.cos(a+.5),y2-d*math.sin(a+.5),width=1.1)

def board(c,x,y,s,spec=None,invert=False):
    spec=spec or {};cell=s/8
    for row in range(8):
        for col in range(8):
            dark=(col+7-row)%2==0
            if invert:dark=not dark
            square='abcdefgh'[col]+str(8-row)
            paint=square in spec.get('paint',[])
            c.setFillColor(HexColor('#cddfd4') if dark else white)
            if paint:c.setFillColor(HexColor(PAINT_COLORS[spec.get('paintColor','blue')]))
            c.setStrokeColor(HexColor('#63736d'));c.setLineWidth(.3)
            c.rect((x+col*cell)*mm,(HEIGHT-y-(row+1)*cell)*mm,cell*mm,cell*mm,fill=1,stroke=1)
    for a in spec.get('arrows',[]):
        arrow(c,*point(a['from'],x,y,s),*point(a['to'],x,y,s),a.get('style','solid'))
    for mark in spec.get('marks',[]):
        cx,cy=point(mark['square'],x,y,s);r=cell*.34
        c.setFillColor(black);c.setStrokeColor(black);c.setLineWidth(.9)
        shape=mark.get('shape','ring')
        if shape=='ring':c.circle(cx*mm,(HEIGHT-cy)*mm,r*mm,fill=0,stroke=1)
        elif shape=='triangle':
            p=c.beginPath();p.moveTo(cx*mm,(HEIGHT-cy+r)*mm);p.lineTo((cx-r)*mm,(HEIGHT-cy-r)*mm);p.lineTo((cx+r)*mm,(HEIGHT-cy-r)*mm);p.close();c.drawPath(p,stroke=1,fill=0)
        elif shape=='square':c.rect((cx-r)*mm,(HEIGHT-cy-r)*mm,2*r*mm,2*r*mm,stroke=1,fill=0)
        elif shape=='cross':
            line(c,cx-r,cy-r,cx+r,cy+r,width=1.2);line(c,cx-r,cy+r,cx+r,cy-r,width=1.2)
        if mark.get('label'):
            c.setFont('Bold',max(5,s*.1));c.drawCentredString(cx*mm,(HEIGHT-cy)*mm-max(5,s*.1)*.34,mark['label'])
    if spec.get('coordinates'):
        fs=7 if s>=50 else 5.2;c.setFillColor(black);c.setFont('Regular',fs)
        for i in range(8):
            c.drawCentredString((x+(i+.5)*cell)*mm,(HEIGHT-y-s-3.1)*mm,'abcdefgh'[i])
            c.drawRightString((x-1.6)*mm,(HEIGHT-y-(i+.55)*cell)*mm,str(8-i))
    c.setStrokeColor(black);c.setLineWidth(.7);c.rect(x*mm,(HEIGHT-y-s)*mm,s*mm,s*mm,fill=0,stroke=1)

def header(c,i,title,sub,goal,solutions=False,guide=False):
    c.setFillColor(PAPER);c.rect(0,(HEIGHT-56)*mm,210*mm,56*mm,fill=1,stroke=0)
    c.drawImage(str(BRAND/'chessclue-logo.png'),12*mm,(HEIGHT-31)*mm,width=43*mm,height=43*mm*660/1504)
    text(c,64,18,'ENTDECKERWERKSTATT · LERNZIEL 01',8,'Bold')
    text(c,64,26,'THEMENBLATT · 01' if guide else ('LÖSUNGEN · ' if solutions else '')+f'BLATT {i:02} / 05',10,'Bold')
    c.drawImage(str(BRAND/'unicorn.png'),179*mm,(HEIGHT-35)*mm,width=15*mm,height=18*mm,mask='auto')
    star(c,173,16);star(c,198,29,1.8)
    text(c,12,43,title,18,'Bold')
    para(c,12,47,goal,180,10.3,10)
    if guide:para(c,12,53,'Material: '+DATA['materials'],184,7.7,6)

def footer(c,i,solutions=False):
    line(c,12,277,198,277,width=.5)
    if solutions:text(c,12,282,'Lernziel 01 · Lösungen getrennt aufbewahren · Unterrichtsentwurf',7)
    else:
        text(c,12,280,'Heute:  [ ] allein geschafft   [ ] mit Hilfe geschafft   [ ] noch üben',8)
        text(c,12,284,'Name: ________________________   Datum: ______________   Sicht von Weiß',7)
    text(c,170,284,f'ChessClue · {i}/5',7)

def worksheet(c,s,i):
    header(c,i,s['title'],s['subtitle'],s['goal'])
    panel(c,12,61,186,43,tint=PEACH);text(c,18,68,'01 · ENTDECKEN',9,'Bold')
    para(c,18,73,s['example'],121,10.2,21)
    board(c,153,67,28,s['exampleBoard'])
    para(c,18,97,s['remember'],174,8.5,6,font='Bold')
    text(c,12,111,'02 · DEINE MISSIONEN',9,'Bold')
    for n,t in enumerate(s['tasks']):
        x=12+n*96
        panel(c,x,116,90,111,tint=LILAC if n==0 else MINT)
        c.setFillColor(white);c.roundRect((x+4)*mm,(HEIGHT-129)*mm,82*mm,9*mm,2*mm,fill=1,stroke=0)
        text(c,x+7,126,chr(65+n)+' · '+t['title'],10.5,'Bold')
        para(c,x+5,132,t['prompt'],80,9.7,23)
        if t['type']=='orientation':
            board(c,x+9,162,28,invert=True);board(c,x+52,162,28)
            text(c,x+19,197,'A',9,'Bold');text(c,x+63,197,'B',9,'Bold')
        else:board(c,x+16,158,58,t.get('board'))
        para(c,x+5,218.5 if '\n' in t['response'] else 220,t['response'],80,8.1,8)
    panel(c,12,233,186,41,True,tint=PAPER);text(c,17,240,'03 · '+('DEIN BRETT-CHECK' if i==5 else 'AUSPROBIEREN & ERZÄHLEN'),9,'Bold')
    width=125 if 'board' in s['transfer'] else 174
    para(c,17,246,s['transfer']['prompt'],width,9.8,25)
    if 'board' in s['transfer']:board(c,155,241,28,s['transfer']['board'])
    else:star(c,185,267,3)
    footer(c,i);c.showPage()

def solution_board(t):
    b=deepcopy(t.get('board',{}))
    if t['type']=='path':
        f=ord(b['marks'][0]['square'][0])-97;r=int(b['marks'][0]['square'][1])-1
        b['arrows']=[]
        for step in t['path']:
            src=chr(97+f)+str(r+1);f+=step['dx']*step['steps'];r+=step['dy']*step['steps'];dst=chr(97+f)+str(r+1)
            b['arrows'].append({'from':src,'to':dst,'style':'solid'})
        b.setdefault('marks',[]).append({'square':t['answer'],'shape':'cross'})
    if t['type']=='place-squares':b['marks']=[{'square':t['answer']['X'],'shape':'cross'},{'square':t['answer']['Kreis'],'shape':'ring'}]
    if t['type']=='diagonal-choice':b['arrows']=[{'from':b['marks'][0]['square'],'to':t['answer'],'style':'solid'}]
    if t['type']=='paint-line':b['paint']=t['answer'];b['paintColor']=t['paintColor'];b.setdefault('marks',[])
    return b

def answer_text(t):
    a=t['answer']
    if t['type']=='square-colors':return 'A: '+a[0]+'; B: '+a[1]+'; C: '+a[2]
    if t['type']=='line-types':
        names={'solid':'Durchgezogen','dash':'Gestrichelt','dot':'Gepunktet'}
        return ' '.join(names[arrow.get('style','solid')]+': '+answer+'.' for arrow,answer in zip(t['board']['arrows'],a))
    if t['type']=='orientation':return 'Brett '+a+'; rechte untere Ecke einkreisen.'
    if t['type']=='diagonal-choice':
        mark=next(m for m in t['board']['marks'][1:] if m['square']==a)
        return {'triangle':'Dreieck','square':'Quadrat','ring':'Kreis'}[mark['shape']]+' auf '+a+'.'
    if t['type']=='read-and-color':return 'Feld: '+a['square']+'; Farbe: '+a['color']
    if t['type']=='paint-line':return ', '.join(a)
    if isinstance(a,dict):return '; '.join(k+': '+v for k,v in a.items())
    return a

def solutions(c,s,i):
    header(c,i,s['title'],'Hinsehen · Begründen · Weiterhelfen',s['goal'],True)
    for n,t in enumerate(s['tasks']):
        y=61+n*68;panel(c,12,y,186,63,tint=LILAC if n==0 else MINT)
        text(c,18,y+9,chr(65+n)+' · '+t['title'],12,'Bold')
        para(c,18,y+14,answer_text(t),110,11,15,font='Bold')
        para(c,18,y+30,t['why'],110,10.7,28)
        if t['type']=='orientation':board(c,145,y+9,46,{'marks':[{'square':'h1','shape':'ring'}]})
        else:board(c,145,y+9,46,solution_board(t))
    panel(c,12,202,186,72,True,tint=PAPER);text(c,18,211,'TRANSFER · Mehrere Lösungen sind möglich',11,'Bold')
    para(c,18,216,s['transfer']['rubric'],174,10.7,25)
    text(c,18,247,'Wenn Hilfe nötig war',10,'Bold')
    para(c,18,251,s['transfer']['support'],174,10.2,19)
    footer(c,i,True);c.showPage()

def slide(c,title,kicker,blocks,diagram=None):
    text(c,14,14,'ChessClue · Präsentationshilfe',11,'Bold');text(c,14,25,kicker,10)
    para(c,14,32,title,287,23,24,font='Bold')
    right=194 if diagram is not None else 294
    y=64
    for heading,body in blocks:
        text(c,16,y,heading,11,'Bold');h=para(c,16,y+3,body,right-18,12.5,30)
        y+=h+12
    if diagram is not None:board(c,222,70,78,diagram)
    line(c,14,169,306,169,width=.5)
    text(c,14,175,'Lernziel 01 · Moderationskarten zum Zeigen, Vorlesen und gemeinsamen Ausprobieren',8)
    c.showPage()

def teaching_page(c):
    header(c,1,DATA['topicGuide']['title'],'',DATA['objective'],guide=True)
    text(c,12,61,'PRÄSENTATIONSHILFE · EIN THEMA AUF EINEM A4',9,'Bold')
    for n,item in enumerate(DATA['topicGuide']['cards']):
        title,body,b=item['title'],item['text'],item['board']
        x=12+(n%2)*96;y=68+(n//2)*38
        panel(c,x,y,90,34,tint=[LILAC,MINT,PEACH][n//2])
        text(c,x+4,y+7,title,10,'Bold');para(c,x+4,y+10,body,59,9.1,22)
        board(c,x+68,y+10,17,b)
    panel(c,12,185,186,25,tint=PEACH)
    text(c,17,192,'KURZ & GEMEINSAM',9,'Bold')
    para(c,17,195,DATA['topicGuide']['routine'],174,9.4,13)
    panel(c,12,216,90,57,tint=LILAC);text(c,17,223,'UNSER MERKREIM',10,'Bold')
    para(c,17,228,DATA['rhyme'],80,9.6,40)
    panel(c,108,216,90,57,tint=MINT);text(c,113,223,'BASTELIDEE · FALT-BRETT',10,'Bold')
    para(c,113,227,DATA['topicGuide']['craftSummary'],80,9.2,39)
    line(c,12,278,198,278,width=.5)
    text(c,12,284,'ChessClue · Thema 01 · Lehrkräfte & Eltern · Unterrichtsentwurf, Erprobung offen',7)

def certificate_page(c):
    c.setFillColor(PAPER);c.rect(0,0,297*mm,210*mm,fill=1,stroke=0)
    panel(c,12,12,273,186,tint=LILAC);panel(c,16,16,265,178,tint=PAPER)
    c.drawImage(str(BRAND/'chessclue-logo.png'),23*mm,(HEIGHT-40)*mm,width=45*mm,height=45*mm*660/1504)
    c.setFillColor(PURPLE);c.setFont('Bold',32);c.drawCentredString(167*mm,(HEIGHT-52)*mm,'ZERTIFIKAT')
    c.setFont('Bold',21);c.drawCentredString(167*mm,(HEIGHT-66)*mm,DATA['certificate']['exam'])
    c.drawImage(str(ROOT/'public/kdp/art/mascot-print.png'),26*mm,(HEIGHT-121)*mm,width=29*mm,height=40*mm,mask='auto')
    for x,y,size in [(73,52,3),(260,49,4),(257,95,5),(267,116,3),(42,145,3)]:star(c,x,y,size)
    line(c,71,105,240,105,width=1)
    text(c,71,111,'Name',9)
    c.setFillColor(INK);c.setFont('Regular',14);c.drawCentredString(158*mm,(HEIGHT-132)*mm,DATA['certificate']['statement'])
    line(c,36,161,111,161);line(c,171,161,262,161)
    text(c,36,168,'Ort / Datum',9);text(c,171,168,'Prüfende Person / Unterschrift',9)
    c.setFont('Bold',10);c.drawCentredString(148.5*mm,(HEIGHT-184)*mm,'ChessClue · Lernen mit Freude')
    c.showPage()

def create_pdf(path,size,draw):
    c=canvas.Canvas(str(path),pagesize=(size[0]*mm,size[1]*mm),invariant=1,pageCompression=1)
    c.setTitle(DATA['certificate']['title']+' · '+DATA['certificate']['exam'] if path.stem=='grundpruefung-zertifikat' else 'ChessClue · '+DATA['title']+' · '+path.stem)
    c.setAuthor('ChessClue');c.setSubject('Worksheet source SHA-256: '+FINGERPRINT);draw(c);c.save()

def main():
    global HEIGHT
    from validate import validate_source
    validate_source(DATA)
    HEIGHT=297
    create_pdf(OUT/'worksheets.pdf',(210,297),lambda c:[worksheet(c,s,i) for i,s in enumerate(DATA['sheets'],1)])
    create_pdf(OUT/'solutions.pdf',(210,297),lambda c:[solutions(c,s,i) for i,s in enumerate(DATA['sheets'],1)])
    for i,s in enumerate(DATA['sheets'],1):create_pdf(OUT/f'sheet-{i:02}.pdf',(210,297),lambda c:worksheet(c,s,i))
    HEIGHT=297
    create_pdf(OUT/'presentation.pdf',(210,297),teaching_page)
    HEIGHT=210
    create_pdf(OUT.parent/'grundpruefung-zertifikat.pdf',(297,210),certificate_page)
    HEIGHT=297
    for i in range(1,6):
        subprocess.run(['pdftoppm','-f',str(i),'-l',str(i),'-singlefile','-scale-to','900','-png',str(OUT/'worksheets.pdf'),str(OUT/f'preview-{i:02}')],check=True,capture_output=True)
    manifest={'schemaVersion':1,'deckId':DATA['deckId'],'revision':DATA['revision'],'title':DATA['title'],'objective':DATA['objective'],'status':DATA['status'],
        'base':'worksheets/mini-01/','documents':[{'id':'worksheets','file':'worksheets.pdf','title':'5 Arbeitsblätter','pages':5,'format':'A4 Hochformat'},{'id':'solutions','file':'solutions.pdf','title':'Lösungen & Hilfen','pages':5,'format':'A4 Hochformat'},{'id':'presentation','file':'presentation.pdf','title':'Präsentationshilfe','pages':1,'format':'A4 Hochformat'}],
        'sheets':[{'id':s['id'],'title':s['title'],'subtitle':s['subtitle'],'goal':s['goal'],'example':s['example'],'remember':s['remember'],'tasks':[{'title':t['title'],'prompt':t['prompt'],'response':t['response']} for t in s['tasks']],'transfer':s['transfer']['prompt'],'file':f'sheet-{i:02}.pdf','preview':f'preview-{i:02}.png'} for i,s in enumerate(DATA['sheets'],1)]}
    manifest['sourceFingerprint']=FINGERPRINT
    manifest['interactive']=DATA['interactive']
    manifest['rhyme']=DATA['rhyme']
    manifest['craft']=DATA['craft']
    manifest['topicGuide']=DATA['topicGuide']
    manifest['certificate']={**DATA['certificate'],'file':'../grundpruefung-zertifikat.pdf','pages':1,'format':'A4 Querformat','sha256':hashlib.sha256((OUT.parent/'grundpruefung-zertifikat.pdf').read_bytes()).hexdigest()}
    for doc in manifest['documents']:doc['sha256']=hashlib.sha256((OUT/doc['file']).read_bytes()).hexdigest()
    for entry in manifest['sheets']:
        entry['previewSha256']=hashlib.sha256((OUT/entry['preview']).read_bytes()).hexdigest()
        entry['pdfSha256']=hashlib.sha256((OUT/entry['file']).read_bytes()).hexdigest()
    (ROOT/'src/worksheets/catalogue.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    print('Generated 5 colourful worksheets, 5 answer pages, one A4 teaching guide and 5 previews.')

if __name__=='__main__':main()
