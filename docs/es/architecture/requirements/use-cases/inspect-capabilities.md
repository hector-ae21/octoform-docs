---
title: UC-04 inspectCapabilities()
description: Especificación del caso de uso que informa de lo que Octoform ha resuelto sobre cada cuenta, con la evidencia de cada respuesta.
---

# UC-04 `inspectCapabilities()`

## Información del caso de uso {#use-case-information}

| Atributo | Valor |
| --- | --- |
| Identificador | UC-04 |
| Nombre | `inspectCapabilities()` |
| Actor principal | Operador del repositorio |
| Objetivo | Saber qué es y qué admite cada cuenta seleccionada, con evidencia, antes de planificar contra ella |
| Precondición | Una configuración se resuelve, y hay un token disponible |
| Postcondición de éxito | Se conocen la clase, la identidad, la disponibilidad de conjuntos de reglas y las declaraciones no aplicables de cada cuenta |
| Postcondición de fallo | No se establece nada; un error de configuración termina con `2`, un fallo de autenticación termina con `3` |
| Comando | `octoform inspect capabilities` |

## Diagrama de la especificación {#specification-diagram}

<div class="site-diagram" role="region" aria-label="Diagrama UML de especificación de inspectCapabilities, con desplazamiento" tabindex="0" markdown>

![Diagrama UML de estados que especifica la conversación de inspectCapabilities](../../../../assets/diagrams/uc-inspect-capabilities.svg){ width="662" height="827" }

</div>

[Abrir el código fuente PlantUML](../../../../assets/diagrams/sources/uc-inspect-capabilities.puml)

## Conversación detallada {#detailed-conversation}

| Turno | Parte | Intercambio |
| --- | --- | --- |
| 1 | Operador del repositorio | Pregunta qué cree Octoform que admite cada cuenta seleccionada |
| 2 | Octoform | Pregunta a GitHub, porque es allí donde está la evidencia, y resuelve cada cuenta por su login |
| 3 | Octoform | Informa de la clase de cuenta, su identidad numérica, si hay conjuntos de reglas de organización disponibles y cada declaración que no se aplica a esta clase de cuenta, cada una con su motivo; con `--repo`, también si ese repositorio puede usar conjuntos de reglas |
| 4 | Operador del repositorio | Corrige la declaración, o acepta que se notifique en cada ejecución |

## Evidencia, no suposiciones {#evidence-not-assumption}

Cada línea que produce este caso de uso es una observación:

- la **clase de cuenta** se resuelve desde la API, no se deduce de cómo está escrita la
  configuración;
- la **identidad numérica** es estable frente a los cambios de nombre, y es lo que
  verifica un [plan guardado](save-plan.md);
- la **disponibilidad de conjuntos de reglas de organización** se notifica como
  disponible, no disponible o desconocida, y lo desconocido nunca se trata como
  disponible;
- la **disponibilidad de conjuntos de reglas de un repositorio**, que se pide con
  `--repo`, se notifica con su estado, su motivo y la clase de evidencia que lo
  respalda;
- una **declaración no aplicable** se notifica con el motivo por el que no se aplica, y
  nunca se ignora en silencio.

Una comprobación de capacidad no concede permisos, y no deduce una autorización a partir
del nombre de un plan comercial.

## Estados internos {#internal-states}

| Estado | Descripción | Responsabilidad |
| --- | --- | --- |
| `RequestingEvidence` | El operador ha preguntado, no se ha leído nada | Establecer la selección antes de gastar una petición |
| `Resolving` | Se están resolviendo las cuentas por login | Tratar la API como la autoridad sobre qué es cada cuenta |
| `Presenting` | Se está presentando la evidencia | Indicar el motivo de cada respuesta, para que el operador pueda discrepar |

## Conexión con el contexto del operador {#connection-with-the-operator-context}

- `CONFIGURATION_RESOLVED` → `inspectCapabilities()` → `CAPABILITIES_ESTABLISHED`
- `CONFIGURATION_RESOLVED` → `inspectCapabilities()` → `CONFIGURATION_RESOLVED` cuando
  el token no puede autenticarse

Es el primer caso de uso del contexto que sale de la zona sin conexión y, por tanto, el
primero que puede fallar con la salida `3`. Un repositorio que no existe es un error de
selección y termina con `2`.

## Vocabulario {#vocabulary}

El **operador del repositorio** pregunta, corrige, acepta.
**Octoform** resuelve, observa, informa. Nunca presupone la clase de una cuenta y nunca
convierte un "desconocido" en un sí.

## Referencias {#references}

- [`octoform inspect`](../../../commands/inspect.md)
- [Autenticación y códigos de salida](../../../commands/execution-contract.md)
- [`planChanges()`](plan-changes.md)
