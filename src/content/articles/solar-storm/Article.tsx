import type { Block } from "@/lib/types";
import { Band } from "@/components/article/Band";
import { Prose } from "@/components/article/Prose";
import { Poll } from "@/components/poll/Poll";
import { InteractiveVideo } from "@/components/video/InteractiveVideo";
import { HOME_POLL } from "@/content/home";
import { body } from "./body";
import { DataCenterSites, DependencyMap, StormTimeline } from "./Figures";

/** 본문을 소제목(h2) 단위로 자른다. 첫 묶음은 소제목 앞의 리드다. */
function splitByH2(blocks: Block[]): Block[][] {
  const parts: Block[][] = [[]];
  for (const block of blocks) {
    if (block.type === "h2") parts.push([]);
    parts[parts.length - 1].push(block);
  }
  return parts;
}

/**
 * 일반 본문 사이에 인터랙티브 띠가 끼어드는 구성.
 * 글은 body.ts 의 blocks 를 그대로 쓰고, 여기서는 순서만 정한다.
 *   리드 → 영상 → 아침·도로 → [9시간 경과] → 배경 → [데이터센터 위치 비교] → 대책 → [의존 구조] → 투표
 */
export default function Article() {
  const [lead = [], morning = [], road = [], background = [], policy = [], ...rest] = splitByH2(body.blocks);

  return (
    <>
      <Prose blocks={lead} />

      <InteractiveVideo variant="article" />

      <Prose blocks={[...morning, ...road]} />

      <Band
        id="timeline"
        kicker="인터랙티브 1"
        title="멈춘 9시간, 시각을 움직여 보세요"
        description="손잡이를 끌거나 시각 단추를 누르면 그때 무엇이 멈춰 있었는지 볼 수 있습니다. 화살표 키로는 1분씩 움직입니다."
        tone="card"
      >
        <StormTimeline />
      </Band>

      <Prose blocks={background} />

      <Band
        id="sites"
        kicker="인터랙티브 2"
        title="데이터센터는 어디에 있나"
        description="위치를 고르면 그곳으로 나간 배경과 드러난 한계, 우주 기상의 영향을 비교할 수 있습니다."
      >
        <DataCenterSites />
      </Band>

      <Prose blocks={[...policy, ...rest.flat()]} />

      <Band
        id="dependency"
        kicker="인터랙티브 3"
        title="무엇이 무엇에 기대고 있었나"
        description="우주 날씨와 서비스 구조를 바꿔 보세요. 궤도 시설 하나가 멈추면 어디까지 멈추는지, 정부 검토안의 취지대로라면 무엇이 달라지는지 보여 줍니다."
        tone="card"
      >
        <DependencyMap />
      </Band>

      <Poll poll={HOME_POLL} />
    </>
  );
}
