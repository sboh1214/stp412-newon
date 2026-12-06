"use client";

import { useState } from "react";
import { AdArt } from "./AdArt";
import { CREATIVES, type AdId } from "./creatives";
import styles from "./ads.module.css";

export type AdSlotName = "home-top" | "home-mid" | "home-rail" | "section" | "article" | "top10";

/**
 * 자리별 광고 배정. 렌더할 때마다 바뀌지 않도록 고정해 둔다.
 * 한 페이지에 같은 광고가 두 번 나오지 않는다(1면: 입시·AI 사주·편지, 나머지 페이지는 자리가 하나씩).
 */
const SLOT_AD: Record<AdSlotName, AdId> = {
  "home-top": "exam",
  "home-rail": "saju",
  "home-mid": "letter",
  section: "assistant",
  article: "letter",
  top10: "exam",
};

/** 섹션 페이지에서 pageKey(섹션 id)를 넘겨받았을 때의 배정. 없는 id 는 기본 배정을 따른다. */
const SECTION_AD: Record<string, AdId> = {
  opinion: "letter",
  society: "exam",
  science: "assistant",
  politics: "assistant",
  world: "letter",
  economy: "assistant",
  entertainment: "saju",
  sports: "saju",
  culture: "letter",
};

function pick(slot: AdSlotName, pageKey?: string): AdId {
  if (!pageKey) return SLOT_AD[slot];
  if (slot === "section") return SECTION_AD[pageKey] ?? SLOT_AD.section;
  if (slot === "article") {
    // 궤도 데이터센터 장애를 다룬 톱기사 바로 아래에는 '지상 보관함' 광고를 붙이지 않는다.
    if (pageKey === "solar-storm") return "letter";
    let sum = 0;
    for (const ch of pageKey) sum += ch.codePointAt(0) ?? 0;
    return sum % 2 === 0 ? "letter" : "assistant";
  }
  return SLOT_AD[slot];
}

/**
 * 가상 광고 자리. 2040년 세계관에 맞춘 가상 광고 4종(입시 학원·손편지·개인 AI 비서·AI 사주)을 싣는다.
 *
 * - 모든 광고 모서리에 "광고" 표시를, 아래에 작은 글씨로 "가상 광고"를 붙인다.
 * - 광고는 읽기만 하는 그림과 글이다. 눌러도 어디로도 이동하지 않는다(지면은 30쪽 그대로).
 * - 오른쪽 위의 작은 [X]를 누르면 광고가 사라진다.
 * - 판형은 놓인 자리의 폭에 따라 정해진다. 넓은 자리에서는 가로 띠, 좁은 자리에서는 상자가 된다.
 * - pageKey(선택): 섹션 id 나 기사 slug 를 넘기면 페이지마다 다른 광고를 고정 배정한다. 넘기지 않아도 동작한다.
 */
export function AdSlot({ slot, pageKey }: { slot: AdSlotName; pageKey?: string }) {
  const ad = CREATIVES[pick(slot, pageKey)];
  const spaced = slot === "home-top" || slot === "home-mid";
  // 1면 옆단은 폭이 240px 안팎이라 짧은 제목과 접은 문구를 쓴다.
  const compact = slot === "home-rail";
  // 독자가 [X]를 누르면 이 자리의 광고를 지운다(이 화면에서만. 새로 열면 다시 나온다).
  const [closed, setClosed] = useState(false);
  if (closed) return null;
  return (
    <aside
      aria-label="광고"
      className={`${styles.slot} ${spaced ? styles.spaced : ""}`}
      data-ad={ad.id}
      data-slot={slot}
    >
      <div className={`${styles.ad} ${styles[ad.id]} ${compact ? styles.compact : ""}`}>
        <span className={styles.tag}>광고</span>
        <button type="button" className={styles.close} aria-label={`${ad.brand} 광고 닫기`} onClick={() => setClosed(true)}>
          <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
            <path d="M2 2l8 8M10 2l-8 8" />
          </svg>
        </button>

        <div className={styles.art}>
          <AdArt id={ad.id} />
        </div>

        <div className={styles.copy}>
          <p className={styles.brand}>
            <b>{ad.brand}</b>
            <span>{ad.trade}</span>
          </p>
          <p className={styles.headline}>{compact ? ad.headlineShort : ad.headline}</p>
          <p className={styles.text}>{ad.text}</p>
          <p className={styles.foot}>{ad.foot}</p>
        </div>

        <ul className={styles.points}>
          {ad.points.map((p) => (
            <li key={p.head}>
              <b>{p.head}</b>
              <span>{p.text}</span>
            </li>
          ))}
        </ul>

        <p className={styles.fine}>
          <b>가상 광고</b>
          <span>{ad.fine}</span>
        </p>
      </div>
    </aside>
  );
}
