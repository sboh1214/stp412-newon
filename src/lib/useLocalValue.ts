"use client";

import { useCallback, useSyncExternalStore } from "react";

const EVENT = "newon-local-value";

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * localStorage 의 문자열 값 하나를 읽고 쓴다. 서버 렌더링 때는 null.
 * 독자 투표의 "내 선택"처럼 이 브라우저에만 남기는 값에 쓴다.
 */
export function useLocalValue(key: string) {
  const subscribe = useCallback((onChange: () => void) => {
    window.addEventListener("storage", onChange);
    window.addEventListener(EVENT, onChange);
    return () => {
      window.removeEventListener("storage", onChange);
      window.removeEventListener(EVENT, onChange);
    };
  }, []);

  const value = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );

  const set = useCallback(
    (next: string | null) => {
      try {
        if (next === null) window.localStorage.removeItem(key);
        else window.localStorage.setItem(key, next);
      } catch {
        /* 저장이 막힌 환경(사생활 보호 모드 등)에서는 화면에만 반영되지 않는다 */
      }
      window.dispatchEvent(new Event(EVENT));
    },
    [key],
  );

  return [value, set] as const;
}
