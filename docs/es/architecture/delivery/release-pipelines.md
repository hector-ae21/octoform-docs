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

![Diagrama de secuencia UML de la publicación de la aplicación: una fusión revisada en la rama de versión, una versión comprobada y etiquetada, publicación de confianza en npm y una GitHub Release con los ficheros de referencia](../../../assets/diagrams/release-pipelines.svg)

</div>

[Abrir la fuente PlantUML](../../../assets/diagrams/sources/release-pipelines.puml)

La verificación completa se ejecuta en cada pull request, en Node.js 22, 24 y 26.
Después, una fusión revisada en la rama de versión comprueba los metadatos de la
versión y crea una etiqueta de Git anotada. El workflow de publicación arranca con
esa etiqueta: comprueba que coincide con la versión del paquete, que la versión no
se publicó desde otro commit y que los ficheros de referencia generados están al
día. Publica en npm mediante la publicación de confianza con OIDC y con
procedencia, crea la GitHub Release y adjunta los ficheros de referencia con sus
sumas de comprobación.

## Publicación de la documentación {#documentation-release}

<div class="site-diagram" role="region" aria-label="Diagrama de secuencia UML desplazable de la publicación de la documentación" tabindex="0" markdown>

![Diagrama de secuencia UML de la publicación de la documentación: una fusión revisada en la rama por defecto, verificación, una etiqueta de publicación, un despliegue versionado en GitHub Pages y una comprobación de las direcciones publicadas](../../../assets/diagrams/documentation-release-pipeline.svg)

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
