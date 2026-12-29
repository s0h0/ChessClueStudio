import {
  BookOpen,
  Bot,
  Layers,
  RotateCcw,
  Users,
  Gamepad2,
} from "lucide-react";
import { mistakes } from "../pool/recall";
import { type Lang } from "../pool/catalogue";

export function Overview({
  lang,
  open,
  embedded,
}: {
  lang: Lang;
  open: (review: boolean) => void;
  embedded: boolean;
}) {
  const t = (de: string, en: string) => (lang === "de" ? de : en);
  const count = mistakes().length;
  return (
    <section
      className="training-grid"
      aria-label={t("Trainingsmöglichkeiten", "Training options")}
    >
      <button onClick={() => open(false)}>
        <Layers />
        <span>
          <strong>
            {t("Freies Üben · Alle Themen", "Free practice · All topics")}
          </strong>
          <small>
            {t(
              "5 oder 10 Karten aus 8 Kapiteln",
              "5 or 10 cards from 8 chapters",
            )}
          </small>
        </span>
      </button>
      <button disabled={!count} onClick={() => open(true)}>
        <RotateCcw />
        <span>
          <strong>
            {t("Fehler üben", "Retry mistakes")} · {count}
          </strong>
          <small>
            {count
              ? t(
                  "Freies Üben und Entdeckerrunden",
                  "Free practice and discovery",
                )
              : t("Üben und Entdecken", "Practice and discovery")}
          </small>
        </span>
      </button>
      <a href="#learn">
        <BookOpen />
        <span>
          <strong>{t("Lernpfad", "Learning path")}</strong>
          <small>{t("Missionen mit Sternen", "Missions and stars")}</small>
        </span>
      </a>
      <a href={embedded ? "#coach" : "../#coach"}>
        <Bot />
        <span>
          <strong>{t("KI-Coach", "Coach (DE)")}</strong>
          <small>
            {t("Fallen, Gabeln und Matt", "Traps, forks and mates")}
          </small>
        </span>
      </a>
      <a href="#spielen">
        <Gamepad2 />
        <span>
          <strong>{t("Solo spielen", "Solo play")}</strong>
          <small>
            {t("Klassisch oder entdecken", "Classic or discovery round")}
          </small>
        </span>
      </a>
      <a href="#spielen/raum">
        <Users />
        <span>
          <strong>{t("Online trainieren", "Online practice")}</strong>
          <small>
            {t("2–12 · Blitz, Team und mehr", "2–12 · Blitz, teams and more")}
          </small>
        </span>
      </a>
    </section>
  );
}
