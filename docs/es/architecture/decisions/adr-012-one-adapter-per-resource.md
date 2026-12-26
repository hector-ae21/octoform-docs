---
title: "ADR-012: Un adaptador para cada familia de recursos"
description: Por qué todo lo relativo a un recurso que gestiona Octoform vive en un adaptador, detrás de un registro que los comprueba en conjunto.
---

# ADR-012: Un adaptador para cada familia de recursos

| Atributo | Valor |
| --- | --- |
| Estado | En vigor en `1.0.0` |
| Primera evidencia pública | [`src/resources/registry.ts`](https://github.com/hector-ae21/octoform/blob/v1.0.0/src/resources/registry.ts), `0.6.0`, 2026-12-24 |
| Fecha de la decisión | 2026-12 |
| Motivo | Expresado en los comentarios del código |

## Contexto {#context}

Lo que Octoform sabía de un recurso, como un equipo o un conjunto de reglas,
estaba repartido entre el lector, el planificador, el aplicador y la tabla de
dependencias. Añadir un recurso suponía cambiarlos todos, y nada comprobaba que
coincidieran. Un recurso se podía leer y planificar y luego no llegar al código
que lo envía.

## Decisión {#decision}

Cada familia de recursos tiene un adaptador que declara sus claves, lee, compara,
escribe e indica su orden. Un registro los comprueba todos al arrancar el
programa: cada clave tiene un único dueño y el orden es posible. Un único motor
los hace pasar por cada ejecución y garantiza un resultado por cambio.

## Consecuencias {#consequences}

- Un recurso nuevo es una carpeta y una línea en el registro.
- Las mismas pruebas se ejecutan contra todos los adaptadores: el silencio no lee
  nada, una lectura fallida bloquea y nunca adivina, un segundo plan después de
  un apply está vacío.
- La comparación sigue sin necesitar red, porque solo las partes de lectura y
  escritura reciben un cliente.
- Lo que necesitan varias familias, como resolver un nombre, vive en módulos
  compartidos. Un adaptador que se los salta repite sus errores, así que una
  revisión tiene que comprobarlo.

## Evidencia {#evidence}

- [`resource-conformance.test.ts`](https://github.com/hector-ae21/octoform/blob/v1.0.0/test/resource-conformance.test.ts) ejecuta las pruebas comunes contra todos los adaptadores
- [`resource-ownership.test.ts`](https://github.com/hector-ae21/octoform/blob/v1.0.0/test/resource-ownership.test.ts) comprueba que cada clave tiene un único dueño
- [`resource-engine.test.ts`](https://github.com/hector-ae21/octoform/blob/v1.0.0/test/resource-engine.test.ts) comprueba el orden y los resultados
