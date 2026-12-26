---
title: Garantías de publicación
description: Cómo un cambio aprobado de la documentación actualiza con seguridad la edición de su versión mayor.
---

# Garantías de publicación

Cada revisión aprobada que llega a la rama por defecto `v1.x` se publica
automáticamente después de superar la verificación de la pull request. La
publicación no requiere una rama `main` aparte ni una versión en npm.

## Verificación previa {#verification-gate}

El workflow rechaza la publicación salvo que pasen todas las comprobaciones
obligatorias:

- Validación de Markdown y ortografía.
- Pruebas de identidad de publicación y de despliegue.
- Renderizado local determinista de PlantUML.
- Análisis de los ejemplos con el parche exacto de Octoform fijado.
- Búsqueda de patrones de credenciales.
- Compilación estricta de MkDocs y validación de HTML.
- Validación de enlaces internos, anclas y enlaces externos.
- Comprobaciones de privacidad en ejecución para recursos externos.
- Comprobaciones de navegación, descarga directa, diseño adaptable y WCAG 2.2 AA.

## Resuelve tres identidades {#resolve-three-identities}

El workflow lee la dependencia exacta de Octoform en `package.json`. Esa versión
completa es el objetivo de validación reproducible. Su versión mayor da nombre a la
edición, como `1.x`, que es la versión de Mike, la entrada del selector y la ruta
pública canónica.

De forma independiente, el workflow busca las etiquetas de Git de documentación con
el mismo `MAJOR.MINOR`. Reutiliza una etiqueta ya asignada al mismo commit o
incrementa el último parche editorial para una revisión de origen nueva. Se rechazan
las versiones de paquete o de publicación preliminares, con metadatos de compilación
o incompletas.

Un commit etiquetado más antiguo se puede verificar de nuevo, pero no puede
sustituir a la edición actual ni mover los alias hacia atrás.

## Secuencia de publicación {#publication-sequence}

1. Leer la versión exacta del paquete y derivar su edición.
2. Validar la identidad de origen, los ejemplos, los diagramas, el sitio generado,
   los enlaces, la privacidad, la interacción y la accesibilidad.
3. Crear una etiqueta de Git anotada de publicación que nombre la revisión
   editorial, la edición y la versión de validación exacta.
4. Desplegar la edición con Mike y actualizar las redirecciones de las versiones
   exactas, `latest` y `stable`.
5. Ocultar del selector todas las versiones antiguas salvo la última de su versión
   mayor. Sus páginas no se tocan.
6. Validar el árbol de Pages enviado, desplegarlo y verificar por HTTPS la edición,
   las redirecciones y las versiones antiguas.
7. Crear una Release de GitHub para la etiqueta inmutable de publicación de la
   documentación.

La etiqueta de origen permanece inmutable. La edición cambia con cada versión de su
versión mayor. Las novedades deben registrarse en el
[registro de cambios](changelog.md) y llevar un aviso de disponibilidad en su
página. Un cambio que rompa lo que funcionaba abre una edición nueva.

La [arquitectura del pipeline de publicación](../architecture/delivery/release-pipelines.md)
muestra la relación entre la publicación del paquete y la de la documentación.
