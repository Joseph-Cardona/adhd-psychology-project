gsap.registerPlugin(Observer, ScrollToPlugin, SplitText);

document.addEventListener("DOMContentLoaded", () => {
  const screens = gsap.utils.toArray(".screen");
  let index = 0;
  let busy = false;
  let driving = false;
  let pendingGesture = false;

  const topOf = (el) => el.getBoundingClientRect().top + window.scrollY;

  function settle(next, fromWheel) {
    const clamped = Math.max(0, Math.min(screens.length - 1, next));

    if (fromWheel) {
      if (busy) {
        pendingGesture = true;
        return;
      }
      if (clamped === index) return;
      pendingGesture = true;
    } else {
      pendingGesture = false;
    }

    busy = true;
    index = clamped;
    driving = true;
    gsap.killTweensOf(window);
    gsap.to(window, {
      scrollTo: { y: topOf(screens[index]), autoKill: false },
      duration: 0.28,
      ease: "power3.out",
      overwrite: "auto",
      onComplete: () => {
        window.scrollTo(0, topOf(screens[index]));
        driving = false;
        if (!pendingGesture) busy = false;
      },
    });
  }

  Observer.create({
    target: window,
    type: "wheel,touch",
    wheelSpeed: -1,
    tolerance: 12,
    preventDefault: true,
    onStopDelay: 0.15,
    onUp: () => settle(index + 1, true),
    onDown: () => settle(index - 1, true),
    onStop: () => {
      pendingGesture = false;
      if (!driving) busy = false;
    },
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "PageDown") {
      event.preventDefault();
      settle(index + 1, false);
    } else if (event.key === "ArrowUp" || event.key === "PageUp") {
      event.preventDefault();
      settle(index - 1, false);
    }
  });

  document.fonts.ready.then(() => {
    const titleSplit = SplitText.create("#title", { type: "chars" });
    const subtitleSplit = SplitText.create("#subtitle", { type: "words" });
    const moredown = SplitText.create("#moredown", { type: "words" });

    gsap.timeline()
      .from(titleSplit.chars, { duration: 2, y: -50, autoAlpha: 0, stagger: 0.75 }, 0)
      .from(subtitleSplit.words, { duration: 2, y: 75, autoAlpha: 0, stagger: 0.75 }, 0)
      .from(moredown.words, { duration: 0.75, y: 75, autoAlpha: 0, stagger: 0 });
  });
});
