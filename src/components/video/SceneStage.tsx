"use client";

import { useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type Ref } from "react";
import { SceneCamera, type Pick } from "./camera";
import { VIEWS, spotOf, type MomentId, type ViewId } from "./data";
import { HomeScene, OrbitScene, RoadScene } from "./Scenes";
import s from "./SceneStage.module.css";

/**
 * 직접 만지는 장면. 세 장면을 겹쳐 두고 장면 카메라(camera.ts)가 확대·이동을 맡는다.
 * 여기서는 화면 위의 단추(확대·축소, 좌우 이동), 휠 확대 표시, 대상 설명 딱지만 그린다.
 */

export type StageHandle = {
  /** 시점 단추가 부른다: 그 장면으로 확대·축소해 간다. */
  goTo(view: ViewId): void;
};

const ORDER: ViewId[] = VIEWS.map((v) => v.id);
/** 확대·축소 단추의 이름(지금 장면 순서대로). 끝에서는 더 갈 곳이 없다. */
const ZOOM_IN = ["확대해서 도심 도로로 들어가기", "확대해서 집 안으로 들어가기", "더 확대할 수 없습니다"];
const ZOOM_OUT = ["더 축소할 수 없습니다", "축소해서 궤도로 나오기", "축소해서 도심 도로로 나오기"];
const HIDDEN: CSSProperties = { visibility: "hidden" };

type Props = {
  ref?: Ref<StageHandle>;
  view: ViewId;
  moment: MomentId;
  /** 화면 낭독기에 읽어 줄 장면 설명 */
  label: string;
  /** 조작 안내가 적힌 요소의 id */
  describedBy: string;
  onView(view: ViewId): void;
};

export function SceneStage({ ref, view, moment, label, describedBy, onView }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const camRef = useRef<SceneCamera | null>(null);
  const [armed, setArmed] = useState(false);
  const [edge, setEdge] = useState<-1 | 0 | 1>(0);
  const [notice, setNotice] = useState(false);
  const [pick, setPick] = useState<Pick | null>(null);

  /* 장면이나 시각이 바뀌면 떠 있던 설명은 닫는다(자리가 맞지 않게 된다). */
  const context = `${view}|${moment}`;
  const [pickContext, setPickContext] = useState(context);
  if (pickContext !== context) {
    setPickContext(context);
    setPick(null);
  }

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const cam = new SceneCamera(el, {
      onScene: (index) => onView(ORDER[index] ?? ORDER[0]),
      onArmed: setArmed,
      onEdge: setEdge,
      onNotice: setNotice,
      onPick: setPick,
    });
    camRef.current = cam;
    return () => {
      cam.destroy();
      camRef.current = null;
    };
  }, [onView]);

  useImperativeHandle(ref, () => ({ goTo: (id) => camRef.current?.goTo(ORDER.indexOf(id)) }), []);

  const index = ORDER.indexOf(view);
  const inOrbit = view === "orbit";
  const spot = pick ? spotOf(view, pick.spot) : null;
  const tagStyle: CSSProperties | undefined = pick
    ? {
        left: `${pick.x}%`,
        transform: `translateX(-${pick.x}%)`,
        ...(pick.y > 52 ? { bottom: `calc(${100 - pick.y}% + 16px)` } : { top: `calc(${pick.y}% + 16px)` }),
      }
    : undefined;

  return (
    <div
      ref={stageRef}
      className={s.stage}
      tabIndex={0}
      role="application"
      aria-roledescription="직접 조작하는 장면"
      aria-label={label}
      aria-describedby={describedBy}
      data-armed={armed}
      data-scene={view}
    >
      <div className={s.layer} data-layer="0" data-live="true">
        <OrbitScene moment={moment} />
      </div>
      <div className={s.layer} data-layer="1" data-live="false" style={HIDDEN}>
        <RoadScene moment={moment} />
      </div>
      <div className={s.layer} data-layer="2" data-live="false" style={HIDDEN}>
        <HomeScene moment={moment} />
      </div>

      {armed ? (
        <p className={s.armed} aria-hidden="true">
          휠 확대 켜짐 <span>Esc로 끄기</span>
        </p>
      ) : null}
      {notice && !armed ? (
        <p className={s.notice} aria-hidden="true">
          장면을 한 번 누르면 휠로 확대할 수 있습니다
        </p>
      ) : null}

      <button
        type="button"
        className={`${s.nav} ${s.navLeft}`}
        data-ui=""
        data-nav="left"
        aria-label={inOrbit ? "낮 쪽으로 시점 이동" : "왼쪽 둘러보기"}
        aria-disabled={edge === -1}
        onClick={() => camRef.current?.panStep(-1)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M10,3 L5,8 L10,13" />
        </svg>
        {inOrbit ? <span aria-hidden="true">낮 쪽</span> : null}
      </button>
      <button
        type="button"
        className={`${s.nav} ${s.navRight}`}
        data-ui=""
        data-nav="right"
        aria-label={inOrbit ? "밤 쪽으로 시점 이동" : "오른쪽 둘러보기"}
        aria-disabled={edge === 1}
        onClick={() => camRef.current?.panStep(1)}
      >
        {inOrbit ? <span aria-hidden="true">밤 쪽</span> : null}
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M6,3 L11,8 L6,13" />
        </svg>
      </button>

      <div className={s.zoom} data-ui="" role="group" aria-label="확대와 축소">
        <button
          type="button"
          data-zoom="in"
          aria-label={ZOOM_IN[index]}
          aria-disabled={index >= ORDER.length - 1}
          onClick={() => camRef.current?.zoomStep(1)}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M8,3 V13 M3,8 H13" />
          </svg>
        </button>
        <button
          type="button"
          data-zoom="out"
          aria-label={ZOOM_OUT[index]}
          aria-disabled={index <= 0}
          onClick={() => camRef.current?.zoomStep(-1)}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M3,8 H13" />
          </svg>
        </button>
      </div>

      {pick && spot ? (
        <>
          <span className={s.ping} style={{ left: `${pick.x}%`, top: `${pick.y}%` }} aria-hidden="true" />
          <div className={s.tag} data-ui="" data-tag={spot.id} role="status" style={tagStyle}>
            <strong>{spot.name}</strong>
            <p>{spot.text[moment]}</p>
            <button type="button" aria-label="설명 닫기" onClick={() => setPick(null)}>
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M4,4 L12,12 M12,4 L4,12" />
              </svg>
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}
