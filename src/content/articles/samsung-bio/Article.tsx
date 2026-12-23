import type { Block } from "@/lib/types";
import { Prose } from "@/components/article/Prose";
import { Poll } from "@/components/poll/Poll";
import { body } from "./body";
import { CapRace, DrugPath, GrowthFactors, KeyFigures, SectorShare } from "./Figures";
import { samsungBioPoll } from "./polls";

/** 본문을 소제목(h2) 앞에서 끊어 구획으로 나눈다. 0번은 리드, 그 뒤는 소제목별 구획. */
function splitAtHeadings(blocks: Block[]): Block[][] {
  const parts: Block[][] = [[]];
  for (const b of blocks) {
    if (b.type === "h2") parts.push([]);
    parts[parts.length - 1].push(b);
  }
  return parts;
}

export default function Article() {
  const [lead, growth = [], aging = [], ai = [], ...rest] = splitAtHeadings(body.blocks);
  return (
    <>
      <KeyFigures />
      <Prose blocks={lead} />
      <CapRace />
      <Prose blocks={growth} />
      <GrowthFactors />
      {/* 고령화 → AI 설계 신약(소제목 + 두 문단) */}
      <Prose blocks={[...aging, ...ai.slice(0, 3)]} />
      <DrugPath />
      {/* AI 설계 신약의 매출 몫 → 삼성전자 → 주도 업종 교체 */}
      <Prose blocks={[...ai.slice(3), ...rest.flat()]} />
      <SectorShare />
      <Prose blocks={body.tail ?? []} />
      <Poll poll={samsungBioPoll} />
    </>
  );
}
