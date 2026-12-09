import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

/**
 * Animaciones de QoriForge.
 * - Todo el movimiento respeta `prefers-reduced-motion` mediante `gsap.matchMedia`.
 * - Los estados iniciales los define CSS (ver global.css); GSAP anima desde ahí
 *   usando `fromTo` para no depender del valor calculado.
 * - Cada animación se crea solo si existen sus elementos, de modo que el script
 *   sea seguro en cualquier página (por ejemplo, la 404).
 * - Si algo falla al inicializar, se retira la clase "js" y el contenido
 *   queda visible en su estado estático.
 */
function initAnimations(): void {
  const mm = gsap.matchMedia();

  // Entrada del hero y revelados al hacer scroll (solo con movimiento permitido)
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const lines = gsap.utils.toArray<HTMLElement>(".hero-line > span");
    const items = gsap.utils.toArray<HTMLElement>("[data-hero]");

    if (lines.length > 0) {
      const hero = gsap.timeline({ defaults: { ease: "power3.out" } });

      hero.fromTo(lines, { y: 0, yPercent: 120 }, { yPercent: 0, duration: 1.1, stagger: 0.12 }).fromTo(
        items,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 },
        "-=0.7",
      );
    }

    gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
      const delay = Number(element.dataset.revealDelay ?? 0);
      gsap.fromTo(
        element,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          delay,
          ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 88%", once: true },
        },
      );
    });
  });

  // Móvil: revelado vertical de cada tarjeta en la lista.
  mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
    gsap.utils.toArray<HTMLElement>("[data-service-card]").forEach((card) => {
      gsap.fromTo(
        card,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: card, start: "top 86%", once: true },
        },
      );
    });
  });

  // Escritorio: carrusel horizontal fijado, con controles y navegación por teclado.
  mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
    const stage = document.querySelector<HTMLElement>("[data-services-stage]");
    const heading = document.querySelector<HTMLElement>("[data-services-heading]");
    const viewport = document.querySelector<HTMLElement>("[data-services-viewport]");
    const track = document.querySelector<HTMLElement>("[data-services-track]");
    const controls = document.querySelector<HTMLElement>("[data-services-controls]");
    const prev = document.querySelector<HTMLButtonElement>("[data-services-prev]");
    const next = document.querySelector<HTMLButtonElement>("[data-services-next]");
    const current = document.querySelector<HTMLElement>("[data-services-current]");
    const dots = gsap.utils.toArray<HTMLButtonElement>("[data-services-dot]");
    const slides = gsap.utils.toArray<HTMLElement>("[data-service-card]");

    if (!stage || !viewport || !track || slides.length < 2) return;

    let activeIndex = 0;
    let trigger: ScrollTrigger | undefined;

    const updateUI = (index: number) => {
      activeIndex = Math.max(0, Math.min(slides.length - 1, index));

      slides.forEach((slide, slideIndex) => {
        const isActive = slideIndex === activeIndex;
        slide.toggleAttribute("inert", !isActive);
        slide.setAttribute("aria-hidden", String(!isActive));
      });

      if (current) current.textContent = String(activeIndex + 1).padStart(2, "0");
      if (prev) prev.disabled = activeIndex === 0;
      if (next) next.disabled = activeIndex === slides.length - 1;
      dots.forEach((dot, dotIndex) => {
        dot.setAttribute("aria-current", String(dotIndex === activeIndex));
      });
    };

    const goTo = (index: number) => {
      if (!trigger) return;
      const targetIndex = Math.max(0, Math.min(slides.length - 1, index));
      const progress = targetIndex / (slides.length - 1);
      const targetScroll = trigger.start + (trigger.end - trigger.start) * progress;

      gsap.to(window, {
        scrollTo: targetScroll,
        duration: 0.7,
        ease: "power2.inOut",
      });
    };

    const goPrev = () => goTo(activeIndex - 1);
    const goNext = () => goTo(activeIndex + 1);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

      const stageRect = stage.getBoundingClientRect();
      const isPinned = !!trigger?.isActive && stageRect.top >= 0 && stageRect.top < window.innerHeight;
      if (!isPinned) return;

      const focused = document.activeElement;
      const isInCarousel =
        focused === document.body ||
        (focused instanceof Node && (!!controls?.contains(focused) || !!viewport.contains(focused)));

      if (!isInCarousel) return;

      event.preventDefault();
      goTo(activeIndex + (event.key === "ArrowRight" ? 1 : -1));
    };

    const dotHandlers = dots.map((dot, index) => {
      const handler = () => goTo(index);
      dot.addEventListener("click", handler);
      return { dot, handler };
    });

    prev?.addEventListener("click", goPrev);
    next?.addEventListener("click", goNext);
    window.addEventListener("keydown", onKeyDown);

    gsap.set(slides, { opacity: 1, xPercent: 0 });
    updateUI(0);

    if (heading) {
      gsap.to(heading, {
        opacity: 0,
        y: -24,
        ease: "none",
        scrollTrigger: {
          trigger: stage,
          start: "top 75%",
          end: "top 30%",
          scrub: true,
        },
      });
    }

    const tween = gsap.to(track, {
      x: () => -(track.scrollWidth - viewport.clientWidth),
      ease: "none",
      scrollTrigger: {
        trigger: stage,
        start: "center 54%",
        end: () => `+=${(slides.length - 1) * window.innerHeight * 0.8}`,
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          updateUI(Math.round(self.progress * (slides.length - 1)));
        },
        onRefresh: (self) => {
          updateUI(Math.round(self.progress * (slides.length - 1)));
        },
      },
    });

    trigger = tween.scrollTrigger;

    return () => {
      prev?.removeEventListener("click", goPrev);
      next?.removeEventListener("click", goNext);
      window.removeEventListener("keydown", onKeyDown);
      dotHandlers.forEach(({ dot, handler }) => dot.removeEventListener("click", handler));
      slides.forEach((slide) => {
        slide.removeAttribute("inert");
        slide.removeAttribute("aria-hidden");
      });
      gsap.killTweensOf(window);
    };
  });

  // Línea de progreso del proceso (solo escritorio y con movimiento permitido)
  mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
    const fill = document.querySelector(".process-fill");
    const process = document.querySelector("#proceso");
    if (!fill || !process) return;

    gsap.fromTo(
      fill,
      { scaleX: 0, transformOrigin: "left center" },
      {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { trigger: process, start: "top 60%", end: "center 45%", scrub: 0.6 },
      },
    );
  });

  // Limpieza si Astro sustituye la página (por ejemplo, con Client Router)
  document.addEventListener("astro:before-swap", () => mm.revert(), { once: true });
}

try {
  initAnimations();
} catch (error) {
  document.documentElement.classList.remove("js");
  console.error(error);
}
