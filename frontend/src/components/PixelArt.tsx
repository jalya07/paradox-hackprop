import type { ReactNode } from "react";

/**
 * Crisp pixel-art micro-illustrations rendered as inline SVG rects
 * (shape-rendering: crispEdges + image-rendering: pixelated).
 * Mascot cast: Doxie the puppy, the piggy bank, paw prints, coins.
 */

type PixelMap = Record<string, string>;

function Pixels({
  rows,
  map,
  x = 0,
  y = 0,
}: {
  rows: string[];
  map: PixelMap;
  x?: number;
  y?: number;
}) {
  const rects: ReactNode[] = [];
  rows.forEach((row, ry) => {
    [...row].forEach((ch, rx) => {
      const fill = map[ch];
      if (fill) {
        rects.push(
          <rect key={`${rx}-${ry}`} x={x + rx} y={y + ry} width={1} height={1} fill={fill} />
        );
      }
    });
  });
  return <>{rects}</>;
}

/* ---------------- Paw print (5x5) ---------------- */

const PAW = ["P.P.P", ".....", ".PPP.", "PPPPP", ".PPP."];

export function PawPrint({
  size = 15,
  fill = "var(--t-accent)",
  className = "",
}: {
  size?: number;
  fill?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 5 5"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      className={`pixelated shrink-0 ${className}`}
      aria-hidden="true"
    >
      <Pixels rows={PAW} map={{ P: fill }} />
    </svg>
  );
}

/* ---------------- Coins (golden/amber, paw-print emblem engraved) ---------------- */

const COIN_MAP: PixelMap = {
  O: "#B45309",
  Y: "#F59E0B",
  L: "#FCD34D",
  D: "#D97706",
};

const COIN_BIG = [
  "..OOOO..",
  ".OLLYYO.",
  "OLDYDYYO",
  "OYDDDYYO",
  "OYYDDYYO",
  "ODYYYYDO",
  ".ODDDDO.",
  "..OOOO..",
];

const COIN_SMALL = [".OOOO.", "OLLYYO", "OYDYYO", "OYYDYO", ".ODDO.", "..OO.."];

const COIN_SLAB = [".OOOOOO.", "OLLLLLLO", "ODDDDDDO"];

const SPARK = [".S.", "SSS", ".S."];
const SPARK_MAP: PixelMap = { S: "#FCD34D" };

export function PixelCoinSingle({
  size = 24,
  animate = false,
}: {
  size?: number;
  animate?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 8 8"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      className="pixelated shrink-0"
      aria-hidden="true"
    >
      <g className={animate ? "anim-pop" : undefined}>
        <Pixels rows={COIN_BIG} map={COIN_MAP} />
      </g>
    </svg>
  );
}

/** Success centerpiece: coin stack + floating paw-engraved coins + paw trail + sparkles */
export function PixelCoinScene({ width = 170 }: { width?: number }) {
  const height = Math.round(width * (30 / 34));
  return (
    <svg
      viewBox="0 0 34 30"
      width={width}
      height={height}
      shapeRendering="crispEdges"
      className="pixelated pointer-events-none"
      role="img"
      aria-label="Qızıl sikkələr"
    >
      {/* subtle paw trail */}
      <g opacity="0.9">
        <Pixels rows={PAW} map={{ P: "var(--t-paw)" }} x={14} y={24} />
        <Pixels rows={PAW} map={{ P: "var(--t-paw)" }} x={29} y={22} />
      </g>
      {/* coin stack */}
      <g className="anim-pop">
        <Pixels rows={COIN_SLAB} map={COIN_MAP} x={3} y={24} />
        <Pixels rows={COIN_SLAB} map={COIN_MAP} x={4} y={21} />
        <Pixels rows={COIN_SLAB} map={COIN_MAP} x={3} y={18} />
      </g>
      {/* floating coins */}
      <g className="anim-pop" style={{ animationDelay: "0.1s" }}>
        <g className="anim-float">
          <Pixels rows={COIN_BIG} map={COIN_MAP} x={20} y={13} />
        </g>
      </g>
      <g className="anim-pop" style={{ animationDelay: "0.2s" }}>
        <g className="anim-float" style={{ animationDelay: "0.6s" }}>
          <Pixels rows={COIN_SMALL} map={COIN_MAP} x={13} y={3} />
        </g>
      </g>
      <g className="anim-pop" style={{ animationDelay: "0.28s" }}>
        <g className="anim-float" style={{ animationDelay: "1.1s" }}>
          <Pixels rows={COIN_SMALL} map={COIN_MAP} x={25} y={2} />
        </g>
      </g>
      {/* sparkles */}
      <g className="anim-spark">
        <Pixels rows={SPARK} map={SPARK_MAP} x={16} y={12} />
      </g>
      <g className="anim-spark" style={{ animationDelay: "0.6s" }}>
        <Pixels rows={SPARK} map={SPARK_MAP} x={30} y={10} />
      </g>
      <g className="anim-spark" style={{ animationDelay: "1.1s" }}>
        <Pixels rows={SPARK} map={SPARK_MAP} x={8} y={13} />
      </g>
      <g className="anim-spark" style={{ animationDelay: "1.5s" }}>
        <Pixels rows={SPARK} map={SPARK_MAP} x={2} y={7} />
      </g>
    </svg>
  );
}

