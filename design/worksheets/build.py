"""Reproducible, monochrome-first worksheet and teaching-support compositor."""
from pathlib import Path
import json, math, subprocess, hashlib
from copy import deepcopy
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.colors import Color, black, white
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from pypdf import PdfReader

ROOT=Path(__file__).resolve().parents[2]
DATA=json.loads((ROOT/'design/worksheets/mini-01.json').read_text())
FINGERPRINT=hashlib.sha256((ROOT/'design/worksheets/mini-01.json').read_bytes()+Path(__file__).read_bytes()).hexdigest()
OUT=ROOT/'public/worksheets/mini-01'
OUT.mkdir(parents=True,exist_ok=True)
for name,file in [('Regular','DejaVuSans.ttf'),('Bold','DejaVuSans-Bold.ttf')]:
    pdfmetrics.registerFont(TTFont(name,str(ROOT/'public'/file)))
HEIGHT=297
BOUNDS=[]

def text(c,x,y,value,size=10,font='Regular'):
    c.setFillColor(black);c.setFont(font,size);c.drawString(x*mm,(HEIGHT-y)*mm,value)

def para(c,x,y,value,width,size=10.4,maxh=100,font='Regular'):
    style=ParagraphStyle('p',fontName=font,fontSize=size,leading=size*1.35,textColor=black)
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

def panel(c,x,y,w,h,dashed=False):
    c.setFillColor(white);c.setStrokeColor(black);c.setLineWidth(.7)
    c.setDash([3,2] if dashed else [])
    c.roundRect(x*mm,(HEIGHT-y-h)*mm,w*mm,h*mm,3*mm,fill=0,stroke=1);c.setDash([])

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
            c.setFillColor(Color(.82,.82,.82) if dark else white)
            c.setStrokeColor(Color(.46,.46,.46));c.setLineWidth(.22)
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

def header(c,i,title,sub,goal,solutions=False):
    text(c,12,17,'ChessClue',14,'Bold');text(c,133,17,'LERNZIEL 01 · BRETT',8,'Bold')
    text(c,12,24,('LÖSUNGEN · ' if solutions else '')+f'BLATT {i:02} / 05   ·   '+sub,8)
    text(c,12,35,title,17,'Bold')
    para(c,12,40,goal,173,10.3,11)
    doodle(c,190,20)

def footer(c,i,solutions=False):
    line(c,12,277,198,277,width=.5)
    if solutions:text(c,12,282,'Lernziel 01 · Lösungen getrennt aufbewahren · Unterrichtsentwurf',7)
    else:
        text(c,12,280,'Heute:  [ ] allein geschafft   [ ] mit Hilfe geschafft   [ ] noch üben',8)
        text(c,12,284,'Name: ________________________   Datum: ______________   Sicht von Weiß',7)
    text(c,186,284,f'{i} / 5',7)

def worksheet(c,s,i):
    header(c,i,s['title'],s['subtitle'],s['goal'])
    panel(c,12,54,186,48,True);text(c,17,61,'ENTDECKEN · Schau genau!',9,'Bold')
    para(c,17,65,s['example'],121,10.5,23)
    board(c,151,60,30,s['exampleBoard'])
    para(c,17,94,s['remember'],174,8.6,7,font='Bold')
    text(c,12,109,'AUSPROBIEREN · Markiere, schreibe oder zeige.',9,'Bold')
    for n,t in enumerate(s['tasks']):
        x=12+n*96
        panel(c,x,113,90,112)
        text(c,x+5,120,chr(65+n)+' · '+t['title'],10.5,'Bold')
        para(c,x+5,124,t['prompt'],80,9.7,27)
        if t['type']=='orientation':
            board(c,x+9,162,28,invert=True);board(c,x+52,162,28)
            text(c,x+19,197,'A',9,'Bold');text(c,x+63,197,'B',9,'Bold')
        else:board(c,x+20,155,52,t.get('board'))
        para(c,x+5,214,t['response'],80,9,10)
    panel(c,12,231,186,45,True);text(c,17,238,'ZEIGEN & ERZÄHLEN · '+('Dein Brett-Check' if i==5 else 'Deine Idee zählt!'),9,'Bold')
    width=125 if 'board' in s['transfer'] else 174
    para(c,17,243,s['transfer']['prompt'],width,10.1,29)
    if 'board' in s['transfer']:board(c,155,240,30,s['transfer']['board'])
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
    if isinstance(a,dict):return '; '.join(k+': '+v for k,v in a.items())
    return a

def solutions(c,s,i):
    header(c,i,s['title'],'Hinsehen · Begründen · Weiterhelfen',s['goal'],True)
    for n,t in enumerate(s['tasks']):
        y=57+n*70;panel(c,12,y,186,65)
        text(c,18,y+9,chr(65+n)+' · '+t['title'],12,'Bold')
        para(c,18,y+14,answer_text(t),110,11,15,font='Bold')
        para(c,18,y+30,t['why'],110,10.7,28)
        if t['type']=='orientation':board(c,145,y+9,46,{'marks':[{'square':'h1','shape':'ring'}]})
        else:board(c,145,y+9,46,solution_board(t))
    panel(c,12,202,186,72,True);text(c,18,211,'TRANSFER · Mehrere Lösungen sind möglich',11,'Bold')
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

