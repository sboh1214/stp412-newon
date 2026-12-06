import { EARTH, HOME_PAN0, HOME_W, HOUSE_WIN, PIN, ROAD_PAN0, ROAD_W, VH, VW, YAW_MAX, ZOOM } from "./geometry";

/**
 * 장면 카메라: 시청자가 장면을 직접 만져 시점을 바꾸게 한다.
 *
 *  - 확대 값 z 는 0(궤도) → 1(도심 도로) → 2(집 안)로 이어진다. 정수 사이의 값은 두 장면 사이를 지나는 중이다.
 *    바깥 장면은 들어갈 자리(표식)를 축으로 커지고, 안쪽 장면은 그 자리에 작게 놓였다가 화면을 채운다.
 *    두 장면이 같은 축·같은 배율로 움직이므로 끊기지 않고 '빨려 들어가는' 것처럼 보인다.
 *  - 끌면 그 장면 안에서 시점이 옮겨진다. 궤도는 지구 둘레를 따라 돌고, 도로와 집 안은 가로로 둘러본다.
 *  - 누르면(조금 움직인 것은 누르기로 본다) 표식으로 들어가거나 대상의 설명을 띄운다.
 *
 * React 상태를 거치지 않고 DOM 의 transform·opacity 만 바꾼다(끌거나 확대하는 동안 다시 그리지 않도록).
 * 화면에 알릴 것(지금 장면, 휠 확대가 켜졌는지 등)만 콜백으로 넘긴다. 갱신은 requestAnimationFrame 으로 묶는다.
 */

export type Pick = { spot: string; x: number; y: number };

export type CameraEvents = {
  /** 지금 보는 장면(0 궤도, 1 도심 도로, 2 집 안)이 바뀌었다 */
  onScene(index: number): void;
  /** 휠 확대가 켜지거나 꺼졌다 */
  onArmed(armed: boolean): void;
  /** 둘러보기가 왼쪽 끝(-1)·오른쪽 끝(1)에 닿았거나 벗어났다(0) */
  onEdge(edge: -1 | 0 | 1): void;
  /** 장면 속 대상을 눌렀다(null 은 설명을 닫으라는 뜻). x·y 는 화면에서의 자리(%) */
  onPick(pick: Pick | null): void;
  /** 휠 확대가 꺼진 채 휠을 굴렸다: 켜는 법을 잠깐 알린다 */
  onNotice(show: boolean): void;
};

const SCENES = 3;

/** 장면별 시점 이동 범위. 값이 커질수록 오른쪽을 본다(궤도는 도, 나머지는 장면 px). */
const LIMITS: [number, number][] = [
  [-YAW_MAX, YAW_MAX],
  [0, ROAD_W - VW],
  [0, HOME_W - VW],
];
const START = [0, ROAD_PAN0, HOME_PAN0];
/** 화살표 한 번에 옮기는 양 */
const STEP = [8, 160, 160];
/** 궤도에서 장면 1px 을 끌 때 도는 각도(도): 표식이 손가락을 따라오게 한다 */
const DEG_PER_PX = 180 / Math.PI / PIN.r;

/** 휠이 이만큼(밀리초) 쉬면 새로 굴리기 시작한 것으로 본다 */
const WHEEL_PAUSE = 260;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);
const pct = (v: number) => `${(v * 100).toFixed(3)}%`;

type Gesture =
  | {
      kind: "press";
      id: number;
      x0: number;
      y0: number;
      look0: number;
      width: number;
      target: Element | null;
      moved: boolean;
      drag: boolean;
      touch: boolean;
      /** 놓을 때의 빠르기를 재려고 남겨 두는 최근 자리 [시각, 시점 값] */
      trail: [number, number][];
    }
  | { kind: "pinch"; d0: number; z0: number; stepped: boolean };

