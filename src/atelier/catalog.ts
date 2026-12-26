const palette: Record<string, string> = {
  White: "#fffdf7",
  Navy: "#283954",
  Black: "#29292b",
  Blue: "#8fb9da",
  Cream: "#efe4cb",
  Grey: "#92979c",
  Olive: "#777951",
  Brown: "#895638",
  Indigo: "#354e73",
  Tan: "#be986c",
  Wine: "#803d47",
};
const original = [
  [
    "College",
    "White tee",
    "Indigo jeans",
    "White sneakers",
    "Repeat the white at your feet. If the denim bunches over the laces, try one narrow cuff.",
  ],
  [
    "College",
    "Black shirt",
    "Tan chinos",
    "White sneakers",
    "Leave the shirt untucked if the hem lands around mid-fly. Roll both sleeves to just below the elbow.",
  ],
  [
    "College",
    "Olive tee",
    "Black jeans",
    "Black sneakers",
    "A boxy tee looks clean with straight jeans. Check that the hem still clears your back pockets.",
  ],
  [
    "College",
    "Blue shirt",
    "Cream chinos",
    "Brown loafers",
    "Roll up the sleeves and leave the collar open. A linen blend is handy for a long, warm commute.",
  ],
  [
    "Weekend",
    "Black shirt",
    "Grey trousers",
    "Black loafers",
    "Tuck the shirt into pleated trousers. A slim black belt keeps the waistline simple.",
  ],
  [
    "Weekend",
    "Cream polo",
    "Olive chinos",
    "White sneakers",
    "Try a textured knit polo. The ribbed collar gives the outfit shape even without a jacket.",
  ],
  [
    "Weekend",
    "Navy polo",
    "Cream trousers",
    "Brown loafers",
    "Keep the trouser hem just above the shoe. Try no-show socks if you want a clean ankle line.",
  ],
  [
    "Weekend",
    "White tee",
    "Black jeans",
    "Brown boots",
    "Add a denim jacket in the evening. Straight jeans should fall over the top of the boots.",
  ],
  [
    "Office",
    "Blue shirt",
    "Grey trousers",
    "Brown derbies",
    "Tuck in an Oxford shirt and match the belt to the shoes. Mid-grey hides creases better than pale grey.",
  ],
  [
    "Office",
    "White shirt",
    "Navy trousers",
    "Black derbies",
    "Choose an opaque cotton shirt. Sit down before leaving to check for pulling between the buttons.",
  ],
  [
    "Interview",
    "White shirt",
    "Navy suit",
    "Black oxfords",
    "Add a dark tie and navy socks. On a two-button jacket, fasten only the upper button while standing.",
  ],
  [
    "Interview",
    "Blue shirt",
    "Grey suit",
    "Brown oxfords",
    "Pick a dark brown belt and a navy tie. Aim for a little shirt cuff showing below the jacket.",
  ],
  [
    "Wedding",
    "White shirt",
    "Black suit",
    "Black oxfords",
    "For an evening reception, add a white pocket square and a deep burgundy tie.",
  ],
  [
    "Wedding",
    "Cream shirt",
    "Tan suit",
    "Brown loafers",
    "For an outdoor daytime wedding, try an unlined jacket and lightweight trousers.",
  ],
  [
    "Weekend",
    "Wine polo",
    "Black trousers",
    "Black loafers",
    "Let the polo carry the colour. A plain steel watch is enough.",
  ],
  [
    "Office",
    "White shirt",
    "Olive chinos",
    "Brown derbies",
    "For a casual office, pair a button-down collar with a woven brown belt.",
  ],
];
export const guides = [
  [
    "Check the fit",
    "Button your shirt and reach forward. If the placket pulls open, try a roomier chest. If the shoulders fit but the waist balloons, try a different cut.",
  ],
  [
    "Balance a loose tee",
    "Pair it with straight jeans first. Take a full-length photo. If the tee hides most of the fly, fold the hem inward and compare before buying a shorter one.",
  ],
  [
    "Choose the shoes",
    "Start with the trouser opening. A narrow hem works with low-profile shoes. For chunky sneakers, try a wider leg that rests lightly on the shoe.",
  ],
  [
    "Try a suit sitting down",
    "Stand with relaxed arms and check that the lapels lie flat. Unbutton the jacket, sit and cross one leg. The waistband should stay comfortable.",
  ],
];
Object.assign(palette, {
  Silver: "#a4a6a7",
  Gold: "#ca9e58",
  Tortoise: "#613524",
  Stone: "#c6beaa",
  Sage: "#829986",
  Rust: "#a84e30",
  Chocolate: "#56382a",
  Charcoal: "#46484f",
  Sand: "#c7b497",
  Pink: "#eab8bc",
});
export const colour = (item: string) =>
  palette[item.split(" ")[0]] || "#d6cfbe";
