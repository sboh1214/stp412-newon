import { Band } from "@/components/article/Band";
import { Prose } from "@/components/article/Prose";
import { Poll } from "@/components/poll/Poll";
import { body } from "./body";
import { AdmissionsScrolly, FitTool, InterviewRoom } from "./Figures";
import styles from "./figures.module.css";
import { admissionsPoll } from "./polls";

export default function Article() {
  return (
    <>
      <div className={styles.lead}>
        <Prose blocks={body.blocks} flush />
        <InterviewRoom />
      </div>
      <AdmissionsScrolly steps={body.steps ?? []} />
      <Band
        id="fit"
        kicker="인터랙티브"
        title="나에게 맞는 자율심층평가는?"
        description="다섯 가지 역량에 스스로 점수를 매겨 보세요. 각 대학이 중시하는 역량과 얼마나 맞는지 계산합니다. 대학별 가중치는 NEW:ON이 기사 속 평가 방식을 바탕으로 설정한 가상 값입니다."
        tone="card"
      >
        <FitTool />
      </Band>
      <Poll poll={admissionsPoll} />
    </>
  );
}
