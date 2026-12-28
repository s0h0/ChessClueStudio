"""Optional authoring tool. python-chess 1.999. Review the diff before committing."""
import chess as c
import random as r
import json
from pathlib import Path
from itertools import combinations

r.seed(72041)
S=list(range(64))
sq=c.square_name
def pos(*pieces):
    b=c.Board(None)
    for i,p in zip(r.sample(S,len(pieces)),pieces):
        b.set_piece_at(i,c.Piece.from_symbol(p))
    return b
def where(b,p):
    return next(i for i,v in b.piece_map().items() if v.symbol()==p)
def after(b,m):
    a=b.copy(stack=False)
    a.push(m)
    return a
def path(m):
    return sq(m.from_square)+' '+sq(m.to_square)
def fields(xs):
    return ' '.join(map(sq,sorted(xs)))
def mates(b):
    return [m for m in b.legal_moves if b.gives_check(m) and after(b,m).is_checkmate()]
rows=[]
seen=set()
def generate(module,kind,n,make):
    for attempt in range(100000):
        v=make(n)
        if not v: continue
        b,ans,*info=v
        if b.pawns & c.BB_BACKRANKS: continue
        keys={b.transform(f).board_fen() for f in [int,c.flip_horizontal,c.flip_vertical,lambda x:c.flip_vertical(c.flip_horizontal(x))]}
        if keys & seen: continue
        seen.update(keys)
        rows.append([module,kind,1+sum(row[1]==kind for row in rows),b.fen(),ans,*info])
        n-=1
        if not n:
            print(kind,len(rows),flush=True)
            return
    raise RuntimeError(kind)
def basics(n):
    p='KQRBNP'[n%6]
    b=pos(*r.sample(list('KQRBNP'),6))
    if n%4<2: b=b.mirror()
    return b,[sq(where(b,p if n%4>=2 else p.lower()))],p
def coordinates(n):
    b=pos('R','B','N')
    x=r.choice([s for s in S if not b.piece_at(s)])
    return b,[sq(x)]
def memory(n):
    b=pos(*r.sample(list('QRBNPqrbnp'),5))
    i=r.choice(list(b.piece_map()))
    a=b.copy()
    p=a.remove_piece_at(i)
    return b,[p.symbol()+' '+sq(i)],'',a.fen()
def compare(n):
    b=pos('N','R','B','p','p')
    moves=[m for m in b.pseudo_legal_moves if not b.is_capture(m)]
    if moves:
        m=r.choice(moves)
        return b,[path(m)],'',after(b,m).fen()
def detective(n):
    b=pos('K','k')
    x,y=where(b,'K'),where(b,'k')
    if c.square_distance(x,y)==1:
        return b,[fields([x,y])],sq(x)
generate(1,'locate',10,coordinates)
generate(1,'identify',20,basics)
generate(1,'compare',10,compare)
generate(1,'memory',10,memory)
generate(1,'detect',10,detective)
def mobility(n,count=False):
    p='NBRQ'[n%4]
    b=pos(p,'P','P','p','p','p')
    x=where(b,p)
    targets=[m.to_square for m in b.pseudo_legal_moves if m.from_square==x]
    if 2<=len(targets)<= (21 if count else 8):
        return b,[str(len(targets)) if count else fields(targets)],sq(x),fields(targets) if count else ""
def capture(n):
    b=pos('K','k','NBRQP'[n%5],'r','b','p')
    if b.is_valid() and not b.is_check():
        moves=[path(m) for m in b.generate_legal_captures() if b.piece_type_at(m.from_square)!=c.KING]
        if moves: return b,moves
