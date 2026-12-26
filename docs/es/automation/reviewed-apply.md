---
title: Aplicar un plan aprobado
description: Planifica con un token de solo lectura, espera a que una persona apruebe y aplica exactamente el plan aprobado.
---

# Aplicar un plan aprobado

Este workflow separa el plan del cambio. El primer trabajo lee GitHub y guarda el
plan. El segundo espera hasta que alguien lo apruebe y aplica ese plan y nada más.

<div class="site-example" markdown>

```yaml title=".github/workflows/reviewed-apply.yml"
--8<-- "docs/en/examples/files/workflows/reviewed-apply.yml"
```

[:material-download: Descargar YAML](../examples/files/workflows/reviewed-apply.yml){ .site-example-download download="reviewed-apply.yml" aria-label="Descargar YAML — el workflow de apply aprobado" }

</div>

## Antes de usarlo {#before-you-use-it}

1. [Configura la GitHub App](github-app.md).
2. Crea el entorno `governance` en el repositorio de la política. Añade como
   revisores obligatorios a las personas que pueden aprobar, impide la
   autorrevisión y permite desplegar solo a la rama por defecto.
3. Da a cada paso de token los permisos que necesite tu política: lectura en el
   primer trabajo, escritura en el segundo.

!!! note "Revisores obligatorios y repositorios privados"

    GitHub ofrece revisores obligatorios en repositorios privados solo con algunos
    planes. Comprueba que el entorno pide aprobación antes de confiar en ello. Sin
    ese paso, el segundo trabajo arranca de inmediato.

## Qué ve quien aprueba {#what-the-approver-sees}

El resumen del primer trabajo contiene el plan. Después de leerlo, quien aprueba
abre **Review deployments** y aprueba o rechaza el trabajo `apply`.

Los cambios destructivos requieren una decisión más. Solo se aplican cuando la
persona que lanza el workflow selecciona `allow_destructive`. En caso contrario,
un plan que contenga alguno se rechaza por completo, con estado `4`.

## Por qué se puede confiar en el plan {#why-the-plan-can-be-trusted}

`apply --plan` comprueba el fichero antes de la primera escritura. Rechaza el plan
cuando:

- se generó con una configuración distinta de `octoform.yml`, que `--config` fija;
- la política, o un fichero que importa, ya no es el mismo;
- lo generó otra cuenta, otra App u otra versión de Octoform;
- ha caducado. Aquí quien aprueba dispone de 120 minutos;
- GitHub ha cambiado desde que se generó el plan.

Un plan rechazado no escribe nada. Vuelve a lanzar el workflow para obtener uno
nuevo.

El fichero no está firmado. Cualquiera que pueda cambiar el workflow o sus
artefactos puede cambiar lo que se aplica, así que protege la rama por defecto del
repositorio de la política.

## Después de la ejecución {#after-the-run}

El trabajo termina con `0` cuando todo se ha aplicado. Cualquier otro estado
significa que queda algo. Vuelve a lanzar el workflow: el plan nuevo muestra qué.
