---
title: "ADR-002: No guardar estado local"
description: Por qué Octoform lee GitHub en cada ejecución en lugar de guardar un registro de lo que hizo antes.
---

# ADR-002: No guardar estado local

| Atributo | Valor |
| --- | --- |
| Estado | En vigor en `1.0.0` |
| Primera evidencia pública | [`CHANGELOG.md`](https://github.com/hector-ae21/octoform/blob/v1.0.0/CHANGELOG.md), `0.1.0`, 2026-08-09: `plan` compara la configuración con los ajustes reales |
| Fecha de la decisión | No registrada |
| Motivo | No registrado en una fuente pública |

## Contexto {#context}

Una herramienta que recuerda lo que creó puede saber qué borrar cuando
desaparece una declaración. El precio es un fichero que hay que almacenar,
bloquear, compartir entre personas y pipelines, y reparar cuando no coincide con
la realidad.

## Decisión {#decision}

Octoform no guarda ningún registro entre ejecuciones. Cada ejecución lee de
GitHub el estado que necesita y lo compara con la configuración. El único fichero
que lleva trabajo de una ejecución a otra es un plan guardado, que alguien pide y
que caduca.

## Consecuencias {#consequences}

- No hay estado que respaldar, bloquear o filtrar, y cualquier máquina puede
  ejecutar un plan.
- GitHub es la única fuente de verdad, así que un cambio hecho a mano se detecta.
- Un recurso que desaparece del fichero no se puede reconocer como "creado
  antes". Esto encaja con [ADR-001](adr-001-omission-means-unmanaged.md): el
  borrado hay que escribirlo.
- Un cambio de nombre hay que declararlo con `rename_from`, porque ninguna
  memoria conecta el nombre antiguo con el nuevo.
- Cada ejecución gasta peticiones en leer, en proporción a lo que examina.

## Evidencia {#evidence}

- [`src/commands/plan.ts`](https://github.com/hector-ae21/octoform/blob/v1.0.0/src/commands/plan.ts)
- [`src/config/plan-artifact.ts`](https://github.com/hector-ae21/octoform/blob/v1.0.0/src/config/plan-artifact.ts)
- [`plan.test.ts`](https://github.com/hector-ae21/octoform/blob/v1.0.0/test/plan.test.ts): "a rename without rename_from is refused, whatever layer declared it"
