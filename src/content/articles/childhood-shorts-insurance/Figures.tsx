"use client";

import { useState } from "react";
import styles from "./figures.module.css";

/*
 * 이 파일의 그림 세 개는 모두 2040년 지면을 위한 가상 설정이다.
 * 본문(body.ts)과 같은 수치를 쓴다: 2025년 봄 게시, 27초 영상, 표준 보험료 월 4만 2,000원,
 * ‘정서불안 고위험’ 30% 할증(5만 4,600원).
 */

/** 42000 → "4만 2,000원" */
function won(n: number) {
  const man = Math.floor(n / 10000);
  const rest = n % 10000;
  if (man === 0) return `${rest.toLocaleString("ko-KR")}원`;
  return rest === 0 ? `${man}만 원` : `${man}만 ${rest.toLocaleString("ko-KR")}원`;
}

/* ───────── 1. 영상 한 편이 지나온 길 ───────── */

interface JourneyStep {
  title: string;
  when: string;
  /** 연도 띠에서 칠할 범위 */
  from: number;
  to: number;
  /** 시점이나 경위가 확인되지 않은 단계 */
  unknown?: boolean;
  actor: string;
  text: string;
  /** 당사자 이씨가 알았는지, 동의했는지 */
  consent: string;
  tag: string;
  tone: "warn" | "mid" | "ok";
}

const JOURNEY: JourneyStep[] = [
  {
    title: "게시",
    when: "2025년 봄",
    from: 2025,
    to: 2025,
    actor: "어머니 박씨",
    text: "세 살이던 이씨가 마트 바닥에 누워 우는 27초짜리 영상을 어머니가 자신의 계정에 공개로 올렸다.",
    consent: "이씨는 세 살이었다.",
    tag: "모름",
    tone: "warn",
  },
  {
    title: "사본",
    when: "게시 이후",
    from: 2025,
    to: 2040,
    actor: "육아 영상 모음 계정",
    text: "다른 계정이 영상을 퍼 갔다. 원본을 지워도 남는 사본이 생겼다. 원본도 어머니가 쓰지 않는 계정에 공개 상태로 15년 동안 남아 있었다.",
    consent: "어머니도 계정을 잊고 지냈다.",
    tag: "모름",
    tone: "warn",
  },
  {
    title: "수집",
    when: "2025~2040년 사이",
    from: 2025,
    to: 2040,
    unknown: true,
    actor: "보험사 또는 외부 데이터 업체",
    text: "보험사가 영상을 확보했다. 직접 수집했는지 외부 데이터 업체에서 넘겨받았는지는 확인되지 않았다. 금융감독원이 조사하고 있는 대목이다.",
    consent: "누가 언제 가져갔는지 지금도 모른다.",
    tag: "모름",
    tone: "warn",
  },
  {
    title: "가입 신청",
    when: "2040년 11월",
    from: 2040,
    to: 2040,
    actor: "이씨(18)",
    text: "이씨가 자신의 이름으로 건강보험 상품에 가입을 신청했다. 보험사는 가입 과정에서 동의한 범위 안의 활용이라고 하고, 이씨는 약관에 어린 시절 영상을 본다는 말이 없었다고 한다.",
    consent: "동의가 어디까지였는지가 쟁점이다.",
    tag: "다툼 있음",
    tone: "mid",
  },
  {
    title: "AI 분석",
    when: "2040년 11월 · 몇 분",
    from: 2040,
    to: 2040,
    actor: "보험사 심사 AI",
    text: "AI가 15년 전 영상을 ‘울음·분노 행동’으로 판독했다. 초등학생 때의 심야 게임 접속 기록 같은 디지털 활동 기록도 함께 분석했다.",
    consent: "무엇을 분석하는지 듣지 못했다.",
    tag: "모름",
    tone: "warn",
  },
  {
    title: "보험료",
    when: "2040년 11월",
    from: 2040,
    to: 2040,
    actor: "보험사",
    text: "정신건강 위험도는 ‘정서불안 고위험’. 월 4만 2,000원인 표준 보험료에 30%가 붙어 5만 4,600원이 책정됐다.",
    consent: "이유는 듣지 못했다.",
    tag: "결과만 통보",
    tone: "mid",
  },
  {
    title: "설명·조사",
    when: "2040년 12월",
    from: 2040,
    to: 2040,
    actor: "이씨, 금융감독원",
    text: "이씨가 설명을 요구해 심사 근거 목록을 받았고, 이를 온라인에 공개했다. 금융감독원이 개인정보 수집 경위와 AI 심사 기준의 적절성을 조사하고 있다.",
    consent: "영상이 올라온 지 15년 만에 처음 알았다.",
    tag: "알게 됨",
    tone: "ok",
  },
];