def create_pdf(path,size,draw):
    c=canvas.Canvas(str(path),pagesize=(size[0]*mm,size[1]*mm),invariant=1,pageCompression=1)
    c.setTitle('ChessClue · '+DATA['title']+' · '+path.stem)
    c.setAuthor('ChessClue');c.setSubject('Worksheet source SHA-256: '+FINGERPRINT);draw(c);c.save()

def main():
    global HEIGHT
    from validate import validate_source
    validate_source(DATA)
    HEIGHT=297
    create_pdf(OUT/'worksheets.pdf',(210,297),lambda c:[worksheet(c,s,i) for i,s in enumerate(DATA['sheets'],1)])
    create_pdf(OUT/'solutions.pdf',(210,297),lambda c:[solutions(c,s,i) for i,s in enumerate(DATA['sheets'],1)])
    for i,s in enumerate(DATA['sheets'],1):create_pdf(OUT/f'sheet-{i:02}.pdf',(210,297),lambda c:worksheet(c,s,i))
    HEIGHT=180
    def presentation(c):
        slide(c,DATA['title'],'HAUPTTHEMA · Für Lehrkräfte und Eltern',[
            ('Das gemeinsame Ziel',DATA['objective']),
            ('Vorbereiten',DATA['materials']),
            ('So funktioniert jede Einheit','Kurz zeigen → gemeinsam ausprobieren → selbst lösen → erklären lassen. Etwa 10–15 Minuten pro Blatt; Tempo und Pausen anpassen.')],{})
        for i,s in enumerate(DATA['sheets'],1):
            slide(c,s['title'],f'BLATT {i} · '+s['subtitle'],[
                ('Zeigen / Sagen',s['teaching']['show']),
                ('Fragen',s['teaching']['ask']),
                ('Genau beobachten',s['teaching']['misconception'])],s['exampleBoard'])
        slide(c,'Unterricht und Küchentisch','ABLAUF · Ein Blatt pro kurzer Einheit',[
            ('In der Gruppe','2 Minuten Einstieg am Brett, 3 Minuten gemeinsam zeigen, 5–8 Minuten selbst arbeiten, 2 Minuten erklären und vergleichen. Das ist ein anpassbarer Vorschlag.'),
            ('Zu Hause','Vorlesen ist erlaubt. Zeigen oder Diktieren ersetzt Schreiben. Aufträge einzeln geben. Nach kurzer Pause eine andere Stelle am echten Brett suchen lassen.'),
            ('Differenzieren','Mit Stein nachlegen, weniger Aufträge oder größere Kopie anbieten. Für schnelle Kinder: eigene Beispiele erfinden, Partner erklären lassen. Keine Schachuhr.')])
        slide(c,'Beobachten statt Punkte sammeln','ABSCHLUSS · Lösungen separat halten',[
            ('Das Hauptziel prüfen','Brett richtig hinlegen; Linie, Reihe und Diagonale unterscheiden; neue Feldnamen finden und erklären. Blatt 5 ohne fachliche Hinweise beginnen.'),
            ('Hilfe sichtbar machen','Allein / mit Hilfe / noch üben notieren. Hilfe ist erlaubt. Die Beobachtung gilt nur für diese Aufgabe; sie schreibt keine digitalen Lernstände oder Spielpunkte.'),
            ('Gezielt wiederholen','Fehler dem Unterthema zuordnen. In einer späteren Einheit andere Felder nutzen. Erprobung mit Kindern und Trainerfreigabe stehen noch aus.')])
    create_pdf(OUT/'presentation.pdf',(320,180),presentation)
    HEIGHT=297
    for i in range(1,6):
        subprocess.run(['pdftoppm','-f',str(i),'-l',str(i),'-singlefile','-scale-to','900','-png',str(OUT/'worksheets.pdf'),str(OUT/f'preview-{i:02}')],check=True,capture_output=True)
    manifest={'schemaVersion':1,'deckId':DATA['deckId'],'revision':DATA['revision'],'title':DATA['title'],'objective':DATA['objective'],'status':DATA['status'],
        'base':'worksheets/mini-01/','documents':[{'id':'worksheets','file':'worksheets.pdf','title':'5 Arbeitsblätter','pages':5,'format':'A4 Hochformat'},{'id':'solutions','file':'solutions.pdf','title':'Lösungen & Hilfen','pages':5,'format':'A4 Hochformat'},{'id':'presentation','file':'presentation.pdf','title':'Präsentationshilfe','pages':8,'format':'16:9 Querformat'}],
        'sheets':[{'id':s['id'],'title':s['title'],'subtitle':s['subtitle'],'goal':s['goal'],'example':s['example'],'remember':s['remember'],'tasks':[{'title':t['title'],'prompt':t['prompt'],'response':t['response']} for t in s['tasks']],'transfer':s['transfer']['prompt'],'file':f'sheet-{i:02}.pdf','preview':f'preview-{i:02}.png'} for i,s in enumerate(DATA['sheets'],1)]}
    manifest['sourceFingerprint']=FINGERPRINT
    for doc in manifest['documents']:doc['sha256']=hashlib.sha256((OUT/doc['file']).read_bytes()).hexdigest()
    for entry in manifest['sheets']:
        entry['previewSha256']=hashlib.sha256((OUT/entry['preview']).read_bytes()).hexdigest()
        entry['pdfSha256']=hashlib.sha256((OUT/entry['file']).read_bytes()).hexdigest()
    (ROOT/'src/worksheets/catalogue.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    print('Generated 5 worksheets, 5 answer pages, 8 presentation slides and 5 previews.')

if __name__=='__main__':main()
