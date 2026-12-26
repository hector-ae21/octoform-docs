---
title: Requisitos
description: Qué se le pide a Octoform 1.x, quién lo pide y dónde se describe cada requisito.
---

# Requisitos

Estas páginas dicen qué hace Octoform para las personas y los programas que lo usan,
con independencia de cómo está construido. Diecisiete casos de uso describen las
peticiones que alguien puede hacer. La
[especificación suplementaria](supplementary-specification.md) enumera las reglas que
se cumplen en todos ellos.

Las páginas usan los mismos nombres. Un caso de uso tiene un identificador, una
[especificación](use-cases/index.md) y un lugar en el
[contexto del operador](operator-context.md), así que puedes pasar de una página a
otra por su nombre.

## Qué responde cada página {#what-each-page-answers}

| Página | Pregunta que responde | Dónde |
| --- | --- | --- |
| Visión | Qué problema resuelve Octoform, para quién y qué deja fuera | [Visión](vision.md) |
| Partes interesadas | A qué preocupaciones responden los requisitos | [Partes interesadas](stakeholders.md) |
| Glosario | Qué significa cada término, en una sola definición | [Glosario](glossary.md) |
| Catálogo de actores | Quién o qué interactúa con Octoform, y con qué autoridad | [Actores y casos de uso](actors-and-use-cases.md) |
| Diagramas de actores y casos de uso | Qué objetivos puede alcanzar cada actor, y cómo unos objetivos incluyen o extienden a otros | [Actores y casos de uso](actors-and-use-cases.md) |
| Contexto del operador | Qué tiene el operador en cada punto, y qué caso de uso lo mueve | [Contexto del operador](operator-context.md) |
| Especificaciones de casos de uso | La conversación dentro de un caso de uso, turno a turno | [Catálogo de especificaciones](use-cases/index.md) |
| Especificación suplementaria | Las reglas de negocio y los requisitos de calidad que no pertenecen a un solo caso de uso | [Especificación suplementaria](supplementary-specification.md) |
| Contexto del sistema | La frontera estructural y los sistemas externos que la rodean | [Contexto del sistema](system-context.md) |
| Modelos de estados de las entidades | El ciclo de vida de un cambio y de una configuración | [Modelos de estados](../behavior/state-models.md) |

## Nombres e identificadores {#names-and-identifiers}

Un caso de uso se llama como la operación que alguien pide, por ejemplo
`planChanges()`. Su identificador, de `UC-01` a `UC-19`, nunca cambia. Los nombres
no son comandos ni funciones: cada especificación da el comando.

## Lo que no tiene un caso de uso propio {#what-has-no-use-case-of-its-own}

| Tema | Dónde se describe |
| --- | --- |
| La clase de salida de una ejecución | El [contrato de ejecución](../../commands/execution-contract.md) define las clases, y cada especificación enumera aquellas en las que puede terminar |
| La ejecución en una pipeline | Un job hace las mismas peticiones que una persona, sin preguntas interactivas. Consulta los [patrones de automatización](../delivery/automation-patterns.md). |
| El uso de la biblioteca | Una aplicación hace las mismas peticiones mediante funciones exportadas. Consulta [actores y casos de uso](actors-and-use-cases.md#embedding-is-a-route-not-a-goal). |

## Orden de lectura {#reading-order}

1. [Visión](vision.md) para el problema y los límites.
2. [Actores y casos de uso](actors-and-use-cases.md) para ver quién quiere qué.
3. [Contexto del operador](operator-context.md) para ver cómo se conectan los objetivos.
4. Una [especificación](use-cases/index.md) para la conversación que te interese.
5. [Especificación suplementaria](supplementary-specification.md) para las reglas que
   se cumplen en todas ellas.

Ten a mano el [glosario](glossary.md): las demás páginas usan sus términos sin
volver a definirlos.

## De dónde salen los requisitos {#where-the-requirements-come-from}

Estos requisitos se recuperaron del paquete publicado `1.0.0`: su código fuente,
sus pruebas, sus documentos públicos y su changelog. Describen lo que hace el
producto. Cuando un motivo o una fecha no son públicos, la página dice que no
consta. La
[matriz de trazabilidad](../verification/traceability-matrix.md) enlaza cada uno
con su evidencia y muestra los que no tienen ninguna.