def blocker(n):
    p='RBQ'[n%3]
    b=pos(p,'q','P','N','B' if p!='B' else 'R')
    x,y=where(b,p),where(b,'q')
    between=c.SquareSet(c.between(x,y)&b.occupied)
    if len(between)==1 and (p=='Q' or (p=='R')==(x%8==y%8 or x//8==y//8)):
        return b,[sq(next(iter(between)))],sq(x)
generate(2,'reach',30,mobility)
generate(2,'count',20,lambda n:mobility(n,True))
generate(2,'move',20,capture)
generate(2,'block',20,blocker)
def status(n):
    b=pos('K','k','q','r')
    if b.is_valid():
        key='mate' if b.is_checkmate() else 'stale' if b.is_stalemate() else 'check' if b.is_check() else 'free'
        if key==['mate','stale','check','free'][n%4]:return b,[key]
def danger(n):
    b=pos('K','k','r','b','n')
    if b.is_valid():
        x=where(b,'K')
        targets=set(b.attacks(x))-{m.to_square for m in b.legal_moves}
        if 1<len(targets)<len(b.attacks(x)):return b,[fields(targets)],sq(x)
def protect(n,team=False):
    b=pos('K','k','rqb'[n%3], 'NBRQ'[n%4])
    if b.is_valid() and b.is_check():
        moves=[m for m in b.legal_moves if b.piece_type_at(m.from_square)!=c.KING]
        if moves:
            x=sq(next(iter(b.checkers())))
            return b,[x+' '+path(m) if team else sq(m.to_square) for m in moves],x if team else sq(moves[0].from_square)
generate(3,'status',20,status)
generate(3,'danger',20,danger)
generate(3,'save',20,protect)
def attack(n,arrow=False):
    b=pos('RBNQ'[n%4],'b','n','r','q','p')
    x=next(iter(c.SquareSet(b.occupied_co[c.WHITE])))
    ys=b.attacks(x)&b.occupied_co[c.BLACK]
    if len(ys)==1 and arrow:return b,[sq(x)+' '+fields(ys)],sq(x)
    if len(ys)>=2 and not arrow:return b,[fields(ys)],sq(x)
def defend(n):
    b=pos('R','B','N','Q','P')
    x=where(b,'P')
    if len(b.attackers(c.WHITE,x))==1:return b,[fields(b.attackers(c.WHITE,x))],sq(x)
generate(4,'attack',20,attack)
generate(4,'defend',20,defend)
generate(4,'arrow',10,lambda n:attack(n,True))
generate(4,'team',10,lambda n:protect(n,True))
def fork(n,move=False):
    b=pos('q','r',*(['N'] if move else []))
    dest=c.SquareSet(c.BB_KNIGHT_ATTACKS[where(b,'q')] & c.BB_KNIGHT_ATTACKS[where(b,'r')])
    if move:dest &= b.attacks(where(b,'N'))
    if dest:return b,list(map(sq,dest))
def pin(n):
    b=pos('K','k','N','R','B','rq'[n%2])
    if b.is_valid() and not b.is_check():
        xs=[i for i in b.piece_map() if b.color_at(i) and b.is_pinned(c.WHITE,i)]
        if len(xs)==1:return b,[fields(xs)]
def mate(n,two=False):
    b=pos('K','k','Q' if two or n%2 else 'R')
    if not b.is_valid():return
    ms=mates(b)
    if not two:
        if ms:return b,list(map(path,ms))
        return
    if ms or len(b.attacks(where(b,'k'))) >5:return
    lines=[]
    for m in b.legal_moves:
        a=after(b,m)
        branch=[]
        for reply in a.legal_moves:
            wins=mates(after(a,reply))
            if not wins:break
            branch.extend(path(m)+' '+path(reply)+' '+path(w) for w in wins)
        else:lines.extend(branch)
    if lines and len(set(p[:5] for p in lines))==1:return b,lines
generate(5,'place',35,fork)
generate(5,'fork',35,lambda n:fork(n,True))
generate(5,'pin',20,pin)
generate(5,'two',10,lambda n:mate(n,True))
def opening(n):
    b=c.Board()
    for _ in range(2*(1+n%5)):
        moves=[m for m in b.legal_moves if b.piece_type_at(m.from_square) in [c.PAWN,c.KNIGHT,c.BISHOP] and not b.is_capture(m) and not b.gives_check(m) and c.square_file(m.to_square) in range(1,7)]
        if not moves:return
        b.push(r.choice(moves))
    moves=[path(m) for m in b.legal_moves if m.from_square in [1,6] and b.piece_type_at(m.from_square)==c.KNIGHT and c.BB_KNIGHT_ATTACKS[m.to_square]&c.BB_CENTER and not b.is_capture(m)]
    if moves:return b,moves
generate(6,'develop',40,opening)
def promote(n):
    b=pos('K','k','P','r')
    if b.is_valid():
        ms=[path(m) for m in b.legal_moves if m.promotion==c.QUEEN]
        if ms:return b,ms
generate(7,'mate',30,mate)
generate(7,'promote',20,promote)
def unicorn(n):
    b=pos('N','P','P','P')
    x=where(b,'N')
    y=r.choice(S)
    if b.piece_at(y) or c.square_knight_distance(x,y) not in [2,3]:return
    routes=[[x]]
    for _ in range(3):
        routes=[p+[z] for p in routes for z in c.SquareSet(c.BB_KNIGHT_ATTACKS[p[-1]]) if not b.piece_at(z)]
        wins=[' '.join(map(sq,p[1:])) for p in routes if p[-1]==y]
        if wins:return b,wins,sq(y)
def safe(n):
    b=pos('K','k','Q','r','b','n')
    x=where(b,'Q')
    if b.is_valid() and not b.is_check() and b.is_attacked_by(c.BLACK,x):
        dest=[sq(m.to_square) for m in b.legal_moves if m.from_square==x and not after(b,m).is_attacked_by(c.BLACK,m.to_square)]
        if 1<=len(dest)<=4:return b,dest,sq(x)
generate(8,'unicorn',20,unicorn)
generate(8,'safe',20,safe)
# Preserve a forcing line with two distinct defences. CI enumerates both.
rows[next(i for i,row in enumerate(rows) if row[1:3]==["two",2])]=[5, 'two', 2, '1k6/3KQ3/8/8/8/8/8/8 w - - 0 1', ['d7 c6 b8 c8 e7 f8', 'd7 c6 b8 c8 e7 e8', 'd7 c6 b8 c8 e7 c7', 'd7 c6 b8 a8 e7 b7']]
# The checked-in catalogue is also the persistent ID registry. Fail closed if a
# generator edit or a dependency update would silently rebind an existing ID.
target = Path("src/pool/positions.ts")
previous = [json.loads(line.rstrip(",")) for line in target.read_text().splitlines()[2:-1]]
registry = {(row[1],row[2]):row for row in previous}
if any(registry.get((row[1],row[2])) != row for row in rows) or len(previous)!=len(rows):
    raise SystemExit("Catalogue drift. Assign new explicit IDs or review a revision change before regenerating.")
Path('src/pool/positions.ts').write_text('// Generated by scripts/pool_positions.py\nexport const positions: [number,string,number,string,string[],string?,string?][] = [\n'+',\n'.join(json.dumps(row) for row in rows)+'\n]\n')
