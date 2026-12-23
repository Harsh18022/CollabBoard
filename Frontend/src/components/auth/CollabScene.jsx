// Isometric picture of a shared board with teammates standing on it.
// Board coordinates (x = across columns, y = down a column, z = height)
// are projected to the SVG with `iso`.
const ORIGIN = { x: 223, y: 104 };
const iso = (x, y, z = 0) => [
  ORIGIN.x + 0.866 * (x - y),
  ORIGIN.y + 0.5 * (x + y) - z,
];
const points = (...list) => list.map((p) => p.join(",")).join(" ");

const BOARD = { w: 300, d: 216 };
const COLUMNS = [
  { x: 14, title: "To do", tint: "#E4ECFF" },
  { x: 108, title: "Doing", tint: "#DCE7FF" },
  { x: 202, title: "Done", tint: "#D3F4E2" },
];
const COLUMN_W = 84;

function Box({ x, y, w, d, z = 0, h, top, left, right }) {
  const t = z + h;
  return (
    <g>
      <polygon points={points(iso(x, y + d, t), iso(x + w, y + d, t), iso(x + w, y + d, z), iso(x, y + d, z))} fill={left} />
      <polygon points={points(iso(x + w, y, t), iso(x + w, y + d, t), iso(x + w, y + d, z), iso(x + w, y, z))} fill={right} />
      <polygon points={points(iso(x, y, t), iso(x + w, y, t), iso(x + w, y + d, t), iso(x, y + d, t))} fill={top} />
    </g>
  );
}

function Card({ x, y, accent }) {
  const line = (x1, x2, ly) => {
    const [ax, ay] = iso(x + x1, y + ly, 6);
    const [bx, by] = iso(x + x2, y + ly, 6);
    return { x1: ax, y1: ay, x2: bx, y2: by };
  };
  return (
    <g>
      <Box x={x} y={y} w={72} d={32} h={6} top="#FFFFFF" left="#C3D2F5" right="#AFC2EE" />
      <g strokeLinecap="round" strokeWidth="4">
        <line {...line(9, 26, 10)} stroke={accent} />
        <line {...line(9, 58, 21)} stroke="#C9D5EF" />
      </g>
    </g>
  );
}

function Person({ x, y, name, tag, shirt, sleeve, skin, hair, longHair, reach = 1 }) {
  const [px, py] = iso(x, y);
  const tagW = name.length * 7.4 + 20;
  return (
    <g transform={`translate(${px} ${py})`}>
      <ellipse cx="0" cy="0" rx="17" ry="8" fill="#1B2A6B" opacity="0.18" />
      <g strokeLinecap="round" fill="none">
        <path d="M-5 -32 L-6 -3" stroke="#1E2559" strokeWidth="8.5" />
        <path d="M5 -32 L6 0" stroke="#2A3270" strokeWidth="8.5" />
      </g>
      {longHair && <path d="M-11 -78 Q-15 -58 -10 -53 L9 -53 Q14 -60 11 -78 Z" fill={hair} />}
      <path d="M-11 -56 Q-12 -65 0 -65 Q12 -65 11 -56 L10 -29 Q0 -25 -10 -29 Z" fill={shirt} />
      <rect x="-3.5" y="-70" width="7" height="8" rx="3" fill={skin} />
      <circle cx="0" cy="-78" r="10.5" fill={skin} />
      <path d="M-11.5 -76 Q-13 -91 0 -91 Q13 -91 11.5 -77 Q6 -84 -2 -83 Q-8 -83 -11.5 -76 Z" fill={hair} />
      {/* Arm reaches toward the work */}
      <g fill="none" strokeLinecap="round" transform={`scale(${reach} 1)`}>
        <path d="M7 -57 Q14 -46 23 -40" stroke={sleeve} strokeWidth="7" />
        <path d="M23 -40 L27 -37" stroke={skin} strokeWidth="6" />
      </g>
      <g transform="translate(0 -108)">
        <path d="M-5 9 L0 15 L5 9 Z" fill={tag} />
        <rect x={-tagW / 2} y="-11" width={tagW} height="21" rx="10.5" fill={tag} />
        <text y="4" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#101A4D">{name}</text>
      </g>
    </g>
  );
}

// Dashed arc between two teammates, starting and ending at their name tags
function Link({ from, to, lift, color }) {
  const [ax, ay] = iso(...from, 122);
  const [bx, by] = iso(...to, 122);
  return (
    <path
      d={`M${ax} ${ay} Q${(ax + bx) / 2} ${Math.min(ay, by) - lift} ${bx} ${by}`}
      fill="none"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeDasharray="1 8"
    />
  );
}

export default function CollabScene({ className, linkColor = "#FFFFFF" }) {
  const [tickX, tickY] = iso(284, 146, 34);
  return (
    <svg
      viewBox="0 0 520 392"
      className={className}
      role="img"
      aria-label="Three teammates moving tasks together on one shared board"
    >
      <Link from={[30, 184]} to={[290, 32]} lift={112} color={linkColor} />

      <Box x={-12} y={-12} w={BOARD.w + 24} d={BOARD.d + 24} z={-26} h={10} top="#5B8CFF" left="#2C55CC" right="#2448B3" />
      <Box x={0} y={0} w={BOARD.w} d={BOARD.d} z={-14} h={14} top="#F7FAFF" left="#B9CAF3" right="#A3B8EA" />

      {COLUMNS.map((c) => {
        const [tx, ty] = iso(c.x + 8, 31);
        return (
          <g key={c.title}>
            <polygon
              points={points(iso(c.x, 12), iso(c.x + COLUMN_W, 12), iso(c.x + COLUMN_W, 204), iso(c.x, 204))}
              fill={c.tint}
            />
            <text transform={`matrix(0.866 0.5 -0.866 0.5 ${tx} ${ty})`} fontSize="15" fontWeight="700" fill="#24336F">
              {c.title}
            </text>
          </g>
        );
      })}

      <Card x={20} y={42} accent="#FF7A93" />
      <Card x={20} y={84} accent="#FFB52E" />
      <Card x={114} y={42} accent="#3B82FF" />
      <Card x={208} y={84} accent="#22B96A" />

      <Person x={290} y={32} name="Kabir" tag="#FFC44D" shirt="#FFB52E" sleeve="#F29F0C" skin="#C98A5E" hair="#231A2E" reach={-1} />

      <Card x={20} y={126} accent="#3B82FF" />
      <Person x={30} y={184} name="Zoya" tag="#FF9DB0" shirt="#FF7A93" sleeve="#EC5C79" skin="#F0BE98" hair="#3A2230" longHair />

      {/* You move a task into Done */}
      <g className="scene-move">
        <Card x={208} y={132} accent="#22B96A" />
        <Person x={192} y={150} name="You" tag="#BFD6FF" shirt="#3B82FF" sleeve="#1F5FE0" skin="#DDA47A" hair="#1D1B33" />
      </g>

      <g transform={`translate(${tickX} ${tickY})`}>
        <g className="scene-tick">
          <circle r="15" fill="#22B96A" />
          <path d="M-6.5 0.5 L-2 5 L7 -5" fill="none" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
}
