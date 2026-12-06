import { Band } from "@/components/article/Band";
import { Prose } from "@/components/article/Prose";
import { Poll } from "@/components/poll/Poll";
import { evacEvents, issues, parts } from "./body";
import { EvacTimeline, IssueCompare } from "./Figures";
import { inquiryPoll } from "./polls";

/**
 * 일반 본문 사이에 인터랙티브 두 개가 끼어드는 구성.
 * 글은 body.ts 에 있고(본문 세 토막과 인터랙티브의 문구), 여기서는 순서만 정한다.
 *   리드·대피 명령 → [분화에서 대피 명령까지] → 정부 해명·방사성 물질·주민 요구 → [쟁점 비교] → 국회 공방 → 투표
 */
export default function Article() {
  return (
    <>
      <Prose blocks={parts.opening} />

      <Band
        id="timeline"
        kicker="인터랙티브 1"
        title="분화에서 대피 명령까지 63시간, 무엇이 늦었나"
        description="손잡이를 끌거나 단계 단추를 누르면 그 시각에 화산재가 어디까지 왔고 정부가 무엇을 하고 있었는지 볼 수 있습니다. 지도의 표시를 누르면 설명이 나옵니다."
        tone="card"
      >
        <EvacTimeline events={evacEvents} />
      </Band>

      <Prose blocks={parts.middle} />

      <Band
        id="issues"
        kicker="인터랙티브 2"
        title="네 가지 쟁점, 보고서의 지적과 정부의 답"
        description="쟁점을 고르면 양쪽의 주장과 아직 확인되지 않은 것을 나란히 볼 수 있습니다."
      >
        <IssueCompare issues={issues} />
      </Band>

      <Prose blocks={parts.closing} />

      <Poll poll={inquiryPoll} />
    </>
  );
}