/* ---------------- Piggy bank (20x15, side view, slot on top) ---------------- */

const PIGGY_MAP: PixelMap = {
  O: "#9F1239",
  B: "#F9A8D4",
  H: "#FCE7F3",
  D: "#F472B6",
  S: "#831843",
  K: "#1C1917",
};

const PIGGY = [
  "....................",
  "....OOO.............",
  "...OHBO.............",
  "...OBBBOOSSSSOOO....",
  "..OBBBBBBBBBBBBBO...",
  "..OBHHBBBBBBBBBBO...",
  "..OBBBBBBBBBBBBBOOO.",
  "OBOKBBBBBBBBBBBBO.O.",
  "OKOBBBBBBBBBBBBBOOO.",
  "OBOBBBBBBBBBBBBBO...",
  "..OBBBBBBBBBBBBBO...",
  "..OBBBBBDDDDDBBBO...",
  "...OOOOOOOOOOOOO....",
  "....DD......DD......",
  "....DD......DD......",
];

export function PixelPiggy({
  width = 148,
  cracked = false,
}: {
  width?: number;
  cracked?: boolean;
}) {
  const height = Math.round(width * (15 / 20));
  return (
    <svg
      viewBox="0 0 20 15"
      width={width}
      height={height}
      shapeRendering="crispEdges"
      className="pixelated shrink-0"
      role="img"
      aria-label={cracked ? "Sınmış donuzcuq qabı" : "Donuzcuq qabı"}
    >
      <Pixels rows={PIGGY} map={PIGGY_MAP} />
      {cracked && (
        <g fill="#831843">
          <rect x={10} y={4} width={1} height={1} />
          <rect x={9} y={5} width={1} height={1} />
          <rect x={10} y={6} width={1} height={1} />
          <rect x={11} y={6} width={1} height={1} />
          <rect x={9} y={7} width={1} height={1} />
          <rect x={10} y={8} width={1} height={1} />
          <rect x={9} y={9} width={1} height={1} />
          <rect x={10} y={10} width={1} height={1} />
        </g>
      )}
    </svg>
  );
}

const FLY = [".WW.", "WKKW", ".KK."];
const FLY_MAP: PixelMap = { W: "#CBD5E1", K: "#1C1917" };

/** Cracked piggy with a tiny fly buzzing out of the crack + fallen shards */
export function PixelPiggyBroken({ width = 168 }: { width?: number }) {
  const height = Math.round(width * (15 / 20));
  return (
    <span className="relative inline-block">
      <PixelPiggy width={width} cracked />
      {/* fallen shards */}
      <svg
        viewBox="0 0 20 15"
        width={width}
        height={height}
        shapeRendering="crispEdges"
        className="pixelated pointer-events-none absolute inset-0"
        aria-hidden="true"
      >
        <rect x={17} y={14} width={1} height={1} fill="#F472B6" />
        <rect x={18} y={13} width={1} height={1} fill="#F472B6" />
        <rect x={19} y={14} width={1} height={1} fill="#9F1239" />
      </svg>
      {/* the fly */}
      <svg
        viewBox="0 0 4 3"
        width={Math.max(14, Math.round(width * 0.09))}
        shapeRendering="crispEdges"
        className="pixelated anim-fly absolute"
        style={{ left: width * 0.48, top: -8 }}
        aria-hidden="true"
      >
        <Pixels rows={FLY} map={FLY_MAP} />
      </svg>
    </span>
  );
}

/* ---------------- Mini piggy for balance rows (12x9) ---------------- */

const MINI_PIGGY = [
  "..OOSSOOO...",
  ".OBBBBBBBO..",
  "OBBKBBBBBO..",
  "OKOBBBBBBO..",
  "OBOBBBBBBO..",
  ".OBBBBDDBO..",
  "..OOOOOOO...",
  "..DD..DD....",
  "..DD..DD....",
];

export function PixelPiggyMini({ size = 14 }: { size?: number }) {
  const height = Math.round(size * (9 / 12));
  return (
    <svg
      viewBox="0 0 12 9"
      width={size}
      height={height}
      shapeRendering="crispEdges"
      className="pixelated shrink-0"
      aria-hidden="true"
    >
      <Pixels rows={MINI_PIGGY} map={PIGGY_MAP} />
    </svg>
  );
}

/* ---------------- Empty wallet (muted, theme-aware) ---------------- */

const WALLET_MAP: PixelMap = {
  O: "var(--t-wallet-line)",
  B: "var(--t-wallet-body)",
  D: "var(--t-wallet-shade)",
  H: "var(--t-wallet-hole)",
  L: "var(--t-wallet-shine)",
};

