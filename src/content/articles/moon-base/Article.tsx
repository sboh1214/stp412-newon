import { Band } from "@/components/article/Band";
import { Prose } from "@/components/article/Prose";
import { Poll } from "@/components/poll/Poll";
import { body } from "./body";
import { IceCalculator, MoonScrolly } from "./Figures";
import { moonPoll } from "./polls";

export default function Article() {
  return (
    <>
      <MoonScrolly steps={body.steps ?? []} />
      {/* 시안의 스크롤리에 없는 원고 뒷부분(우주산업, 운영비·자원 규범)은 일반 본문으로 잇는다 */}
      <Prose blocks={body.tail ?? []} />
      <Band
        id="calculator"
        kicker="인터랙티브"
        title="얼음 1톤이면 며칠을 버틸까? 물 얼음 계산기"
        description="캐낸 얼음을 식수와 산소로 얼마나 나눌지 정해 보세요. 물 1kg을 전기분해하면 산소 0.889kg과 수소 0.112kg이 나옵니다. 한 사람이 하루에 쓰는 산소 0.84kg, 마시는 물 2.5kg, 정제 효율 90%를 가정한 단순 계산이며 재활용은 반영하지 않았습니다."
        tone="card"
      >
        <IceCalculator />
      </Band>
      <Poll poll={moonPoll} />
    </>
  );
}
