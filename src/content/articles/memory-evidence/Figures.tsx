"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { FigureFrame } from "@/components/charts/FigureFrame";
import styles from "./figures.module.css";

/**
 * 이 파일의 날짜·수치·명칭은 모두 body.ts 본문과 출처 표에 있는 것이다.
 * 본문에 없는 값은 지어내지 않고 '본문에 없음'으로 적었다.
 * 본문 수치에서 계산한 값(100-70, 80÷3)은 화면에 '계산'이라고 밝혔다.
 * 출처 표의 실제/가상 구분은 Kind 꼬리표로 그대로 옮겼다.
 */

type SourceKind = "실제" | "가상";

/** 실제/가상 꼬리표. 번호는 기사 끝 출처 표로 이어진다. */
function Kind({ kind, refs, label }: { kind: SourceKind; refs?: number[]; label?: string }) {
  return (
    <span className={kind === "실제" ? styles.real : styles.fict}>
      {label ?? (kind === "실제" ? "실제" : "2040 가상")}
      {refs?.length ? (
        <>
          {" · 출처 "}
          {refs.map((n) => (
            <a key={n} href={`#src-${n}`} aria-label={`출처 ${n}`}>
              [{n}]
            </a>
          ))}
        </>
      ) : null}
    </span>
  );
}

/** 좌우 화살표로 옮겨 다니는 탭 줄 */
function Tabs({
  idBase,
  label,
  cur,
  onChange,
  className,
  children,
}: {
  idBase: string;
  label: string;
  cur: number;
  onChange: (i: number) => void;
  className: string;
  children: ReactNode[];
}) {
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = children.length;
  const move = (to: number) => {
    const i = (to + n) % n;
    onChange(i);
    tabs.current[i]?.focus();
  };
  return (
    <div
      className={className}
      role="tablist"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          move(cur + 1);
          e.preventDefault();
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          move(cur - 1);
          e.preventDefault();
        }
      }}
    >
      {children.map((child, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          id={`${idBase}-tab-${i}`}
          ref={(el) => {
            tabs.current[i] = el;
          }}
          aria-selected={i === cur}
          aria-controls={`${idBase}-panel`}
          tabIndex={i === cur ? 0 : -1}
          onClick={() => onChange(i)}
        >
          {child}
        </button>
      ))}
    </div>
  );
}

/* ───────── 인터랙티브 1: 사건 타임라인 ───────── */

interface Step {
  date: string;
  short: string;
  title: string;
  text: string;
  refs: number[];
  /** 가상 사건에 적용된 실제 법 조문 */
  real?: { text: string; refs: number[] };
  hot?: boolean;
}

