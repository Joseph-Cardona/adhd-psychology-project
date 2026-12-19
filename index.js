gsap.registerPlugin(Observer, ScrollToPlugin, SplitText);

document.addEventListener("DOMContentLoaded", () => {
  const screens = gsap.utils.toArray(".screen");
  let index = 0;
  let busy = false;
  let driving = false;
  let pendingGesture = false;
  const screenSplits = [];

  const topOf = (el) => el.getBoundingClientRect().top + window.scrollY;

  screens.forEach((screen, i) => {
    if (i === 0) return;
    gsap.set(screen.querySelectorAll("h2, p, img, a, h3:not(#moredown)"), { autoAlpha: 0 });
  });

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
        if (index > 0) animateScreen(index);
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

  function animateScreen(i) {
    const screen = screens[i];
    if (!screen || i === 0) return;

    const h2 = screen.querySelector("h2");
    const ps = screen.querySelectorAll("p");
    const imgs = screen.querySelectorAll("img");
    const links = screen.querySelectorAll("a");
    const h3s = screen.querySelectorAll("h3:not(#moredown)");

    if (!screenSplits[i]) {
      screenSplits[i] = [];
      ps.forEach((p) => {
        screenSplits[i].push(SplitText.create(p, { type: "words" }));
      });
    }

    const tl = gsap.timeline();

    if (h2) {
      tl.fromTo(h2, { y: 36, autoAlpha: 0 }, { duration: 0.55, y: 0, autoAlpha: 1, ease: "power2.out" }, 0);
    }

    ps.forEach((p, idx) => {
      const split = screenSplits[i][idx];
      if (split) {
        gsap.set(p, { autoAlpha: 1 });
        gsap.set(split.words, { autoAlpha: 0 });
        tl.fromTo(split.words, { y: 16, autoAlpha: 0 }, {
          duration: 0.4,
          y: 0,
          autoAlpha: 1,
          stagger: 0.016,
          ease: "power2.out",
        }, 0.12 + idx * 0.04);
      } else {
        tl.fromTo(p, { y: 18, autoAlpha: 0 }, { duration: 0.45, y: 0, autoAlpha: 1, ease: "power2.out" }, 0.12 + idx * 0.04);
      }
    });

    imgs.forEach((img) => {
      tl.fromTo(img, { scale: 0.84, autoAlpha: 0 }, { duration: 0.65, scale: 1, autoAlpha: 1, ease: "back.out(1.3)" }, 0.08);
    });

    links.forEach((a, idx) => {
      tl.fromTo(a, { y: 14, autoAlpha: 0 }, { duration: 0.35, y: 0, autoAlpha: 1, ease: "power2.out" }, 0.25 + idx * 0.07);
    });

    h3s.forEach((h3) => {
      tl.fromTo(h3, { y: 10, autoAlpha: 0 }, { duration: 0.35, y: 0, autoAlpha: 1 }, 0.2);
    });
  }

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
