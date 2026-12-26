---
title: Validar una política
description: Comprueba una política de Octoform en una pull request sin ninguna credencial y muestra qué significa el cambio.
---

# Validar una política

Este workflow comprueba un cambio de política antes de fusionarlo. Nunca contacta
con GitHub usando un token tuyo, así que es seguro para pull requests desde forks.

<div class="site-example" markdown>

```yaml title=".github/workflows/validate-policy.yml"
--8<-- "docs/en/examples/files/workflows/validate-policy.yml"
```

[:material-download: Descargar YAML](../examples/files/workflows/validate-policy.yml){ .site-example-download download="validate-policy.yml" aria-label="Descargar YAML — el workflow de validación" }

</div>

## Qué hace {#what-it-does}

1. Descarga la política propuesta y la que sustituiría.
2. Ejecuta `config validate`. Una clave desconocida, un valor incorrecto, un
   nombre duplicado o un token pegado hacen fallar el trabajo.
3. Resuelve ambas políticas y escribe la diferencia en el resumen del trabajo.

El tercer paso muestra el efecto del cambio, no solo las líneas editadas. Una
línea en `defaults` o en un ajuste predefinido compartido puede cambiar muchos
repositorios, y el resumen muestra la política con la que queda cada cuenta.

## Qué no hace {#what-it-does-not-do}

No compara la política con GitHub, porque para eso hace falta un token. El
[informe de desviación](drift-report.md) y el
[apply aprobado](reviewed-apply.md) lo hacen después del merge.

!!! warning "No uses `pull_request_target`"

    Ese evento da al workflow acceso a los secretos mientras trabaja con ficheros
    de la pull request. Este workflow no necesita ningún secreto, así que no
    necesita ese evento.
