export const SITE = {
  name: "QoriForge",
  title: "QoriForge · Desarrollo web con precisión e identidad",
  description:
    "Diseñamos y construimos sitios y aplicaciones web rápidos, accesibles y hechos a medida, con precisión de ingeniería y una identidad andina sutil.",
  /** Dirección de contacto que se muestra en el sitio. */
  email: "hola@qoriforge.com",
  /** Enlaces sociales; ajusta los handles si cambian. */
  social: {
    facebook: "https://www.facebook.com/profile.php?id=61595055997006",
    instagram: "https://www.instagram.com/",
  },
  /** WhatsApp: número internacional sin signos ni espacios. */
  whatsapp: {
    number: "51986233272",
    display: "+51 986 233 272",
  },
} as const;

/** Navegación principal (anclas de la página de inicio). */
export const NAV_LINKS = [
  { href: "/#servicios", label: "Servicios" },
  { href: "/proyectos", label: "Proyectos" },
  { href: "/#proceso", label: "Proceso" },
  { href: "/#estudio", label: "Estudio" },
] as const;
