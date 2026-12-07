import type { PollDef } from "@/lib/types";

/** 칼럼이 던지는 물음에서 뽑은 독자 투표. 선택지는 칼럼에 나오는 입장만 쓴다. */
export const restorePoll: PollDef = {
  id: "endangered-species-restore",
  question: "사라진 종을 되살리는 복원 기술, 어떻게 보십니까?",
  description: "칼럼은 구상나무 복원 사업에 참여하면서도, 되살릴 수 있다는 믿음이 사라짐에 대한 감각을 무디게 한다고 썼습니다.",
  options: [
    { key: "chance", label: "잃어버린 것을 되찾을 기회다", hint: "일부나마 되살릴 수 있다면 해야 한다", base: 2140 },
    { key: "last", label: "마지막 안전장치로만 써야 한다", hint: "먼저 왜 죽었는지 묻고, 터전을 지켜야 한다", base: 3520 },
    { key: "excuse", label: "사라짐을 허락하는 핑계가 되고 있다", hint: "되살리면 된다는 생각이 절멸을 쉽게 만든다", base: 1680 },
  ],
};
