---
title: UC-14 removeMember()
description: Especificación del caso de uso de escritura confirmada que quita a una persona de una organización, o retira la invitación que nunca respondió.
---

# UC-14 `removeMember()`

## Información del caso de uso {#use-case-information}

| Atributo | Valor |
| --- | --- |
| Identificador | UC-14 |
| Nombre | `removeMember()` |
| Actor principal | Operador del repositorio |
| Objetivo | Sacar de la organización a una persona nombrada |
| Precondición | Hay una organización seleccionada; el token puede administrar su pertenencia |
| Postcondición de éxito | Se eliminó exactamente una pertenencia o se retiró una invitación, y se indicó qué sobrevive a ello |
| Postcondición de fallo | No se eliminó nada, y el motivo es una salvaguarda o la negativa de GitHub |
| Comando | `octoform members remove --user <login>` |

## Diagrama de la especificación {#specification-diagram}

<div class="site-diagram" role="region" aria-label="Diagrama UML de especificación de removeMember, con desplazamiento" tabindex="0" markdown>

![Diagrama UML de estados que especifica la conversación de removeMember](../../../../assets/diagrams/uc-remove-member.svg){ width="759" height="1053" }

</div>

[Abrir el código fuente PlantUML](../../../../assets/diagrams/sources/uc-remove-member.puml)

## Conversación detallada {#detailed-conversation}

| Turno | Parte | Intercambio |
| --- | --- | --- |
| 1 | Operador del repositorio | Nombra un login |
| 2 | Octoform | Se niega con el único propietario que queda, y se niega con la cuenta con la que está autenticada esta ejecución |
| 3 | Octoform | Indica cuál de los dos estados ha encontrado (una pertenencia activa o una invitación sin responder) y qué se perderá |
| 4 | Operador del repositorio | Teclea el login de la cuenta, o ya lo ha autorizado con `--yes --allow-destructive` |
| 5 | Octoform | La quita, e indica que no se ve afectada ninguna pertenencia obtenida a través de un equipo de empresa |

## Las dos salvaguardas {#the-two-guards}

Las dos tratan de no dejar a nadie sin poder deshacer el cambio.

**El único propietario que queda.** Una organización sin propietarios no la puede
administrar nadie, incluidas las personas que intentan arreglarlo.

**La cuenta con la que está autenticada esta ejecución.** No podría volver a incluirse,
fuera lo que fuese lo que se le permitía un momento antes. Con el token de una
[GitHub App](../../../getting-started/authentication.md#tokens-of-a-github-app),
Octoform se niega a quitar a ningún propietario: para eso hace falta el token de una
persona.

Ninguna de las dos es un error de la API. GitHub realiza ambas sin problema, y por eso
mismo son decisiones que se toman aquí y no fallos que se notifican de vuelta.

Solo la segunda salvaguarda tiene equivalente en el plan: una
[pertenencia a un equipo](../../../configuration/teams.md) o un
[rol](../../../configuration/roles.md) autoritativos que dejarían fuera a la cuenta que
ejecuta se bloquean. También una lista autoritativa que no nombra a nadie. Ninguno mira
quién es propietario de la organización.
[La cuenta que usa la ejecución](../../behavior/owner-reconciliation.md#the-account-the-run-uses)
enumera lo que está protegido.

## Un endpoint, dos estados {#one-endpoint-two-states}

GitHub quita a un miembro activo y cancela una invitación pendiente con la misma
petición, y avisa a la persona por correo en ambos casos. Así que el comando no necesita
saber en qué caso está; el operador sí, y por eso se lo dice antes de preguntar.

## Lo que la petición no hace {#what-the-request-does-not-do}

La pertenencia obtenida a través de un equipo de empresa sobrevive a esto. La petición
parece haber hecho más de lo que hizo, así que eso se indica después en lugar de dejar
que alguien lo descubra.

## Cómo termina {#how-it-ends}

| Salida | Significado |
| --- | --- |
| `0` | Quitada o retirada, o la persona no era miembro ni estaba invitada |
| `1` | Declinado en la pregunta |
| `2` | La cuenta es personal |
| `3` | No hay token, le falta un scope o GitHub lo ha rechazado |
| `4` | Una salvaguarda lo rechazó |
| `5` | GitHub rechazó la petición |

## Estados internos {#internal-states}

| Estado | Descripción | Responsabilidad |
| --- | --- | --- |
| `NamingOnePerson` | Se ha aportado un login | Establecer que la cuenta es una organización |
| `Guarding` | Se están comprobando las dos negativas | Negarse antes de anunciar nada como a punto de ocurrir |
| `Asking` | Se ha indicado la consecuencia | Distinguir una eliminación de una retirada, y decir qué se pierde |
| `Removing` | Se está enviando la petición | Notificar el resultado, y a qué no llegó |

## Conexión con el contexto del operador {#connection-with-the-operator-context}

- `CONFIGURATION_RESOLVED` → `removeMember()` → `MEMBERSHIP_CHANGED`
- `CONFIGURATION_RESOLVED` → `removeMember()` → `CONFIGURATION_RESOLVED` cuando una
  salvaguarda lo rechaza, se declina la confirmación, GitHub rechaza la petición o la
  persona no es miembro ni está invitada

## Vocabulario {#vocabulary}

El **operador del repositorio** nombra, confirma.
**Octoform** se niega, indica, pregunta, quita, informa. Nunca quita a más de una
persona, y nunca a una cuya salida dejaría a la organización sin nadie capaz de
administrarla.

## Referencias {#references}

- [`octoform members`](../../../commands/members.md)
- [`convertMember()`](convert-member.md)
- [Incidentes y recuperación](../../../security/incidents-and-recovery.md)