const STEPS: Step[] = [
  {
    date: "2031년",
    short: "유언공정증서",
    title: "지주회사 지분 70%를 장남에게 넘기는 유언공정증서",
    text: "2031년 공증받은 유언공정증서는 지주회사 지분 70%를 장남 B씨에게 넘기는 내용이었다. 막내딸 D씨는 한 주도 받지 못했다. 회장이 숨진 뒤 B씨가 이 공정증서를 내밀었다.",
    refs: [2],
  },
  {
    date: "2036년부터",
    short: "회상 보조 AI",
    title: "가벼운 인지 저하로 '회상 보조 AI'를 쓰기 시작",
    text: "회장은 2036년부터 가벼운 인지 저하로 대화형 '회상 보조 AI'를 써 왔다. 뒷날 B씨 측 변호인단은 간병하던 D씨가 이 AI를 통해 새 유언장에 관한 기억을 심었을 수 있다고 주장했다. 재판부는 대화 기록에 유언 관련 내용이 없다며 받아들이지 않았다.",
    refs: [13, 1],
  },
  {
    date: "2038년",
    short: "특례법 시행",
    title: "「사망자 신경정보 판독에 관한 특례법」 시행",
    text: "본인이 생전에 동의했다면 법원 허가를 받아 사망자의 뇌를 판독할 수 있게 한 법이다. 사망자의 판독만 다룬다.",
    refs: [4],
  },
  {
    date: "2039년 11월",
    short: "자필 유언장",
    title: "새 유언장을 직접 썼다",
    text: "D씨는 아버지가 이때 새 유언장을 직접 썼다고 주장했다. 회장이 이달 만년필 잉크를 새로 산 영수증이 남아 있다. 판독된 기억에는 '세 자녀에게 지분을 똑같이 나누고 20%는 직원 장학재단에 남긴다'는 문장과, 다 쓴 유언장을 서재 금고에 넣는 장면이 담겼다. 유언장은 어디에서도 나오지 않았다.",
    refs: [2, 1, 5],
  },
  {
    date: "2039년 12월",
    short: "판독 동의 등록",
    title: "'사후 기억 판독' 동의를 범위를 정해 등록",
    text: "회장은 새 유언장을 쓴 다음 달 국가신경정보관리원에 '사후 기억 판독' 동의를 등록하면서, 판독 범위를 '유언과 재산에 관한 기억'으로 제한했다.",
    refs: [3],
  },
  {
    date: "2040년 2월",
    short: "사망, 금고 열림",
    title: "회장이 숨진 날 새벽 2시 10분, 금고가 열렸다",
    text: "C 회장은 서울 자택에서 뇌졸중으로 쓰러져 숨졌다. 금고 출입 기록에는 회장이 숨진 날 새벽 2시 10분 B씨의 지문으로 금고가 열린 흔적이 남았다. 등록 정보에 따라 보존팀이 출동해 6시간 안에 뇌를 보존했다.",
    refs: [2, 6, 3],
  },
  {
    date: "2040년 11월 20일",
    short: "가정법원 심판",
    title: "사망자의 뇌 기억, 법원 증거로 첫 채택",
    text: "서울가정법원 가사합의부는 상속재산분할 심판에서 판독 기억을 근거로 사라진 2039년 자필 유언장의 내용을 인정했다. 유언장을 불태운 장남 B씨는 상속결격자로 판단했고, 2039년 유언장과 어긋나는 2031년 공정증서의 내용은 철회된 것으로 봤다. 재판부는 기억 자체를 유언으로 본 것은 아니라고 설명했다.",
    refs: [1],
    real: {
      text: "유언서를 파기·은닉한 사람의 상속결격(민법 제1004조 제5호)과 어긋나는 앞선 유언의 철회(제1109조)는 실제 민법 조문이다.",
      refs: [9, 10],
    },
    hot: true,
  },
  {
    date: "2040년",
    short: "항고·기소",
    title: "장남 측 즉시 항고, 검찰은 문서손괴 혐의로 기소",
    text: "B씨 측은 즉시 항고했다. 변호인단은 '20%'처럼 신뢰도가 0.58에 그친 숫자 구간을 문제 삼고, 기억이 조작됐을 가능성도 제기했다. 검찰도 같은 판독 기억과 금고 기록을 증거로 B씨를 문서손괴 혐의로 기소했다. 사망자의 기억이 형사 재판에도 범죄의 증거로 제출된 것이다. 기소한 날짜는 본문에 나오지 않는다.",
    refs: [13, 6],
  },
  {
    date: "결정 뒤 한 달",
    short: "동의 등록 4배",
    title: "판독 동의 등록 4배, 거부 등록도 2.5배",
    text: "국가신경정보관리원에 따르면 결정 뒤 한 달 동안 '사후 기억 판독' 동의 등록은 직전 한 달의 4배로 늘었고, 신규 등록자의 절반 이상이 70대 이상이었다. 같은 기간 판독 거부 등록도 2.5배 늘었다.",
    refs: [3],
  },
];

