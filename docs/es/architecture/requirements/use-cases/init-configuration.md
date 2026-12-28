---
title: UC-19 initConfiguration()
description: Especificación del caso de uso que escribe una primera configuración de Octoform a partir de lo que una cuenta ya tiene.
---

# UC-19 `initConfiguration()`

!!! info "Disponible desde 1.1.0"

## Información del caso de uso {#use-case-information}

| Atributo | Valor |
| --- | --- |
| Identificador | UC-19 |
| Nombre | `initConfiguration()` |
| Actor principal | Autor de políticas |
| Objetivo | Partir de un fichero que describe la cuenta tal como es, en lugar de uno vacío |
| Precondición | Un token puede leer la cuenta, y no existe nada en la ruta del fichero nuevo |
| Postcondición de éxito | Existe una configuración cuyo plan está vacío. GitHub no ha cambiado |
| Postcondición de fallo | No se escribió ningún fichero. GitHub no ha cambiado |
| Comando | `octoform init` |

## Diagrama de la especificación {#specification-diagram}

<div class="site-diagram" role="region" aria-label="Diagrama UML de especificación de initConfiguration, con desplazamiento" tabindex="0" markdown>

![Diagrama UML de estados que especifica la conversación de initConfiguration](../../../../assets/diagrams/uc-init-configuration.svg){ width="782" height="782" }

</div>

[Abrir el código fuente PlantUML](../../../../assets/diagrams/sources/uc-init-configuration.puml)

## Conversación detallada {#detailed-conversation}

| Turno | Parte | Intercambio |
| --- | --- | --- |
| 1 | Autor de políticas | Nombra una cuenta y, opcionalmente, algunos repositorios y las familias que añadir |
| 2 | Octoform | Rechaza una ruta que ya existe, antes de preguntar nada a GitHub |
| 3 | Octoform | Lee cada familia y la escribe tal como la declararía la configuración |
| 4 | Octoform | Planifica esa configuración, y quita lo que propondría un cambio |
| 5 | Octoform | Escribe el fichero, y nombra lo que ha dejado fuera con el motivo |
| 6 | Autor de políticas | Lee el fichero, y borra lo que no deba gestionarse |

## Por qué planifica antes de escribir {#why-it-plans-before-it-writes}

Un fichero que describe la cuenta casi correctamente es peor que ninguno: su primer
`apply` cambiaría ajustes que nadie decidió cambiar. El plan vacío es la prueba de que
el fichero y la cuenta dicen lo mismo. Lo que no supera esa prueba se deja fuera, y
[lo que se deja fuera no se gestiona](../../decisions/adr-001-omission-means-unmanaged.md).

## Estados internos {#internal-states}

| Estado | Descripción | Responsabilidad |
| --- | --- | --- |
| `RequestingInitial` | El autor ha nombrado la cuenta | Aceptar una cuenta, y negarse a sobrescribir |
| `Reading` | Se está leyendo la cuenta | No tomar nunca una lectura fallida por un valor vacío |
| `Checking` | El fichero se planifica antes de existir | Quitar lo que propondría un cambio, o no escribir nada |

## Conexión con el contexto del operador {#connection-with-the-operator-context}

- `NO_CONFIGURATION` → `initConfiguration()` → `CONFIGURATION_RESOLVED`

## Vocabulario {#vocabulary}

El **autor de políticas** nombra, lee, borra.
**Octoform** lee, planifica, escribe un fichero local. No decide qué ajustes deben
gestionarse.

## Referencias {#references}

- [`octoform init`](../../../commands/init.md)
- [Selección y precedencia](../../../configuration/selection-and-precedence.md)
- [Credenciales y permisos](../../../security/credentials-and-permissions.md)
