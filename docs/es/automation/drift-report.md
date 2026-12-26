---
title: Informar de la desviación
description: Compara GitHub con la política de forma programada y mantén una issue actualizada con las diferencias.
---

# Informar de la desviación

Este workflow genera un plan cada semana y nunca lo aplica. Mientras GitHub y la
política difieren, una issue contiene el plan actual. Cuando vuelven a coincidir,
el workflow la cierra.

<div class="site-example" markdown>

```yaml title=".github/workflows/drift-report.yml"
--8<-- "docs/en/examples/files/workflows/drift-report.yml"
```

[:material-download: Descargar YAML](../examples/files/workflows/drift-report.yml){ .site-example-download download="drift-report.yml" aria-label="Descargar YAML — el workflow del informe de desviación" }

</div>

## Antes de usarlo {#before-you-use-it}

- [Configura la GitHub App](github-app.md) y guarda `OCTOFORM_CLIENT_ID` como
  variable y `OCTOFORM_PRIVATE_KEY` como secreto.
- Da al paso del token los permisos de lectura que necesite tu política. El
  ejemplo cubre ajustes de repositorio, ramas y conjuntos de reglas (rulesets).
- Mantén privado el repositorio de la política. La issue y el log nombran
  repositorios y ajustes, incluidos los privados.

## Cómo leer el resultado {#how-to-read-the-result}

| Estado de `plan` | Qué hace el workflow |
| --- | --- |
| `0` | Cierra la issue, si hay una abierta |
| `1` | Abre o actualiza la issue: hay cambios que aplicar |
| `4` | Abre o actualiza la issue: algo está bloqueado o no se pudo leer |
| Cualquier otro | Hace fallar el trabajo, porque no hay plan del que informar |

El workflow encuentra la issue por su título. Un plan largo se recorta en la
issue, y el log de la ejecución lo tiene completo.

Para comprobar reglas de metadatos en lugar de ajustes, usa `audit` de la misma
forma. El [ejemplo de auditoría programada](../examples/scheduled-audit.md) tiene
una política para ello.
