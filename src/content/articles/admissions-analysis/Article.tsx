import { Band } from "@/components/article/Band";
import { Prose } from "@/components/article/Prose";
import { Poll } from "@/components/poll/Poll";
import { parts } from "./body";
import { ApplyProvider, BurdenTool, ExamCalendar, SchoolAgeChart } from "./Figures";
import { burdenPoll } from "./polls";

/**
 * 일반 본문 사이에 인터랙티브 두 개(준비 부담 도구, 평가 달력)를 끼워 넣는다.
 * 두 도구는 ApplyProvider 로 '지원 대학' 선택을 함께 쓴다.
 */
export default function Article() {
  return (
    <ApplyProvider>
      <Prose blocks={parts.intro} />
      <Band
        id="burden"
        kicker="인터랙티브"
        title="여러 곳에 지원하면 준비는 얼마나 늘까"
        description="지원할 대학을 고르면 준비해야 할 평가 유형과, 한 번 준비해 여러 대학에 쓸 수 있는 유형을 계산합니다. 처음 선택은 기사 속 정모군이 지원한 네 곳입니다."
        tone="card"
      >
        <BurdenTool />
      </Band>
      <Prose blocks={parts.schedule} />
      <Band
        id="calendar"
        kicker="인터랙티브"
        title="수능 뒤 한 달, 2041학년도 평가 달력"
        description="2040년 11월 12일부터 12월 23일까지의 평가 일정입니다. 위에서 고른 지원 대학이 그대로 반영되고, 일정을 누르면 평가 방식이 나옵니다."
        tone="card"
      >
        <ExamCalendar />
      </Band>
      <Prose blocks={parts.population} />
      <SchoolAgeChart />
      <Prose blocks={parts.market} />
      <Poll poll={burdenPoll} />
    </ApplyProvider>
  );
}
