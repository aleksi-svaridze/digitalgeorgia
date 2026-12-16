import type { Listing, PreviewLayout } from "@/lib/demo";
import { cn } from "@/lib/utils";

type Colors = { accent: string; soft: string; background: string };
type Drawing = (colors: Colors) => React.ReactNode;

const INK = "#2b2b30";
const LINE = "#d9d9de";

const line = (x: number, y: number, width: number, fill = LINE, height = 5) => (
  <rect key={`${x}-${y}`} x={x} y={y} width={width} height={height} rx={height / 2} fill={fill} />
);

// Website drawings fill a 264x150 area under the browser bar.
const websites: Partial<Record<PreviewLayout, Drawing>> = {
  shop: ({ accent, soft, background }) => (
    <>
      <rect width="264" height="58" fill={accent} />
      {line(16, 16, 92, "#fff", 8)}
      {line(16, 31, 64, background)}
      <rect x="16" y="42" width="34" height="9" rx="4.5" fill="#fff" />
      <path d="M205 12h12v10c9 5 11 10 11 18v18h-34V40c0-8 2-13 11-18z" fill={background} />
      <path d="M196 40h30v11h-30z" fill="#fff" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${16 + i * 60} 68)`}>
          <rect width="52" height="52" rx="5" fill={soft} />
          <path d="M22 10h8v8c6 3 7 7 7 11v15H15V29c0-4 1-8 7-11z" fill={accent} opacity={1 - i * 0.18} />
          {line(0, 58, 38)}
          {line(0, 67, 22, accent)}
        </g>
      ))}
    </>
  ),
  blog: ({ accent, soft, background }) => (
    <>
      <rect x="16" y="12" width="140" height="82" rx="5" fill={background} />
      <circle cx="122" cy="34" r="10" fill="#fff" />
      <path d="M16 94V72l34-34 24 26 16-14 66 44z" fill={accent} />
      <path d="M50 38l12 13-8 3-6-4-9 2z" fill="#fff" />
      {line(168, 16, 80, INK, 8)}
      {line(168, 31, 64, INK, 8)}
      {[48, 58, 68, 78].map((y, i) => line(168, y, i === 3 ? 44 : 80))}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${16 + i * 80} 104)`}>
          <rect width="72" height="30" rx="4" fill={soft} />
          <path d="M0 30l22-18 16 12 12-8 22 14z" fill={accent} opacity=".45" />
          {line(0, 36, 56)}
        </g>
      ))}
    </>
  ),
  calendar: ({ accent, soft, background }) => (
    <>
      <rect width="52" height="150" fill={accent} />
      {[16, 34, 48, 62, 76].map((y, i) => line(10, y, i ? 28 : 32, i ? background : "#fff"))}
      {line(66, 14, 70, INK, 8)}
      <rect x="212" y="11" width="38" height="14" rx="7" fill={accent} />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={66 + i * 37} y="36" width="35" height="114" fill={soft} />
      ))}
      {[[0, 44, 30], [1, 60, 42], [2, 40, 24], [2, 72, 34], [3, 52, 50], [4, 84, 28], [0, 92, 38], [4, 42, 26]].map(
        ([column, y, height], i) => (
          <rect key={i} x={69 + column * 37} y={y} width="29" height={height} rx="4" fill={i % 3 ? background : accent} />
        ),
      )}
    </>
  ),
  building: ({ accent, soft, background }) => (
    <>
      <rect width="264" height="150" fill={soft} />
      {line(16, 20, 96, INK, 9)}
      {line(16, 35, 74, INK, 9)}
      {line(16, 54, 84)}
      {line(16, 64, 66)}
      <rect x="16" y="78" width="46" height="15" rx="4" fill={accent} />
      <path d="M132 150V58h42v92z" fill={background} />
      <path d="M170 150V22h48v128z" fill={accent} />
      <path d="M218 150V22l16 12v116z" fill={INK} opacity=".55" />
      <path d="M234 150V74h30v76z" fill={background} />
      {[34, 52, 70, 88, 106, 124].flatMap((y) =>
        [178, 191, 204].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="7" height="10" fill={background} />),
      )}
      {[68, 86, 104, 122].flatMap((y) =>
        [139, 153].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="8" height="9" fill="#fff" />),
      )}
    </>
  ),
  directory: ({ accent, soft, background }) => (
    <>
      <rect width="264" height="46" fill={background} />
      <rect x="40" y="14" width="184" height="20" rx="10" fill="#fff" />
      <circle cx="53" cy="23" r="4" fill="none" stroke={accent} strokeWidth="2" />
      <path d="M56 26l4 4" stroke={accent} strokeWidth="2" />
      <rect x="184" y="17" width="37" height="14" rx="7" fill={accent} />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(16 ${56 + i * 32})`}>
          <rect width="232" height="27" rx="5" fill={soft} />
          <circle cx="16" cy="10" r="5" fill={accent} />
          <path d="M6 24c0-11 20-11 20 0z" fill={accent} />
          {line(36, 7, 70, INK)}
          {line(36, 16, 48)}
          {[0, 1, 2, 3, 4].map((star) => (
            <circle key={star} cx={186 + star * 9} cy="13.5" r="3" fill={star < 5 - i % 2 ? accent : LINE} />
          ))}
        </g>
      ))}
    </>
  ),
  gallery: ({ accent, soft, background }) => (
    <>
      <rect x="10" y="10" width="92" height="130" fill={background} />
      <circle cx="56" cy="62" r="20" fill={soft} />
      <path d="M20 140c0-64 72-64 72 0z" fill={accent} />
      <rect x="108" y="10" width="146" height="62" fill={accent} />
      <circle cx="220" cy="30" r="9" fill={soft} />
      <path d="M108 72l42-34 30 24 22-12 52 22z" fill={background} />
      <rect x="108" y="78" width="70" height="62" fill={soft} />
      <path d="M126 140v-34h10v-12h14v12h10v34z" fill={accent} />
      <rect x="184" y="78" width="70" height="62" fill={background} />
      <path d="M184 120c18-14 34 12 70-8v28h-70z" fill={accent} />
    </>
  ),
  quiz: ({ accent, soft, background }) => (
    <>
      <rect width="264" height="150" fill={soft} />
      <rect x="32" y="12" width="200" height="126" rx="7" fill="#fff" />
      <rect x="46" y="22" width="172" height="5" rx="2.5" fill={background} />
      <rect x="46" y="22" width="104" height="5" rx="2.5" fill={accent} />
      {line(46, 38, 130, INK, 8)}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(46 ${54 + i * 20})`}>
          <rect width="172" height="16" rx="4" fill={i === 1 ? accent : soft} />
          <circle cx="11" cy="8" r="4" fill={i === 1 ? "#fff" : background} />
          {line(22, 5.5, [70, 96, 58, 82][i], i === 1 ? "#fff" : LINE)}
        </g>
      ))}
    </>
  ),
  invoice: ({ accent, soft, background }) => (
    <>
      <rect width="264" height="150" fill={soft} />
      <rect x="70" y="12" width="124" height="138" fill="#fff" />
      <rect x="82" y="24" width="20" height="20" rx="4" fill={accent} />
      {line(144, 26, 38, INK, 8)}
      {line(156, 39, 26)}
      <rect x="82" y="56" width="100" height="12" fill={background} />
      {[76, 88, 100].map((y) => [line(82, y, 48), line(162, y, 20)])}
      <rect x="132" y="114" width="50" height="16" rx="3" fill={accent} />
    </>
  ),
};

