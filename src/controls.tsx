import { useState } from "react";
import { Diagram, place } from "./board";
import { roles, scene, type Board, type Project } from "./model";
import { encode } from "./vault";
export function Field({
  label,
  value,
  edit,
  options,
  area = false,
  type = "text",
}: {
  label: string;
  value: string | number;
  edit: (v: string) => void;
  options?: readonly (string | number)[];
  area?: boolean;
  type?: string;
}) {
  return (
    <label>
      {label}
      {options ? (
        <select value={value} onChange={(e) => edit(e.target.value)}>
          {options.map((o) => (
            <option key={o} value={o}>
              {o || "None"}
            </option>
          ))}
        </select>
      ) : area ? (
        <textarea value={value} onChange={(e) => edit(e.target.value)} />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => edit(e.target.value)}
        />
      )}
    </label>
  );
}
export function ImageField({
  label,
  value,
  edit,
}: {
  label: string;
  value?: string;
  edit: (v?: string) => void;
}) {
  return (
    <div>
      <label>
        {label}
        <input
          type="file"
          accept="image/jpeg,image/png"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            if (
              !["image/jpeg", "image/png"].includes(file.type) ||
              file.size > 3000000
            )
              return alert("Use a PNG or JPEG under 3 MB");
            try {
              const img = await createImageBitmap(file);
              img.close();
              edit(
                "data:" +
                  file.type +
                  ";base64," +
                  encode(new Uint8Array(await file.arrayBuffer())),
              );
            } catch {
              alert("Invalid image");
            }
          }}
        />
      </label>
      {value && <button onClick={() => edit()}>Remove image</button>}
    </div>
  );
}
export function BoardTools({
  b,
  p,
  edit,
}: {
  b: Board;
  p: Project;
  edit: (change: Partial<Board>) => void;
}) {
  const [tool, set] = useState("N"),
    [start, choose] = useState(""),
    [role, color] = useState<(typeof roles)[number]>("focus"),
    [stage, show] = useState(0);
  function click(s: string) {
    if (tool.length === 1) return edit({ fen: place(b, s, tool) });
    if (tool === "move" || tool === "arrow" || tool === "bent") {
      if (!start) return choose(s);
      choose("");
      if (s === start) return;
      if (tool === "move") {
        const cells = b.fen
          .split(" ")[0]
          .replaceAll("/", "")
          .replace(/[1-8]/g, (x) => ".".repeat(+x));
        const piece =
          cells[(8 - Number(start[1])) * 8 + start.charCodeAt(0) - 97];
        if (piece && piece !== ".")
          edit({ fen: place({ ...b, fen: place(b, start, ".") }, s, piece) });
        return;
      }
      edit({
        marks: [...b.marks, { from: start, to: s, role, shape: tool, stage }],
      });
    } else
      edit({
        marks: [
          ...b.marks,
          {
            from: s,
            role,
            shape: tool === "circle" ? "circle" : "square",
            stage,
          },
        ],
      });
  }
  return (
    <div className="board">
      <Field
        label="Position · FEN"
        value={b.fen}
        edit={(fen) => edit({ fen })}
      />
      <div className="row">
        <Field
          label="Mode"
          value={b.kind}
          options={["teaching", "playable"]}
          edit={(v) => edit({ kind: v as Board["kind"] })}
        />
        <Field
          label="Perspective"
          options={["white", "black"]}
          value={b.orientation}
          edit={(v) => edit({ orientation: v as Board["orientation"] })}
        />
      </div>
      {b.kind === "teaching" && (
        <Field
          label="Teaching constraint"
          value={b.rule}
          edit={(rule) => edit({ rule })}
        />
      )}
      <div className="row">
        <Field
          label="Tool · uppercase is white"
          options={[
            ..."KQRBNPkqrbnp.",
            "move",
            "circle",
            "square",
            "arrow",
            "bent",
          ]}
          value={tool}
          edit={(t) => {
            set(t);
            choose("");
          }}
        />
        <Field
          label="Role"
          value={role}
          edit={(r) => color(r as typeof role)}
          options={roles}
        />
        <Field
          label="Stage"
          value={stage}
          options={[0, 1, 2, 3, 4]}
          edit={(v) => show(+v)}
        />
      </div>
      <small>
        {start
          ? "Select target from " + start
          : "Dot erases · stage 0 always visible, 4 solution only"}
      </small>
      <svg viewBox="0 0 8 8">
        <Diagram
          style={p.layout.boardStyle}
          board={b}
          palette={p.layout.palette}
          select={click}
        />
      </svg>
      <div className="row">
        <button onClick={() => edit({ coordinates: !b.coordinates })}>
          Coordinates
        </button>
        <button onClick={() => edit({ fen: scene().fen, marks: [] })}>
          Clear board
        </button>
      </div>
      {b.marks.map((m, i) => (
        <button
          key={i}
          onClick={() => edit({ marks: b.marks.filter((_, j) => i !== j) })}
        >
          {m.from} {m.to} · {m.role} · {m.stage} ×
        </button>
      ))}
    </div>
  );
}
