import type { Block } from "@/lib/types";
import { Band } from "@/components/article/Band";
import { Prose } from "@/components/article/Prose";
import { Poll } from "@/components/poll/Poll";
import { body } from "./body";
import { CaseTimeline, EstateCompare, MemoryMatch } from "./Figures";
import { memoryConsentPoll } from "./polls";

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
 * 본문(body.ts)의 순서와 내용은 그대로 두고, 소제목 구획 사이에 인터랙티브 세 개를 끼운다.
 *   리드·불탄 유언장·금고를 연 밤 → [사건 타임라인] → 장남은 결격 → [유산 비교]
 *   → "AI가 지어낸 숫자" 대 "심어진 기억" → [기억과 물증 맞춰 보기] → 나머지 본문 → 투표
 */
export default function Article() {
  const [lead, will, safe, heirs, dispute, ...rest] = splitAtHeadings(body.blocks);
  return (
    <>
      <Prose blocks={[...lead, ...(will ?? []), ...(safe ?? [])]} footnotes />

      <Band
        id="timeline"
        kicker="인터랙티브 1"
        title="2031년 공정증서에서 2040년 심판까지"
        description="단계를 누르면 그때 무슨 일이 있었는지 본문 내용이 나옵니다. 좌우 화살표 키나 이전·다음 단추로도 옮겨 갈 수 있습니다."
        tone="card"
      >
        <CaseTimeline />
      </Band>

      <Prose blocks={heirs ?? []} footnotes />

      <Band
        id="estate"
        kicker="인터랙티브 2"
        title="유언이 바뀌자 유산은 어떻게 달라졌나"
        description="세 시점을 바꿔 가며 누가 얼마를 받는지 비교해 보세요. 본문에 나오지 않는 몫은 채우지 않고 빗금으로 남겼습니다."
      >
        <EstateCompare />
      </Band>

      <Prose blocks={dispute ?? []} footnotes />

      <Band
        id="match"
        kicker="인터랙티브 3"
        title="기억과 물증 맞춰 보기"
        description="판독된 기억의 장면을 고르면 그것과 맞아떨어진 물증이 표시됩니다. 자료를 눌러 거꾸로 따라가 볼 수도 있습니다."
        tone="card"
      >
        <MemoryMatch />
      </Band>

      <Prose blocks={rest.flat()} footnotes />

      <Poll poll={memoryConsentPoll} />
    </>
  );
}
