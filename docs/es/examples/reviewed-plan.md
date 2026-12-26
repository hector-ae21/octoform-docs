---
title: Ejemplo de plan revisado
description: Separa la aprobación de un cambio de Octoform de su ejecución con un plan guardado que se niega a desviarse.
---

# Plan revisado

La persona que aprueba un cambio y el proceso que lo ejecuta no tienen por qué ser
los mismos. Este ejemplo está escrito para esa separación.

<div class="site-example" markdown>

```yaml title="octoform.yml"
--8<-- "docs/en/examples/files/reviewed-plan/octoform.yml"
```

[:material-download: Descargar YAML](files/reviewed-plan/octoform.yml){ .site-example-download download="octoform.yml" aria-label="Descargar YAML — la configuración de plan revisado" }

</div>

## Los dos comandos {#the-two-commands}

```console
octoform plan  --config octoform.yml --repo example-service --out plan.json --expires-in 30
octoform apply --plan plan.json --config octoform.yml
```

El primero puede ejecutarse con un token de solo lectura. El segundo necesita
acceso de escritura y realiza exactamente las operaciones que registra el fichero.
Los dos tokens tienen que pertenecer a la misma cuenta, y los dos comandos
necesitan la misma versión de Octoform y la configuración en la misma ruta.

## Qué comprueba primero el segundo comando {#what-the-second-command-checks-first}

Antes de tocar nada vuelve a comprobar ocho cosas y, si alguna ha cambiado, se
niega indicando cuál falló:

| Comprobación | Un fallo significa |
| --- | --- |
| Versión del esquema del artefacto | El fichero procede de una versión incompatible |
| Versión de Octoform | El plan lo guardó otra versión |
| Caducidad | La observación en la que se basa el plan es demasiado antigua para actuar |
| Actor autenticado | Aplica una identidad distinta de la que planificó |
| Identidad numérica de la cuenta | La cuenta se renombró o se sustituyó |
| Resúmenes de los ficheros de configuración | Un fichero que contribuye cambió tras la revisión |
| Resumen de la configuración resuelta | El documento ahora significa otra cosa |
| Estado en GitHub, leído de nuevo | Un cambio guardado ya no es lo que se planificaría |

Un plan obsoleto nunca se repara en silencio ni se vuelve a planificar a escondidas
como otra cosa. El remedio siempre es planificar de nuevo, revisar el plan nuevo y
entregar el artefacto nuevo.

!!! info "Cambiado en 0.5.1"

    La `0.5.0` no comprobaba ni la versión de Octoform ni el estado en GitHub, así
    que un ajuste cambiado después de la revisión se sobrescribía.

!!! warning "Trata el artefacto como la configuración"

    No contiene ninguna credencial, pero sí nombra repositorios privados y sus
    ajustes. No es un adjunto para el log de compilación.

## Por qué merece la pena revisar estos ajustes {#why-the-settings-here-are-worth-reviewing}

Un plan guardado solo sirve si alguien lo lee de verdad. Esta configuración declara
un conjunto de reglas (ruleset) con aprobaciones obligatorias, comprobaciones
obligatorias y bloqueo de force-push en la rama por defecto: el tipo de cambio en
el que un revisor querrá ver los valores actuales y deseados exactos antes de que
alguien lo aplique.

La caducidad es corta a propósito. Treinta minutos bastan para una revisión y son
lo bastante pocos para que un artefacto desatendido deje de poder aplicarse.

## En automatización {#in-automation}

Esta es la forma preferible cuando un workflow aplica cambios. La aprobación que
habría representado la confirmación interactiva de `apply` pasa a ser la revisión
del artefacto del plan, y `--yes` deja de sustituir a una revisión que nunca
ocurrió. Consulta la [guía de automatización](../automation/index.md).
