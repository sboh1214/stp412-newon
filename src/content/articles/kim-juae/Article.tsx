import type { Block } from "@/lib/types";
import { Band } from "@/components/article/Band";
import { Prose } from "@/components/article/Prose";
import { Poll } from "@/components/poll/Poll";
import { body } from "./body";
import { DisasterMap, SuccessionSteps, SurveyBars } from "./Figures";
import { kimJuaePoll } from "./polls";

/** 본문을 소제목(h2) 앞에서 끊어 구획으로 나눈다. 0번은 리드, 그 뒤는 소제목별 구획. */
function splitAtHeadings(blocks: Block[]): Block[][] {
  const parts: Block[][] = [[]];
  for (const b of blocks) {
    if (b.type === "h2") parts.push([]);
    parts[parts.length - 1].push(b);
  }
  return parts;
}

/**
 * 본문(body.ts)은 그대로 두고, 소제목 구획 사이에 그림만 끼운다. 블록의 순서와 내용은 바뀌지 않는다.
 *   리드 · 천지가 넘친 날 · 풍계리 · 남쪽까지 온 화산재 → [개념 지도]
 *   → 복구 맡은 딸 · 첫 국가 직함, 남은 계단 → [단계 타임라인]
 *   → 닫힌 문 · 유령 국민 · 남쪽의 시선 → [조사 막대] → 투표
 */
export default function Article() {
  const parts = splitAtHeadings(body.blocks);
  return (
    <>
      <Prose blocks={parts.slice(0, 4).flat()} footnotes />

      <Band
        id="map"
        kicker="인터랙티브 1"
        title="분화에서 국정조사까지, 지도로 넘겨 보기"
        description="날짜 단추를 누르면 그때 어디서 무슨 일이 있었는지 볼 수 있습니다. 지도의 지점을 누르면 그곳의 설명이 나옵니다. 2040년의 일은 모두 가상 설정이고, 함께 놓은 과거 기록은 실제 자료입니다."
        tone="card"
      >
        <DisasterMap />
      </Band>

      <Prose blocks={parts.slice(4, 6).flat()} footnotes />

      <Band
        id="steps"
        kicker="인터랙티브 2"
        title="첫 등장에서 12차 당대회까지, 일곱 계단"
        description="계단이나 단추를 누르면 그 단계에 대한 본문의 설명이 나옵니다. 2026년까지는 실제 기록, 2031년부터는 2040년 지면을 위한 가상 설정, 마지막 계단은 아직 열리지 않은 일정입니다."
      >
        <SuccessionSteps />
      </Band>

      <Prose blocks={parts.slice(6).flat()} footnotes />

      <SurveyBars />

      <Poll poll={kimJuaePoll} />
    </>
  );
}
