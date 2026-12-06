import { Band } from "@/components/article/Band";
import { Poll } from "@/components/poll/Poll";
import { body } from "./body";
import { PensionCalculator, PensionScrolly } from "./Figures";
import { pensionPoll } from "./polls";

export default function Article() {
  return (
    <>
      <PensionScrolly steps={body.steps ?? []} />
      <Band
        id="calculator"
        kicker="인터랙티브"
        title="나라면 언제 받는 게 유리할까"
        description="정상 수급 개시 65세, 1년 앞당길 때마다 6% 감액 기준. 물가 연동과 이자는 반영하지 않은 단순 계산입니다."
        tone="card"
      >
        <PensionCalculator />
      </Band>
      <Poll poll={pensionPoll} />
    </>
  );
}