const YEARS = Array.from({ length: 16 }, (_, i) => 2025 + i);

export function VideoJourney() {
  const [i, setI] = useState(0);
  const step = JOURNEY[i];
  const last = JOURNEY.length - 1;

  return (
    <div className={styles.journey}>
      <ol className={styles.steps} aria-label="영상이 지나온 일곱 단계">
        {JOURNEY.map((s, k) => (
          <li key={s.title}>
            <button
              type="button"
              className={styles.stepBtn}
              aria-current={k === i ? "step" : undefined}
              data-done={k < i ? "" : undefined}
              onClick={() => setI(k)}
            >
              <span className={styles.stepNo}>{k + 1}</span>
              <span>{s.title}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className={styles.years} aria-hidden="true">
        <div className={styles.yearCells}>
          {YEARS.map((y) => {
            const inRange = y >= step.from && y <= step.to;
            return <i key={y} className={inRange ? (step.unknown ? styles.cellUnknown : styles.cellOn) : undefined} />;
          })}
        </div>
        <div className={styles.yearLabels}>
          <span>2025 · 세 살</span>
          <span>2040 · 열여덟 살</span>
        </div>
      </div>

      <div className={styles.panel} role="status">
        <div className={styles.when}>
          <b>
            {i + 1}/{JOURNEY.length}
          </b>
          <span>{step.when}</span>
          {step.unknown ? <em className={styles.tagWarn}>확인 안 됨</em> : null}
        </div>
        <h3 className={styles.panelTitle}>{step.title}</h3>
        <p className={styles.panelText}>{step.text}</p>
        <dl className={styles.facts}>
          <div>
            <dt>누가</dt>
            <dd>{step.actor}</dd>
          </div>
          <div>
            <dt>당사자는 알았나</dt>
            <dd>
              <em className={step.tone === "ok" ? styles.tagOk : step.tone === "mid" ? styles.tagMid : styles.tagWarn}>{step.tag}</em>
              {step.consent}
            </dd>
          </div>
        </dl>
      </div>

      <div className={styles.nav}>
        <button type="button" className={styles.navBtn} onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}>
          이전
        </button>
        <button type="button" className={styles.navBtn} onClick={() => setI(i === last ? 0 : i + 1)}>
          {i === last ? "처음으로" : "다음"}
        </button>
      </div>

      <p className={styles.src}>
        가상 설정 · 본문의 사례를 단계별로 정리. 띠의 한 칸은 1년이며, 빗금은 시점이 확인되지 않았다는 뜻이다.
      </p>
    </div>
  );
}

/* ───────── 2. AI 심사 체험 (설명용 가상 모형) ───────── */

interface RecordCard {
  key: string;
  year: number;
  age: string;
  /** parent = 부모가 올린 영상, self = 본인이 남긴 기록 */
  by: "parent" | "self";
  title: string;
  /** AI가 붙인 판독 이름 */
  reading: string;
  weight: number;
  note?: string;
}

const BASE_SCORE = 20;
const WATCH_CUT = 40;
const BASE_PREMIUM = 42000;

const RECORDS: RecordCard[] = [
  { key: "mart", year: 2025, age: "세 살", by: "parent", title: "마트 바닥에 누워 우는 27초 영상", reading: "울음·분노 행동", weight: 18 },
  { key: "birthday", year: 2027, age: "다섯 살", by: "parent", title: "생일잔치에서 동생과 다투다 우는 영상", reading: "분노 행동", weight: 9 },
  {
    key: "recital",
    year: 2028,
    age: "여섯 살",
    by: "parent",
    title: "유치원 발표회에서 웃으며 노래하는 영상",
    reading: "해당 없음",
    weight: 0,
    note: "밝은 모습은 점수를 낮추지 않는다",
  },
  { key: "game", year: 2031, age: "아홉 살", by: "self", title: "새벽 1~2시 게임 접속 기록", reading: "수면 불규칙", weight: 7 },
  { key: "lyrics", year: 2035, age: "열세 살", by: "self", title: "우울한 노랫말을 옮겨 적은 공개 게시글", reading: "부정 정서 표현", weight: 6 },
];

type Grade = "standard" | "watch" | "high";

const GRADES: Record<Grade, { name: string; surcharge: number }> = {
  standard: { name: "표준", surcharge: 0 },
  watch: { name: "주의", surcharge: 15 },
  high: { name: "정서불안 고위험", surcharge: 30 },
};

function gradeOf(score: number, cut: number): Grade {
  if (score >= cut) return "high";
  if (score >= WATCH_CUT) return "watch";
  return "standard";
}

const ALL_ON = Object.fromEntries(RECORDS.map((r) => [r.key, true]));

export function UnderwritingSim() {
  const [on, setOn] = useState<Record<string, boolean>>(ALL_ON);
  const [cut, setCut] = useState(60);

  const used = RECORDS.filter((r) => on[r.key]);
  const score = BASE_SCORE + used.reduce((a, r) => a + r.weight, 0);
  const grade = gradeOf(score, cut);
  const { name, surcharge } = GRADES[grade];
  const premium = Math.round((BASE_PREMIUM * (100 + surcharge)) / 100);
  const extraYear = (premium - BASE_PREMIUM) * 12;

  // 지금 등급을 가르고 있는 기록 한 건(가장 무거운 것)을 찾는다.
  const pivot =
    grade === "standard"
      ? undefined
      : [...used].sort((a, b) => b.weight - a.weight).find((r) => r.weight > 0 && gradeOf(score - r.weight, cut) !== grade);

  let insight: string;
  if (grade === "high") {
    insight = pivot
      ? `‘${pivot.title}’ 한 건만 빼도 ‘${GRADES[gradeOf(score - pivot.weight, cut)].name}’로 내려간다.`
      : "기록 한 건을 빼는 것으로는 고위험에서 벗어나지 못한다.";
    if (score === cut) insight = `기준선에 딱 걸렸다. ${insight}`;
  } else if (grade === "watch") {
    insight = `고위험 기준선까지 ${cut - score}점 남았다. ${pivot ? `‘${pivot.title}’ 한 건을 빼면 ‘표준’이 된다.` : ""}`;
  } else {
    insight = "할증이 없다. 같은 사람인데, 어떤 기록을 넣느냐에 따라 결과가 달라졌다.";
  }

  const preset = (pick: (r: RecordCard) => boolean) => setOn(Object.fromEntries(RECORDS.map((r) => [r.key, pick(r)])));

  return (
    <div className={styles.sim}>
      <div>
        <div className={styles.presets} role="group" aria-label="한 번에 고르기">
          <button type="button" className={styles.chipBtn} onClick={() => preset(() => true)}>
            전부 반영
          </button>
          <button type="button" className={styles.chipBtn} onClick={() => preset((r) => r.by === "self")}>
            부모가 올린 영상 제외
          </button>
          <button type="button" className={styles.chipBtn} onClick={() => preset(() => false)}>
            어린 시절 기록 전부 제외
          </button>
        </div>

        <ul className={styles.records}>
          {RECORDS.map((r) => {
            const checked = on[r.key];
            return (
              <li key={r.key}>
                <button
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  className={styles.record}
                  onClick={() => setOn({ ...on, [r.key]: !checked })}
                >
                  <span className={styles.recMeta}>
                    <b>
                      {r.year}년 · {r.age}
                    </b>
                    <em className={r.by === "parent" ? styles.tagParent : styles.tagSelf}>{r.by === "parent" ? "부모가 올림" : "본인 기록"}</em>
                  </span>
                  <span className={styles.recTitle}>{r.title}</span>
                  <span className={styles.recRead}>
                    AI 판독: {r.reading}
                    {r.note ? ` · ${r.note}` : ""}
                  </span>
                  <span className={styles.recSide}>
                    <span className={styles.recWeight}>{r.weight > 0 ? `+${r.weight}` : "0"}점</span>
                    <span className={styles.toggle} aria-hidden="true">
                      <i />
                    </span>
                    <span className={styles.recState}>{checked ? "반영" : "제외"}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <label className={styles.cut}>
          <span>
            ‘고위험’ 기준선 <output>{cut}점</output>
          </span>
          <input
            type="range"
            min={50}
            max={70}
            step={1}
            value={cut}
            onChange={(e) => setCut(Number(e.target.value))}
            aria-label="‘고위험’ 기준선"
            aria-valuetext={`${cut}점`}
          />
          <small>기준선을 어디에 둘지는 보험사가 정한다. 1점만 올려도 결과가 달라지는지 확인해 보자.</small>
        </label>
      </div>

      <div className={styles.result} role="status">
        <div className={styles.resultHead}>가상 심사 결과</div>
        <div className={styles.scoreRow}>
          <strong className={styles.score}>
            {score}
            <small>점</small>
          </strong>
          <span className={`${styles.grade} ${styles[grade]}`}>{name}</span>
        </div>

        <div className={styles.gauge} aria-hidden="true">
          <div className={styles.zones}>
            <i className={styles.zStandard} style={{ width: `${WATCH_CUT}%` }} />
            <i className={styles.zWatch} style={{ width: `${cut - WATCH_CUT}%` }} />
            <i className={styles.zHigh} style={{ width: `${100 - cut}%` }} />
          </div>
          <b className={styles.needle} style={{ left: `${score}%` }} />
          <div className={styles.gaugeLabels}>
            <span style={{ left: 0 }}>0</span>
            <span style={{ left: `${WATCH_CUT}%` }}>{WATCH_CUT}</span>
            <span style={{ left: `${cut}%` }}>{cut}</span>
            <span style={{ left: "100%" }}>100</span>
          </div>
        </div>

        <dl className={styles.kpis}>
          <div>
            <dt>월 보험료</dt>
            <dd>{won(premium)}</dd>
          </div>
          <div>
            <dt>할증</dt>
            <dd className={surcharge ? styles.bad : undefined}>{surcharge ? `+${surcharge}%` : "없음"}</dd>
          </div>
          <div>
            <dt>1년 추가 부담</dt>
            <dd className={surcharge ? styles.bad : undefined}>{extraYear ? won(extraYear) : "0원"}</dd>
          </div>
        </dl>

        <p className={styles.formula}>
          기본 {BASE_SCORE}점
          {used
            .filter((r) => r.weight > 0)
            .map((r) => ` + ${r.weight}`)
            .join("")}{" "}
          = <b>{score}점</b> · 표준 보험료 {won(BASE_PREMIUM)}
        </p>
        <p className={styles.insight}>{insight}</p>
        <p className={styles.src}>
          가상 설정 · NEW:ON이 만든 설명용 모형. 기록과 가중치, 기준선(40점부터 주의·할증 15%, 기준선부터 고위험·할증 30%)은
          임의로 정한 값이며 실제 보험사의 심사 방식이 아니다.
        </p>
      </div>
    </div>
  );
}

/* ───────── 3. ‘지워 주세요’: 누가 무엇을 지울 수 있나 ───────── */

type Who = "parent" | "minor" | "adult";
type Regime = "now" | "reform";
type Status = "yes" | "cond" | "no";

const WHO: { key: Who; label: string; subject: string }[] = [
  { key: "parent", label: "올린 부모", subject: "영상을 올린 부모가" },
  { key: "minor", label: "미성년 자녀", subject: "영상에 찍힌 자녀가 미성년일 때" },
  { key: "adult", label: "성인이 된 자녀", subject: "영상에 찍힌 자녀가 성인이 된 뒤" },
];

const REGIME: { key: Regime; label: string }[] = [
  { key: "now", label: "지금" },
  { key: "reform", label: "삭제권 강화 요구안" },
];

const TARGETS = [
  { name: "원본 영상", desc: "부모 계정에 올라 있는 영상" },
  { name: "퍼 간 사본", desc: "다른 계정이 다시 올린 영상" },
  { name: "수집된 사본", desc: "데이터 업체·보험사가 가져가 보관하는 영상" },
  { name: "분석 결과", desc: "영상에서 뽑아낸 행동 판독과 위험 점수" },
];

const STATUS_LABEL: Record<Status, string> = { yes: "바로 가능", cond: "조건부", no: "어렵다" };

const ERASURE: Record<Regime, Record<Who, [Status, string][]>> = {
  now: {
    parent: [
      ["yes", "올린 사람이라 바로 지울 수 있다. 다만 오래 쓰지 않은 계정이면 접속부터 되찾아야 한다."],
      ["cond", "남의 게시물이라 플랫폼에 신고하고 판단을 기다려야 한다."],
      ["no", "누가 가져갔는지 알 길이 없다."],
      ["no", "영상이 분석에 쓰였는지조차 알 수 없다."],
    ],
    minor: [
      ["cond", "스스로 요구할 수 없고 부모를 거쳐야 한다. 그런데 올린 사람이 바로 그 부모다."],
      ["cond", "부모가 대신 신고해 줘야 한다."],
      ["no", "누가 가져갔는지 알 길이 없다."],
      ["no", "영상이 분석에 쓰였는지조차 알 수 없다."],
    ],
    adult: [
      ["cond", "부모가 지워 주지 않으면 사생활 침해를 입증해 플랫폼에 요구해야 한다."],
      ["cond", "삭제의 효력이 원본에 그쳐, 사본은 하나씩 찾아 따로 요구해야 한다."],
      ["no", "어느 업체가 갖고 있는지 알아야 요구할 수 있다. 이씨도 심사 설명서를 받고서야 알았다."],
      ["no", "요구할 근거가 뚜렷하지 않고, 지워졌는지 확인할 방법도 없다."],
    ],
  },
  reform: {
    parent: [
      ["yes", "지금과 같다. 올린 사람은 바로 지울 수 있다."],
      ["yes", "원본을 지우면 삭제의 효력이 사본까지 미친다."],
      ["yes", "삭제의 효력이 업체가 보관하는 사본까지 미친다."],
      ["yes", "영상으로 만든 판독과 점수도 함께 지워야 한다."],
    ],
    minor: [
      ["cond", "요구안도 ‘성인이 된 당사자’의 권리다. 미성년일 때는 여전히 부모를 거쳐야 한다."],
      ["cond", "부모가 원본을 지워 주면 사본까지 지워진다."],
      ["cond", "부모가 원본을 지워 주면 업체 보관분도 지워야 한다."],
      ["cond", "부모가 원본을 지워 주면 분석 결과도 지워야 한다."],
    ],
    adult: [
      ["yes", "부모 등 타인이 올린 어린 시절 기록을 이유를 대지 않고 지울 수 있다."],
      ["yes", "삭제의 효력이 사본까지 미친다."],
      ["yes", "삭제의 효력이 업체가 보관하는 사본까지 미친다."],
      ["yes", "영상으로 만든 판독과 점수도 함께 지워야 한다."],
    ],
  },
};

export function ErasureCompare() {
  const [who, setWho] = useState<Who>("adult");
  const [regime, setRegime] = useState<Regime>("now");
  const rows = ERASURE[regime][who];
  const count = rows.filter(([s]) => s === "yes").length;

  return (
    <div className={styles.erasure}>
      <div className={styles.controls}>
        <div role="radiogroup" aria-label="누가 요구하나" className={styles.seg}>
          <span className={styles.segLabel}>누가</span>
          {WHO.map((w) => (
            <button key={w.key} type="button" role="radio" aria-checked={who === w.key} className={styles.segBtn} onClick={() => setWho(w.key)}>
              {w.label}
            </button>
          ))}
        </div>
        <div role="radiogroup" aria-label="어떤 제도에서" className={styles.seg}>
          <span className={styles.segLabel}>제도</span>
          {REGIME.map((r) => (
            <button key={r.key} type="button" role="radio" aria-checked={regime === r.key} className={styles.segBtn} onClick={() => setRegime(r.key)}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div role="status">
        <p className={styles.tally}>
          <b>{WHO.find((w) => w.key === who)?.subject}</b> {regime === "now" ? "지금 제도에서" : "요구안대로라면"} 바로 지울 수 있는 것은 네
          가지 중 <strong>{count}가지</strong>
        </p>
        <ul className={styles.targets}>
          {TARGETS.map((t, k) => {
            const [status, why] = rows[k];
            return (
              <li key={t.name} className={styles.target}>
                <div>
                  <b>{t.name}</b>
                  <small>{t.desc}</small>
                </div>
                <em className={`${styles.status} ${styles[`st_${status}`]}`}>{STATUS_LABEL[status]}</em>
                <p>{why}</p>
              </li>
            );
          })}
        </ul>
        {regime === "reform" ? (
          <p className={styles.reformNote}>
            요구안에는 아동기 기록을 보험 등 금융 심사에 쓰지 못하게 하는 내용도 들어 있다. 스스로 삭제를 요구할 수 없는 미성년 시기의
            공백을 메우려는 장치다.
          </p>
        ) : null}
      </div>

      <p className={styles.src}>
        가상 설정 · 2040년의 제도와 아동권리단체의 요구안을 본문에 맞춰 NEW:ON이 정리. 실제 법령의 내용이 아니다.
      </p>
    </div>
  );
}