export class SceneCamera {
  private z = 0;
  private look = [...START];
  private readonly layers: HTMLElement[];
  private readonly svgs: (SVGSVGElement | null)[];
  private frame = 0;
  private zTween = 0;
  private lookTween = 0;
  /** 단추·표식으로 가기로 한 장면. 가는 동안에는 이 장면을 '지금 장면'으로 알린다. */
  private intent: number | null = null;
  private scene = 0;
  private edge: -1 | 0 | 1 = 0;
  private armed = false;
  private dir = 1;
  private wheelAcc = 0;
  private settleTimer = 0;
  private noticeTimer = 0;
  private pointers = new Map<number, { x: number; y: number }>();
  private gesture: Gesture | null = null;
  private lastTap: { t: number; x: number; y: number } | null = null;
  private lastSpot = -1;
  private gestureZ0 = 0;
  private lastZoomWheel = -1e9;
  /** 이어지는 휠 한 차례가 오갈 수 있는 확대 값의 범위(한 차례에 한 장면까지만) */
  private wheelSpan: [number, number] = [0, SCENES - 1];
  private lastWheel = -1e9;
  /** 화살표 단추·키로 옮겨 가는 중인 시점 값(연달아 누르면 여기에서 더 간다) */
  private lookGoal: number | null = null;
  private readonly motion: MediaQueryList;
  private readonly off: (() => void)[] = [];

  constructor(
    private readonly stage: HTMLElement,
    private readonly events: CameraEvents,
  ) {
    this.layers = Array.from(stage.querySelectorAll<HTMLElement>("[data-layer]"));
    this.svgs = this.layers.map((l) => l.querySelector("svg"));
    this.motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const on = <K extends keyof HTMLElementEventMap>(
      type: K,
      fn: (e: HTMLElementEventMap[K]) => void,
      opts?: AddEventListenerOptions,
    ) => {
      stage.addEventListener(type, fn as EventListener, opts);
      this.off.push(() => stage.removeEventListener(type, fn as EventListener, opts));
    };
    on("pointerdown", this.onPointerDown);
    on("pointermove", this.onPointerMove);
    on("pointerup", this.onPointerEnd);
    on("pointercancel", this.onPointerEnd);
    on("pointerleave", this.onPointerLeave);
    /* 휠은 확대로 쓸 때 페이지 스크롤을 막아야 하므로 passive:false 로 직접 붙인다. */
    on("wheel", this.onWheel, { passive: false });
    on("keydown", this.onKeyDown);
    on("focus", this.onFocus);
    on("focusout", this.onFocusOut);
    /* Safari 의 트랙패드 핀치 */
    for (const type of ["gesturestart", "gesturechange", "gestureend"]) {
      stage.addEventListener(type, this.onSafariGesture, { passive: false });
      this.off.push(() => stage.removeEventListener(type, this.onSafariGesture));
    }
    this.apply();
  }

  destroy() {
    for (const fn of this.off) fn();
    cancelAnimationFrame(this.frame);
    cancelAnimationFrame(this.zTween);
    cancelAnimationFrame(this.lookTween);
    window.clearTimeout(this.settleTimer);
    window.clearTimeout(this.noticeTimer);
  }

  /* ---------------------------------------------------------------- 바깥에서 부르는 조작 */

  /** 장면으로 간다(시점 단추, 표식 누르기). */
  goTo(index: number) {
    const target = clamp(Math.round(index), 0, SCENES - 1);
    this.events.onPick(null);
    this.animateZ(target, Math.abs(target - this.z) > 1.2 ? 1700 : 1050, easeInOut, true);
  }

  /** 한 단계 확대(+1)하거나 축소(-1)한다. */
  zoomStep(dir: 1 | -1) {
    const base = dir > 0 ? Math.floor(this.z + 1e-4) + 1 : Math.ceil(this.z - 1e-4) - 1;
    const target = clamp(base, 0, SCENES - 1);
    if (Math.abs(target - this.z) < 1e-4) return;
    this.goTo(target);
  }

