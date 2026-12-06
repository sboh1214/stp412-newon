/**
 * 사진이 없는 기사에 쓰는 표지 그래픽. 직접 만든 추상 그래픽으로,
 * '뉴 호라이즌 블루'의 수평선·궤도 모티프를 기사마다 조금씩 다르게 그린다.
 */
function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function CoverArt({ seed, muted = false }: { seed: string; muted?: boolean }) {
  const h = hash(seed);
  const r = (n: number, mod: number) => ((h >>> n) % mod) / mod;
  const horizon = 96 + r(3, 40) * 40;
  const cx = 60 + r(7, 200) * 200;
  const cy = horizon - 10 - r(11, 50) * 50;
  const rad = 22 + r(13, 30) * 30;
  const tilt = -18 + r(17, 36) * 36;
  const dark = (h & 1) === 1 && !muted;
  const bg = muted ? "var(--card)" : dark ? "var(--deep)" : "var(--wash)";
  const fg = muted ? "var(--mute)" : "var(--teal)";
  const line = muted ? "var(--mute)" : dark ? "#8fdde2" : "var(--deep)";
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ display: "block", width: "100%", height: "100%" }}>
      <rect width="320" height="180" fill={bg} />
      <circle cx={cx} cy={cy} r={rad} fill={fg} opacity={dark ? 0.9 : 0.75} />
      <g transform={`rotate(${tilt} ${cx} ${cy})`} fill="none" stroke={line} strokeWidth="1.2" opacity="0.55">
        <ellipse cx={cx} cy={cy} rx={rad * 2.1} ry={rad * 0.62} />
        <ellipse cx={cx} cy={cy} rx={rad * 3.1} ry={rad * 0.95} strokeDasharray="3 5" />
      </g>
      <rect y={horizon} width="320" height={180 - horizon} fill={fg} opacity={dark ? 0.28 : 0.35} />
      <line x1="0" x2="320" y1={horizon} y2={horizon} stroke={line} strokeWidth="1.5" />
      {[0, 1, 2].map((i) => (
        <line
          key={i}
          x1={20 + i * 40 + r(19 + i, 60) * 60}
          x2={120 + i * 50 + r(23 + i, 80) * 80}
          y1={horizon + 16 + i * 16}
          y2={horizon + 16 + i * 16}
          stroke={line}
          strokeWidth="1"
          opacity="0.4"
        />
      ))}
    </svg>
  );
}
