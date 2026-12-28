---
title: UC-05 auditRepositories()
description: Especificación del caso de uso de solo lectura que informa de qué repositorios incumplen las reglas de auditoría.
---

# UC-05 `auditRepositories()`

## Información del caso de uso {#use-case-information}

| Atributo | Valor |
| --- | --- |
| Identificador | UC-05 |
| Nombre | `auditRepositories()` |
| Actor principal | Operador del repositorio |
| Objetivo | Saber qué repositorios seleccionados incumplen las reglas de auditoría |
| Precondición | Una configuración se resuelve; hay un token disponible. No es necesario declarar ninguna regla de auditoría. |
| Postcondición de éxito | Cada hallazgo se notifica junto al repositorio que lo produjo; no se intentó nada |
| Postcondición de fallo | Falló el descubrimiento o la observación y se notifica; lo que no se pudo comprobar nunca se notifica como correcto |
| Comando | `octoform audit` |

## Diagrama de la especificación {#specification-diagram}

<div class="site-diagram" role="region" aria-label="Diagrama UML de especificación de auditRepositories, con desplazamiento" tabindex="0" markdown>

![Diagrama UML de estados que especifica la conversación de auditRepositories](../../../../assets/diagrams/uc-audit-repositories.svg){ width="776" height="842" }

</div>

[Abrir el código fuente PlantUML](../../../../assets/diagrams/sources/uc-audit-repositories.puml)

## Conversación detallada {#detailed-conversation}

| Turno | Parte | Intercambio |
| --- | --- | --- |
| 1 | Operador del repositorio | Pregunta qué repositorios seleccionados incumplen las reglas de auditoría |
| 2 | Octoform | Descubre la selección y lee los metadatos de los repositorios, sin declarar ningún valor deseado para nada de ello |
| 3 | Octoform | Notifica cada hallazgo junto al repositorio que lo produjo, nombra los repositorios archivados que omitió y dice cuándo no se pudieron leer los tipos registrados |
| 4 | Operador del repositorio | Lee los hallazgos como evidencia, no como un plan |

## Qué se comprueba {#what-is-checked}

| Regla bajo `audit` | Hallazgo | Cuándo se aplica |
| --- | --- | --- |
| `require_type` | No hay ningún tipo registrado | Siempre, salvo que sea `false` |
| `require_description` | Sin descripción | Cuando está declarada, para la visibilidad que nombra |
| `require_topics` | Sin topics | Cuando está declarada, para la visibilidad que nombra |
| `max_topics` | Más topics que el límite | Cuando está declarada |

Por tanto, una configuración sin un bloque `audit` sigue notificando los repositorios
sin tipo, y termina con `1` cuando hay alguno.

## Un hallazgo no es un cambio {#a-finding-is-not-a-change}

Esta es la distinción que el caso de uso existe para proteger. Una regla de auditoría
declara qué merece notificarse, no cómo debería ser un repositorio. Nada de lo que
produce una auditoría se pasa nunca a un aplicador, y ningún hallazgo de auditoría
aparece en un plan salvo que una política declare aparte un valor deseado para ese
campo.

## La entrada no fiable se escapa antes de mostrarse {#untrusted-input-is-escaped-before-display}

Los nombres de repositorio, las descripciones y los topics llegan de GitHub y los
controla quien pueda editarlos. Los caracteres de control de esos valores se escapan en
el informe, de modo que un nombre de repositorio manipulado no puede reescribir el
informe que lo rodea.

## Estados internos {#internal-states}

| Estado | Descripción | Responsabilidad |
| --- | --- | --- |
| `RequestingAudit` | El operador ha preguntado, no se ha leído nada | Establecer la selección |
| `Observing` | Se están leyendo los metadatos de los repositorios | Leer solo aquello de lo que tratan las reglas |
| `Reporting` | Se están presentando los hallazgos | Atribuir cada hallazgo a su repositorio, y escapar los valores que controla GitHub |

## Conexión con el contexto del operador {#connection-with-the-operator-context}

- `CONFIGURATION_RESOLVED` → `auditRepositories()` → `FINDINGS_REPORTED`

Se llega al estado tanto si se encontró algo como si no. Lo que cambia es la clase de
salida:

| Salida | Significado |
| --- | --- |
| `0` | Se comprobaron todas las reglas y no se encontró nada |
| `1` | Hay hallazgos |
| `2` | La configuración o la selección no es válida |
| `3` | No hay token, le falta un scope o GitHub lo ha rechazado |
| `4` | No se pudieron leer los tipos registrados, así que se desconoce si a un repositorio le falta uno |
| `5` | No se pudo leer una cuenta por otro motivo |

Cuando se dan a la vez hallazgos y una regla sin comprobar, prevalece `4`: es la clase
más grave.

!!! warning "Esto cambió en 0.4"

    En la línea 0.3, una auditoría con hallazgos terminaba con `0`. Ahora termina con
    `1`, así que la desviación detiene directamente un job. Una pipeline que no deba
    fallar por los hallazgos tiene que tratar esa clase de forma deliberada.

## Vocabulario {#vocabulary}

El **operador del repositorio** pregunta, lee, decide qué hacer al respecto.
**Octoform** descubre, observa, informa. No propone un remedio, porque no se declaró
ningún valor deseado.

## Referencias {#references}

- [`octoform audit`](../../../commands/audit.md)
- [Clasificación y auditoría](../../../configuration/classification-and-audit.md)
- [Autenticación y códigos de salida](../../../commands/execution-contract.md)