  /** 왼쪽(-1)이나 오른쪽(1)으로 시점을 한 걸음 옮긴다. */
  panStep(dir: 1 | -1) {
    if (!this.settled()) return;
    const n = this.scene;
    const [lo, hi] = LIMITS[n];
    const from = this.look[n];
    /* 앞선 걸음이 아직 가는 중이면 그 도착점에서 한 걸음 더 간다. */
    const to = clamp((this.lookGoal ?? from) + dir * STEP[n], lo, hi);
    this.stopLook();
    this.events.onPick(null);
    if (this.motion.matches || to === from) {
      this.look[n] = to;
      this.apply();
      return;
    }
    this.lookGoal = to;
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 280);
      this.look[n] = from + (to - from) * easeOut(p);
      if (p < 1) {
        this.lookTween = requestAnimationFrame(step);
      } else {
        this.lookTween = 0;
        this.lookGoal = null;
      }
      this.apply();
    };
    this.lookTween = requestAnimationFrame(step);
  }

  /** 시점이 저절로 움직이던 것(화살표 걸음, 놓은 뒤의 미끄러짐)을 멈춘다. */
  private stopLook() {
    cancelAnimationFrame(this.lookTween);
    this.lookTween = 0;
    this.lookGoal = null;
  }

  disarm() {
    this.setArmed(false);
  }

  /* ---------------------------------------------------------------- 그리기 */

  private settled() {
    return !this.zTween && Math.abs(this.z - Math.round(this.z)) < 0.01;
  }

  /** 바깥 장면에서 안쪽 장면이 놓이는 자리(화면 폭·높이에 대한 비율) */
  private anchor(i: number): [number, number] {
    if (i === 0) {
      const a = ((PIN.angle - this.look[0]) * Math.PI) / 180;
      return [(EARTH.cx + PIN.r * Math.sin(a)) / VW, (EARTH.cy - PIN.r * Math.cos(a)) / VH];
    }
    return [(HOUSE_WIN.x + HOUSE_WIN.w / 2 - this.look[1]) / VW, (HOUSE_WIN.y + HOUSE_WIN.h / 2) / VH];
  }

  private schedule() {
    if (!this.frame) this.frame = requestAnimationFrame(this.apply);
  }

  private apply = () => {
    this.frame = 0;
    const z = this.z;
    /* 안쪽 장면에서 둘러보던 자리는 밖으로 나오는 동안 처음 자리로 돌아간다.
       (창 너머로 보이는 집 안 그림은 처음 자리의 모습이라, 둘러본 채로 나오면 끝에서 그림이 어긋난다.)
       다 나오면 잊어서, 다시 들어갈 때는 처음 자리에서 본다. */
    if (z <= 1 && this.look[2] !== HOME_PAN0) this.look[2] = HOME_PAN0;
    if (z <= 0 && this.look[1] !== ROAD_PAN0) this.look[1] = ROAD_PAN0;
    const roadPan = ROAD_PAN0 + (this.look[1] - ROAD_PAN0) * smooth(0.5, 1, z);
    const homePan = HOME_PAN0 + (this.look[2] - HOME_PAN0) * smooth(1.35, 2, z);
    const [orbit, road, home] = this.svgs;
    if (orbit) orbit.style.setProperty("--yaw", (-this.look[0]).toFixed(3));
    if (road) {
      road.style.transform = `translate3d(${((-roadPan / ROAD_W) * 100).toFixed(4)}%,0,0)`;
      road.style.setProperty("--pan", (roadPan - ROAD_PAN0).toFixed(1));
    }
    if (home) home.style.transform = `translate3d(${((-homePan / HOME_W) * 100).toFixed(4)}%,0,0)`;

    const i = Math.min(SCENES - 2, Math.floor(z));
    const t = z - i;
    const S = ZOOM[i];
    const k = Math.pow(S, t);
    const [ax, ay] = this.anchor(i);
    /* 확대의 축: 표식에서 시작해 화면 가운데로 옮겨 가야 안쪽 장면이 화면을 꼭 채운다. */
    const f = (k - 1) / (S - 1);
    const cx = ax + (0.5 - ax) * f;
    const cy = ay + (0.5 - ay) * f;

    this.layers.forEach((el, n) => {
      const st = el.style;
      let live = false;
      let mask = "";
      if (n === i && t < 1) {
        live = true;
        st.transform = t > 0 ? `translate(${pct(cx - k * ax)}, ${pct(cy - k * ay)}) scale(${k.toFixed(4)})` : "";
        st.opacity = "";
        st.setProperty("--zt", t.toFixed(3));
      } else if (n === i + 1 && t > 0) {
        live = true;
        const sc = k / S;
        st.transform = t < 1 ? `translate(${pct(cx - 0.5 * sc)}, ${pct(cy - 0.5 * sc)}) scale(${sc.toFixed(4)})` : "";
        st.setProperty("--zt", "0");
        if (t >= 1) {
          st.opacity = "";
        } else if (i === 0) {
          /* 지구 위에 작게 놓인 도로 장면은 가장자리가 흐린 둥근 창으로 열린다.
             화면을 거의 채울 즈음에는 둥근 창이 다 열리고, 남은 네모 가장자리를 흐리게 해서 모서리가 드러나지 않게 한다.
             흐린 띠의 폭은 화면 밖으로 남은 여백에 맞춰 줄어들어, 화면을 꼭 채우는 순간 0 이 된다. */
          st.opacity = smooth(0.28, 0.72, t).toFixed(3);
          const m = 68 + 62 * smooth(0.74, 0.94, t);
          const band = Math.min(22, (1 / sc - 1) * 75);
          const bandY = Math.min(40, (band * VW) / VH);
          const edge = (dir: string, w: number) =>
            `linear-gradient(${dir}, transparent 0%, #000 ${w.toFixed(2)}%, #000 ${(100 - w).toFixed(2)}%, transparent 100%)`;
          mask =
            `radial-gradient(ellipse 71% 71% at 50% 50%, #000 ${(m - 28).toFixed(1)}%, transparent ${m.toFixed(1)}%), ` +
            `${edge("to right", band)}, ${edge("to bottom", bandY)}`;
        } else {
          /* 집 안은 건물의 창 안에 꼭 맞게 놓여 있다가 커진다. */
          st.opacity = smooth(0.03, 0.3, t).toFixed(3);
        }
      }
      if (!live) {
        st.transform = "";
        st.opacity = "";
      }
      st.setProperty("-webkit-mask-image", mask);
      st.setProperty("mask-image", mask);
      st.visibility = live ? "visible" : "hidden";
      const flag = live ? "true" : "false";
      if (el.dataset.live !== flag) el.dataset.live = flag;
    });

    const scene = this.intent ?? clamp(Math.round(z), 0, SCENES - 1);
    if (scene !== this.scene) {
      this.scene = scene;
      this.lastSpot = -1;
      this.events.onScene(scene);
    }
    const [lo, hi] = LIMITS[scene];
    const at = this.look[scene];
    const edge = at <= lo + 1e-3 ? -1 : at >= hi - 1e-3 ? 1 : 0;
    if (edge !== this.edge) {
      this.edge = edge;
      this.events.onEdge(edge);
    }
  };

  private stopZ() {
    cancelAnimationFrame(this.zTween);
    this.zTween = 0;
    this.intent = null;
  }

  private animateZ(target: number, ms: number, ease: (p: number) => number, withIntent: boolean) {
    this.stopZ();
    window.clearTimeout(this.settleTimer);
    this.stopLook();
    const from = this.z;
    if (this.motion.matches || from === target) {
      this.z = target;
      this.apply();
      return;
    }
    if (withIntent) this.intent = target;
    this.dir = target > from ? 1 : -1;
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / ms);
      this.z = from + (target - from) * ease(p);
      if (p < 1) {
        this.zTween = requestAnimationFrame(step);
      } else {
        this.z = target;
        this.zTween = 0;
        this.intent = null;
      }
      this.apply();
    };
    this.zTween = requestAnimationFrame(step);
    this.apply();
  }

  /**
   * 휠·핀치로 확대 값을 직접 움직인다(lo~hi 를 벗어나지 않는다).
   * 동작 줄이기에서는 반 단계를 넘길 때 한 장면씩 바로 바꾼다.
   */
  private nudgeZ(dz: number, lo = 0, hi = SCENES - 1) {
    if (!dz) return;
    this.stopZ();
    this.events.onPick(null);
    this.dir = dz > 0 ? 1 : -1;
    if (this.motion.matches) {
      this.wheelAcc += dz;
      if (Math.abs(this.wheelAcc) >= 0.5) {
        this.z = clamp(Math.round(this.z) + Math.sign(this.wheelAcc), lo, hi);
        this.wheelAcc = 0;
        this.apply();
      }
      return;
    }
    this.z = clamp(this.z + dz, lo, hi);
    this.schedule();
  }

  /** 손을 뗀 뒤 가까운 장면에 맞춘다. 움직이던 쪽으로는 조금만 넘어가도 마저 간다. */
  private settle = () => {
    this.wheelAcc = 0;
    if (this.motion.matches) return;
    const frac = this.z - Math.floor(this.z);
    if (frac < 1e-4) return;
    const up = this.dir > 0 ? frac >= 0.2 : frac > 0.8;
    const target = Math.floor(this.z) + (up ? 1 : 0);
    const dist = Math.abs(target - this.z);
    this.animateZ(target, 320 + 620 * dist, easeOut, false);
  };

  private settleSoon(ms: number) {
    window.clearTimeout(this.settleTimer);
    this.settleTimer = window.setTimeout(this.settle, ms);
  }

  /* ---------------------------------------------------------------- 휠 */

  private setArmed(armed: boolean) {
    if (armed === this.armed) return;
    this.armed = armed;
    this.events.onArmed(armed);
    if (armed) this.hideNotice();
  }

  private hideNotice = () => {
    window.clearTimeout(this.noticeTimer);
    this.noticeTimer = 0;
    this.events.onNotice(false);
  };

  private onWheel = (e: WheelEvent) => {
    const zoomKey = e.ctrlKey || e.metaKey;
    if (!this.armed && !zoomKey) {
      /* 페이지 스크롤은 그대로 둔다. 확대를 켜는 법만 잠깐 알린다. */
      if (!this.noticeTimer) this.events.onNotice(true);
      window.clearTimeout(this.noticeTimer);
      this.noticeTimer = window.setTimeout(this.hideNotice, 1500);
      return;
    }
    let dy = e.deltaY;
    if (e.deltaMode === 1) dy *= 32;
    else if (e.deltaMode === 2) dy *= 400;
    /* 궤도까지 다 나온 뒤에 더 내리는 휠은 페이지 스크롤로 돌려준다(확대를 끄고 지나가게 한다).
       다만 축소하던 손길이 남아 굴러온 휠은 삼켜서 페이지가 덜컥 내려가지 않게 한다. */
    if (!zoomKey && dy > 0 && this.z < 1e-4 && !this.zTween) {
      if (e.timeStamp - this.lastZoomWheel > 700) {
        this.setArmed(false);
        return;
      }
      this.lastZoomWheel = e.timeStamp;
      e.preventDefault();
      return;
    }
    e.preventDefault();
    if (!dy) return;
    this.lastZoomWheel = e.timeStamp;
    /* 휠을 한 차례 굴려서는(트랙패드의 미끄러짐까지) 이웃 장면까지만 간다.
       그러지 않으면 도심 도로를 보지도 못하고 집 안까지 지나쳐 버린다. 잠깐 쉬었다 굴리면 다음 장면으로 간다. */
    if (e.timeStamp - this.lastWheel > WHEEL_PAUSE) {
      this.wheelSpan = [Math.max(0, Math.ceil(this.z - 1e-3) - 1), Math.min(SCENES - 1, Math.floor(this.z + 1e-3) + 1)];
    }
    this.lastWheel = e.timeStamp;
    /* 트랙패드 핀치는 Ctrl+휠로 오고 값이 작다. */
    const pinch = e.ctrlKey && Math.abs(dy) < 40;
    this.nudgeZ(clamp(-dy * (pinch ? 0.014 : 0.0025), -0.3, 0.3), this.wheelSpan[0], this.wheelSpan[1]);
    this.settleSoon(170);
  };

  private onSafariGesture = (e: Event) => {
    e.preventDefault();
    const scale = (e as Event & { scale?: number }).scale ?? 1;
    if (e.type === "gesturestart") {
      this.gestureZ0 = this.z;
    } else if (e.type === "gesturechange") {
      this.nudgeZ(clamp(this.gestureZ0 + clamp(Math.log(scale) / Math.log(2.2), -1, 1), 0, SCENES - 1) - this.z);
    } else {
      this.settle();
    }
  };

  /* ---------------------------------------------------------------- 포인터 */

  private onPointerDown = (e: PointerEvent) => {
    const target = e.target as Element | null;
    if (target?.closest("[data-ui]")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (e.pointerType !== "touch") this.setArmed(true);

    if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()];
      this.endDrag();
      this.gesture = { kind: "pinch", d0: Math.max(24, Math.hypot(a.x - b.x, a.y - b.y)), z0: this.z, stepped: false };
      this.stopZ();
      window.clearTimeout(this.settleTimer);
      return;
    }
    if (this.pointers.size > 2) return;
    this.stopLook();
    this.gesture = {
      kind: "press",
      id: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      look0: this.look[this.scene],
      width: this.stage.getBoundingClientRect().width || 1,
      target,
      moved: false,
      drag: false,
      touch: e.pointerType === "touch",
      trail: [],
    };
  };

  private onPointerMove = (e: PointerEvent) => {
    const p = this.pointers.get(e.pointerId);
    if (!p) return;
    p.x = e.clientX;
    p.y = e.clientY;
    const g = this.gesture;
    if (!g) return;

    if (g.kind === "pinch") {
      if (this.pointers.size < 2) return;
      const [a, b] = [...this.pointers.values()];
      /* 한 번의 핀치로는 한 장면까지만 오간다. */
      const want = g.z0 + clamp(Math.log(Math.max(24, Math.hypot(a.x - b.x, a.y - b.y)) / g.d0) / Math.log(2.2), -1, 1);
      if (this.motion.matches) {
        /* 동작 줄이기: 한 번의 핀치에 한 장면만 바로 바꾼다. */
        if (!g.stepped && Math.abs(want - g.z0) >= 0.5) {
          g.stepped = true;
          this.z = clamp(Math.round(g.z0) + Math.sign(want - g.z0), 0, SCENES - 1);
          this.apply();
        }
        return;
      }
      this.nudgeZ(clamp(want, 0, SCENES - 1) - this.z);
      return;
    }

    if (g.id !== e.pointerId) return;
    const dx = e.clientX - g.x0;
    const dy = e.clientY - g.y0;
    if (!g.moved) {
      if (Math.hypot(dx, dy) < (g.touch ? 10 : 6)) return;
      g.moved = true;
      /* 끄는 것은 장면 하나에 머물러 있을 때만 받는다. */
      if (this.settled()) {
        g.drag = true;
        g.look0 = this.look[this.scene];
        g.x0 = e.clientX;
        this.stopLook();
        this.events.onPick(null);
        this.stage.dataset.drag = "true";
        try {
          this.stage.setPointerCapture(e.pointerId);
        } catch {
          /* 이미 끝난 포인터 */
        }
      }
      return;
    }
    if (!g.drag) return;
    const n = this.scene;
    const px = ((e.clientX - g.x0) * VW) / g.width;
    const [lo, hi] = LIMITS[n];
    this.look[n] = clamp(g.look0 - px * (n === 0 ? DEG_PER_PX : 1), lo, hi);
    g.trail.push([e.timeStamp, this.look[n]]);
    if (g.trail.length > 6) g.trail.shift();
    this.schedule();
  };

  private endDrag() {
    delete this.stage.dataset.drag;
  }

  private onPointerEnd = (e: PointerEvent) => {
    if (!this.pointers.delete(e.pointerId)) return;
    if (e.pointerType === "mouse" && !this.inside(e.clientX, e.clientY)) this.setArmed(false);
    const g = this.gesture;
    if (!g) return;
    if (g.kind === "pinch") {
      if (this.pointers.size < 2) {
        this.gesture = null;
        this.settle();
      }
      return;
    }
    if (g.id !== e.pointerId) return;
    this.gesture = null;
    this.endDrag();
    if (e.type !== "pointerup") return;
    if (!g.moved) this.tap(e.clientX, e.clientY, g.target);
    else if (g.drag) this.glide(g.trail, e.timeStamp);
  };

  /** 끌다 놓으면 놓을 때의 빠르기로 조금 더 미끄러지다 멈춘다. */
  private glide(trail: [number, number][], now: number) {
    if (this.motion.matches || trail.length < 2) return;
    const [t1, v1] = trail[trail.length - 1];
    const [t0, v0] = trail[0];
    if (now - t1 > 60 || t1 - t0 < 8) return;
    const n = this.scene;
    const [lo, hi] = LIMITS[n];
    /* 시점 값의 빠르기(1ms 당). 너무 빠른 손길은 눌러 둔다. */
    const cap = (hi - lo) / 260;
    let v = clamp((v1 - v0) / (t1 - t0), -cap, cap);
    if (Math.abs(v) < cap * 0.04) return;
    let last = performance.now();
    const step = (at: number) => {
      const dt = Math.min(48, at - last);
      last = at;
      this.look[n] = clamp(this.look[n] + v * dt, lo, hi);
      v *= Math.exp(-dt / 190);
      this.apply();
      const stop = Math.abs(v) < cap * 0.01 || this.look[n] <= lo || this.look[n] >= hi;
      this.lookTween = stop ? 0 : requestAnimationFrame(step);
    };
    this.stopLook();
    this.lookTween = requestAnimationFrame(step);
  }

  private inside(x: number, y: number) {
    const r = this.stage.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }

  private onPointerLeave = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && !this.gesture) this.setArmed(false);
  };

  /** 누르기: 표식이면 들어가고, 대상이면 설명을 띄운다. 빠르게 두 번 누르면 확대한다. */
  private tap(x: number, y: number, target: Element | null) {
    const now = performance.now();
    const last = this.lastTap;
    if (last && now - last.t < 320 && Math.hypot(x - last.x, y - last.y) < 30) {
      this.lastTap = null;
      this.zoomStep(1);
      return;
    }
    this.lastTap = { t: now, x, y };

    const go = target?.closest<SVGElement>("[data-go]");
    if (go) {
      const index = ["orbit", "road", "home"].indexOf(go.dataset.go ?? "");
      if (index >= 0) this.goTo(index);
      return;
    }
    const spot = target?.closest<SVGElement>("[data-spot]");
    if (!spot || !this.settled()) {
      this.events.onPick(null);
      return;
    }
    const r = this.stage.getBoundingClientRect();
    this.events.onPick({
      spot: spot.dataset.spot ?? "",
      x: clamp(((x - r.left) / r.width) * 100, 0, 100),
      y: clamp(((y - r.top) / r.height) * 100, 0, 100),
    });
  }

  /* ---------------------------------------------------------------- 키보드 */

  private onFocus = () => {
    /* 키보드로 초점을 둔 때에만 휠 확대를 켠다(터치로 누른 때에는 켜지 않는다). */
    if (this.stage.matches(":focus-visible")) this.setArmed(true);
  };

  private onFocusOut = (e: FocusEvent) => {
    if (!(e.relatedTarget instanceof Node) || !this.stage.contains(e.relatedTarget)) this.setArmed(false);
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const onStage = e.target === this.stage;
    switch (e.key) {
      case "+":
      case "=":
        this.zoomStep(1);
        break;
      case "-":
      case "_":
        this.zoomStep(-1);
        break;
      case "ArrowLeft":
        this.panStep(-1);
        break;
      case "ArrowRight":
        this.panStep(1);
        break;
      case "Escape":
        this.setArmed(false);
        this.events.onPick(null);
        return;
      case "Enter":
      case " ":
        if (!onStage) return;
        this.nextSpot();
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  /** 키보드로 장면 속 대상을 차례로 살핀다. 화면 안에 보이는 것만 고른다. */
  private nextSpot() {
    if (!this.settled()) return;
    const layer = this.layers[this.scene];
    const box = this.stage.getBoundingClientRect();
    const seen = new Map<string, { x: number; y: number }>();
    for (const el of layer.querySelectorAll<SVGElement>("[data-spot]")) {
      const id = el.dataset.spot ?? "";
      if (seen.has(id)) continue;
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      if (x < box.left + 8 || x > box.right - 8 || y < box.top + 8 || y > box.bottom - 8) continue;
      seen.set(id, { x: ((x - box.left) / box.width) * 100, y: ((y - box.top) / box.height) * 100 });
    }
    const list = [...seen];
    if (!list.length) return;
    this.lastSpot = (this.lastSpot + 1) % list.length;
    const [spot, at] = list[this.lastSpot];
    this.events.onPick({ spot, ...at });
  }
}
