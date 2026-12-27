import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import TitleHeader from "../components/TitleHeader";
import { TechStackCanvas } from "../components/models/tech_logos/TechIconCardExperience";
import { techStackIcons } from "../constants";
import {
  useInViewport,
  usePerformanceProfile,
} from "../utils/usePerformanceProfile";

gsap.registerPlugin(ScrollTrigger);

const TechStack = () => {
  const sectionRef = useRef(null);
  const profile = usePerformanceProfile();
  const { isInView, hasEntered } = useInViewport(sectionRef, {
    rootMargin: "350px 0px",
    threshold: 0,
  });

  // Stable ref objects per card so Drei <View track={ref}> never rebinds unnecessarily
  const cardRefObjects = useMemo(
    () => techStackIcons.map(() => ({ current: null })),
    []
  );

  // Per-card mutable interaction state (zero React re-renders during drag/animation)
  const interactionStates = useMemo(
    () =>
      techStackIcons.map(() => ({
        dragging: false,
        pointerId: null,
        lastX: 0,
        lastY: 0,
        targetX: 0,
        targetY: 0,
        velocityY: 0,
      })),
    []
  );

  // Lazy per-card model loading as cards scroll close to the viewport
  const [loadedCards, setLoadedCards] = useState(() =>
    techStackIcons.map(() => typeof IntersectionObserver === "undefined")
  );

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        setLoadedCards((prev) => {
          let changed = false;
          const next = prev.slice();
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const idx = Number(entry.target.getAttribute("data-tech-index"));
            if (!Number.isNaN(idx) && !next[idx]) {
              next[idx] = true;
              changed = true;
              observer.unobserve(entry.target);
            }
          });
          return changed ? next : prev;
        });
      },
      { rootMargin: "300px 0px", threshold: 0 }
    );

    cardRefObjects.forEach((refObj) => {
      if (refObj.current) {
        observer.observe(refObj.current);
      }
    });

    return () => observer.disconnect();
  }, [cardRefObjects]);

  // Preserve GSAP entrance animation for tech cards
  useGSAP(
    () => {
      gsap.fromTo(
        ".tech-card",
        {
          y: 50,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power2.inOut",
          stagger: 0.2,
          scrollTrigger: {
            trigger: "#skills",
            start: "top center",
          },
        }
      );
    },
    { scope: sectionRef }
  );

  // Lightweight horizontal-first pointer drag rotation (scroll-safe via touch-action: pan-y)
  const handlePointerDown = useCallback(
    (index) => (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      const state = interactionStates[index];
      if (!state) return;

      state.dragging = true;
      state.pointerId = event.pointerId;
      state.lastX = event.clientX;
      state.lastY = event.clientY;
      state.velocityY = 0;

      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
    },
    [interactionStates]
  );

  const handlePointerMove = useCallback(
    (index) => (event) => {
      const state = interactionStates[index];
      if (!state || !state.dragging || state.pointerId !== event.pointerId) {
        return;
      }

      const dx = event.clientX - state.lastX;
      const dy = event.clientY - state.lastY;
      state.lastX = event.clientX;
      state.lastY = event.clientY;

      const deltaY = dx * 0.012;
      state.targetY += deltaY;
      state.velocityY = deltaY * 0.85;

      // Subtle vertical tilt only on mouse/fine pointer so touch scroll stays clean
      if (event.pointerType === "mouse") {
        state.targetX = Math.max(
          -0.45,
          Math.min(0.45, state.targetX + dy * 0.008)
        );
      }
    },
    [interactionStates]
  );

  const handlePointerEnd = useCallback(
    (index) => (event) => {
      const state = interactionStates[index];
      if (!state) return;
      if (
        state.pointerId !== null &&
        event.pointerId !== undefined &&
        state.pointerId !== event.pointerId
      ) {
        return;
      }

      state.dragging = false;
      state.pointerId = null;
    },
    [interactionStates]
  );

  return (
    <div id="skills" ref={sectionRef} className="flex-center section-padding">
      <div className="w-full h-full md:px-10 px-5">
        <TitleHeader
          title="How I Can Contribute & My Key Skills"
          sub="🤝 What I Bring to the Table"
        />
        <div className="tech-grid">
          {techStackIcons.map((techStackIcon, index) => (
            <div
              key={techStackIcon.name}
              className="card-border tech-card overflow-hidden group xl:rounded-full rounded-lg"
            >
              <div className="tech-card-animated-bg" />
              <div className="tech-card-content">
                <div
                  ref={(el) => {
                    cardRefObjects[index].current = el;
                  }}
                  data-tech-index={index}
                  className="tech-icon-wrapper select-none touch-pan-y cursor-grab active:cursor-grabbing"
                  onPointerDown={handlePointerDown(index)}
                  onPointerMove={handlePointerMove(index)}
                  onPointerUp={handlePointerEnd(index)}
                  onPointerCancel={handlePointerEnd(index)}
                  onPointerLeave={handlePointerEnd(index)}
                />
                <div className="padding-x w-full">
                  <p>{techStackIcon.name}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Single shared WebGL Canvas rendering all 14 technology icon <View>s */}
      {hasEntered && (
        <TechStackCanvas
          models={techStackIcons}
          cardRefObjects={cardRefObjects}
          loadedCards={loadedCards}
          interactionStates={interactionStates}
          profile={profile}
          isInView={isInView}
        />
      )}
    </div>
  );
};

export default TechStack;