export function CaseTimeline() {
  const [cur, setCur] = useState(0);
  const id = useId();
  const step = STEPS[cur];
  return (
    <div className={styles.root}>
      <Tabs idBase={id} label="사건 단계 고르기" cur={cur} onChange={setCur} className={styles.rail}>
        {STEPS.map((s) => (
          <span key={s.date} className={s.hot ? styles.hotStep : undefined}>
            <b>{s.date}</b>
            <small>{s.short}</small>
          </span>
        ))}
      </Tabs>

      <div className={styles.panel} role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${cur}`}>
        <div className={styles.panelHead}>
          <span className={styles.count}>
            {cur + 1} / {STEPS.length}
          </span>
          <b>{step.date}</b>
        </div>
        <h3>{step.title}</h3>
        <p>{step.text}</p>
        <div className={styles.kinds}>
          <Kind kind="가상" refs={step.refs} />
        </div>
        {step.real ? (
          <p className={styles.realNote}>
            <Kind kind="실제" refs={step.real.refs} label="실제 법 조문" /> {step.real.text}
          </p>
        ) : null}
        <div className={styles.nav}>
          <button type="button" onClick={() => setCur(cur - 1)} disabled={cur === 0}>
            이전
          </button>
          <button type="button" onClick={() => setCur(cur + 1)} disabled={cur === STEPS.length - 1}>
            다음
          </button>
        </div>
      </div>
      <div className={styles.src}>
        A그룹과 C 회장·유족, 국가신경정보관리원, 「사망자 신경정보 판독에 관한 특례법」, 서울가정법원 심판은 모두 2040년 지면을 위해 설정한
        가상의 인물·기관·법률·사건입니다. 날짜와 내용은 본문과 출처 표 [1]~[6], [13]에서 옮겼고, 간격은 실제 기간에 비례하지 않습니다.
      </div>
    </div>
  );
}

/* ───────── 인터랙티브 2: 기억과 물증 맞춰 보기 ───────── */

interface Scene {
  key: string;
  label: string;
  text: string;
  /** 본문에 값이 나온 구간만 적는다 */
  conf?: number;
}

const SCENES: Scene[] = [
  {
    key: "pen",
    label: "서재 책상에서 만년필로 유언장을 쓰는 장면",
    text: "판독은 서재 책상에서 만년필로 유언장을 쓰는 장면을 약 3분 분량으로 재구성했다. 재판부는 기억 속 잉크 같은 감각 정보가 물증과 맞는다고 봤다.",
  },
  {
    key: "seal",
    label: "날짜와 주소, 이름을 적고 도장을 찍는 손",
    text: "자필 유언에 필요한 과정이 판독 기억에 모두 담겨 있었다. 재판부는 기억 속 도장 같은 감각 정보도 물증과 맞는다고 봤는데, 도장과 맞춰 본 물증이 무엇인지는 본문에 나오지 않는다.",
  },
  {
    key: "text",
    label: "'세 자녀에게 지분을 똑같이 나누고 20%는 직원 장학재단에 남긴다'는 문장",
    text: "B씨 측 변호인단은 '20%'처럼 신뢰도가 0.58에 그친 숫자 구간을 문제 삼는다. 판독 AI가 흐릿한 신경 신호를 그럴듯한 문장으로 메웠을 수 있다는 것이다. 재판부는 기억 판독을 '사라진 유언장의 존재와 내용을 증명하는 자료'로 받아들였다. 본문은 이 문장을 특정 물증과 따로 잇지 않았다.",
    conf: 0.58,
  },
  {
    key: "safe",
    label: "다 쓴 유언장을 서재 금고에 넣는 장면",
    text: "수사기관은 기억이 가리킨 금고를 확인했다. 금고는 비어 있었다.",
  },
];

interface Evidence {
  key: string;
  group: "물증" | "법의 잣대" | "기억 조작 주장을 가린 자료";
  label: string;
  sub: string;
  text: string;
  kind: SourceKind;
  refs: number[];
  /** 실제 연구·판례 등 덧붙일 설명 */
  real?: { text: string; refs: number[] };
  /** 짝이 되는 장면과 그 이유. whole 은 특정 장면이 아니라 기억 전체에 걸린 자료 */
  links: Record<string, string>;
  whole?: boolean;
}

const WHOLE = Object.fromEntries(SCENES.map((s) => [s.key, ""]));

const EVIDENCE: Evidence[] = [
  {
    key: "safelog",
    group: "물증",
    label: "금고 출입 기록",
    sub: "숨진 날 새벽 2시 10분, B씨의 지문",
    text: "금고는 비어 있었지만, 출입 기록에는 회장이 숨진 날 새벽 2시 10분 B씨의 지문으로 금고가 열린 흔적이 남아 있었다. B씨는 금고를 연 사실은 인정했지만 유언장은 보지 못했다고 주장했다.",
    kind: "가상",
    refs: [6],
    links: { safe: "기억이 가리킨 바로 그 금고가 회장이 숨진 날 새벽 B씨의 지문으로 열렸다." },
  },
  {
    key: "ash",
    group: "물증",
    label: "벽난로 재 속 종이 잔해",
    sub: "회장이 쓰던 만년필 잉크와 같은 성분",
    text: "서재 벽난로의 재에서는 회장이 쓰던 만년필 잉크와 성분이 같은 종이 잔해가 나왔다. 재판부는 B씨가 유언장을 불태웠다고 봤다.",
    kind: "가상",
    refs: [6, 1],
    links: { pen: "회장이 쓰던 만년필 잉크와 성분이 같은 종이 잔해가 재에서 나왔다. 재판부는 잔해 감식이 판독 내용과 맞아떨어졌다고 봤다." },
  },
  {
    key: "receipt",
    group: "물증",
    label: "만년필 잉크 영수증",
    sub: "2039년 11월에 새로 샀다",
    text: "회장이 2039년 11월 만년필 잉크를 새로 산 영수증이다. 재판부는 금고 기록, 잔해 감식과 함께 이 영수증이 판독 내용과 맞아떨어졌다고 봤다.",
    kind: "가상",
    refs: [1],
    links: { pen: "유언장을 쓴 2039년 11월에 회장이 만년필 잉크를 새로 샀다." },
  },
  {
    key: "form",
    group: "법의 잣대",
    label: "자필 유언의 방식",
    sub: "민법 제1066조",
    text: "자필 유언은 전문과 연월일, 주소, 성명을 직접 쓰고 도장을 찍어야 한다.",
    kind: "실제",
    refs: [8],
    real: {
      text: "대법원은 1996년 유언증서가 성립한 뒤 멸실되거나 분실됐다는 이유만으로 유언이 효력을 잃지는 않으며, 이해관계인이 그 내용을 증명해 유효를 주장할 수 있다고 판시했다.",
      refs: [7],
    },
    links: { seal: "판독 기억에는 이 과정이 모두 담겨 있었다(2040 가상, 출처 [1])." },
  },
  {
    key: "ailog",
    group: "기억 조작 주장을 가린 자료",
    label: "회상 보조 AI 대화 기록",
    sub: "유언 관련 내용 없음",
    text: "변호인단은 간병하던 D씨가 회상 보조 AI를 통해 새 유언장에 관한 기억을 심었을 수 있다고 주장했다. 재판부는 대화 기록에 유언 관련 내용이 없다며 이 주장을 받아들이지 않았다.",
    kind: "가상",
    refs: [13, 1],
    real: {
      text: "변호인단이 근거로 든 2024년 미국 MIT 미디어랩 연구에서는 생성형 AI 챗봇과 대화한 참가자에게 대조군보다 3배 넘게 많은 거짓 기억이 곧바로 생겼다.",
      refs: [15],
    },
    links: WHOLE,
    whole: true,
  },
  {
    key: "cog",
    group: "기억 조작 주장을 가린 자료",
    label: "인지 검사 결과",
    sub: "유언 당시 정상 범위",
    text: "회장은 2036년부터 가벼운 인지 저하로 회상 보조 AI를 써 왔지만, 유언 당시 인지 검사 결과는 정상 범위였다.",
    kind: "가상",
    refs: [13, 1],
    links: WHOLE,
    whole: true,
  },
];

const GROUPS = ["물증", "법의 잣대", "기억 조작 주장을 가린 자료"] as const;
const CONF_MIN = 0.58;
const CONF_MAX = 0.91;

type Pick = { side: "scene" | "evidence"; key: string };

export function MemoryMatch() {
  const [pick, setPick] = useState<Pick>({ side: "scene", key: "pen" });
  const scene = pick.side === "scene" ? SCENES.find((s) => s.key === pick.key) : undefined;
  const evidence = pick.side === "evidence" ? EVIDENCE.find((e) => e.key === pick.key) : undefined;

  /** 지금 고른 것과 짝인지: 'direct' 본문이 직접 이은 짝, 'whole' 기억 전체에 걸린 자료 */
  const sceneState = (s: Scene) => {
    if (!evidence) return undefined;
    if (!(s.key in evidence.links)) return undefined;
    return evidence.whole ? "whole" : "direct";
  };
  const evidenceState = (e: Evidence) => {
    if (!scene) return undefined;
    if (!(scene.key in e.links)) return undefined;
    return e.whole ? "whole" : "direct";
  };
  const badge = (state: string | undefined) =>
    state === "direct" ? <em className={styles.hit}>맞음</em> : state === "whole" ? <em className={styles.all}>기억 전체</em> : null;

  const matched = scene ? EVIDENCE.filter((e) => scene.key in e.links && !e.whole) : [];
  const overall = scene ? EVIDENCE.filter((e) => e.whole) : [];
  const confHot = scene?.conf !== undefined;

  return (
    <div className={`${styles.root} ${styles.match}`}>
      <div className={styles.scenes}>
        <h3>
          판독된 기억의 장면 <Kind kind="가상" refs={[5]} />
        </h3>
        {SCENES.map((s, i) => {
          const state = sceneState(s);
          return (
            <button
              key={s.key}
              type="button"
              className={[styles.item, state ? styles[state] : "", evidence && !state ? styles.dim : ""].join(" ")}
              aria-pressed={pick.side === "scene" && pick.key === s.key}
              onClick={() => setPick({ side: "scene", key: s.key })}
            >
              <span className={styles.no}>장면 {i + 1}</span>
              <span className={styles.itemLabel}>{s.label}</span>
              {badge(state)}
            </button>
          );
        })}
      </div>

      <div className={styles.evid}>
        {GROUPS.map((g) => (
          <div key={g}>
            <h3>{g}</h3>
            {EVIDENCE.filter((e) => e.group === g).map((e) => {
              const state = evidenceState(e);
              return (
                <button
                  key={e.key}
                  type="button"
                  className={[
                    styles.item,
                    e.kind === "실제" ? styles.itemReal : "",
                    state ? styles[state] : "",
                    scene && !state ? styles.dim : "",
                  ].join(" ")}
                  aria-pressed={pick.side === "evidence" && pick.key === e.key}
                  onClick={() => setPick({ side: "evidence", key: e.key })}
                >
                  <span className={styles.no}>{e.kind === "실제" ? "실제" : "가상"}</span>
                  <span className={styles.itemLabel}>
                    {e.label}
                    <small>{e.sub}</small>
                  </span>
                  {badge(state)}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className={styles.explain} role="status">
        {scene ? (
          <>
            <div className={styles.who}>고른 장면</div>
            <h4>{scene.label}</h4>
            <p>{scene.text}</p>
            {matched.length ? (
              <ul>
                {matched.map((e) => (
                  <li key={e.key}>
                    <b>{e.label}</b> {e.links[scene.key]} <Kind kind={e.kind} refs={e.refs} />
                  </li>
                ))}
              </ul>
            ) : null}
            <p className={styles.minor}>
              기억 전체에 걸린 자료: {overall.map((e) => `${e.label}(${e.sub})`).join(", ")}. 눌러 보면 재판부의 판단이 나온다.
            </p>
          </>
        ) : evidence ? (
          <>
            <div className={styles.who}>고른 자료 · {evidence.group}</div>
            <h4>
              {evidence.label} <small>{evidence.sub}</small>
            </h4>
            <p>
              {evidence.text} <Kind kind={evidence.kind} refs={evidence.refs} />
            </p>
            {evidence.real ? (
              <p>
                {evidence.real.text} <Kind kind="실제" refs={evidence.real.refs} />
              </p>
            ) : null}
            {evidence.whole ? (
              <p className={styles.minor}>특정 장면이 아니라 판독된 기억 전체가 믿을 만한지를 가리는 자료다.</p>
            ) : (
              <ul>
                {SCENES.filter((s) => s.key in evidence.links).map((s) => (
                  <li key={s.key}>
                    <b>{s.label}</b> {evidence.links[s.key]}
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : null}

        <div className={styles.conf}>
          <div className={styles.confHead}>
            판독 기관이 제시한 구간별 신뢰도 <Kind kind="가상" refs={[5, 13]} />
          </div>
          <div
            className={styles.confBar}
            role="img"
            aria-label={`구간별 신뢰도 범위 ${CONF_MIN}에서 ${CONF_MAX}. '20%' 숫자 구간은 ${CONF_MIN}.`}
          >
            <span className={styles.confRange} style={{ left: `${CONF_MIN * 100}%`, width: `${(CONF_MAX - CONF_MIN) * 100}%` }} />
            <span className={`${styles.confMark} ${confHot ? styles.confMarkHot : ""}`} style={{ left: `${CONF_MIN * 100}%` }} />
          </div>
          <div className={styles.confAxis} aria-hidden="true">
            <span style={{ left: 0 }}>0</span>
            <span style={{ left: `${CONF_MIN * 100}%` }}>{CONF_MIN}</span>
            <span style={{ left: `${CONF_MAX * 100}%` }}>{CONF_MAX}</span>
            <span style={{ left: "100%" }}>1</span>
          </div>
          <p className={styles.minor}>
            {confHot
              ? "이 문장 속 '20%' 같은 숫자 구간의 신뢰도가 범위의 맨 아래인 0.58이었다. 변호인단이 문제 삼는 대목이다."
              : "본문에 나온 것은 0.58~0.91이라는 범위와, '20%' 같은 숫자 구간이 0.58이었다는 사실뿐이다. 다른 장면의 값은 본문에 없어 범위로만 표시했다."}
          </p>
        </div>
      </div>

      <div className={`${styles.src} ${styles.matchSrc}`}>
        장면과 물증의 짝은 본문이 직접 이어 놓은 것만 &lsquo;맞음&rsquo;으로 표시했습니다. 판독 기억, 수사·감정 기록, 심판 내용은 2040년 지면을 위한
        가상 설정(출처 [1], [5], [6], [13])이고, 민법 제1066조·대법원 1996년 판례·MIT 미디어랩 2024년 연구는 실제 자료(출처 [7], [8], [15])입니다.
      </div>
    </div>
  );
}

/* ───────── 인터랙티브 3: 유산이 어떻게 달라졌나 ───────── */

type Tone = "eldest" | "brother" | "daughter" | "fund" | "unknown" | "proxy";

interface Seg {
  name: string;
  /** 막대 폭(%) */
  pct: number;
  value: string;
  tone: Tone;
  tip: string;
}

interface Row {
  who: string;
  share: string;
  note: string;
  kind?: SourceKind;
  refs?: number[];
  /** 가상 사건에 적용된 실제 법 조문이 따로 있을 때 */
  rule?: number[];
  off?: boolean;
}

interface View {
  tab: string;
  when: string;
  title: string;
  segs: Seg[];
  rows: Row[];
  foot: string;
}

/** 80%를 세 자녀가 똑같이 나눈 몫. 본문에는 '똑같이'라고만 나온다. */
const THIRD = (100 - 20) / 3;
const THIRD_LABEL = `약 ${THIRD.toFixed(1)}%`;

const VIEWS: View[] = [
  {
    tab: "공정증서",
    when: "2031년",
    title: "2031년 유언공정증서: 장남에게 70%, 막내딸은 한 주도 없었다",
    segs: [
      {
        name: "장남 B씨",
        pct: 70,
        value: "70%",
        tone: "eldest",
        tip: "2031년 공증받은 유언공정증서는 지주회사 지분 70%를 장남 B씨에게 넘기는 내용이었다. (가상 설정, 출처 2)",
      },
      {
        name: "나머지",
        pct: 30,
        value: "본문에 없음",
        tone: "unknown",
        tip: "나머지 30%(100에서 70을 뺀 계산값)를 누가 받는지는 본문에 나오지 않는다. 막내딸 D씨가 한 주도 받지 못했다는 것만 나온다.",
      },
    ],
    rows: [
      { who: "장남 B씨(56)", share: "70%", note: "지주회사 지분 70%를 넘겨받는 내용", kind: "가상", refs: [2] },
      { who: "D씨의 또 다른 오빠", share: "본문에 없음", note: "이 공정증서에서 받는 몫은 본문에 나오지 않는다" },
      { who: "막내딸 D씨(51)", share: "0", note: "한 주도 받지 못했다. 9년 동안 아버지를 간병해 왔다", kind: "가상", refs: [2] },
      { who: "직원 장학재단", share: "본문에 없음", note: "이 공정증서에 재단 몫이 있었는지는 본문에 나오지 않는다" },
    ],
    foot: "빗금은 본문에 나오지 않아 알 수 없는 부분이다. '30%'는 100에서 70을 뺀 계산값이다.",
  },
  {
    tab: "자필 유언장",
    when: "2039년",
    title: "2039년 자필 유언장: 세 자녀에게 똑같이, 20%는 직원 장학재단에",
    segs: [
      {
        name: "장남 B씨",
        pct: THIRD,
        value: THIRD_LABEL,
        tone: "eldest",
        tip: `판독된 문장은 '세 자녀에게 지분을 똑같이 나누고 20%는 직원 장학재단에 남긴다'였다. ${THIRD_LABEL}는 남은 80%를 셋으로 나눈 계산값이다. (가상 설정, 출처 5)`,
      },
      {
        name: "또 다른 오빠",
        pct: THIRD,
        value: THIRD_LABEL,
        tone: "brother",
        tip: `세 자녀가 똑같이 나눈다. ${THIRD_LABEL}는 남은 80%를 셋으로 나눈 계산값이다. (가상 설정, 출처 5)`,
      },
      {
        name: "막내딸 D씨",
        pct: THIRD,
        value: THIRD_LABEL,
        tone: "daughter",
        tip: `2031년 공정증서에서 한 주도 받지 못했던 D씨가 두 오빠와 같은 몫을 받는다. ${THIRD_LABEL}는 남은 80%를 셋으로 나눈 계산값이다. (가상 설정, 출처 1·5)`,
      },
      {
        name: "장학재단",
        pct: 20,
        value: "20%",
        tone: "fund",
        tip: "20%는 직원 장학재단에 남긴다. 변호인단은 이 '20%' 숫자 구간의 판독 신뢰도가 0.58에 그쳤다고 문제 삼는다. (가상 설정, 출처 5·13)",
      },
    ],
    rows: [
      { who: "장남 B씨(56)", share: THIRD_LABEL, note: "세 자녀가 똑같이(계산값)", kind: "가상", refs: [5] },
      { who: "D씨의 또 다른 오빠", share: THIRD_LABEL, note: "세 자녀가 똑같이(계산값)", kind: "가상", refs: [5] },
      { who: "막내딸 D씨(51)", share: THIRD_LABEL, note: "세 자녀가 똑같이(계산값)", kind: "가상", refs: [5] },
      { who: "직원 장학재단", share: "20%", note: "판독된 문장에 나온 숫자. 신뢰도 0.58", kind: "가상", refs: [5, 13] },
    ],
    foot: `자녀 한 사람 몫 ${THIRD_LABEL}는 (100 − 20) ÷ 3 으로 계산한 값이다. 본문에는 '똑같이'라고만 나온다. 이 유언장은 불타 사라졌고, 내용은 판독 기억으로 복원됐다.`,
  },
  {
    tab: "심판 결과",
    when: "2040년",
    title: "2040년 심판: 장남은 결격, 손자녀는 상속에 남았다",
    segs: [
      {
        name: "장남 자리",
        pct: THIRD,
        value: "두 자녀 대습상속",
        tone: "proxy",
        tip: "재판부는 B씨가 유언장을 불태웠다고 보고 상속결격자로 판단했다. 결격자의 자녀는 대습상속으로 아버지 자리를 대신할 수 있어, B씨의 두 자녀는 상속에서 빠지지 않는다. 두 자녀가 받는 비율은 본문에 나오지 않는다. (심판은 가상 설정·출처 1, 결격·대습상속 규정은 실제·출처 9)",
      },
      {
        name: "또 다른 오빠",
        pct: THIRD,
        value: THIRD_LABEL,
        tone: "brother",
        tip: `재판부는 2039년 유언장의 내용을 인정했다. ${THIRD_LABEL}는 그 유언장대로 80%를 셋으로 나눈 계산값이다. (가상 설정, 출처 1)`,
      },
      {
        name: "막내딸 D씨",
        pct: THIRD,
        value: THIRD_LABEL,
        tone: "daughter",
        tip: `D씨는 이번 결정으로 두 오빠와 같은 몫을 받게 됐다. ${THIRD_LABEL}는 2039년 유언장대로 80%를 셋으로 나눈 계산값이다. (가상 설정, 출처 1)`,
      },
      {
        name: "장학재단",
        pct: 20,
        value: "20%",
        tone: "fund",
        tip: "재판부는 유산을 세 자녀와 직원 장학재단에 나누라는 2039년 유언장의 내용을 인정했다. (가상 설정, 출처 1)",
      },
    ],
    rows: [
      {
        who: "장남 B씨(56)",
        share: "상속결격",
        note: "유언장을 불태웠다고 판단됐다. 유언서를 파기·은닉한 사람은 상속인이 될 수 없고 유증도 받을 수 없다(민법 제1004조 제5호, 제1064조)",
        kind: "가상",
        refs: [1],
        rule: [9],
        off: true,
      },
      {
        who: "B씨의 두 자녀",
        share: "대습상속",
        note: "결격자의 자녀는 아버지 자리를 대신할 수 있다. 받는 비율은 본문에 나오지 않는다",
        kind: "가상",
        refs: [1],
        rule: [9],
      },
      { who: "D씨의 또 다른 오빠", share: THIRD_LABEL, note: "2039년 유언장대로(계산값)", kind: "가상", refs: [1] },
      { who: "막내딸 D씨(51)", share: THIRD_LABEL, note: "두 오빠와 같은 몫을 받게 됐다(계산값)", kind: "가상", refs: [1] },
      { who: "직원 장학재단", share: "20%", note: "2039년 유언장대로", kind: "가상", refs: [1] },
    ],
    foot: "재판부는 2039년 유언장과 어긋나는 2031년 공정증서의 내용은 철회된 것으로 봤다(민법 제1109조, 실제·출처 10). 심판이 정한 구체적 비율은 본문에 없어, 막대는 2039년 유언장의 계산값을 그대로 두고 장남 자리만 빗금으로 표시했다. B씨 측은 즉시 항고했다.",
  },
];

const FILL: Record<Tone, { fill: string; text: string }> = {
  eldest: { fill: "var(--deep)", text: "var(--bg)" },
  brother: { fill: "var(--mute)", text: "var(--ink)" },
  daughter: { fill: "var(--teal)", text: "var(--on-teal)" },
  fund: { fill: "var(--wash)", text: "var(--deep)" },
  unknown: { fill: "url(#me-hatch)", text: "var(--ink)" },
  proxy: { fill: "url(#me-hatch-deep)", text: "var(--ink)" },
};

export function EstateCompare() {
  const [cur, setCur] = useState(0);
  const id = useId();
  const view = VIEWS[cur];
  return (
    <div className={styles.root}>
      <Tabs idBase={id} label="비교할 시점 고르기" cur={cur} onChange={setCur} className={styles.switch}>
        {VIEWS.map((v) => (
          <span key={v.tab}>
            <small>{v.when}</small>
            <b>{v.tab}</b>
          </span>
        ))}
      </Tabs>

      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${cur}`}>
        <FigureFrame
          key={cur}
          caption={view.title}
          sub="지주회사 지분을 100으로 본 막대. 조각을 누르면 근거가 나온다."
          height={104}
          ariaLabel={`${view.title}. ${view.segs.map((s) => `${s.name} ${s.value}`).join(", ")}`}
          render={({ width: W }) => {
            const small = W < 520;
            const fs = small ? 11 : 14;
            const y = 26;
            const h = 62;
            let x = 0;
            return (
              <>
                <defs>
                  <pattern id="me-hatch" width={8} height={8} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <rect width={8} height={8} fill="var(--card)" />
                    <line x1={0} y1={0} x2={0} y2={8} stroke="var(--mute)" strokeWidth={3} />
                  </pattern>
                  <pattern id="me-hatch-deep" width={8} height={8} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <rect width={8} height={8} fill="var(--bg)" />
                    <line x1={0} y1={0} x2={0} y2={8} stroke="var(--deep)" strokeOpacity={0.35} strokeWidth={3} />
                  </pattern>
                </defs>
                {view.segs.map((s) => {
                  const w = (W * s.pct) / 100;
                  const sx = x;
                  x += w;
                  const c = FILL[s.tone];
                  // 좁은 조각에서는 값 글자를 두 줄로 나눈다.
                  const words = small && s.value.length > 6 ? s.value.split(" ") : [s.value];
                  return (
                    <g key={s.name}>
                      <text x={sx + 2} y={y - 8} fontSize={fs} fontWeight={700} fill="var(--ink)">
                        {s.name}
                      </text>
                      <rect
                        data-tip={s.tip}
                        x={sx + 1}
                        y={y}
                        width={Math.max(2, w - 2)}
                        height={h}
                        rx={3}
                        fill={c.fill}
                        stroke={s.tone === "fund" || s.tone === "proxy" ? "var(--deep)" : s.tone === "unknown" ? "var(--mute)" : "none"}
                        strokeDasharray={s.tone === "proxy" || s.tone === "unknown" ? "5 4" : undefined}
                        strokeWidth={1.5}
                      />
                      {words.map((word, i) => (
                        <text
                          key={i}
                          x={sx + w / 2}
                          y={y + h / 2 + 5 + (i - (words.length - 1) / 2) * (fs + 4)}
                          textAnchor="middle"
                          fontSize={small ? 12 : 15}
                          fontWeight={700}
                          fill={c.text}
                        >
                          {word}
                        </text>
                      ))}
                    </g>
                  );
                })}
              </>
            );
          }}
        />

        <table className={styles.rows}>
          <caption className={styles.srOnly}>{view.title}</caption>
          <thead>
            <tr>
              <th scope="col">받는 쪽</th>
              <th scope="col">몫</th>
              <th scope="col">본문 내용</th>
            </tr>
          </thead>
          <tbody>
            {view.rows.map((r) => (
              <tr key={r.who}>
                <th scope="row">{r.who}</th>
                <td className={r.off ? styles.off : undefined}>{r.share}</td>
                <td>
                  {r.note} {r.kind ? <Kind kind={r.kind} refs={r.refs} /> : null}{" "}
                  {r.rule ? <Kind kind="실제" refs={r.rule} label="실제 법 조문" /> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={styles.foot}>{view.foot}</p>
      </div>

      <div className={styles.src}>
        A그룹 창업주 C 회장의 유언과 서울가정법원 심판은 2040년 지면을 위한 가상 설정입니다(출처 [1], [2], [5]). 상속결격·대습상속·유언 철회
        규정은 실제 민법 조문입니다(출처 [9], [10]). &lsquo;본문에 없음&rsquo;은 기사 원고에 나오지 않아 채우지 않은 값이고, 26.7%와 30%는 본문
        수치에서 계산한 값입니다.
      </div>
    </div>
  );
}
