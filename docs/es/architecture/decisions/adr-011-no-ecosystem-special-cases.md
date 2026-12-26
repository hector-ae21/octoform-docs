---
title: "ADR-011: Dejar el conocimiento del ecosistema fuera del código"
description: Por qué Octoform no tiene ninguna idea incorporada de qué es una biblioteca, un plugin o una aplicación.
---

# ADR-011: Dejar el conocimiento del ecosistema fuera del código

| Atributo | Valor |
| --- | --- |
| Estado | En vigor en `1.0.0` |
| Primera evidencia pública | [`CONTRIBUTING.md`](https://github.com/hector-ae21/octoform/blob/v1.0.0/CONTRIBUTING.md), por primera vez en `0.1.0`, 2026-08-09 |
| Fecha de la decisión | No registrada |
| Motivo | Expresado en la guía de contribución |

## Contexto {#context}

Una herramienta de gobernanza nace de repositorios concretos, y es fácil enseñarle
sus convenciones: una regla para plugins, otra para paquetes. Cada regla así hace
la herramienta útil para un grupo y extraña para el siguiente.

## Decisión {#decision}

El código nunca comprueba un ecosistema, una plataforma ni una convención. Los
tipos son nombres que elige la configuración. Las reglas de clasificación miran
la visibilidad de un repositorio y los ficheros que nombra la configuración.
Cuando algo no se puede expresar, se amplía el modelo de configuración.

## Consecuencias {#consequences}

- Una cuenta personal y una organización ejecutan el mismo programa con un
  fichero distinto.
- El producto no trae políticas prefabricadas. Ocupan su lugar los ejemplos y las
  importaciones compartidas.
- Cada tipo lo tiene que describir quien lo usa.
- Nada hace cumplir la regla automáticamente; depende de la revisión.

## Evidencia {#evidence}

- [`CONTRIBUTING.md`](https://github.com/hector-ae21/octoform/blob/v1.0.0/CONTRIBUTING.md), "The one rule about the codebase"
- [`classify.test.ts`](https://github.com/hector-ae21/octoform/blob/v1.0.0/test/classify.test.ts): "a rule with an empty condition is a catch-all"
- [`src/core/classify.ts`](https://github.com/hector-ae21/octoform/blob/v1.0.0/src/core/classify.ts)
