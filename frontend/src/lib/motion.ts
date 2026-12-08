import gsap from "gsap";

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function animateEntrance(
  target: gsap.TweenTarget,
  options?: { y?: number; duration?: number; delay?: number; stagger?: number },
): gsap.core.Tween | null {
  if (prefersReducedMotion()) return null;
  return gsap.fromTo(
    target,
    { opacity: 0, y: options?.y ?? 16 },
    {
      opacity: 1,
      y: 0,
      duration: options?.duration ?? 0.45,
      delay: options?.delay ?? 0,
      stagger: options?.stagger ?? 0.06,
      ease: "power3.out",
      clearProps: "transform",
    },
  );
}
