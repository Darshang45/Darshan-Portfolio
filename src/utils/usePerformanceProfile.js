import { useEffect, useMemo, useState } from "react";

const getMatches = (query) => {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia(query).matches;
};

const computeProfile = () => {
  if (typeof window === "undefined") {
    return {
      isMobile: false,
      isTablet: false,
      isCoarsePointer: false,
      isLowPower: false,
      reduceMotion: false,
      dpr: [1, 1.5],
      antialias: true,
      shadows: true,
      powerPreference: "default",
      envIntensity: 0.75,
      animSpeed: 1,
    };
  }

  const isMobile = getMatches("(max-width: 768px)");
  const isTablet = getMatches("(max-width: 1024px)");
  const isCoarsePointer = getMatches("(pointer: coarse)");
  const reduceMotion = getMatches("(prefers-reduced-motion: reduce)");

  const deviceMemory =
    typeof navigator !== "undefined" && typeof navigator.deviceMemory === "number"
      ? navigator.deviceMemory
      : null;
  const cores =
    typeof navigator !== "undefined" &&
    typeof navigator.hardwareConcurrency === "number"
      ? navigator.hardwareConcurrency
      : null;

  const isLowPower =
    isMobile ||
    (deviceMemory !== null && deviceMemory <= 4) ||
    (cores !== null && cores <= 4);

  if (isMobile || isLowPower) {
    return {
      isMobile,
      isTablet,
      isCoarsePointer,
      isLowPower: true,
      reduceMotion,
      dpr: [1, 1.25],
      antialias: false,
      shadows: false,
      powerPreference: "low-power",
      envIntensity: 0.55,
      animSpeed: reduceMotion ? 0 : 0.75,
    };
  }

  if (isTablet) {
    return {
      isMobile: false,
      isTablet: true,
      isCoarsePointer,
      isLowPower: false,
      reduceMotion,
      dpr: [1, 1.5],
      antialias: true,
      shadows: false,
      powerPreference: "default",
      envIntensity: 0.65,
      animSpeed: reduceMotion ? 0 : 0.85,
    };
  }

  return {
    isMobile: false,
    isTablet: false,
    isCoarsePointer,
    isLowPower: false,
    reduceMotion,
    dpr: [1, 1.75],
    antialias: true,
    shadows: true,
    powerPreference: "default",
    envIntensity: 0.8,
    animSpeed: reduceMotion ? 0 : 1,
  };
};

export const usePerformanceProfile = () => {
  const [profile, setProfile] = useState(() => computeProfile());

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;

    const queries = [
      window.matchMedia("(max-width: 768px)"),
      window.matchMedia("(max-width: 1024px)"),
      window.matchMedia("(pointer: coarse)"),
      window.matchMedia("(prefers-reduced-motion: reduce)"),
    ];

    const handleChange = () => setProfile(computeProfile());

    queries.forEach((mq) => {
      if (mq.addEventListener) {
        mq.addEventListener("change", handleChange);
      } else {
        mq.addListener(handleChange);
      }
    });

    return () => {
      queries.forEach((mq) => {
        if (mq.removeEventListener) {
          mq.removeEventListener("change", handleChange);
        } else {
          mq.removeListener(handleChange);
        }
      });
    };
  }, []);

  return useMemo(() => profile, [profile]);
};

export const useInViewport = (
  ref,
  { rootMargin = "200px 0px", threshold = 0 } = {}
) => {
  const noObserver = typeof IntersectionObserver === "undefined";
  const [isInView, setIsInView] = useState(noObserver);
  const [hasEntered, setHasEntered] = useState(noObserver);

  useEffect(() => {
    const el = ref?.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const visible = Boolean(entry && entry.isIntersecting);
        setIsInView(visible);
        if (visible) {
          setHasEntered(true);
        }
      },
      { rootMargin, threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin, threshold]);

  return { isInView, hasEntered };
};
