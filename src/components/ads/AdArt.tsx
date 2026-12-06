import type { AdId } from "./creatives";

/**
 * 광고 그림. 모두 직접 그린 SVG이며 사진·외부 이미지를 쓰지 않는다.
 * 장식용이므로 보조 기술에는 숨긴다(aria-hidden). 색은 지면 토큰만 쓴다.
 */
export function AdArt({ id }: { id: AdId }) {
  return (
    <svg viewBox="0 0 240 150" width="240" height="150" aria-hidden="true" focusable="false">
      {id === "exam" ? <ExamArt /> : null}
      {id === "letter" ? <LetterArt /> : null}
      {id === "assistant" ? <AssistantArt /> : null}
      {id === "saju" ? <SajuArt /> : null}
    </svg>
  );
}

/** 입시 학원: 위에서 본 합숙 과제의 원탁. 여섯 자리 가운데 하나가 '나', 머리 위에는 질문. */
function ExamArt() {
  const cx = 104;
  const cy = 84;
  const seats = [0, 1, 2, 3, 4, 5].map((i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return { x: r1(cx + 50 * Math.cos(a)), y: r1(cy + 50 * Math.sin(a)), me: i === 1 };
  });
  return (
    <g>
      <circle cx={cx} cy={cy} r={31} fill="var(--bg)" stroke="var(--deep)" strokeWidth={1.5} />
      {/* 탁자 위의 과제 종이 */}
      <g stroke="var(--mute)" strokeWidth={1.5} strokeLinecap="round">
        <line x1={90} x2={118} y1={76} y2={76} />
        <line x1={90} x2={112} y1={84} y2={84} />
        <line x1={90} x2={116} y1={92} y2={92} />
      </g>
      {seats.map((s, i) => (
        <circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={10}
          fill={s.me ? "var(--teal)" : "var(--bg)"}
          stroke="var(--deep)"
          strokeWidth={1.5}
        />
      ))}
      {/* 질문 말풍선 */}
      <path
        d="M176 14h40a6 6 0 0 1 6 6v26a6 6 0 0 1 -6 6h-26l-12 11 2 -11h-4a6 6 0 0 1 -6 -6v-26a6 6 0 0 1 6 -6z"
        fill="var(--deep)"
      />
      <text x={196} y={43} textAnchor="middle" fontSize={26} fontWeight={800} fill="var(--bg)">
        ?
      </text>
      {/* 2박 3일 */}
      <g fill="var(--deep)">
        <circle cx={186} cy={112} r={4} />
        <circle cx={202} cy={112} r={4} />
        <circle cx={218} cy={112} r={4} fill="var(--teal)" />
      </g>
      <line x1={186} x2={218} y1={112} y2={112} stroke="var(--deep)" strokeWidth={1.5} />
    </g>
  );
}

