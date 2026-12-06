import type { Block } from "@/lib/types";
import { Prose } from "@/components/article/Prose";
import { Poll } from "@/components/poll/Poll";
import { body } from "./body";
import { CapRace, GrowthFactors, SectorShare } from "./Figures";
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
  const [lead, growth, ...rest] = splitAtHeadings(body.blocks);
  return (
    <>
      <Prose blocks={lead} footnotes />
      <CapRace />
      <Prose blocks={growth ?? []} footnotes />
      <GrowthFactors />
      {/* 고령화 → 삼성전자 → 주도 업종 교체 */}
      <Prose blocks={rest.flat()} footnotes />
      <SectorShare />
      <Prose blocks={body.tail ?? []} footnotes />
      <Poll poll={samsungBioPoll} />
    </>
  );
}
