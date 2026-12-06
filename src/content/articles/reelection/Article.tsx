import type { Block } from "@/lib/types";
import { Band } from "@/components/article/Band";
import { Prose } from "@/components/article/Prose";
import { Poll } from "@/components/poll/Poll";
import { body } from "./body";
import { ApprovalCompare, ElectionClock, ElectionHistory, SeatHemicycle } from "./Figures";
import { electionCyclePoll, reelectionChancePoll } from "./polls";
import styles from "./figures.module.css";

/** h2 소제목을 경계로 본문을 나눈다. 첫 묶음은 소제목 없는 리드. */
function splitByHeading(blocks: Block[]): Block[][] {
  const parts: Block[][] = [[]];
  for (const b of blocks) {
    if (b.type === "h2") parts.push([]);
    parts[parts.length - 1].push(b);
  }
  return parts;
}

/**
 * 팀 시안의 순서를 따른다: 의석 반원 → 리드 → 선거 시계 → 총선·전임 정부 → 지지율 비교
 * → 지지율·연금개혁안 → 역대 총선 → 재선 전망 → 독자 투표 2개.
 */
export default function Article() {
  const [lead = [], pension = [], former = [], approval = [], ...rest] = splitByHeading(body.blocks);
  return (
    <>
      <div className={styles.top}>
        <SeatHemicycle />
      </div>
      <Prose blocks={lead} />
      <Band
        id="election-clock"
        kicker="인포그래픽 1"
        title="두 정부, 같은 선거 시계"
        description="대선 1년여 뒤 총선이 돌아오는 주기에서 두 정부는 모두 집권 2년 차에 총선을 치렀습니다. 시점을 누르면 자세한 내용이 나옵니다."
        tone="card"
      >
        <ElectionClock />
      </Band>
      <Prose blocks={[...pension, ...former]} />
      <Band
        id="approval"
        kicker="인포그래픽 2"
        title="취임 후 같은 달, 두 대통령의 지지율"
        description="가로축은 취임 후 개월 수입니다. 두 정부 모두 취임 13개월째 총선을 치렀습니다."
      >
        <ApprovalCompare />
      </Band>
      <Prose blocks={approval} />
      <Band
        id="election-history"
        kicker="인포그래픽 3"
        title="단임제 땐 제각각이던 '총선 연차', 중임제에선 늘 2년 차"
        description="2004~2024년은 실제 총선 결과(여당 의석, 비례 위성정당 포함)이고, 점선 칸은 2040년 지면을 위한 가상 결과입니다. 점선 세로줄은 과반(151석)입니다."
        tone="card"
      >
        <ElectionHistory />
      </Band>
      <Prose blocks={rest.flat()} />
      <Band id="polls" title="당신의 판단은?">
        <div className={styles.polls}>
          <Poll poll={reelectionChancePoll} compact />
          <Poll poll={electionCyclePoll} compact />
        </div>
      </Band>
    </>
  );
}
