---
title: Entornos
description: Crea, protege y elimina entornos de despliegue de GitHub con Octoform.
---

# Entornos

Un entorno controla qué despliegues pueden hacerse y quién los aprueba. Octoform
crea entornos, establece su protección y los elimina cuando lo pides.

## `environments` {#environments_1}

**Forma:** lista opcional dentro de cualquier capa de la política.

```yaml
environments:
  - name: production
    reviewers: [release-maintainer]
    team_reviewers: [platform]
    prevent_self_review: true
    wait_minutes: 10
    deploy_from: protected_branches
```

| Campo | Significado |
| --- | --- |
| `name` | Nombre del entorno. Obligatorio. GitHub no distingue mayúsculas, y Octoform tampoco |
| `reviewers` | Usuarios que pueden aprobar un despliegue |
| `team_reviewers` | Equipos que pueden aprobar, por slug. Solo organizaciones |
| `prevent_self_review` | Impide que quien inició un despliegue lo apruebe. GitHub solo lo conserva cuando hay revisores |
| `wait_minutes` | Minutos de espera antes de que un despliegue continúe, de 0 a 43200 |
| `deploy_from` | Ramas y etiquetas de Git que pueden desplegar |
| `protection_apps` | GitHub Apps que deben permitir un despliegue, por slug |
| `variables` | Variables del entorno |
| `secrets` | Secretos del entorno. Desde `0.7.0` |
| `mode` | `absent` elimina el entorno |

Solo `name` es obligatorio. Octoform no toca un entorno que no declaras.

!!! info "Disponible desde 0.6.0"

    `0.5` gestionaba solo `name` y `reviewers`.

## Revisores {#reviewers}

Basta una aprobación, la dé quien la dé. Un entorno admite como máximo seis revisores,
contando juntos usuarios y equipos.

- Omite `reviewers` para conservar los usuarios guardados, y `team_reviewers` para conservar los
  equipos guardados.
- Escribe `reviewers: []` para quitar a todos los usuarios. El plan lo marca como destructivo cuando el
  entorno tenía alguno.
- Un nombre de usuario o un equipo que no existe bloquea el cambio de ese entorno.

!!! warning "Cambiado en 0.6.0"

    En `0.5`, un entorno declarado sin `reviewers` planificaba la retirada de sus
    revisores. Ahora los conserva. Si omitiste la clave para quitarlos, escribe
    `reviewers: []`.

## Ramas y etiquetas de Git que pueden desplegar {#branches-and-tags-that-may-deploy}

`deploy_from` admite una de tres formas:

=== "Cualquier rama"

    ```yaml
    deploy_from: any
    ```

=== "Ramas protegidas"

    ```yaml
    deploy_from: protected_branches
    ```

=== "Nombres seleccionados"

    ```yaml
    deploy_from:
      branches: [main, 'release/*']
      tags: ['v*']
    ```

Las listas son completas. Un patrón guardado que no figure en ellas se elimina, y una lista que
omitas cuenta como vacía. Pasar de cualquiera de las otras dos formas a
`any` es destructivo.

## Apps de protección {#protection-apps}

```yaml
environments:
  - name: production
    protection_apps: [example-gate]
```

La App tiene que estar instalada en el repositorio y ofrecer protección de despliegues. Una App que
GitHub no ofrezca para el entorno se bloquea. La lista es completa cuando
la escribes.

## Variables {#variables}

```yaml
environments:
  - name: production
    variables:
      REGION: eu-west-1
      OLD_NAME: { mode: absent }
```

Siguen las mismas reglas que las [variables de un repositorio](actions.md#variables). Los planes muestran
sus valores, así que no son sitio para credenciales.

## Secretos {#secrets}

```yaml
environments:
  - name: production
    secrets:
      DEPLOY_KEY: { from_env: OCTOFORM_SECRET_DEPLOY }
```

Un secreto solo se envía cuando la protección del entorno ya está puesta. Consulta
[secretos de un entorno](secrets.md#secrets-of-an-environment).

!!! info "Disponible desde 0.7.0"

## Eliminar un entorno {#remove-an-environment}

```yaml
environments:
  - name: preview
    mode: absent
```

GitHub elimina con él los secretos y las variables del entorno, y nada puede
recuperarlos. El cambio es destructivo y el plan dice qué se pierde.

Borrar la entrada del fichero no elimina el entorno. Octoform deja de gestionarlo.

## Qué conserva una actualización {#what-an-update-keeps}

GitHub reemplaza la protección de un entorno como un todo. Octoform la lee antes y devuelve
cada ajuste que no has escrito. Si no puede leerla, el cambio se bloquea.

La opción que permite a los administradores saltarse la protección no se gestiona. GitHub no la
ofrece en la operación que usa Octoform.

!!! note "Repositorios privados"

    GitHub ofrece algunas reglas de protección en repositorios privados solo con ciertos planes. Cuando
    rechaza una, la ejecución notifica el cambio y su motivo.

## Orden de los cambios {#order-of-the-changes}

Octoform crea o actualiza primero el entorno. Sus ramas, Apps, variables y secretos
vienen después y lo esperan: si el entorno se bloquea o falla, no se intentan. Un secreto
además espera a las ramas y a las Apps.
