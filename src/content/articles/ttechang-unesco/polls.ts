import type { PollDef } from "@/lib/types";

/** 질문·선택지·보조 설명은 팀 시안 그대로다. base 는 2040년 독자 투표 결과로 설정한 가상 득표 수. */
export const audiencePoll: PollDef = {
  id: "ttechang-unesco-audience",
  question: "공연장에서 당신은 어떤 관객인가요?",
  options: [
    { key: "sing", label: "목청껏 따라 부른다", hint: "떼창이 공연의 절반이다", base: 3480 },
    { key: "chorus", label: "후렴만 함께한다", hint: "아는 부분만 자연스럽게", base: 2910 },
    { key: "listen", label: "조용히 듣고 싶다", hint: "가수의 목소리를 온전히 듣고 싶다", base: 1160 },
  ],
};

export const placePoll: PollDef = {
  id: "ttechang-unesco-place",
  question: "가장 떼창다운 곳은 어디인가요?",
  options: [
    { key: "ballpark", label: "야구장", hint: "9회 말까지 이어지는 응원가", base: 2870 },
    { key: "concert", label: "콘서트장", hint: "가수보다 크게 울리는 후렴", base: 3640 },
    { key: "street", label: "거리 응원", hint: "광장을 채운 응원가", base: 1040 },
  ],
};
