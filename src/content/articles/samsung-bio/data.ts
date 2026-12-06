/**
 * 그래프가 쓰는 수치. 전부 2040년 지면을 위해 설정한 가상 값이며, body.ts 본문에 나온 숫자와 같아야 한다.
 * (실제 주가·시가총액·실적이 아니고 전망치도 아니다.)
 */

/** 시가총액(조 원). 각 연도 말 기준, 2040년은 12월 20일 종가. 본문: 2030년 824·104, 2040년 411.2·418.6 */
export const CAPS: { year: number; elec: number; bio: number }[] = [
  { year: 2030, elec: 824, bio: 104 },
  { year: 2031, elec: 846, bio: 112 },
  { year: 2032, elec: 713, bio: 127 },
  { year: 2033, elec: 652, bio: 149 },
  { year: 2034, elec: 688, bio: 171 },
  { year: 2035, elec: 603, bio: 214 },
  { year: 2036, elec: 548, bio: 243 },
  { year: 2037, elec: 562, bio: 287 },
  { year: 2038, elec: 497, bio: 322 },
  { year: 2039, elec: 446, bio: 371 },
  { year: 2040, elec: 411.2, bio: 418.6 },
];

/** 삼성바이오로직스 1~3분기 누적 매출(조 원). 본문: 2035년 9.4 → 2040년 24.3, 증가분 14.9 */
export const REVENUE_2035 = 9.4;
export const REVENUE_2040 = 24.3;

export type FactorKey = "cgt" | "biosecure" | "antibody";

/** 5년간 매출 증가분의 요인별 배분(조 원). 합계 14.9. 그리는 순서는 아래에서 위(왼쪽에서 오른쪽)로. */
export const FACTORS: { key: FactorKey; label: string; short: string; value: number; tip: string }[] = [
  {
    key: "antibody",
    label: "기존 항체의약품 위탁생산 증가",
    short: "기존 항체의약품",
    value: 3.4,
    tip: "기존 항체의약품 위탁생산 증가분 3조 4,000억 원. 고령화로 암·퇴행성 질환 의약품 수요가 늘어난 몫(가상 설정).",
  },
  {
    key: "biosecure",
    label: "중국 업체에서 넘어온 물량",
    short: "중국 업체 물량",
    value: 5.2,
    tip: "미국 생물보안법으로 중국 업체가 빠진 위탁생산 물량 5조 2,000억 원. 기존 계약의 유예 기간이 끝난 2030년대에 본격적으로 넘어왔다(가상 설정).",
  },
  {
    key: "cgt",
    label: "환자 맞춤형 유전자·세포 치료제 생산",
    short: "맞춤형 치료제",
    value: 6.3,
    tip: "환자 맞춤형 유전자·세포 치료제 생산 6조 3,000억 원. 환자 한 명분을 따로 만들어야 해 처방이 늘수록 생산 주문도 늘어난다(가상 설정).",
  },
];

/** 코스피 시가총액 내 업종 비중(%). 본문: 반도체 31 → 17, 바이오·헬스케어 8 → 16 */
export const SECTOR = {
  chip: { y2030: 31, y2040: 17 },
  bio: { y2030: 8, y2040: 16 },
};
