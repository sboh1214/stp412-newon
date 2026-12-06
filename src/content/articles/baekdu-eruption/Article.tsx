import { Band } from "@/components/article/Band";
import { Poll } from "@/components/poll/Poll";
import { body } from "./body";
import { AshSimulator, BaekduScrolly } from "./Figures";
import { baekduPoll } from "./polls";

export default function Article() {
  return (
    <>
      <BaekduScrolly steps={body.steps ?? []} />
      <Band
        id="simulator"
        kicker="인터랙티브"
        title="바람이 달랐다면? 화산재 확산 시뮬레이터"
        description="풍향과 풍속, 분화 규모를 바꿔 화산재가 어디까지 가는지 확인해 보세요. 실제 확산은 고도별 바람과 지형에 따라 훨씬 복잡하며, 이 계산은 이해를 돕기 위한 단순 모형입니다."
        tone="card"
      >
        <AshSimulator />
      </Band>
      <Poll poll={baekduPoll} />
    </>
  );
}