const WALLET = [
  "......OOOOOO......",
  ".....OHHHHHHO.....",
  "....OBBBBBBBBO....",
  "...OBBBBBBBBBBO...",
  "..OBBBBBBBBBBBBO..",
  ".OLLLLBBBBBBBBBBO.",
  ".OBBBBBBBBBBDDBBO.",
  ".OBBBBBBBBBBDDBBO.",
  ".OBBBBBBBBBBBBBBO.",
  ".ODDDDDDDDDDDDDDO.",
  ".OBBBBBBBBBBBBBBO.",
  ".OBBBBBBBBBBBBBBO.",
  "..OBBBBBBBBBBBBO..",
  "...OOOOOOOOOOOO...",
];

export function PixelWallet({ height = 48 }: { height?: number }) {
  const width = Math.round(height * (18 / 14));
  return (
    <svg
      viewBox="0 0 18 14"
      width={width}
      height={height}
      shapeRendering="crispEdges"
      className="pixelated shrink-0"
      role="img"
      aria-label="Boş pulqabı"
    >
      <Pixels rows={WALLET} map={WALLET_MAP} />
      <g className="anim-dust" fill="var(--t-dust)">
        <rect x={0} y={10} width={1} height={1} />
        <rect x={1} y={13} width={1} height={1} />
      </g>
      <g className="anim-dust" style={{ animationDelay: "1.2s" }} fill="var(--t-dust)">
        <rect x={17} y={9} width={1} height={1} />
        <rect x={16} y={12} width={1} height={1} />
      </g>
    </svg>
  );
}

/* ---------------- Doxie: pixel dachshund AI operator ---------------- */

const DOXIE_MAP: PixelMap = {
  T: "#0F766E",
  M: "#14B8A6",
  O: "#7C2D12",
  B: "#D97706",
  L: "#F59E0B",
  E: "#92400E",
  K: "#1C1917",
  N: "#431407",
};

const DOXIE_HEAD = [
  "....TTTTTTTT....",
  "...TT......TT...",
  ".TTTOOOOOOOOTTT.",
  ".TTTEBLBBBBETTT.",
  ".TTTEBBBBBBETTT.",
  ".TTTEBKBBKBETTT.",
  "...OBBBBBBBBO...",
  "...OBBLLLLBBO...",
  "..OBBLLNNLLBBO..",
  "...OBBBOOBBBO...",
  "....OBBBBBBO....",
  "....TTTTTTTT....",
  ".......MM.......",
];

export function PixelDoxie({ width = 32 }: { width?: number }) {
  const height = Math.round(width * (13 / 16));
  return (
    <svg
      viewBox="0 0 16 13"
      width={width}
      height={height}
      shapeRendering="crispEdges"
      className="pixelated shrink-0"
      role="img"
      aria-label="Doxie AI operatoru"
    >
      <Pixels rows={DOXIE_HEAD} map={DOXIE_MAP} />
    </svg>
  );
}

/* ---------------- Mini icons (theme-aware teal pixel items) ---------------- */

const MINI_MAP: PixelMap = {
  O: "var(--t-pxw-line)",
  T: "var(--t-pxw-body)",
  C: "var(--t-pxw-clasp)",
  S: "var(--t-pxw-shine)",
};

const WALLET_MINI = [
  ".OOOOOOOOOO.",
  "OSTTTTTTTTTO",
  "OTTTTTTTTTTO",
  "OOOOOOOOOOOO",
  "OTTTTTTTTTTO",
  "OTTTTCCTTTTO",
  "OTTTTCCTTTTO",
  "OTTTTTTTTTTO",
  ".OOOOOOOOOO.",
];

export function PixelWalletMini({ size = 14 }: { size?: number }) {
  const height = Math.round(size * (9 / 12));
  return (
    <svg
      viewBox="0 0 12 9"
      width={size}
      height={height}
      shapeRendering="crispEdges"
      className="pixelated shrink-0"
      aria-hidden="true"
    >
      <Pixels rows={WALLET_MINI} map={MINI_MAP} />
    </svg>
  );
}

const PHONE_MINI = [
  ".OOOOOO.",
  ".OSTTTO.",
  ".OTTTTO.",
  ".OTTTTO.",
  ".OTTTTO.",
  ".OTCCTO.",
  ".OTTTTO.",
  ".OOOOOO.",
];

export function PixelPhoneMini({ size = 14 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 8 8"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      className="pixelated shrink-0"
      aria-hidden="true"
    >
      <Pixels rows={PHONE_MINI} map={MINI_MAP} />
    </svg>
  );
}

const SIGNAL_MINI = [
  "......BB",
  "......BB",
  "......BB",
  "...BB.BB",
  "...BB.BB",
  "BB.BB.BB",
  "BB.BB.BB",
  "BB.BB.BB",
];

export function PixelSignalMini({ size = 14 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 8 8"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      className="pixelated shrink-0"
      aria-hidden="true"
    >
      <Pixels rows={SIGNAL_MINI} map={{ B: "var(--t-accent)" }} />
    </svg>
  );
}
