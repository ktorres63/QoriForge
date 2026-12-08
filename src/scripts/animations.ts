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
    const heroSection = document.querySelector("#inicio");
    const lines = gsap.utils.toArray<HTMLElement>(".hero-line > span");
    const items = gsap.utils.toArray<HTMLElement>("[data-hero]");
    const motif = document.querySelector<HTMLElement>("[data-hero-motif]");

    if (heroSection && lines.length > 0) {
      const hero = gsap.timeline({ defaults: { ease: "power3.out" } });

      hero
        .fromTo(lines, { y: 0, yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.12 })
        .fromTo(
          items,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 },
          "-=0.7",
        );

      if (motif) {
        // El motivo andino se dibuja trazo a trazo mientras aparece
        const paths = gsap.utils.toArray<SVGPathElement>(motif.querySelectorAll(".motif-path"));
        paths.forEach((path) => {
          const length = path.getTotalLength();
          gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
        });
        hero
          .fromTo(motif, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.2)
          .to(paths, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut", stagger: 0.15 }, 0.2);

        // Desplazamiento suave del motivo al hacer scroll
        gsap.to(motif, {
          yPercent: 12,
          ease: "none",
          scrollTrigger: { trigger: heroSection, start: "top top", end: "bottom top", scrub: true },
        });
      }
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
