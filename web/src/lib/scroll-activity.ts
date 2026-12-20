let scrolling = false;
let idleTimer: ReturnType<typeof setTimeout> | null = null;

export function isPageScrolling() {
  return scrolling;
}

export function observeScrollActivity() {
  if (typeof window === "undefined") return () => {};

  const root = document.documentElement;
  let frame = 0;

  const markScrolling = () => {
    if (!scrolling) {
      scrolling = true;
      root.classList.add("kh-scrolling");
    }

    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      scrolling = false;
      idleTimer = null;
      root.classList.remove("kh-scrolling");
    }, 180);
  };

  const onScrollActivity = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      markScrolling();
    });
  };

  window.addEventListener("scroll", onScrollActivity, { passive: true });
  window.addEventListener("wheel", onScrollActivity, { passive: true });
  window.addEventListener("touchmove", onScrollActivity, { passive: true });

  return () => {
    window.removeEventListener("scroll", onScrollActivity);
    window.removeEventListener("wheel", onScrollActivity);
    window.removeEventListener("touchmove", onScrollActivity);
    if (frame) cancelAnimationFrame(frame);
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = null;
    scrolling = false;
    root.classList.remove("kh-scrolling");
  };
}
