import { Picks } from "../gallery/LibraryUI";
import { Statue, Stage, useLook, indexOf } from "../gallery/Statue";
import { useLibrary } from "../gallery/content";
import { useState, useRef } from "react";
import {
  Heart,
  ArrowLeft,
  ArrowUpRight,
  ArrowRight,
  Check,
  Minus,
  Plus,
  Maximize2,
  SlidersHorizontal,
  Shuffle,
  ZoomIn,
  Undo2,
  Bookmark,
  Shirt,
  ChevronRight,
} from "lucide-react";
import {
  colour,
  looks,
  edits,
  slots,
  label,
  wardrobe,
  changePiece,
  code,
  decode,
  pieces,
  guides,
  type Outfit,
  type Slot,
} from "./catalog";

import type { Go, Prefs } from "./preferences";

type Context = { go: Go; p: Prefs };
type Worn = Context & { o: Outfit };
const tabs = [
  ["style", "Lookbook"],
  ["style/build", "Outfit builder"],
  ["style/saved", "Favourites"],
  ["style/picks", "Men’s picks"],
  ["style/guides", "Fit guide"],
];
const groups = ["All", ...new Set(looks.map((l) => l.occasion))];

const focus: Record<Slot, number[]> = {
  top: [180, 231, 2],
  pants: [180, 533, 1.62],
  shoes: [180, 741, 3.1],
  glasses: [180, 70, 7],
  watch: [268, 360, 3],
  layer: [180, 255, 1.9],
  tie: [180, 233, 2.8],
  belt: [180, 356, 4],
};
const full = [180, 400, 1];
function name(o: Outfit) {
  return (
    looks.find((l) => code(l.outfit) === code(o))?.title ||
    o.top + " & " + o.pants.toLowerCase()
  );
}
function HeartButton({
  o,
  p,
  full = false,
}: {
  o: Outfit;
  p: Prefs;
  full?: boolean;
}) {
  const active = p.favourites.includes(code(o));
  return (
    <button
      aria-label={
        (active ? "Remove from favourites: " : "Add to favourites: ") + name(o)
      }
      className={(full ? "btn" : "atHeart") + (active ? " atSaved" : "")}
      aria-pressed={active}
      onClick={() => p.heart(o)}
    >
      <Heart size={18} fill={active ? "currentColor" : "none"} />
      {full && (active ? "Saved" : "Favourite")}
    </button>
  );
}
function Tile({ o, go, p, from }: { from: string } & Worn) {
  const art = useLook(o);
  const l = looks.find((x) => code(o) === code(x.outfit));
  return (
    <article className="atTile">
      <button
        className="atOpen"
        onClick={() => go("style/look/" + code(o) + "/" + from)}
      >
        <span className="atBackdrop">
          <span className="atTag">{l?.occasion || "Custom"}</span>
          <Statue o={o} />
          <span className="atCircle">
            <ArrowUpRight size={18} />
          </span>
        </span>
        <strong>{art && !art.hidden ? art.title : name(o)}</strong>
        <small>{[o.top, o.pants, o.shoes].join(" · ")}</small>
      </button>
      <HeartButton p={p} o={o} />
    </article>
  );
}
function Shelf({ p, go, saved }: Context & { saved: boolean }) {
  const { rows } = useLibrary();
  const items = saved
    ? p.favourites.map((x) => decode(x)!)
    : looks
        .filter(
          (l) =>
            !rows.find((x) => x.id === "look-" + indexOf(l.outfit))?.hidden &&
            (p.occasion === "All" || p.occasion === l.occasion) &&
            (p.piece === "Any piece" ||
              Object.values(l.outfit).includes(p.piece)),
        )
        .map((l) => l.outfit);
  function reset() {
    p.filter("All");
    p.choose("Any piece");
  }
  return (
    <>
      <div className="atHead">
        <div>
          <h1>{saved ? "Favourites" : "The lookbook"}</h1>
          <p>
            {saved
              ? "Your saved outfits and picks on this browser."
              : "Start with something you own, or choose where you’re going."}
          </p>
        </div>
        <button className="btn primary" onClick={() => go("style/build")}>
          <Shirt />
          Build an outfit
        </button>
      </div>
      {!saved && (
        <div className="atFilters">
          <div className="atChips">
            {groups.map((x) => (
              <button
                key={x}
                aria-pressed={p.occasion === x}
                onClick={() => p.filter(x)}
              >
                {x}
              </button>
            ))}
          </div>
          <label className="atSelect">
            I own
            <select value={p.piece} onChange={(e) => p.choose(e.target.value)}>
              {pieces.map((x) => (
                <option key={x}>{x}</option>
              ))}
              <option>Any piece</option>
            </select>
          </label>
        </div>
      )}
      <div className="line atCount">
        <span>
          {items.length} {items.length === 1 ? "look" : "looks"}
        </span>
        {!saved && (p.occasion !== "All" || p.piece !== "Any piece") && (
          <button onClick={reset}>Clear filters</button>
        )}
      </div>
      {items.length ? (
        <div className="atTiles">
          {items.map((o) => (
            <Tile
              key={code(o)}
              o={o}
              p={p}
              go={go}
              from={saved ? "saved" : "looks"}
            />
          ))}
        </div>
      ) : (
        <div className="atEmpty">
          <h2>
            {saved ? "Keep an outfit you like" : "No looks match both filters"}
          </h2>
          <p>
            {saved
              ? "Tap the heart on a look, or save your own combination in the fitting room."
              : "Try a different occasion or mix these pieces in the fitting room."}
          </p>
          <button
            className="btn"
            onClick={() => (saved ? go("style") : reset())}
          >
            {saved ? "Browse looks" : "Reset filters"}
            <ArrowRight />
          </button>
        </div>
      )}
      {saved && p.picks.length > 0 && (
        <>
          <h2 className="atSub">Saved picks</h2>
          <Picks p={p} go={go} saved />
        </>
      )}
    </>
  );
}
function Advice({ o }: { o: Outfit }) {
  const parts = [o.top, o.pants, o.layer]
    .filter((x) => x !== "None")
    .map((x) => x.split(" ")[0]);
  const same = parts[0] === parts[1],
    formal = o.tie !== "None" || o.layer.includes("blazer");
  const belt = o.belt.split(" ")[0],
    shoes = o.shoes.split(" ")[0];
  const tip =
    o.belt !== "None" &&
    belt !== shoes &&
    ["Black", "Brown"].includes(shoes) &&
    !o.shoes.includes("sneakers")
      ? "Try a " +
        shoes.toLowerCase() +
        " belt to echo the leather in your shoes."
      : formal && o.shoes.includes("sneakers")
        ? "Sneakers keep this relaxed. Switch to Oxfords for a formal interview."
        : same
          ? "The top and bottom match. Try a different fabric on each half so they stay distinct."
          : o.layer.endsWith("overshirt")
            ? "Wear the overshirt open so the inner colour runs down the centre."
            : o.shoes.endsWith("boots")
              ? "Choose a straight hem that falls over the boot shaft without catching."
              : o.shoes.endsWith("loafers")
                ? "Try a shorter hem with these loafers. It should just touch the top of the shoe."
                : o.layer.endsWith("blazer")
                  ? "Stand with your arms relaxed. A little shirt cuff should show below the jacket sleeve."
                  : o.top.includes("tee")
                    ? "Try the tee untucked first. If it covers your front pockets, fold the hem inward and compare."
                    : "Check the hem in a mirror. One small crease above the shoe is enough.";
  return (
    <div className="atTip">
      <strong>One detail to try</strong>
      <p>{tip}</p>
    </div>
  );
}
function Dressing({
  p,
  go,
  o,
  edit,
  from,
}: Worn & { edit: boolean; from: string }) {
  const [view, move] = useState(full);
  const [slot, set] = useState<Slot>("top");
  const [history, remember] = useState<Outfit[]>([]);
  const comparing = useRef<HTMLDialogElement>(null);
  const [choice, compare] = useState("");
  const others = Array.from(
    new Set([
      ...history.map(code),
      ...p.favourites,
      ...looks.map((l) => code(l.outfit)),
    ]),
  ).filter((k) => k !== code(o) && !!decode(k));
  const previous = decode(
    choice && others.includes(choice) ? choice : others[0],
  )!;
  const art = useLook(o);
  const feature =
    art && !art.hidden ? { occasion: art.group, tip: art.body } : null;
  function apply(next: Outfit) {
    if (code(next) === code(o)) return;
    remember((last) => [o, ...last.slice(0, 24)]);
    p.save({ draft: code(next) });
  }
  function shuffle() {
    const pool = looks.filter((x) => code(x.outfit) !== code(o));
    apply(pool[Math.floor(Math.random() * pool.length)].outfit);
    move(full);
  }
  const source =
    from === "saved"
      ? "style/saved"
      : from === "picks"
        ? "style/picks"
        : from === "guides"
          ? "style/guides"
          : "style";
  const zoom = (s: Slot) => {
    move([focus[s][0], focus[s][1], Math.min(focus[s][2], 4)]);
    if (innerWidth <= 700)
      document.querySelector(".atStage")?.scrollIntoView({ block: "start" });
  };
  return (
    <>
      <div className="atHead">
        <div>
          {!edit && (
            <button className="back" onClick={() => go(source)}>
              <ArrowLeft size={16} />
              {tabs.find((x) => x[0] === source)?.[1]}
            </button>
          )}
          <h1>
            {edit ? "Outfit builder" : art && !art.hidden ? art.title : name(o)}
          </h1>
        </div>
        <div className="atActions">
          <HeartButton o={o} p={p} full />
          {edit ? (
            <>
              <button
                className="btn"
                disabled={!history.length}
                onClick={() => {
                  p.save({ draft: code(history[0]) });
                  remember(history.slice(1));
                }}
              >
                <Undo2 />
                Undo
              </button>
              <button className="btn" onClick={shuffle}>
                <Shuffle />
                Shuffle
              </button>
            </>
          ) : (
            <button
              className="btn primary"
              onClick={() => {
                p.save({ draft: code(o) });
                go("style/build");
              }}
            >
              <SlidersHorizontal />
              Customise
            </button>
          )}
        </div>
      </div>
      <div className="atDress">
        {edit && (
          <dialog
            ref={comparing}
            className="atCompare"
            aria-label="Compare outfits"
          >
            <div className="line">
              <h2>Compare outfits</h2>
              <button
                className="btn"
                onClick={() => comparing.current?.close()}
              >
                Close
              </button>
            </div>
            <label>
              Compare with
              <select
                value={code(previous)}
                onChange={(e) => compare(e.target.value)}
              >
                {others.map((key, i) => (
                  <option key={key} value={key}>
                    {history.some((x) => code(x) === key)
                      ? "Previous " + (i + 1)
                      : p.favourites.includes(key)
                        ? "Saved"
                        : "Lookbook"}{" "}
                    · {name(decode(key)!)}
                  </option>
                ))}
              </select>
            </label>
            <div className="atPair">
              {[o, previous].map((look, idx) => (
                <div key={idx}>
                  <Statue o={look} />
                  <div className="line">
                    <strong>{idx ? "Alternative" : "Current"}</strong>
                    <HeartButton o={look} p={p} />
                  </div>
                  {slots
                    .filter((s) => look[s] !== o[s] || look[s] !== previous[s])
                    .map((s) => (
                      <small key={s}>
                        {look[s] === "None"
                          ? "No " + label[s].toLowerCase()
                          : look[s]}
                      </small>
                    ))}
                </div>
              ))}
            </div>
            <div className="line">
              <button
                className="btn"
                onClick={() => comparing.current?.close()}
              >
                Keep current
              </button>
              <button
                className="btn primary"
                onClick={() => {
                  apply(previous);
                  move(full);
                  comparing.current?.close();
                }}
              >
                Use alternative
              </button>
            </div>
          </dialog>
        )}
        <Stage o={o} p={p} view={view} move={move} />
        <div className="atRack">
          {edit ? (
            <>
              <div className="line">
                <h2>Choose a piece</h2>
                <button
                  className="btn atVersus"
                  onClick={() => {
                    compare("");
                    comparing.current?.showModal();
                  }}
                >
                  Compare
                </button>
              </div>
              <div className="atChips">
                {slots.map((s) => (
                  <button
                    key={s}
                    aria-pressed={s === slot}
                    onClick={() => {
                      set(s);
                      move(full);
                    }}
                  >
                    {label[s]}
                  </button>
                ))}
              </div>
              <div className="line">
                <strong>{o[slot]}</strong>
                <button
                  className="back"
                  disabled={!feature || o[slot] === "None"}
                  onClick={() => zoom(slot)}
                >
                  <ZoomIn size={15} />
                  Inspect
                </button>
              </div>
              <div key={slot} className="atChoices">
                {wardrobe[slot].map((item) => (
                  <button
                    key={item}
                    aria-pressed={o[slot] === item}
                    onClick={() => apply(changePiece(o, slot, item))}
                  >
                    <i
                      style={{
                        background:
                          item === "None" ? "transparent" : colour(item),
                      }}
                    />
                    {item}
                    {o[slot] === item && <Check size={15} />}
                  </button>
                ))}
              </div>
              <small>
                {slot === "tie"
                  ? "Choosing a tie adds a shirt if needed."
                  : slot === "top"
                    ? "Tees and polos remove the tie. "
                    : slot === "belt"
                      ? "Adding a belt tucks in the top."
                      : "Changes stay in your fitting room."}
              </small>
              <Advice o={o} />
            </>
          ) : (
            <>
              {feature && (
                <div className="atTip">
                  <strong>{feature.occasion}</strong>
                  <p>{feature.tip}</p>
                </div>
              )}
              <h2>What he’s wearing</h2>
              <p>
                {feature
                  ? "Select a piece, then drag to inspect the details."
                  : "This board shows the pieces in your custom combination."}
              </p>
            </>
          )}
          <div className="atWorn">
            {slots
              .filter((s) => o[s] !== "None")
              .map((s) => (
                <button key={s} disabled={!feature} onClick={() => zoom(s)}>
                  <i style={{ background: colour(o[s]) }} />
                  <small>{label[s]}</small>
                  <strong>{o[s]}</strong>
                  {feature && <ZoomIn size={17} />}
                </button>
              ))}
          </div>
          <small>
            {feature
              ? "Studio images illustrate the look. Accessory details may vary."
              : "Statue images are available for the 16 curated outfits."}
          </small>
        </div>
      </div>
    </>
  );
}
export function Studio({ route, p, go }: Context & { route: string }) {
  const [, page, key, from] = route.split("/");
  const selection = page === "look" && key ? decode(key) : null;
  const active = selection
    ? from === "saved"
      ? "style/saved"
      : from === "picks"
        ? "style/picks"
        : from === "guides"
          ? "style/guides"
          : "style"
    : route;
  return (
    <div className="atStudio">
      <div className="atTabs" aria-label="Style Studio">
        {tabs.map(([path, title]) => (
          <button
            key={path}
            data-nav={path}
            aria-current={active === path ? "page" : undefined}
            onClick={() => go(path)}
          >
            {title}
            {path === "style/saved" && p.favourites.length + p.picks.length > 0
              ? " (" + (p.favourites.length + p.picks.length) + ")"
              : ""}
          </button>
        ))}
      </div>
      {selection ? (
        <Dressing
          key={key}
          o={selection}
          go={go}
          p={p}
          from={from}
          edit={false}
        />
      ) : page === "build" ? (
        <Dressing key="build" o={decode(p.draft)!} go={go} p={p} from="" edit />
      ) : page === "picks" ? (
        <Picks p={p} go={go} />
      ) : page === "guides" ? (
        <>
          <div className="atHead">
            <div>
              <h1>Fashion Maxxing</h1>
              <p>Four fit checks you can do in the mirror.</p>
            </div>
          </div>
          <div className="atGuides">
            {guides.map(([title, body], i) => {
              const o = looks[[1, 0, 6, 11][i]].outfit;
              return (
                <button
                  key={title}
                  onClick={() => go("style/look/" + code(o) + "/guides")}
                >
                  <Statue o={o} />
                  <span>
                    <strong>{title}</strong>
                    <span>{body}</span>
                    <span className="back">
                      See the look <ChevronRight size={16} />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <Shelf p={p} go={go} saved={page === "saved"} />
      )}
    </div>
  );
}
