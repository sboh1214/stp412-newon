import type { ReactNode } from "react";
import type { Size } from "@/lib/useElementSize";

/**
 * 스크롤리/FigureFrame 의 render(size) 안에서 쓰는 SVG 차트 부품.
 * 색은 CSS 변수(var(--teal) 등)를 그대로 쓴다. 강조는 청록 한 가지, 나머지는 회색.
 */

export interface BarRow {
  label: string;
  value: number;
  /** 강조 막대 (청록) */
  hot?: boolean;
  tip?: string;
}

/** 가로 막대 그래프 */
export function HBars({ size, rows, max, unit = "" }: { size: Size; rows: BarRow[]; max: number; unit?: string }) {
  const { width: W, height: H } = size;
  const lw = Math.min(170, W * 0.36);
  const bh = Math.min(34, H / (rows.length * 2.1));
  const gap = (H - rows.length * bh) / (rows.length + 1);
  return (
    <>
      {rows.map((r, i) => {
        const y = gap + i * (bh + gap);
        const w = Math.max(2, ((W - lw - 74) * r.value) / max);
        return (
          <g key={i}>
            <text x={0} y={y + bh / 2 + 5} fontSize={W < 420 ? 12 : 14} fill="var(--ink)">
              {r.label}
            </text>
            <rect data-tip={r.tip} x={lw} y={y} width={w} height={bh} rx={2} fill={r.hot ? "var(--teal)" : "var(--mute)"}>
              <animate attributeName="width" from="0" to={w} dur=".6s" />
            </rect>
            <text x={lw + w + 8} y={y + bh / 2 + 5} fontSize={15} fontWeight={r.hot ? 700 : 400} fill="var(--ink)">
              {r.value}
              {unit}
            </text>
          </g>
        );
      })}
    </>
  );
}

export interface TimeEvent {
  date: string;
  label: string;
  hot?: boolean;
  tip: string;
}

/** 세로 타임라인. 간격은 실제 기간에 비례하지 않는다. */
export function VTimeline({ size, events }: { size: Size; events: TimeEvent[] }) {
  const { width: W, height: H } = size;
  const gap = (H - 30) / Math.max(1, events.length - 1);
  const dx = W < 420 ? 96 : 120;
  const fs = W < 420 ? 12 : 14;
  return (
    <>
      <line x1={20} x2={20} y1={15} y2={H - 15} stroke="var(--line)" strokeWidth={2} />
      {events.map((e, i) => {
        const y = 15 + i * gap;
        // 누르는 영역(강조 테두리)이 첫·마지막 항목에서 그림 밖으로 나가 제목이나 설명 글자를 덮지 않게 자른다.
        const top = Math.max(1, y - gap / 2 + 2);
        const bottom = Math.min(H - 1, y + gap / 2 - 2);
        return (
          <g key={i}>
            <rect
              data-tip={`${e.date} · ${e.tip}`}
              x={8}
              y={top}
              width={W - 16}
              height={Math.max(4, bottom - top)}
              rx={4}
              fill="var(--bg)"
              fillOpacity={0}
            />
            <circle cx={20} cy={y} r={e.hot ? 9 : 6} fill={e.hot ? "var(--teal)" : "var(--mute)"} pointerEvents="none" />
            <text x={42} y={y + 5} fontSize={fs} fontWeight={700} fill="var(--ink)">
              {e.date}
            </text>
            <text
              x={42 + dx}
              y={y + 5}
              fontSize={fs}
              fontWeight={e.hot ? 700 : 400}
              fill={e.hot ? "var(--deep)" : "var(--soft)"}
            >
              {e.label}
            </text>
          </g>
        );
      })}
    </>
  );
}

export interface ChainNode {
  label: string;
  tip: string;
  hot?: boolean;
}

/** 화살표 머리 정의. 같은 <svg> 안에서 markerEnd="url(#nw-arrow)" 로 쓴다. */
export function ArrowDef() {
  return (
    <defs>
      <marker id="nw-arrow" viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto">
        <path d="M0 0L10 5L0 10z" fill="var(--soft)" />
      </marker>
    </defs>
  );
}

