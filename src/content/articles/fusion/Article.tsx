import { Band } from "@/components/article/Band";
import { Prose } from "@/components/article/Prose";
import { Poll } from "@/components/poll/Poll";
import { parts } from "./body";
import { FusionTimeline, HeatFlow, HeatQuotaSim, ParadigmSwitch, SourceCompare } from "./Figures";
import { fusionPoll } from "./polls";
import styles from "./figures.module.css";

/**
 * 일반 본문 사이에 넓은 인포그래픽 띠가 끼어드는 구성(팀 시안과 같은 순서).
 * 글은 body.ts 의 parts 를 그대로 쓰고, 띠의 제목·설명은 시안의 그림 제목·안내문이다.
 */
export default function Article() {
  return (
    <>
      <Prose blocks={parts.intro} />

      <div className={styles.wide}>
        <Band
          id="timeline"
          kicker="인포그래픽 1"
          title="2020년부터 2040년까지, 꿈이 현실이 되기까지"
          description="단계를 눌러 그 시기에 무슨 일이 있었는지 확인하세요."
          tone="card"
        >
          <FusionTimeline />
        </Band>
      </div>

      <Prose blocks={parts.shift} />

      <div className={styles.wide}>
        <Band id="paradigm" kicker="인포그래픽 2" title="에너지 패러다임, 무엇이 바뀌었나">
          <ParadigmSwitch />
        </Band>
        <Band
          id="compare"
          kicker="인포그래픽 3"
          title="세 에너지원, 한눈에 비교하기"
          description="기준을 누르면 해당 줄이 강조됩니다. 점이 많을수록 부담이 크다는 뜻이며, 붉은 점은 세 에너지원 중 가장 큰 부담입니다. 핵융합 값은 2040년 시나리오를 전제로 한 정성 평가입니다."
        >
          <SourceCompare />
        </Band>
      </div>

      <Prose blocks={parts.heat} />

      <div className={styles.wide}>
        <Band
          id="heat-flow"
          kicker="인포그래픽 4"
          title="전기도 결국 열이 되어 바다로 간다"
          description="핵융합로에서 나온 열을 100으로 놓고 따라가 보자. 전기가 되는 몫은 일부다. 그 전기도 데이터센터와 가정에서 쓰이고 나면 열로 바뀐다."
          tone="card"
        >
          <HeatFlow />
        </Band>
      </div>

      <Prose blocks={parts.quota} />

      <div className={styles.wide}>
        <Band
          id="heat-quota"
          kicker="인터랙티브"
          title="바다의 열 몫, 당신이라면 어떻게 나눌까"
          description="한 해역이 받아들일 수 있는 열을 100으로 놓은 가상 모의실험입니다. 현재 이 해역의 데이터센터는 55를 쓰고 있고, 계획된 핵융합 발전소는 60이 필요하다고 가정했습니다."
        >
          <HeatQuotaSim />
          <div className={styles.pollGap}>
            <Poll poll={fusionPoll} />
          </div>
        </Band>
      </div>

      <Prose blocks={parts.closing} />
    </>
  );
}
