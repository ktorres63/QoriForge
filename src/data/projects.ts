export interface Project {
  title: string;
  category: string;
  year: string;
  description: string;
  image: string;
  imageAlt: string;
  href: string;
  tags: string[];
}

/**
 * Proyectos realizados.
 *
 * Añade aquí cada proyecto cuando tengas su contenido definitivo:
 *
 * {
 *   title: "Nombre del proyecto",
 *   category: "Sitio web",
 *   year: "2026",
 *   description: "Qué problema resolvía y qué se construyó.",
 *   image: "/proyectos/nombre.png",
 *   imageAlt: "Descripción breve de la imagen",
 *   href: "https://ejemplo.com",
 *   tags: ["Astro", "Diseño UI/UX"],
 * }
 *
 * No se muestran proyectos inventados: si el array está vacío, la sección
 * muestra un estado de preparación.
 */
export const projects: Project[] = [];
