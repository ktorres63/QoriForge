import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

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