export const wardrobe = {
  top: [
    "White tee",
    "Black shirt",
    "Olive tee",
    "Blue shirt",
    "Cream polo",
    "Navy polo",
    "White shirt",
    "Wine polo",
    "Black tee",
    "Rust tee",
    "Sage shirt",
    "Pink shirt",
    "Grey tee",
    "Chocolate polo",
    "Indigo shirt",
    "Black polo",
    "Sand tee",
    "Cream shirt",
  ],
  pants: [
    "Indigo jeans",
    "Tan chinos",
    "Black jeans",
    "Cream chinos",
    "Grey trousers",
    "Olive chinos",
    "Cream trousers",
    "Navy trousers",
    "Black trousers",
    "Tan trousers",
    "Charcoal trousers",
    "Blue jeans",
    "Stone chinos",
    "White jeans",
  ],
  shoes: [
    "White sneakers",
    "Black sneakers",
    "Brown loafers",
    "Black loafers",
    "Brown boots",
    "Brown derbies",
    "Black derbies",
    "Black oxfords",
    "Brown oxfords",
    "Tan sneakers",
    "Black boots",
  ],
  layer: [
    "None",
    "Navy blazer",
    "Grey blazer",
    "Black blazer",
    "Tan blazer",
    "Olive overshirt",
    "Indigo overshirt",
    "Brown overshirt",
    "Charcoal blazer",
  ],
  watch: [
    "None",
    "Brown leather watch",
    "Silver steel watch",
    "Black dress watch",
    "Gold dress watch",
  ],
  glasses: ["None", "Tortoise sunglasses", "Black sunglasses", "Gold aviators"],
  tie: ["None", "Navy tie", "Wine tie", "Black tie", "Olive tie"],
  belt: ["None", "Brown belt", "Black belt", "Tan belt"],
};
export type Slot = keyof typeof wardrobe;
export const slots = Object.keys(wardrobe) as Slot[];
export const label: Record<Slot, string> = {
  top: "Top",
  pants: "Bottoms",
  shoes: "Shoes",
  layer: "Layer",
  watch: "Watch",
  glasses: "Eyewear",
  tie: "Tie",
  belt: "Belt",
};
export type Outfit = Record<Slot, string>;
export const titles = [
  "The campus uniform",
  "After class",
  "Olive and ink",
  "Linen in the sun",
  "Dinner at eight",
  "A slow Sunday",
  "By the water",
  "Denim at dusk",
  "Office hours",
  "First day in",
  "The navy two-piece",
  "Grey and sky",
  "Black on black",
  "Garden ceremony",
  "Lights down low",
  "Casual Friday",
];
export const looks = original.map(([occasion, top, bottom, shoes, tip], i) => {
  const suit = bottom.endsWith("suit"),
    shirt = top.endsWith("shirt");
  const outfit: Outfit = {
    top,
    pants: bottom.replace("suit", "trousers"),
    shoes,
    layer: suit
      ? bottom.replace("suit", "blazer")
      : i === 7
        ? "Indigo overshirt"
        : "None",
    watch: wardrobe.watch[[2, 3, 0, 1, 2, 0, 1, 1, 1, 3, 3, 1, 3, 4, 2, 1][i]],
    glasses: [3, 5, 6, 13].includes(i) ? "Tortoise sunglasses" : "None",
    tie:
      i === 10
        ? "Navy tie"
        : i === 11
          ? "Navy tie"
          : i === 12
            ? "Wine tie"
            : "None",
    belt:
      shirt && ![1, 3].includes(i)
        ? shoes.startsWith("Brown")
          ? "Brown belt"
          : "Black belt"
        : "None",
  };
  return { occasion, tip, title: titles[i], outfit };
});
export function code(o: Outfit) {
  return slots.map((s) => wardrobe[s].indexOf(o[s])).join("-");
}
export function decode(key: string) {
  const indices = key.split("-");
  const o = Object.fromEntries(
    slots.map((s, i) => [s, wardrobe[s][Number(indices[i])]]),
  ) as Outfit;
  return slots.every((s) => o[s]) && code(o) === key ? o : null;
}
export function changePiece(o: Outfit, s: Slot, item: string): Outfit {
  const next = { ...o, [s]: item };
  if (s === "tie" && item !== "None" && !o.top.endsWith("shirt"))
    next.top = "White shirt";
  if (s === "top" && !item.endsWith("shirt")) next.tie = "None";
  return next;
}
export const pieces = Array.from(
  new Set(looks.flatMap((l) => Object.values(l.outfit))),
)
  .filter((p) => p !== "None")
  .sort();
export const edits = [
  [
    "Accessories",
    "Leather dress watch",
    "Look for a case that sits inside the edges of your wrist. A thin case slips under a shirt cuff.",
    "watch",
    "Black dress watch",
    9,
  ],
  [
    "Fragrance",
    "Amber & cedar",
    "For dinner, try a warm woody scent on a tester strip. Come back to it after an hour before committing to a bottle.",
    "scent",
    "Amber & cedar",
    4,
  ],
  [
    "Clothing",
    "Cream knit polo",
    "Texture gives a plain outfit some depth. Try it with olive chinos and low white sneakers.",
    "top",
    "Cream polo",
    5,
  ],
  [
    "Footwear",
    "White leather lows",
    "A narrow sole works with jeans and pleats. Check that the heel stays put when you walk.",
    "shoes",
    "White sneakers",
    0,
  ],
  [
    "Clothing",
    "Navy trousers",
    "Start with a straight leg and a single soft break at the shoe. A tailor can shorten the hem later.",
    "pants",
    "Navy trousers",
    9,
  ],
  [
    "Accessories",
    "Tortoise frames",
    "Warm brown frames pick up the colour of a loafer. Check the arms sit straight without squeezing your temples.",
    "glasses",
    "Tortoise sunglasses",
    6,
  ],
  [
    "Accessories",
    "Brown leather belt",
    "A plain brushed buckle works with a tucked shirt. Match the warmth of your shoes, even if the shades differ.",
    "belt",
    "Brown belt",
    8,
  ],
  [
    "Clothing",
    "Blue Oxford shirt",
    "Roll the sleeves twice for class, then unfold and tuck the shirt for a presentation.",
    "top",
    "Blue shirt",
    3,
  ],
  [
    "Clothing",
    "Navy blazer",
    "Check the shoulder seam before the waist. Layer over an open collar for dinner or button up for an interview.",
    "layer",
    "Navy blazer",
    10,
  ],
] as const;