/** 편지: 손으로 쓴 편지지. 한 군데는 줄을 긋고 고쳐 썼다. 봉투에는 밀랍 봉인. */
function LetterArt() {
  return (
    <g>
      {/* 봉투 */}
      <g transform="rotate(7 176 92)">
        <rect x={128} y={62} width={96} height={62} rx={2} fill="var(--bg)" stroke="var(--mute)" strokeWidth={1.5} />
        <path d="M128 64l48 34 48 -34" fill="none" stroke="var(--mute)" strokeWidth={1.5} />
        <circle cx={176} cy={100} r={9} fill="var(--warn)" />
        <circle cx={176} cy={100} r={5} fill="none" stroke="var(--bg)" strokeWidth={1.2} opacity={0.7} />
      </g>
      {/* 편지지 */}
      <g transform="rotate(-4 84 76)">
        <rect x={22} y={14} width={122} height={124} rx={2} fill="var(--bg)" stroke="var(--mute)" strokeWidth={1.5} />
        <g fill="none" stroke="var(--ink)" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          <path d={scribble(34, 36, [4, 2])} />
          <path d={scribble(34, 56, [3, 5, 4])} />
          <path d={scribble(34, 74, [5, 2, 3])} />
          <path d={scribble(34, 92, [2, 4])} />
          <path d={scribble(34, 110, [4, 3, 3])} />
        </g>
        {/* 고쳐 쓴 자국 */}
        <line x1={89} x2={113} y1={90} y2={93} stroke="var(--warn)" strokeWidth={1.5} strokeLinecap="round" />
        <path
          d={scribble(92, 84, [3])}
          fill="none"
          stroke="var(--warn)"
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* 서명 */}
        <path
          d="M96 128c6 -9 9 -9 8 -2s6 -8 10 -6 -2 7 4 5 8 -4 14 -3"
          fill="none"
          stroke="var(--ink)"
          strokeWidth={1.5}
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

/** 흘려 쓴 글씨 모양의 선. words 는 낱말별 획 수. 같은 입력이면 늘 같은 모양이 나온다. */
function scribble(x: number, y: number, words: number[]): string {
  let d = "";
  let cx = x;
  let k = 0;
  for (const n of words) {
    d += `M${r1(cx)} ${y}`;
    for (let i = 0; i < n; i++) {
      const up = r1(4 + 3 * Math.abs(Math.sin((k + 1) * 1.7 + y)));
      d += `q2 ${-up} 3.5 0t3.5 0`;
      cx += 7;
      k++;
    }
    cx += 7;
  }
  return d;
}

/** AI 비서: 위에는 궤도와 위성, 아래에는 집 안의 '지상 보관함'. 둘을 잇는 선은 가운데가 끊겨 있다. */
function AssistantArt() {
  return (
    <g>
      {/* 궤도 */}
      <path d="M-10 62C60 6 180 6 250 62" fill="none" stroke="var(--teal)" strokeWidth={1.5} strokeDasharray="3 5" />
      {/* 위성 */}
      <g transform="rotate(-14 150 26)">
        <rect x={143} y={20} width={14} height={12} rx={2} fill="var(--bg)" />
        <rect x={124} y={22} width={16} height={8} fill="var(--teal)" />
        <rect x={160} y={22} width={16} height={8} fill="var(--teal)" />
      </g>
      {/* 끊긴 연결 */}
      <g stroke="var(--teal)" strokeWidth={1.5} strokeLinecap="round">
        <line x1={143} x2={134} y1={40} y2={58} />
        <line x1={127} x2={120} y1={72} y2={86} strokeDasharray="1 5" opacity={0.6} />
      </g>
      {/* 땅 */}
      <line x1={0} x2={240} y1={132} y2={132} stroke="var(--teal)" strokeWidth={1.5} />
      {/* 집 */}
      <path d="M72 132v-30l40 -24 40 24v30z" fill="var(--deep)" stroke="var(--bg)" strokeWidth={1.8} strokeLinejoin="round" />
      {/* 지상 보관함 */}
      <rect x={97} y={104} width={30} height={20} rx={2} fill="var(--teal)" />
      <g fill="var(--on-teal)">
        <circle cx={104} cy={114} r={1.8} />
        <rect x={110} y={113} width={11} height={2} rx={1} />
      </g>
      {/* 먼 별 */}
      <g fill="var(--bg)" opacity={0.6}>
        <circle cx={28} cy={22} r={1.2} />
        <circle cx={62} cy={44} r={1} />
        <circle cx={208} cy={30} r={1.2} />
        <circle cx={222} cy={78} r={1} />
        <circle cx={38} cy={86} r={1} />
      </g>
    </g>
  );
}

/** AI 사주: 연·월·일·시 네 기둥, 여덟 글자. 새해(신유년)의 연주만 채워 두었다. */
function SajuArt() {
  const size = 30;
  const gap = 8;
  const x0 = 48;
  const y0 = 46;
  /* 전통 표기대로 오른쪽부터 연·월·일·시 */
  const cols = ["시", "일", "월", "연"];
  return (
    <g>
      {cols.map((label, c) => {
        const x = x0 + c * (size + gap);
        const year = c === 3;
        return (
          <g key={label}>
            <text x={x + size / 2} y={y0 - 9} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--mute)">
              {label}
            </text>
            {[0, 1].map((row) => {
              const y = y0 + row * (size + gap);
              return (
                <g key={row}>
                  <rect
                    x={x}
                    y={y}
                    width={size}
                    height={size}
                    rx={3}
                    fill={year ? "var(--amber)" : "none"}
                    stroke={year ? "var(--amber)" : "var(--soft)"}
                    strokeWidth={1.5}
                  />
                  {year ? (
                    <text x={x + size / 2} y={y + 22} textAnchor="middle" fontSize={19} fontWeight={700} fill="var(--bg)">
                      {row === 0 ? "辛" : "酉"}
                    </text>
                  ) : (
                    <circle cx={x + size / 2} cy={y + size / 2} r={2} fill="var(--soft)" />
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
      {/* 초승달과 별 */}
      <path d="M28 20a12 12 0 1 0 12 16a10 10 0 0 1 -12 -16z" fill="var(--amber)" />
      <g fill="var(--bg)" opacity={0.7}>
        <circle cx={214} cy={24} r={1.4} />
        <circle cx={226} cy={64} r={1} />
        <circle cx={20} cy={84} r={1} />
        <circle cx={30} cy={128} r={1.3} />
        <circle cx={218} cy={122} r={1} />
      </g>
    </g>
  );
}

function r1(n: number): number {
  return Math.round(n * 10) / 10;
}
