import { Band } from "@/components/article/Band";
import { Prose } from "@/components/article/Prose";
import { Poll } from "@/components/poll/Poll";
import type { Block } from "@/lib/types";
import { body } from "./body";
import { BlameLens, EvidenceBoard, GhostHero, GhostTimeline, MoneyBreakdown, ResidentCheck } from "./Figures";
import styles from "./figures.module.css";
import { blamePoll, nisPoll } from "./polls";

/** 본문을 소제목(h2) 앞에서 끊어 토막으로 나눈다. 첫 토막은 리드 문단이다. */
function splitAtHeadings(blocks: Block[]): Block[][] {
  const parts: Block[][] = [[]];
  for (const b of blocks) {
    if (b.type === "h2" && parts[parts.length - 1].length > 0) parts.push([]);
    parts[parts.length - 1].push(b);
  }
  return parts;
}

/**
 * 팀 시안의 구조를 따른다: 좁은 기사 단 사이에 넓은 인포그래픽 띠가 끼어든다.
 * 리드 → 타임라인 → 첫 단서 → 전산 대조 실습 → 수법·금액 → 금액 구성
 * → 국정원 판단 → 근거 공개 여부 → 책임 공방 → 월별 전입 그래프 → 독자 투표.
 */
export default function Article() {
  const [lead = [], clue = [], method = [], security = [], blame = [], ...rest] = splitAtHeadings(body.blocks);
  return (
    <>
      <GhostHero />
      <Prose blocks={lead} />
      <Band
        kicker="인포그래픽 1"
        title="첫 전입부터 오늘까지, 4년의 기록"
        description="시점을 누르면 그때 무슨 일이 있었는지 볼 수 있습니다."
        tone="card"
      >
        <GhostTimeline />
      </Band>
      <Prose blocks={clue} />
      <Band
        id="resident-check"
        kicker="인터랙티브 1"
        title="이 다가구주택의 주민 9명, 누가 유령일까"
        description="경찰이 대조한 기록을 그대로 옮겼다고 가정한 예시입니다. 의심되는 주민을 눌러 표시한 뒤 '전산 대조하기'를 누르세요. 힌트: 출국한 뒤 돌아온 기록이 없는 사람이 국내에서 결제하고 있는지 보세요."
      >
        <ResidentCheck />
      </Band>
      <Prose blocks={method} />
      <Band kicker="인포그래픽 2" title="1조 400억 원의 3분의 2는 '기초연금'이었다" tone="card">
        <MoneyBreakdown />
      </Band>
      <Prose blocks={security} />
      <Band
        kicker="인포그래픽 3"
        title="국정원이 공개한 근거, 공개하지 않은 근거"
        description="칸을 누르면 국정감사에서 보고된 내용을 볼 수 있습니다. 빗금 칸은 기밀로 공개되지 않은 부분입니다."
      >
        <EvidenceBoard />
      </Band>
      <Prose blocks={blame} />
      {rest.map((blocks, i) => (
        <Prose key={i} blocks={blocks} />
      ))}
      <Band
        kicker="인포그래픽 4"
        title="같은 그래프, 다른 책임"
        description="도용된 명의로 이뤄진 월별 전입신고 수(추정). 보기를 바꾸면 여야가 각각 무엇을 강조하는지 보입니다."
        tone="card"
      >
        <BlameLens />
      </Band>
      <Band id="poll" title="당신의 판단은?">
        <div className={styles.polls}>
          <Poll poll={nisPoll} compact />
          <Poll poll={blamePoll} compact />
        </div>
      </Band>
    </>
  );
}
