---
title: UC-10 classifyRepositories()
description: Especificación del caso de uso que propone un tipo de repositorio a partir de reglas ordenadas y lo escribe solo cuando se le pide.
---

# UC-10 `classifyRepositories()`

## Información del caso de uso {#use-case-information}

| Atributo | Valor |
| --- | --- |
| Identificador | UC-10 |
| Nombre | `classifyRepositories()` |
| Actor principal | Operador del repositorio |
| Objetivo | Saber qué tipo debería llevar cada repositorio sin clasificar y, opcionalmente, persistirlo |
| Precondición | Una configuración se resuelve; hay un token disponible |
| Postcondición de éxito | Se notifica una propuesta; con `--apply`, los valores aceptados se escriben como una propiedad personalizada de la organización |
| Postcondición de fallo | No se escribe nada; se notifica el motivo |
| Comando | `octoform classify` |

## Diagrama de la especificación {#specification-diagram}

<div class="site-diagram" role="region" aria-label="Diagrama UML de especificación de classifyRepositories, con desplazamiento" tabindex="0" markdown>

![Diagrama UML de estados que especifica la conversación de classifyRepositories](../../../../assets/diagrams/uc-classify-repositories.svg){ width="1169" height="857" }

</div>

[Abrir el código fuente PlantUML](../../../../assets/diagrams/sources/uc-classify-repositories.puml)

## Conversación detallada {#detailed-conversation}

| Turno | Parte | Intercambio |
| --- | --- | --- |
| 1 | Operador del repositorio | Pregunta qué tipo debería llevar cada repositorio sin clasificar |
| 2 | Octoform | Deja fuera los repositorios excluidos, archivados y ya clasificados, evalúa las reglas declaradas en orden y se detiene en la primera que coincide |
| 3 | Octoform | Presenta la propuesta, los repositorios con los que no coincidió ninguna regla y los que no pudo leer; no escribe nada, porque proponer es el comportamiento por defecto |
| 4 | Operador del repositorio | Acepta la propuesta como informe, o vuelve a ejecutar el caso de uso con `--apply` para persistirla |
| 5 | Octoform | Con `--apply`, muestra lo que escribiría y pide confirmación, salvo que `--yes` la sustituya |

## El orden es parte del requisito {#order-is-part-of-the-requirement}

Las reglas se evalúan en el orden de declaración y gana la primera que coincide. Eso
convierte el orden de las reglas en una decisión que el autor está tomando, lo
pretenda o no: subir una regla amplia por encima de una estrecha cambia en silencio lo
que clasifica la estrecha. La propuesta se notifica antes de escribir nada
precisamente para que esto se vea.

## No saber no es coincidir {#not-knowing-is-not-a-match}

Si no se pueden leer los tipos registrados, no se propone ni se escribe nada: se
desconoce qué repositorios siguen necesitando un tipo. Si no se puede leer un fichero
del que depende una regla, ese repositorio se nombra y se deja fuera, porque de lo
contrario una regla posterior podría quedárselo por error. Ambos casos terminan con
`4`.

## `--apply` pregunta primero {#-apply-asks-first}

Con `--apply` las propuestas se imprimen, y se escriben tras una `y`. `--yes` sustituye
a la pregunta, y es un error de uso sin `--apply`. Declinar no escribe nada. Una
escritura que falla termina con `5`.

!!! info "Esto cambió en 0.6.0"

    Antes, `--apply` escribía sin preguntar.

## Cómo termina {#how-it-ends}

| Salida | Significado |
| --- | --- |
| `0` | Las propuestas se imprimieron, o se escribieron con `--apply`; o ningún repositorio necesita un tipo |
| `1` | `--apply` se declinó en la pregunta |
| `2` | `--apply` no puede registrar un tipo para esta cuenta, o la configuración no es válida |
| `3` | No hay token, le falta un scope o GitHub lo ha rechazado |
| `4` | No se pudieron leer los tipos registrados, o un fichero que necesita una regla |
| `5` | Falló una escritura, o no se pudo leer la cuenta por otro motivo |

## El flujo alternativo depende de la clase de cuenta {#the-alternate-flow-is-account-shaped}

`--apply` escribe el valor como una propiedad personalizada de la organización. Una
cuenta personal no tiene propiedades personalizadas de organización, así que allí este
flujo alternativo no existe: las propuestas se imprimen, no se escribe nada y la
ejecución termina con `2` y el consejo de copiarlas en la configuración. Lo mismo
ocurre en una organización cuando no se declara ningún `classify.property`.
[`inspectCapabilities()`](inspect-capabilities.md) notifica, antes de ejecutar este
caso de uso, una declaración que no se aplica a una cuenta.

Una cuenta personal puede clasificarse igualmente a partir de evidencia local y seguir
usando conjuntos de reglas de repositorio; solo no está disponible el paso de
persistencia.

## Estados internos {#internal-states}

| Estado | Descripción | Responsabilidad |
| --- | --- | --- |
| `RequestingProposal` | El operador ha pedido tipos | Establecer la selección |
| `Evaluating` | Se están aplicando las reglas en orden | Detenerse en la primera coincidencia, y que la regla ganadora se pueda atribuir |
| `Proposing` | Se está presentando la propuesta | No escribir nada salvo que se haya pedido y confirmado la persistencia |

## Conexión con el contexto del operador {#connection-with-the-operator-context}

- `CONFIGURATION_RESOLVED` → `classifyRepositories()` → `TYPES_PROPOSED`
- `CONFIGURATION_RESOLVED` → `classifyRepositories()` → `CONFIGURATION_RESOLVED`
  cuando no se pueden leer los tipos registrados, nada necesita un tipo o se pide
  `--apply` a una cuenta que no puede registrarlo

Cada ejecución parte de la configuración resuelta y vuelve a leer GitHub. Ejecutar la
propuesta repetidas veces es seguro, porque proponer no escribe nada.

## Vocabulario {#vocabulary}

El **operador del repositorio** pide, acepta, persiste.
**Octoform** evalúa, propone, escribe solo cuando se le pide. Nunca deduce que una
propuesta deba persistirse porque se haya generado.

## Referencias {#references}

- [`octoform classify`](../../../commands/classify.md)
- [Clasificación y auditoría](../../../configuration/classification-and-audit.md)
- [`syncProperties()`](sync-properties.md)
