import type { Block } from "@/lib/types";
import { Band } from "@/components/article/Band";
import { Prose } from "@/components/article/Prose";
import { Poll } from "@/components/poll/Poll";
import { body } from "./body";
import { ErasureCompare, UnderwritingSim, VideoJourney } from "./Figures";
import { childhoodRecordPoll } from "./polls";

/** 본문을 소제목(h2) 단위로 나눈다. 0번은 소제목 앞의 리드. */
function splitByHeading(blocks: Block[]): Block[][] {
  const out: Block[][] = [[]];
  for (const b of blocks) {
    if (b.type === "h2") out.push([]);
    out[out.length - 1].push(b);
  }
  return out;
}

export default function Article() {
  // [리드, 사례, 쟁점, 배경, 삭제권] 순서. 글은 모두 body.ts 에 있다.
  const [lead = [], story = [], issues = [], ...rest] = splitByHeading(body.blocks);

  return (
    <>
      <Prose blocks={[...lead, ...story]} />
      <Band
        id="journey"
        kicker="인터랙티브"
        title="영상 한 편이 지나온 길"
        description="2025년에 올라온 27초짜리 영상이 2040년 보험료가 되기까지. 단계를 눌러 따라가 보세요. 당사자가 그 과정을 언제 알게 됐는지도 함께 표시했습니다."
      >
        <VideoJourney />
      </Band>
      <Prose blocks={issues} />
      <Band
        id="simulator"
        kicker="인터랙티브 · AI 심사 체험"
        title="기록을 켜고 끄면 ‘위험도’가 달라진다"
        description="어린 시절 기록 다섯 건을 넣었다 뺐다 하며 가상의 위험 점수와 보험료가 어떻게 바뀌는지 확인해 보세요. 심사 기준이 얼마나 자의적일 수 있는지 보여 주려는 설명용 가상 모형이며, 실제 보험사의 심사 방식이 아닙니다."
        tone="card"
      >
        <UnderwritingSim />
      </Band>
      <Prose blocks={rest.flat()} />
      <Band
        id="erasure"
        kicker="인터랙티브"
        title="‘지워 주세요’, 누가 무엇을 지울 수 있나"
        description="영상 한 편은 원본, 퍼 간 사본, 수집된 사본, 분석 결과의 네 겹으로 남습니다. 요구하는 사람과 제도를 바꿔 가며 비교해 보세요."
      >
        <ErasureCompare />
      </Band>
      <Poll poll={childhoodRecordPoll} />
    </>
  );
}
