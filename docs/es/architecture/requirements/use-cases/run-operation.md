---
title: UC-16 runOperation()
description: Especificación del caso de uso confirmado que actúa una vez sobre un destino nombrado de GitHub, fuera de cualquier plan.
---

# UC-16 `runOperation()`

## Información del caso de uso {#use-case-information}

| Atributo | Valor |
| --- | --- |
| Identificador | UC-16 |
| Nombre | `runOperation()` |
| Actor principal | Operador del repositorio |
| Objetivo | Actuar una vez sobre un workflow, ejecución, runner, entrega de webhook, límite de interacción o invitación |
| Precondición | La cuenta está declarada; la configuración no excluye el repositorio; el token puede actuar sobre el destino |
| Postcondición de éxito | La acción se envió una vez, o no había nada que hacer |
| Postcondición de fallo | No se envió nada, o se indica que la acción puede haber surtido efecto |
| Comando | `octoform ops <area> <action>` |

## Diagrama de la especificación {#specification-diagram}

<div class="site-diagram" role="region" aria-label="Diagrama UML de especificación de runOperation, con desplazamiento" tabindex="0" markdown>

![Diagrama UML de estados que especifica la conversación de runOperation](../../../../assets/diagrams/uc-run-operation.svg){ width="686" height="963" }

</div>

[Abrir el código fuente PlantUML](../../../../assets/diagrams/sources/uc-run-operation.puml)

## Conversación detallada {#detailed-conversation}

| Turno | Parte | Intercambio |
| --- | --- | --- |
| 1 | Operador del repositorio | Nombra un destino y una acción |
| 2 | Octoform | Se niega con varias cuentas, con un repositorio que la configuración deja fuera y con uno que ha cambiado de nombre |
| 3 | Octoform | Lee el destino, y se detiene cuando no existe, no está en un estado que permita la acción o ya está como se pide |
| 4 | Octoform | Indica qué va a hacer y qué no se puede deshacer |
| 5 | Operador del repositorio | Confirma, o ya lo ha hecho con `--yes`; eliminar algo requiere además `--allow-destructive`, o teclear el login de la cuenta |
| 6 | Octoform | Envía la acción una vez, y notifica lo que respondió GitHub |

## Un suceso no es un estado {#an-event-is-not-a-state}

Cualquier otra escritura de Octoform hace que GitHub coincida con un fichero. Volver a
ejecutar un workflow no tiene tal fichero: hecho dos veces, ocurre dos veces. Por eso es
un comando, y un plan no puede ni mostrarlo ni hacerlo.
[ADR-013](../../decisions/adr-013-operations-outside-the-plan.md) recoge la decisión.

## La falta de respuesta no es un fallo {#no-answer-is-not-a-failure}

Cuando GitHub no responde, Octoform no puede saber si la acción ha ocurrido. No la
vuelve a enviar. Lo dice, y dice dónde mirar.

## Leer sin actuar {#reading-without-acting}

`ops runners list`, `ops webhooks deliveries` y `ops interactions show` se detienen
después del tercer turno: imprimen lo que leen. Una entrega se enumera sin su contenido.

## Cómo termina {#how-it-ends}

| Salida | Significado |
| --- | --- |
| `0` | Enviado, listado o nada que hacer |
| `1` | Declinado en la pregunta |
| `2` | La línea de comandos no es válida, o hay varias cuentas declaradas y no se nombra ninguna |
| `3` | No hay token, le falta un scope o GitHub lo ha rechazado |
| `4` | La operación se rechazó, o no se encontró el destino |
| `5` | GitHub rechazó la acción, o no dio respuesta |

## Estados internos {#internal-states}

| Estado | Descripción | Responsabilidad |
| --- | --- | --- |
| `NamingOneTarget` | Se han nombrado una cuenta y un destino | Establecer que la configuración los gestiona |
| `Reading` | Se está leyendo el destino | Detenerse cuando no hay nada que hacer o el estado no lo permite |
| `Asking` | Se ha indicado la acción | Decir qué no se puede deshacer |
| `Acting` | Se está enviando la única petición | No enviarla nunca dos veces |

## Conexión con el contexto del operador {#connection-with-the-operator-context}

- `CONFIGURATION_RESOLVED` → `runOperation()` → `OPERATION_DONE`
- `CONFIGURATION_RESOLVED` → `runOperation()` → `CONFIGURATION_RESOLVED` cuando se
  rechaza o se declina, GitHub la rechaza, no hay nada que hacer o la acción solo lee

## Vocabulario {#vocabulary}

El **operador del repositorio** nombra, confirma.
**Octoform** se niega, lee, indica, pregunta, actúa, informa. Nunca actúa sobre más de
un destino, y nunca hace una operación como parte de un plan.

## Referencias {#references}

- [`octoform ops`](../../../commands/ops.md)
- [`inviteMember()`](invite-member.md), [`removeMember()`](remove-member.md) y [`convertMember()`](convert-member.md),
  que `ops members` también ejecuta
- [Incidentes y recuperación](../../../security/incidents-and-recovery.md)