// App drawings fill a 92x170 phone screen.
const apps: Partial<Record<PreviewLayout, Drawing>> = {
  trail: ({ accent, soft, background }) => (
    <>
      <rect width="92" height="170" fill={soft} />
      <path d="M0 40c30-20 50 16 92-6v60c-40 16-60-14-92 6z" fill={background} />
      <path d="M0 64c30-20 50 16 92-6M0 82c30-20 50 16 92-6" fill="none" stroke="#fff" strokeWidth="2" />
      <path d="M14 104c10-26 30-4 36-26s16-22 26-34" fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" strokeDasharray="1 7" />
      <circle cx="14" cy="104" r="5" fill={accent} />
      <path d="M76 46c-12-14-8-22 0-22s12 8 0 22z" fill={accent} />
      <rect x="6" y="118" width="80" height="52" rx="8" fill="#fff" />
      {line(14, 127, 44, INK, 6)}
      {line(14, 138, 30)}
      <rect x="14" y="149" width="64" height="14" rx="7" fill={accent} />
    </>
  ),
  word: ({ accent, soft, background }) => {
    const rows = ["მთები", "წყარო", "ვარდი"];
    return (
      <>
        <rect width="92" height="170" fill={soft} />
        {line(26, 22, 40, accent, 7)}
        {rows.flatMap((word, row) =>
          [0, 1, 2, 3, 4].map((column) => (
            <g key={`${row}-${column}`} transform={`translate(${6 + column * 16.4} ${42 + row * 17})`}>
              <rect width="14.5" height="15" rx="2.5" fill={(row + column) % 3 === 0 ? accent : background} />
              <text x="7.250" y="11" textAnchor="middle" fontSize="9" fontWeight="700" fill={(row + column) % 3 === 0 ? "#fff" : accent}>
                {word[column]}
              </text>
            </g>
          )),
        )}
        {[0, 1, 2].flatMap((row) =>
          [0, 1, 2, 3, 4, 5, 6].map((key) => (
            <rect key={`${row}-${key}`} x={6 + key * 11.6} y={114 + row * 16} width="10" height="13" rx="2" fill="#fff" />
          )),
        )}
      </>
    );
  },
  recipe: ({ accent, soft, background }) => (
    <>
      <rect width="92" height="170" fill="#fff" />
      <rect width="92" height="74" fill={background} />
      <ellipse cx="46" cy="50" rx="34" ry="13" fill="#fff" />
      <path d="M20 46c4-22 48-22 52 0 0 9-52 9-52 0z" fill={accent} />
      <path d="M46 28v19M36 30l5 17M56 30l-5 17" stroke={background} strokeWidth="2" />
      {line(8, 84, 56, INK, 7)}
      {line(8, 96, 38)}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(8 ${110 + i * 18})`}>
          <rect width="76" height="14" rx="4" fill={soft} />
          <circle cx="9" cy="7" r="3.5" fill={i ? background : accent} />
          {line(18, 4.5, 46 - i * 8)}
        </g>
      ))}
    </>
  ),
  cards: ({ accent, soft, background }) => (
    <>
      <rect width="92" height="170" fill={soft} />
      {line(8, 22, 46, INK, 7)}
      {[accent, "#e0a03c", "#c65b4b", "#4c6fb1"].map((fill, i) => (
        <g key={fill} transform={`translate(8 ${38 + i * 24})`}>
          <rect width="76" height="50" rx="6" fill={fill} />
          {line(8, 9, 30, "#fff")}
          <circle cx="66" cy="11" r="4" fill="#fff" opacity=".6" />
        </g>
      ))}
      {[14, 19, 22, 28, 32, 35, 42, 47, 50, 56, 60, 66, 70].map((x, i) => (
        <rect key={x} x={x + 4} y="137" width={i % 3 ? 2 : 3.5} height="16" fill="#fff" />
      ))}
      <rect x="30" y="163" width="32" height="3" rx="1.5" fill={background} />
    </>
  ),
};

type Props = {
  listing: Pick<Listing, "title" | "preview">;
  label: string;
  className?: string;
};

/** A drawn screenshot for demo listings, which have no uploaded images. */
export function ListingPreview({ listing, label, className }: Props) {
  const { layout, ...colors } = listing.preview;
  const website = websites[layout];
  const name = listing.title.split(":")[0];

  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={`${name}, ${label}`}
      className={cn("block aspect-8/5 w-full dark:brightness-90", className)}
    >
      <rect width="320" height="200" fill={colors.background} />
      {website ? (
        <>
          <rect x="32" y="30" width="264" height="180" rx="8" fill={colors.accent} opacity=".18" />
          <svg x="28" y="24" width="264" height="180">
            <rect width="264" height="190" rx="8" fill="#fff" />
            {[12, 21, 30].map((cx) => (
              <circle key={cx} cx={cx} cy="13" r="2.5" fill={LINE} />
            ))}
            <text x="44" y="17" fontSize="10" fontWeight="700" fill={colors.accent}>
              {name}
            </text>
            {[196, 218, 240].map((x) => line(x, 11, 14, LINE, 4))}
            <svg y="26" width="264" height="150">{website(colors)}</svg>
          </svg>
        </>
      ) : (
        <>
          <text x="24" y="104" fontSize="22" fontWeight="700" fill={colors.accent}>
            {name}
          </text>
          {line(24, 116, 64, "#fff", 6)}
          {line(24, 128, 44, "#fff", 6)}
          <rect x="178" y="22" width="104" height="186" rx="15" fill={colors.accent} opacity=".2" />
          <rect x="172" y="16" width="104" height="194" rx="15" fill={INK} />
          <svg x="178" y="22" width="92" height="178">
            <rect width="92" height="190" rx="10" fill={colors.soft} />
            <svg y="0" width="92" height="178">{apps[layout]?.(colors)}</svg>
            <rect x="32" y="5" width="28" height="7" rx="3.5" fill={INK} />
          </svg>
        </>
      )}
    </svg>
  );
}
