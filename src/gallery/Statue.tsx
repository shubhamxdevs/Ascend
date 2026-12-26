import { useRef } from "react";
import { Minus, Plus, Maximize2 } from "lucide-react";
import a from "./set0.webp";
import b from "./set1.webp";
import c from "./set2.webp";
import d from "./set3.webp";
import { colour, code, looks, slots, type Outfit } from "../atelier/catalog";
import { useLibrary } from "./content";
const photos = [a, b, c, d];
export const indexOf = (o: Outfit) =>
  looks.findIndex((x) => code(x.outfit) === code(o));
export function useLook(o: Outfit) {
  const { rows } = useLibrary();
  return rows.find((x) => x.id === "look-" + indexOf(o));
}
export function Statue({
  o,
  view = [180, 400, 1],
}: {
  o: Outfit;
  view?: number[];
}) {
  const data = useLook(o),
    i = indexOf(o);
  const [x, y, k] = view;
  const offset = (n: number) =>
    Math.min((k - 1) * 50, Math.max((1 - k) * 50, (0.5 - n) * 100 * k));
  if (!data || data.hidden)
    return (
      <span className="gBoard">
        {slots
          .filter((s) => o[s] !== "None")
          .map((s) => (
            <span key={s} style={{ background: colour(o[s]) }}>
              <span>{o[s]}</span>
            </span>
          ))}
      </span>
    );
  return (
    <span className="gFrame" role="img" aria-label={data.title}>
      <span
        className="gPlate"
        style={{
          backgroundImage:
            "url(" + (data.image || photos[Math.floor(i / 4)]) + ")",
          backgroundSize: data.image ? "contain" : "400% 100%",
          backgroundPosition: data.image
            ? "center"
            : ((i % 4) * 100) / 3 + "% center",
          transform:
            "translate(" +
            offset(x / 360) +
            "%," +
            offset(y / 800) +
            "%) scale(" +
            k +
            ")",
        }}
      />
    </span>
  );
}
export function Stage({
  o,
  view,
  move,
}: {
  o: Outfit;
  p: unknown;
  view: number[];
  move: (v: number[]) => void;
}) {
  const art = useLook(o),
    drag = useRef<number[] | null>(null);
  const [x, y, k] = view;
  function zoom(n: number) {
    move([x, y, Math.min(4, Math.max(1, n))]);
  }
  return (
    <div className="atStage">
      <div
        className="gStage"
        data-pan={k > 1}
        onPointerDown={(e) => {
          if (k <= 1) return;
          drag.current = [e.clientX, e.clientY, x, y];
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const [sx, sy, a, b] = drag.current,
            h = Math.min(
              e.currentTarget.clientHeight,
              2 * e.currentTarget.clientWidth,
            );
          move([
            Math.max(0, Math.min(360, a + ((sx - e.clientX) * 720) / (h * k))),
            Math.max(0, Math.min(800, b + ((sy - e.clientY) * 800) / (h * k))),
            k,
          ]);
        }}
        onLostPointerCapture={() => (drag.current = null)}
        onPointerUp={() => (drag.current = null)}
      >
        <Statue o={o} view={view} />
      </div>
      {art && !art.hidden ? (
        <div className="gZoom">
          <button
            className="icon"
            aria-label="Zoom out"
            disabled={k === 1}
            onClick={() => zoom(k - 0.5)}
          >
            <Minus />
          </button>
          <strong>{Math.round(k * 100)}%</strong>
          <button
            className="icon"
            aria-label="Zoom in"
            disabled={k === 4}
            onClick={() => zoom(k + 0.5)}
          >
            <Plus />
          </button>
          <button
            className="icon"
            aria-label="Reset zoom"
            onClick={() => move([180, 400, 1])}
          >
            <Maximize2 />
          </button>
        </div>
      ) : (
        <small>Custom combination · Colour board</small>
      )}
    </div>
  );
}
