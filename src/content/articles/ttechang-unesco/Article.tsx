import type { Block } from "@/lib/types";
import { Band } from "@/components/article/Band";
import { Prose } from "@/components/article/Prose";
import { Poll } from "@/components/poll/Poll";
import { body } from "./body";
import { Criteria, CrowdHero, HeritageList, Lineage, SoundCalculator } from "./Figures";
import { audiencePoll, placePoll } from "./polls";
import styles from "./figures.module.css";

/** 본문을 소제목(h2) 앞에서 끊는다. 첫 덩어리는 리드, 이후는 소제목 하나씩. */
function splitAtHeadings(blocks: Block[]): Block[][] {
  const parts: Block[][] = [[]];
  for (const b of blocks) {
    if (b.type === "h2") parts.push([]);
    parts[parts.length - 1].push(b);
  }
  return parts;
}

/**
 * 팀 시안의 구조를 따른다: 좁은 기사 단 사이로 넓은 인포그래픽 띠가 끼어든다.
 * 리드 → 계보 → 위원회 평가 → 등재 기준 → 뿌리 → 소리 계산 → 등재 이후 → 등재 추이·세계 사례 → 독자 투표
 */
export default function Article() {
  const [lead = [], committee = [], roots = [], after = [], ...rest] = splitAtHeadings(body.blocks);
  return (
    <>
      <CrowdHero />
      <Prose blocks={lead} />
      <Band
        id="lineage"
        kicker="인포그래픽 1"
        title="추임새에서 떼창까지, 함께 부르는 노래의 계보"
        description="시점을 누르면 자세한 내용이 나옵니다. 점선 원은 2040년 지면을 위한 가상 일정입니다."
        tone="card"
      >
        <Lineage />
      </Band>
      <Prose blocks={committee} />
      <Band
        id="criteria"
        kicker="인포그래픽 2"
        title="떼창은 등재 기준 5가지를 어떻게 넘었나"
        description="인류무형문화유산 대표목록은 다섯 가지 기준을 모두 충족해야 오를 수 있습니다. 기준은 실제 유네스코 기준이고, 떼창이 이를 충족한 근거는 2040년 신청서를 가정한 내용입니다. 줄을 누르면 근거가 펼쳐집니다."
      >
        <Criteria />
      </Band>
      <Prose blocks={roots} />
      <Band
        id="sound"
        kicker="인터랙티브 1"
        title="함께 부르면 소리는 얼마나 커질까"
        description="같은 크기의 목소리가 두 배로 늘면 소리는 약 3데시벨 커집니다(10×log₁₀N). 한 사람의 노랫소리를 70데시벨로 놓고, 모두가 같은 거리에서 부른다고 가정한 단순 계산입니다. 실제 객석에서 듣는 소리는 거리와 공간에 따라 이보다 작습니다."
      >
        <SoundCalculator />
      </Band>
      <Prose blocks={after} />
      {rest.map((part, i) => (
        <Prose key={i} blocks={part} />
      ))}
      <Band id="heritage" kicker="인포그래픽 3" title="바게트도, 사우나도 인류무형유산… 한국은 31건째">
        <HeritageList />
      </Band>
      <Band id="poll" title="당신의 떼창은?">
        <div className={styles.polls}>
          <Poll poll={audiencePoll} compact />
          <Poll poll={placePoll} compact />
        </div>
      </Band>
    </>
  );
}
