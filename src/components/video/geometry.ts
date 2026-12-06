/**
 * 장면 그림(Scenes.tsx)과 장면 카메라(camera.ts)가 함께 쓰는 좌표.
 * 화면에 보이는 창은 언제나 960×540 이다. 도심 도로와 집 안은 그보다 넓게 그려 두고 가로로 옮겨 본다.
 */

/** 화면에 보이는 창의 크기(SVG 단위) */
export const VW = 960;
export const VH = 540;

/** 궤도 장면의 지구. 화면 아래쪽에 윗부분만 보인다. */
export const EARTH = { cx: 480, cy: 1070, r: 640 } as const;

/** 궤도 장면에서 좌우로 돌려 볼 수 있는 범위(도). 이 범위 안에서는 '도심 도로' 표식이 늘 화면 안에 있다. */
export const YAW_MAX = 21;

/** '도심 도로' 표식이 놓인 자리: 지구 중심에서 본 각도(도, 위쪽이 0)와 거리 */
export const PIN = { angle: 0, r: 592 } as const;

/** 도심 도로 장면의 전체 폭과 처음 보는 자리(왼쪽 끝의 x) */
export const ROAD_W = 1600;
export const ROAD_PAN0 = 320;

/** 집 안 장면의 전체 폭과 처음 보는 자리 */
export const HOME_W = 1440;
export const HOME_PAN0 = 240;

/** 도심 도로 장면에서 집 안으로 들어가는 창. 화면 창(960×540)을 꼭 1/8 로 줄인 크기다. */
export const HOUSE_WIN = { x: 760, y: 214, w: 120, h: 67.5 } as const;

/** 장면 사이의 확대 배율: [궤도→도심 도로, 도심 도로→집 안]. 뒤의 값은 VW / HOUSE_WIN.w 와 같아야 한다. */
export const ZOOM = [12, 8] as const;

/** 지구 중심에서 각도(도, 위쪽이 0, 시계 방향이 +)와 거리로 정한 점 */
export function onEarth(deg: number, r: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [EARTH.cx + r * Math.sin(a), EARTH.cy - r * Math.cos(a)];
}
