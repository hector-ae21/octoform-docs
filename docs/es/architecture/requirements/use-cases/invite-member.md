---
title: UC-13 inviteMember()
description: Especificación del caso de uso de escritura confirmada que invita a una sola persona a una organización.
---

# UC-13 `inviteMember()`

## Información del caso de uso {#use-case-information}

| Atributo | Valor |
| --- | --- |
| Identificador | UC-13 |
| Nombre | `inviteMember()` |
| Actor principal | Operador del repositorio |
| Objetivo | Invitar a una persona nombrada a la organización |
| Precondición | Hay una organización seleccionada; el token puede administrar su pertenencia |
| Postcondición de éxito | Se envió exactamente una invitación, o la persona ya era miembro o ya estaba invitada |
| Postcondición de fallo | No se envió nada, y el motivo nombra el login, el rol o la negativa de GitHub |
| Comando | `octoform members invite --user <login> [--role <role>]` |

## Diagrama de la especificación {#specification-diagram}

<div class="site-diagram" role="region" aria-label="Diagrama UML de especificación de inviteMember, con desplazamiento" tabindex="0" markdown>

![Diagrama UML de estados que especifica la conversación de inviteMember](../../../../assets/diagrams/uc-invite-member.svg){ width="738" height="1023" }

</div>

[Abrir el código fuente PlantUML](../../../../assets/diagrams/sources/uc-invite-member.puml)

## Conversación detallada {#detailed-conversation}

| Turno | Parte | Intercambio |
| --- | --- | --- |
| 1 | Operador del repositorio | Nombra un login y, opcionalmente, el rol de organización que ofrecer |
| 2 | Octoform | Informa y se detiene cuando la persona ya es miembro, o cuando ya hay una invitación pendiente para ella |
| 3 | Octoform | Resuelve el login al id de usuario que admite el endpoint, y rechaza un login al que no responde ninguna cuenta |
| 4 | Octoform | Indica a quién se va a invitar, como qué, y que se le avisará por correo |
| 5 | Operador del repositorio | Confirma, o ya lo ha hecho con `--yes` |
| 6 | Octoform | Envía exactamente una invitación y notifica el resultado |

## Por qué es un comando y no una política {#why-this-is-a-command-and-not-a-policy}

Una invitación es un acto dirigido a una persona, a la que después se le avisa por
correo. Un fichero que listara los miembros de forma autoritativa quitaría a alguien la
primera vez que se escribiera mal un nombre, y enviaría una invitación porque cambió una
línea y no porque alguien decidiera invitar a esa persona.

La propia nota de GitHub sobre el endpoint (que invitar a personas demasiado rápido
acaba en límites de peticiones secundarios) es la API dando la razón en que esto no es
una operación de reconciliación masiva.

## Primero se resuelve el login {#the-login-is-resolved-first}

El endpoint de invitación admite un id numérico de usuario o una dirección de correo.
No admite un login. Así que hay que resolver el login, y rechazar uno que no se resuelve
a nada cuesta una petición y evita invitar a un desconocido por un nombre que nadie
comprobó.

## Idempotencia sin plan {#idempotence-without-a-plan}

Aquí no hay diff, así que los dos estados de "ya hecho" hacen ese papel:

- Ya es miembro: se notifica, salida `0`, no se envía nada.
- Ya está invitado: se notifica **cuánto lleva esperando**, salida `0`, no se envía
  nada. Una segunda invitación no es lo que necesita una que se ha quedado vieja.

## Cómo termina {#how-it-ends}

| Salida | Significado |
| --- | --- |
| `0` | Se envió la invitación, o no había nada que enviar |
| `1` | Declinado en la pregunta |
| `2` | El rol no es uno que GitHub acepte, o la cuenta es personal |
| `3` | No hay token, le falta un scope o GitHub lo ha rechazado |
| `4` | Ninguna cuenta de GitHub responde al login, o no se pudo consultar |
| `5` | GitHub rechazó la invitación |

## Estados internos {#internal-states}

| Estado | Descripción | Responsabilidad |
| --- | --- | --- |
| `NamingOnePerson` | Se han aportado un login y un rol | Rechazar un rol que no sea uno de los tres que acepta GitHub |
| `Resolving` | Se están comprobando las personas de la organización y el login | Detenerse, con éxito, cuando no hay nada que enviar |
| `Asking` | Se ha indicado la consecuencia | Decir que se avisará a la persona por correo, antes de preguntar |
| `Sending` | Se está enviando la invitación | Enviar una, y notificar lo que dijo GitHub |

## Conexión con el contexto del operador {#connection-with-the-operator-context}

- `CONFIGURATION_RESOLVED` → `inviteMember()` → `MEMBERSHIP_CHANGED`
- `CONFIGURATION_RESOLVED` → `inviteMember()` → `CONFIGURATION_RESOLVED` cuando no había
  nada que enviar, se declina la confirmación, se rechaza el login o el rol, o GitHub
  rechaza la petición

## Vocabulario {#vocabulary}

El **operador del repositorio** nombra, confirma.
**Octoform** comprueba, resuelve, indica, pregunta, envía, informa. Nunca invita a más
de una persona. Pregunta antes de enviar, salvo que `--yes` sustituya a la pregunta.

## Referencias {#references}

- [`octoform members`](../../../commands/members.md)
- [`inspectMembers()`](inspect-members.md)
