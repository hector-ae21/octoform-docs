---
title: Ejemplo de cuenta personal
description: Gobierna repositorios personales con clasificación local y conjuntos de reglas de repositorio.
---

# Cuenta personal

Octoform determina el tipo de propietario a partir de GitHub y no de una opción de
configuración. Por eso este ejemplo usa funciones que siguen teniendo sentido en
una cuenta personal y evita las propiedades personalizadas de organización.

## Configuración {#configuration}

<div class="site-example" markdown>

```yaml title="octoform.yml"
--8<-- "docs/en/examples/files/personal-account/octoform.yml"
```

[:material-download: Descargar YAML](files/personal-account/octoform.yml){ .site-example-download download="octoform.yml" aria-label="Descargar YAML — la política de cuenta personal" }

</div>

## Cómo funciona la selección {#how-selection-works}

- Cuando el token pertenece a `your-username`, el descubrimiento autenticado
  puede incluir los repositorios privados que la credencial puede inspeccionar.
- Cuando el propietario configurado es otra persona, el descubrimiento de GitHub
  solo expone los repositorios públicos de esa persona.
- `package.json` y `Cargo.toml` aportan evidencia local de clasificación.
- La política `npm-package` añade un conjunto de reglas (ruleset) de
  repositorio; la disponibilidad se decide según el tipo de propietario, la
  visibilidad, los permisos y las respuestas de GitHub.

## Revisa antes de aplicar {#review-before-apply}

Comprueba primero el conjunto de repositorios planificado. En particular, verifica
la visibilidad de los repositorios privados, el tipo de proyecto deducido y si
activar las alertas de vulnerabilidades o cambiar el comportamiento de merge
encaja con el modelo de funcionamiento de cada repositorio.
