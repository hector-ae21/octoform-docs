---
title: Pipelines de publicación
description: Entiende las versiones inmutables del paquete de Octoform, las publicaciones de la documentación y el despliegue de cada edición.
---

# Pipelines de publicación

La publicación de la aplicación y la de la documentación están automatizadas pero
siguen siendo distintas. La versión exacta del paquete identifica un ejecutable
inmutable. La etiqueta de publicación de la documentación identifica una revisión
editorial del origen, mientras que Mike expone la edición de la versión mayor que
describe la revisión.

## Publicación de la aplicación {#application-release}

<div class="site-diagram" role="region" aria-label="Diagrama de secuencia UML desplazable de la publicación de la aplicación" tabindex="0" markdown>

![Diagrama de secuencia UML de una publicación: fusión revisada, versión comprobada y etiquetada, ejecutables compilados para cada plataforma, publicación de confianza en npm, GitHub Release e imagen de contenedor](../../../assets/diagrams/release-pipelines.svg){ width="924" height="654" }

</div>

[Abrir la fuente PlantUML](../../../assets/diagrams/sources/release-pipelines.puml)

La verificación completa se ejecuta en cada pull request, en Node.js 22, 24 y 26.
Después, una fusión revisada en la rama de versión comprueba los metadatos de la
versión y crea una etiqueta de Git anotada. El workflow de publicación arranca con
esa etiqueta: comprueba que coincide con la versión del paquete, que la versión no
se publicó desde otro commit y que los ficheros de referencia generados están al
día. Después compila y prueba el ejecutable de cada sistema y procesador en un
runner propio; todos tienen que salir bien antes de publicar nada. Publica en npm
mediante la publicación de confianza con OIDC y con procedencia, crea la GitHub
Release y adjunta los ejecutables y los ficheros de referencia con sus sumas de
comprobación. Después de npm, compila la imagen para `linux/amd64` y
`linux/arm64` y la sube a GitHub Container Registry y después a Docker Hub.

## Publicación de la documentación {#documentation-release}

<div class="site-diagram" role="region" aria-label="Diagrama de secuencia UML desplazable de la publicación de la documentación" tabindex="0" markdown>

![Diagrama de secuencia UML de la publicación de la documentación: fusión revisada, verificación, etiqueta, despliegue versionado en Pages y comprobación](../../../assets/diagrams/documentation-release-pipeline.svg){ width="841" height="582" }

</div>

[Abrir la fuente PlantUML](../../../assets/diagrams/sources/documentation-release-pipeline.puml)

Cada revisión revisada que llega a la rama por defecto `v1.x` se verifica y
recibe una etiqueta de publicación completa e inmutable. Ese parche editorial
avanza de forma independiente dentro del `MAJOR.MINOR` de Octoform documentado.
Mike despliega la edición, como `1.x`, y no la versión exacta del paquete ni la
etiqueta editorial. Actualiza `latest` y `stable` solo tras una verificación y un
despliegue correctos.

Por ejemplo, la etiqueta de publicación `v1.0.6` puede actualizar la edición
pública `1.x` con texto comprobado contra Octoform `1.0.1`.

Consulta [Versiones](../../releases/index.md) para ver el contrato de versiones de
cara al lector.
