---
title: UC-17 inspectApps()
description: Especificación del caso de uso de solo lectura que enumera las GitHub Apps instaladas en una organización.
---

# UC-17 `inspectApps()`

## Información del caso de uso {#use-case-information}

| Atributo | Valor |
| --- | --- |
| Identificador | UC-17 |
| Nombre | `inspectApps()` |
| Actor principal | Operador del repositorio |
| Objetivo | Saber qué GitHub Apps pueden actuar en la organización y con qué permisos |
| Precondición | La cuenta seleccionada es una organización; el token puede leer sus instalaciones |
| Postcondición de éxito | Se notifican todas las instalaciones; no se cambia nada |
| Postcondición de fallo | Se notifica el motivo; una lista parcial nunca se presenta como completa |
| Comando | `octoform inspect apps` |

## Diagrama de la especificación {#specification-diagram}

<div class="site-diagram" role="region" aria-label="Diagrama UML de especificación de inspectApps, con desplazamiento" tabindex="0" markdown>

![Diagrama UML de estados que especifica la conversación de inspectApps](../../../../assets/diagrams/uc-inspect-apps.svg){ width="684" height="631" }

</div>

[Abrir el código fuente PlantUML](../../../../assets/diagrams/sources/uc-inspect-apps.puml)

## Conversación detallada {#detailed-conversation}

| Turno | Parte | Intercambio |
| --- | --- | --- |
| 1 | Operador del repositorio | Pregunta qué apps están instaladas |
| 2 | Octoform | Lee todas las instalaciones de cada organización seleccionada |
| 3 | Operador del repositorio | Recibe, por cada app, los repositorios a los que llega, sus permisos, sus eventos y si está suspendida |

## Para qué sirve {#what-it-is-for}

Una app con permisos de escritura puede deshacer lo que fija una política, o hacer lo
que ninguna política permite. Octoform no instala, cambia ni quita apps: la lista está
para revisarla.

## Cómo termina {#how-it-ends}

| Salida | Significado |
| --- | --- |
| `0` | Se imprimió la lista |
| `2` | La cuenta es personal |
| `3` | No hay token, le falta un scope o GitHub lo ha rechazado |
| `5` | GitHub falló |

## Estados internos {#internal-states}

| Estado | Descripción | Responsabilidad |
| --- | --- | --- |
| `RequestingInventory` | El operador ha preguntado | Establecer que la cuenta es una organización |
| `Listing` | Se están leyendo las instalaciones | Leer todas las páginas antes de imprimir nada |

## Conexión con el contexto del operador {#connection-with-the-operator-context}

- `CONFIGURATION_RESOLVED` → `inspectApps()` → `INSTALLATIONS_REPORTED`
- `CONFIGURATION_RESOLVED` → `inspectApps()` → `CONFIGURATION_RESOLVED` cuando la cuenta
  es personal o no se pueden leer las instalaciones

## Vocabulario {#vocabulary}

El **operador del repositorio** pregunta, recibe.
**Octoform** lee, informa. No cambia nada.

## Referencias {#references}

- [`inspect apps`](../../../commands/inspect.md#inspect-apps)
- [Ejecutar como GitHub App](../../../automation/github-app.md)
