// Article numbers refer to the FIDE Laws of Chess, effective 1 January 2023.
// Each line holds a statement, its truth value and a teaching point.
export const laws = "https://handbook.fide.com/chapter/E012023";
export const facts =
  `1|2.1|sixtyfour|Wie viele Felder hat das Schachbrett?|How many squares are on a chessboard?|Acht Reihen mit je acht Feldern ergeben 64.|Eight ranks of eight make 64.
2|2.1|0|Rechts unten liegt zu Beginn ein dunkles Feld.|The near right corner starts dark.|Rechts unten ist immer ein helles Feld.|Keep a light square on your right.
3|2.2|1|Weiß beginnt mit acht Bauern.|White starts with eight pawns.|Die zweite Reihe ist voller weißer Bauern.|White pawns fill the second rank.
4|2.2|0|Schwarz beginnt mit drei Springern.|Black starts with three knights.|Auf b8 und g8 stehen die beiden Springer.|The two knights start on b8 and g8.
5|2.3|d1|Wo startet die weiße Dame?|Where does the white queen start?|Die weiße Dame steht auf einem hellen Feld neben dem König.|The white queen starts on a light square beside the king.
6|2.3|0|Der schwarze König beginnt auf d8.|The black king starts on d8.|Der König steht auf e8 neben der Dame auf d8.|The king starts on e8 next to the queen on d8.
7|2.4|1|Eine Reihe verläuft waagerecht.|A rank runs horizontally.|Die Reihen tragen die Zahlen 1 bis 8.|Ranks are numbered 1 to 8.
8|2.4|0|Eine Linie verläuft schräg.|A file runs diagonally.|Linien verlaufen senkrecht von einer Grundreihe zur anderen.|Files run vertically between the back ranks.
9|2.4|1|Eine Diagonale enthält nur Felder einer Farbe.|All squares on a diagonal share a colour.|Ein schräger Schritt erhält die Feldfarbe.|A diagonal step preserves the square colour.
10|1.2|0|Schwarz zieht zuerst.|Black moves first.|Weiß macht den ersten Zug.|White makes the first move.
11|1.4|0|Um zu gewinnen, muss man den König schlagen.|You must capture the king to win.|Bei Matt endet die Partie vor dem Schlagen.|Checkmate ends the game before capture.
12|1.5|1|Kann keine Seite mehr mattsetzen, ist die Partie remis.|If neither side can ever mate, the game is drawn.|Das nennt man eine tote Stellung.|This is a dead position.
13|3.1|0|Man darf eine eigene Figur schlagen.|You may capture your own piece.|Eigene Figuren besetzen ihr Feld für die eigene Seite.|A friendly piece blocks its square.
14|3.2|1|Ein Läufer bleibt auf seiner Feldfarbe.|A bishop stays on its square colour.|Jeder Läufer zieht diagonal.|Bishops move diagonally.
15|3.3|0|Ein Turm darf diagonal ziehen.|A rook may move diagonally.|Er zieht entlang einer Linie oder Reihe.|It moves along a file or rank.
16|3.4|1|Die Dame kann wie ein Turm ziehen.|A queen can move like a rook.|Sie zieht zusätzlich auch diagonal.|She can also move diagonally.
17|3.5|0|Eine Dame darf über einen Bauern springen.|A queen may jump over a pawn.|Die Felder dazwischen müssen frei sein.|The intervening squares must be empty.
18|3.6|1|Der Springer wechselt bei jedem Zug die Feldfarbe.|A knight changes square colour every move.|Zwei Schritte und einer quer wechseln die Farbe.|Two steps and one across switch colour.
19|3.6|0|Ein Springer kann in einem Zug von a1 nach b2 ziehen.|A knight can go from a1 to b2 in one move.|Von a1 erreicht er geometrisch b3 und c2.|Its geometric targets from a1 are b3 and c2.
20|3.7|0|Ein Bauer darf rückwärts schlagen.|A pawn may capture backwards.|Bauern schlagen schräg nach vorn.|Pawns capture diagonally forwards.
21|3.7|1|Beim ersten Zug kann ein Bauer zwei freie Felder vorrücken.|A pawn can advance two clear squares on its first move.|Auch das Feld dazwischen muss frei sein.|The intermediate square must also be clear.
22|3.7|0|Ein Bauer kann eine Figur direkt vor sich schlagen.|A pawn can capture a piece straight ahead.|Eine Figur direkt davor blockiert ihn.|A piece straight ahead blocks it.
23|3.7|1|En passant ist nur im direkten Antwortzug möglich.|En passant is only possible on the very next move.|Nach einem anderen Zug verfällt die Gelegenheit.|The opportunity expires after another move.
24|3.7|0|Bei der Umwandlung darf ein zweiter König entstehen.|Promotion may produce a second king.|Erlaubt sind Dame, Turm, Läufer oder Springer.|Choose a queen, rook, bishop or knight.
25|3.7|1|Man kann zwei Damen derselben Farbe haben.|You can have two queens of the same colour.|Ein Bauer kann sich trotz vorhandener Dame in eine Dame verwandeln.|A pawn can promote to a queen while the first queen remains.
26|3.7|0|Eine neue Dame wirkt erst im nächsten Zug.|A promoted queen only becomes active next turn.|Die Wirkung der neuen Figur beginnt sofort.|The new piece takes effect immediately.
27|3.8|1|Die Rochade zählt als ein Zug.|Castling counts as one move.|König und Turm bewegen sich gemeinsam in einem Zug.|King and rook move in the same turn.
28|3.8|0|Der König darf aus dem Schach heraus rochieren.|The king may castle out of check.|Das Startfeld darf nicht angegriffen sein.|The starting square must be safe.
29|3.8|0|Nach einem Königszug kann man das Rochaderecht zurückgewinnen.|After moving the king you can regain castling rights.|Auch die Rückkehr zum Startfeld hilft nicht.|Returning to the starting square does not restore the right.
30|3.8|1|Der König darf bei der Rochade kein angegriffenes Feld überqueren.|The king cannot castle across an attacked square.|Auch das Zwischenfeld muss sicher sein.|The transit square must also be safe.
31|3.8|0|Bei der langen weißen Rochade landet der König auf b1.|White’s king ends up on b1 after queenside castling.|Der König zieht von e1 nach c1.|The king moves from e1 to c1.
32|3.9|1|Ein König darf nie im Schach stehen bleiben.|A king must never be left in check.|Jedes Schach muss sofort abgewehrt werden.|Every check needs an immediate reply.
33|3.9|0|Könige dürfen direkt nebeneinander stehen.|Kings may stand next to each other.|Sie würden sich gegenseitig angreifen.|They would attack each other.
34|3.1|1|Eine gefesselte Figur kann ein Feld angreifen.|A pinned piece can attack a square.|Auch bei einer Fesselung zählt der Angriff für die Königssicherheit.|The attack still counts for king safety.
35|4.1|1|Beim Turnier führt man einen Zug mit einer Hand aus.|In tournament play you make a move with one hand.|Das gilt auch für die Rochade.|This includes castling.
36|4.2|0|Man darf eine Figur ohne Ankündigung absichtlich zurechtrücken.|You may deliberately adjust a piece without announcing it.|Wer am Zug ist, kündigt das Zurechtrücken vorher an.|The player to move must announce the adjustment first.
37|5.1|1|Schachmatt beendet die Partie sofort.|Checkmate ends the game immediately.|Nach einem legalen Mattzug gibt es keinen Antwortzug.|There is no reply to a legal mating move.
38|5.2|0|Patt ist ein Sieg für die angreifende Seite.|Stalemate is a win for the attacking side.|Ohne legalen Zug und ohne Schach ist es remis.|No legal move and no check means a draw.
39|6.2|1|Beim Turnier drückt man die Uhr mit der Zughand.|In a tournament you press the clock with the hand that moved.|Eine Hand für Zug und Uhr.|Use the same hand for both.
40|6.9|0|Ein Zeitablauf bedeutet ausnahmslos eine Niederlage.|Running out of time always loses.|Kann die Gegenseite niemals mattsetzen, ist es remis.|If the opponent cannot possibly mate, it is a draw.
41|9.2|0|Die dritte gleiche Stellung beendet die Partie immer automatisch.|The third occurrence of a position always ends play automatically.|Bei dreimaliger Wiederholung kann man Remis beanspruchen.|Threefold repetition allows a draw claim.
42|9.2|1|Für eine Stellungswiederholung muss dieselbe Seite am Zug sein.|Repetition requires the same side to move.|Auch die Zugmöglichkeiten müssen übereinstimmen.|The available moves must also match.
43|9.6|1|Fünfmal dieselbe Stellung führt automatisch zum Remis.|Fivefold repetition automatically draws the game.|Dafür ist kein Antrag nötig.|No claim is required.
44|Appendix C|0|Im Englischen steht K für den Springer.|K stands for knight in English notation.|K steht für König, N für Springer.|K means king, N means knight.
45|Appendix C|1|In deutscher Notation steht L für Läufer.|German notation uses L for bishop.|Im Englischen schreibt man B für bishop.|English uses B for bishop.
46|Appendix C|0|Die kurze Rochade schreibt man 0-0-0.|Kingside castling is written 0-0-0.|Zwei Nullen stehen für die kurze Rochade.|Two zeros indicate kingside castling.
47|Appendix C|1|Ein Pluszeichen kann ein Schachgebot anzeigen.|A plus sign can indicate check.|Das Zeichen folgt dem Zug.|The sign comes after the move.
48|Appendix C|1|Ein kleines x kann einen Schlagzug anzeigen.|A small x can mark a capture.|In Sxd5 schlägt ein Springer auf d5.|In Nxd5 a knight captures on d5.
49|Appendix C|0|Ein Bauer braucht in der üblichen kurzen Notation immer einen Figurenbuchstaben.|A pawn always needs a piece letter in short notation.|Für einen einfachen Bauernzug genügt etwa e4.|A simple pawn move can be written e4.
50|Britannica|india|Wo entwickelte sich der frühe Schachvorläufer Chaturanga?|Where did the early chess predecessor chaturanga develop?|Chaturanga war ein altes indisches Strategiespiel.|Chaturanga was an ancient Indian strategy game.`
    .split("\n")
    .map((row) => row.split("|"));
