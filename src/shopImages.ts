import basics from "./assets/shop/lernkarten-scene-1536.webp";
import basicsSmall from "./assets/shop/lernkarten-scene-768.webp";
import advanced from "./assets/shop/advanced-scene-1536.webp";
import advancedSmall from "./assets/shop/advanced-scene-768.webp";
import book from "./assets/shop/book-scene-1536.webp";
import bookSmall from "./assets/shop/book-scene-768.webp";
import online from "./assets/shop/online-scene-1536.webp";
import onlineSmall from "./assets/shop/online-scene-768.webp";
import school from "./assets/shop/school-scene-1536.webp";
import schoolSmall from "./assets/shop/school-scene-768.webp";
import club from "./assets/shop/club-scene-1536.webp";
import clubSmall from "./assets/shop/club-scene-768.webp";
import starter from "./assets/shop/starter-set-1536.webp";
import starterSmall from "./assets/shop/starter-set-768.webp";

const packaging =
  "Produktvisualisierung · Verpackungsentwurf. Schachfiguren dienen der Dekoration.";
const digital =
  "Konzeptvisualisierung · Beispieloberfläche, kein Screenshot des aktuellen Dienstes. Dekoration nicht enthalten.";

// Presentation stays separate from the catalogue shared with the commerce API.
export const shopImages: Record<
  number,
  { src: string; small: string; alt: string; caption: string }
> = {
  7: {
    src: starter,
    small: starterSmall,
    alt: "ChessClue Starter Set: geschlossener violetter Karton mit Einhorn für alle fünf Lernpfade, 10 Aktionskarten und insgesamt 252 Karten; 1–8 Spieler, ab 5 Jahren.",
    caption:
      "Produktvisualisierung · Verpackungsentwurf. Gezeigt wird nur der geschlossene Karton.",
  },
  1: {
    src: basics,
    small: basicsSmall,
    alt: "ChessClue Lernkarten: violette Grundspiel-Box mit Einhorn sowie Vorder- und Rückseite einer Karte im Modern-Layout.",
    caption: packaging,
  },
  2: {
    src: advanced,
    small: advancedSmall,
    alt: "ChessClue Advanced: bordeauxrote Matt-in-1-Box mit Einhorn und zwei Karten im Modern-Layout.",
    caption: packaging,
  },
  3: {
    src: book,
    small: bookSmall,
    alt: "ChessClue Rätselbuch: cremefarbenes Buch mit violettem Einhornmotiv und Stift auf einem Tisch.",
    caption: "Produktvisualisierung · Buchentwurf. Dekoration nicht enthalten.",
  },
  4: {
    src: online,
    small: onlineSmall,
    alt: "ChessClue Online-Training: Tablet mit einer als Konzept markierten Lernpfad-Oberfläche.",
    caption: digital,
  },
  5: {
    src: school,
    small: schoolSmall,
    alt: "ChessClue Schulverwaltung: Laptop mit einer als Konzept markierten Klassenübersicht.",
    caption: digital,
  },
  6: {
    src: club,
    small: clubSmall,
    alt: "ChessClue Vereinsverwaltung: Laptop mit einer als Konzept markierten Gruppen- und Trainingsübersicht.",
    caption: digital,
  },
};
