---
title: Ejemplos de patrones de ramas
description: Compara cuatro formas admitidas de apuntar a ramas desde los conjuntos de reglas de un repositorio.
---

# Patrones de selección de ramas

Los conjuntos de reglas (rulesets) pueden seguir la rama por defecto actual de un
repositorio, nombrar una rama, coincidir con una familia o enumerar un conjunto
fijo. La forma correcta depende del modelo de versiones del repositorio.

## Configuración {#configuration}

<div class="site-example" markdown>

```yaml title="octoform.yml"
--8<-- "docs/en/examples/files/branch-patterns/octoform.yml"
```

[:material-download: Descargar YAML](files/branch-patterns/octoform.yml){ .site-example-download download="octoform.yml" aria-label="Descargar YAML — la política de patrones de ramas" }

</div>

## Elige una estrategia de selección {#choose-a-targeting-strategy}

| Estrategia | Úsala cuando |
| --- | --- |
| `~DEFAULT_BRANCH` | La protección deba seguir un futuro cambio de nombre de la rama por defecto. |
| Nombre exacto | Una rama tiene un papel permanente con independencia de la rama por defecto. |
| Glob como `release/*` | Las ramas nuevas de una familia con nombre deban heredar la política. |
| Lista fija | Se mantiene un conjunto pequeño y revisado de líneas de larga duración. |

A cada repositorio de muestra se le asigna un tipo distinto para que el plan haga
visibles las cuatro estrategias. Sustituye esos nombres y asignaciones de tipo por
el modelo de clasificación que use el propietario de destino.

!!! warning "Revisa las restricciones destructivas"

    Bloquear el borrado o el force-push cambia cómo recuperan y retiran ramas los
    mantenedores. Confirma el ciclo de vida previsto de las ramas antes de aplicar
    un conjunto de reglas.
