---
title: Ejemplo de equipos y accesos
description: Declara equipos, su anidamiento y pertenencia, los titulares de roles de organización y las concesiones de acceso a repositorios que dan entrada a cada uno.
---

# Equipos y accesos

Cuatro mecanismos deciden si alguien puede llegar a un repositorio. Este ejemplo usa
los cuatro, y lo importante es dónde se declara cada uno.

<div class="site-example" markdown>

```yaml title="octoform.yml"
--8<-- "docs/en/examples/files/teams-and-access/octoform.yml"
```

[:material-download: Descargar YAML](files/teams-and-access/octoform.yml){ .site-example-download download="octoform.yml" aria-label="Descargar YAML — la configuración de equipos y accesos" }

</div>

## Las cuatro vías {#the-four-paths}

<div class="site-diagram" role="region" aria-label="Diagrama UML desplazable de las cuatro formas en que una persona llega a un repositorio" tabindex="0" markdown>

![Diagrama UML que muestra a una persona llegando a un repositorio mediante el permiso base de la organización, un rol de organización, una concesión a un equipo o una concesión directa de colaborador](../../assets/diagrams/access-reach.svg)

</div>

[Abrir el código fuente PlantUML](../../assets/diagrams/sources/access-reach.puml)

| Vía | Se declara en | Alcanza |
| --- | --- | --- |
| [`base_permission`](../configuration/organization.md#members) | La organización | Todos sus repositorios |
| [Un rol de organización](../configuration/roles.md) | La organización | Todos sus repositorios |
| [Un equipo](../configuration/teams.md) más [`access.teams`](../configuration/access.md) | La organización y después el repositorio | Los repositorios que le dan acceso |
| [`access.users`](../configuration/access.md) | El repositorio | Ese repositorio |

El ejemplo parte de `base_permission: none`, así que cada vía de entrada a un
repositorio es una que declara el fichero. Es la disposición a la que merece la pena
aspirar, y es un cambio grande en una organización que lleva tiempo funcionando con
un mínimo de `read` o `write`; consulta el paso 2 del
[ejemplo de organización](organization.md#2-members-read-carefully).

## Por qué la concesión a un equipo se declara en el repositorio {#why-a-team-grant-is-declared-on-the-repository}

Un equipo se crea bajo `organization.teams`. Lo que puede *hacer* en un repositorio
se declara bajo el `access.teams` de ese repositorio.

Repartirlo así es deliberado. Una concesión tiene un solo sitio donde leerse; dos
sitios para declararla serían dos sitios para que se contradijeran. También implica
que la pregunta "¿quién puede llegar a este repositorio?" se responde leyendo la
política de ese repositorio, en lugar de buscar por todo el fichero los equipos que
lo mencionan.

## El anidamiento y el orden que impone {#nesting-and-the-order-it-forces}

`platform-oncall` nombra a `platform` como su padre. De ello se derivan tres cosas,
y ninguna depende del orden en que esté escrito el fichero:

- Si esta ejecución crea los dos, se intenta primero el padre.
- Si falla la creación del padre, el hijo queda **bloqueado** en lugar de enviarse a
  colgar de un equipo que no existe.
- Ninguno puede ser `secret`: un equipo con padre no puede serlo, y uno con hijos
  tampoco. Octoform rechaza esa forma al planificar en lugar de enviarla y que se la
  rechacen.

## Mira el terreno antes de aplicar {#read-the-room-before-applying}

```console
octoform inspect members --config octoform.yml
```

Cada login que nombra este fichero se comprueba contra las personas que la
organización tiene realmente:

```text
  named by the configuration but not in the organization:
    example-dev-b: organization.teams.platform-oncall.membership.members
    example-contractor: repos.example-service.access.users
```

Esas son las concesiones que se convertirán en invitaciones. Una invitación que
nadie acepta es un acceso que nunca llega mientras el fichero sigue afirmando que
sí.

Aplicar la primera línea envía a `example-dev-b` un correo con una invitación a la
*organización*, porque nadie puede estar en uno de sus equipos sin pertenecer a
ella. Si prefieres invitar a las personas de forma deliberada y antes que nada, hay
[un comando](../commands/members.md) que lo hace persona a persona:

```console
octoform members invite --user example-dev-b --role direct_member
```

## Quitar siempre es una palabra escrita {#removal-is-always-a-word}

Nada en este fichero quita a nadie por omisión.

- `access.users.example-former-contractor: none` revoca la concesión. Borrar la
  línea solo dejaría de gestionarla.
- `membership.authoritative: false`, el valor por defecto, significa que las listas
  de pertenencia añaden personas y nunca las quitan. Ponerlo en `true` es lo que
  pide las bajas. Incluso así, la pertenencia queda bloqueada cuando las listas no
  nombran a nadie, o dejan fuera a la cuenta con la que está autenticada la
  ejecución.

Las dos revocaciones se notifican como `destructive`. Sacar a alguien de un equipo
lo saca de todos los repositorios a los que llegaba ese equipo.
