import { useEffect, useRef, useState } from "react";

const hiddenByDirection = {
  up: "translate-y-7",
  left: "-translate-x-6",
  right: "translate-x-6",
  none: "translate-y-0",
};

export default function ScrollReveal({
  as: Tag = "div",
  children,
  className = "",
  delay = 0,
  direction = "up",
  threshold = 0.12,
  ...props
}) {
  const nodeRef = useRef(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return true;
    return (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  });

  useEffect(() => {
    const node = nodeRef.current;
    if (!node || visible || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold, rootMargin: "0px 0px -6% 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, visible]);

  return (
    <Tag
      ref={nodeRef}
      className={`${className} transform-gpu transition-[opacity,transform] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none ${
        visible
          ? "translate-x-0 translate-y-0 opacity-100"
          : `${hiddenByDirection[direction] || hiddenByDirection.up} opacity-0`
      }`}
      style={{ transitionDelay: visible ? `${delay}ms` : "0ms" }}
      {...props}
    >
      {children}
    </Tag>
  );
}
