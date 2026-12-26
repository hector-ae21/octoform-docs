---
title: Ejemplo de política mínima
description: Descarga la configuración de Octoform más pequeña que produce un plan con modificaciones.
---

# Política mínima

Esta política gestiona un ajuste de merge explícito en todos los repositorios
seleccionados del propietario. Todo lo demás queda sin gestionar.

## Configuración {#configuration}

<div class="site-example" markdown>

```yaml title="octoform.yml"
--8<-- "docs/en/examples/files/minimal/octoform.yml"
```

[:material-download: Descargar YAML](files/minimal/octoform.yml){ .site-example-download download="octoform.yml" aria-label="Descargar YAML — la política mínima" }

</div>

## Adapta y revisa {#adapt-and-review}

1. Sustituye `org-name` por una organización o cuenta personal que el token pueda
   inspeccionar.
2. Ejecuta `octoform plan --config octoform.yml`.
3. Confirma que todos los repositorios listados deben borrar su rama de origen
   después de fusionar una pull request.

Omitir otro ajuste no lo restablece. En este ejemplo, Octoform gestiona
únicamente `merge.delete_branch_on_merge`.

## Plan esperado {#expected-plan}

Los repositorios que ya tienen activado el borrado automático de ramas no
producen cambios. Los demás seleccionados producen una actualización propuesta.
Si Octoform no puede leer el ajuste actual o demostrar que la modificación está
disponible, informa de una operación bloqueada en lugar de adivinar.
