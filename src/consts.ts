export const SITE = {
  name: "QoriForge",
  title: "QoriForge · Desarrollo web con precisión e identidad",
  description:
    "Diseñamos y construimos sitios y aplicaciones web rápidos, accesibles y hechos a medida, con precisión de ingeniería y una identidad andina sutil.",
  /** Dirección de contacto que se muestra en el sitio. */
  email: "hola@qoriforge.com",
} as const;

/** Navegación principal (anclas de la página de inicio). */
export const NAV_LINKS = [
  { href: "#servicios", label: "Servicios" },
  { href: "#proceso", label: "Proceso" },
  { href: "#stack", label: "Stack" },
  { href: "#estudio", label: "Estudio" },
] as const;
