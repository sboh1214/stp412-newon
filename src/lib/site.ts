/** 사이트 전역 상수. 모든 값은 편집회의록·최종 기사 구성 문서의 최종 합의를 따른다. */

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** public/ 아래 정적 파일 경로에 basePath를 붙인다. (next/link 는 자동으로 붙으므로 쓰지 않는다) */
export function asset(path: string): string {
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}

export const SITE = {
  name: "NEW:ON",
  nameKo: "뉴온",
  /** New + On: 새로운 시대의 변화를 켜는 언론사 */
  tagline: "새로운 시대의 변화를 켜는 언론",
  /** 지면 발행일: 2040년 12월 20일 목요일 */
  issueDate: "2040-12-20",
  issueDateLabel: "2040년 12월 20일 목요일",
  disclaimer:
    "이 사이트는 KAIST STP412 「과학기술과 미래사회」 수업용 가상 신문입니다. 실린 기사·인물 발언·수치는 2040년을 상상해 만든 것으로 실제 사실이 아닙니다.",
  credit: "NEW:ON · 2040 인터랙티브 지면 · STP412 과학기술과 미래사회",
  team: ["송시형", "양재빈", "오승빈", "장수영"],
} as const;
