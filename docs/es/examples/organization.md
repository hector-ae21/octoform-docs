---
title: Ejemplo de organización
description: Gobierna el perfil de una cuenta, las políticas de miembros, las propiedades personalizadas y los conjuntos de reglas de organización en el mismo plan revisado que sus repositorios.
---

# Organización

La cuenta que está por encima de los repositorios, declarada como estado y revisada
en el mismo plan. Es la forma que introdujo la línea 0.5.

<div class="site-example" markdown>

```yaml title="octoform.yml"
--8<-- "docs/en/examples/files/organization/octoform.yml"
```

[:material-download: Descargar YAML](files/organization/octoform.yml){ .site-example-download download="octoform.yml" aria-label="Descargar YAML — la configuración de organización" }

</div>

## Qué aspecto tiene el plan {#what-the-plan-looks-like}

Los cambios de organización se agrupan bajo un encabezado que no se puede
confundir con el nombre de un repositorio; un repositorio puede llamarse igual que
la organización que lo posee:

```text
6 change(s) across 1 repositories:

  (example-org: the organization itself)
    organization.profile.description: (unset) -> Platform engineering for the example estate
    organization.members.base_permission: write -> read
    organization.properties.tier: (unset) -> single_select; description=How closely this repository is watched; default_value=bronze; allowed_values=bronze|silver|gold; values_editable_by=org_actors
    organization.rulesets.watched-default-branches: (unset) -> branch: ~DEFAULT_BRANCH; evaluate; 1 approval(s); no force-push; no deletion; repositories where tier is gold or silver

  example-service
    merge.delete_branch_on_merge: (unset) -> true
    properties.tier: (unset) -> gold
```

El encabezado solo cuenta repositorios. Un conjunto de reglas (ruleset) de
organización necesita un
[plan de organización de pago](../configuration/organization-rulesets.md); en otro
caso se informa como bloqueado.

El trabajo de ámbito de propietario se aplica primero, y el conjunto de reglas de
organización al final de él, porque es el que llega más lejos. Consulta la
[reconciliación del propietario](../architecture/behavior/owner-reconciliation.md).

## El orden en el que introducirlo {#the-order-to-introduce-this-in}

No lo apliques todo de una vez contra una organización que tenga repositorios. Cada
uno de los tres pasos siguientes tiene un modo de fallo distinto, y separarlos es
lo que permite revisar cada uno.

### 1. Solo el perfil {#1-the-profile-alone}

```console
octoform plan --config octoform.yml
```

Comenta `members`, `properties` y `rulesets` en la primera ejecución. El perfil es
de riesgo `normal` y no llega a nada; es la forma más barata de confirmar que el
token, la cuenta y el fichero funcionan.

### 2. `members`, leído con atención {#2-members-read-carefully}

`base_permission` es un mínimo bajo todos los repositorios de la organización,
incluidos los que este fichero nunca nombra. Bajarlo quita acceso a personas que
nunca aparecieron en ninguna política.

Antes de aplicarlo, averigua quiénes son:

```console
octoform inspect members --config octoform.yml
```

### 3. El conjunto de reglas, primero en `evaluate` {#3-the-ruleset-in-evaluate-first}

El ejemplo se entrega con `enforcement: evaluate` a propósito. Una condición por
propiedad abarca todo lo que responda hoy `tier: gold`, incluidos los
repositorios que se añadan mañana, y `evaluate` informa de lo que se habría
bloqueado sin bloquearlo.

Cámbialo a `active` cuando hayas visto una semana de eso.

## Definiciones y valores son dos mitades distintas {#definitions-and-values-are-different-halves}

`organization.properties.tier` define la propiedad. `properties.tier` bajo
`types.service` la responde. Ninguna puede sustituir a la otra, y que la palabra se
repita es cosa de GitHub.

El endpoint de definiciones reemplaza en lugar de parchear, así que Octoform lee la
definición actual y conserva todos los campos que este fichero no menciona. Por eso
corregir una descripción no restablece en silencio quién puede editar los valores,
que es justo lo que hacían las versiones anteriores.

## Qué no está en este fichero {#what-is-not-in-this-file}

La pertenencia a la propia organización. Eso son
[tres comandos](../commands/members.md), no una declaración, y este ejemplo lo deja
fuera a propósito: un fichero que enumerara los miembros de forma autoritativa
quitaría a alguien la primera vez que se escribiera mal un nombre.

Consulta el [ejemplo de equipos y accesos](teams-and-access.md) para ver quién está
en cada equipo y a qué puede llegar cada uno.
