export type AdSlotName = "home-top" | "home-mid" | "home-rail" | "section" | "article" | "top10";

/**
 * 가상 광고 자리. 2040년 세계관에 맞춘 가상 광고를 싣는다. (구현 예정)
 * 모든 광고에는 "광고" 표시를 붙이고, 실존 브랜드를 쓰지 않는다.
 */
export function AdSlot({ slot }: { slot: AdSlotName }) {
  void slot;
  return null;
}