/** 긴 라벨을 상자 폭에 맞춰 여러 줄 <text> 로 나눈다 (띄어쓰기 기준). */
export function WrapText({
  cx,
  cy,
  text,
  width,
  fill = "var(--ink)",
  fontSize = 14,
  fontWeight = 600,
}: {
  cx: number;
  cy: number;
  text: string;
  width: number;
  fill?: string;
  fontSize?: number;
  fontWeight?: number;
}) {
  const per = Math.max(4, Math.floor(width / fontSize));
  const lines: string[] = [];
  let cur = "";
  for (const word of text.split(" ")) {
    if (`${cur} ${word}`.trim().length > per && cur) {
      lines.push(cur);
      cur = word;
    } else {
      cur = `${cur} ${word}`.trim();
    }
  }
  lines.push(cur);
  return (
    <>
      {lines.map((l, i) => (
        <text
          key={i}
          x={cx}
          y={cy + 5 + (i - (lines.length - 1) / 2) * (fontSize + 3)}
          textAnchor="middle"
          fontSize={fontSize}
          fontWeight={fontWeight}
          fill={fill}
        >
          {l}
        </text>
      ))}
    </>
  );
}

/** 상자를 화살표로 이은 흐름도. 넓으면 가로, 좁으면 세로로 놓는다. */
export function Chain({ size, nodes, footer }: { size: Size; nodes: ChainNode[]; footer?: string }) {
  const { width: W, height: H } = size;
  const n = nodes.length;
  const vertical = W < 520;
  const out: ReactNode[] = [<ArrowDef key="def" />];
  if (!vertical) {
    const bw = Math.min(170, (W - 24 * (n - 1)) / n);
    const bh = 64;
    const y = H / 2 - bh / 2;
    const gap = n > 1 ? (W - bw * n) / (n - 1) : 0;
    nodes.forEach((b, i) => {
      const x = i * (bw + gap);
      out.push(
        <g key={i}>
          <rect
            data-tip={b.tip}
            x={x}
            y={y}
            width={bw}
            height={bh}
            rx={6}
            fill={b.hot ? "var(--teal)" : "var(--bg)"}
            stroke={b.hot ? "var(--teal)" : "var(--soft)"}
            strokeWidth={1.5}
          />
          <WrapText cx={x + bw / 2} cy={y + bh / 2} text={b.label} width={bw - 16} fill={b.hot ? "var(--on-teal)" : "var(--ink)"} />
          {i < n - 1 ? (
            <line
              x1={x + bw + 3}
              y1={H / 2}
              x2={x + bw + gap - 4}
              y2={H / 2}
              stroke="var(--soft)"
              strokeWidth={1.5}
              markerEnd="url(#nw-arrow)"
            />
          ) : null}
        </g>,
      );
    });
  } else {
    const bw = Math.min(260, W * 0.8);
    const bh = 46;
    // 아래 설명글(footer)이 있으면 그 높이만큼 비워 마지막 상자와 겹치지 않게 한다.
    const gap = ((footer ? H - 22 : H) - bh * n) / n;
    const x = W / 2 - bw / 2;
    nodes.forEach((b, i) => {
      const y = gap / 2 + i * (bh + gap);
      out.push(
        <g key={i}>
          <rect
            data-tip={b.tip}
            x={x}
            y={y}
            width={bw}
            height={bh}
            rx={6}
            fill={b.hot ? "var(--teal)" : "var(--bg)"}
            stroke={b.hot ? "var(--teal)" : "var(--soft)"}
            strokeWidth={1.5}
          />
          <WrapText cx={W / 2} cy={y + bh / 2} text={b.label} width={bw - 16} fill={b.hot ? "var(--on-teal)" : "var(--ink)"} />
          {i < n - 1 ? (
            <line
              x1={W / 2}
              y1={y + bh + 2}
              x2={W / 2}
              y2={y + bh + gap - 4}
              stroke="var(--soft)"
              strokeWidth={1.5}
              markerEnd="url(#nw-arrow)"
            />
          ) : null}
        </g>,
      );
    });
  }
  if (footer) {
    out.push(
      <text key="footer" x={W / 2} y={H - 6} textAnchor="middle" fontSize={13} fill="var(--soft)">
        {footer}
      </text>,
    );
  }
  return <>{out}</>;
}
