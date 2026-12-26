---
title: Ejemplo de ajustes predefinidos compartidos
description: Reutiliza políticas de Octoform neutrales respecto al propietario desde raíces de organización y de cuenta personal.
---

# Ajustes predefinidos compartidos

Estos cuatro ficheros separan la identidad de la cuenta de la política
reutilizable. Las dos configuraciones raíz importan los mismos ajustes
predefinidos de tipo de proyecto y de seguridad.

## Raíz de organización {#organization-root}

<div class="site-example" markdown>

```yaml title="org.octoform.yml"
--8<-- "docs/en/examples/files/shared-presets/org.octoform.yml"
```

[:material-download: Descargar YAML](files/shared-presets/org.octoform.yml){ .site-example-download download="org.octoform.yml" aria-label="Descargar YAML — la raíz de organización" }

</div>

## Raíz de cuenta personal {#personal-account-root}

<div class="site-example" markdown>

```yaml title="personal.octoform.yml"
--8<-- "docs/en/examples/files/shared-presets/personal.octoform.yml"
```

[:material-download: Descargar YAML](files/shared-presets/personal.octoform.yml){ .site-example-download download="personal.octoform.yml" aria-label="Descargar YAML — la raíz de cuenta personal" }

</div>

## Ajuste predefinido de tipo de proyecto {#project-type-preset}

<div class="site-example" markdown>

```yaml title="presets/npm-library.yml"
--8<-- "docs/en/examples/files/shared-presets/presets/npm-library.yml"
```

[:material-download: Descargar YAML](files/shared-presets/presets/npm-library.yml){ .site-example-download download="npm-library.yml" aria-label="Descargar YAML — el ajuste predefinido de librería npm" }

</div>

## Ajuste predefinido de seguridad {#security-preset}

<div class="site-example" markdown>

```yaml title="presets/security-baseline.yml"
--8<-- "docs/en/examples/files/shared-presets/presets/security-baseline.yml"
```

[:material-download: Descargar YAML](files/shared-presets/presets/security-baseline.yml){ .site-example-download download="security-baseline.yml" aria-label="Descargar YAML — el ajuste predefinido de línea base de seguridad" }

</div>

## Reglas de composición {#composition-rules}

Las importaciones se resuelven en relación con el fichero que las declara. Un
ajuste predefinido reutilizable puede omitir `owner`, mientras que la configuración
raíz resuelta debe aportar `owner` u `owners`. Las políticas se combinan según
[reglas documentadas](../configuration/document-composition.md#how-layers-combine);
una omisión o un bloque vacío no dicen nada y no borran un valor no relacionado
aportado por otro ajuste predefinido.

Mantén los ficheros importados en el mismo cambio revisado que sus raíces. Conviene
volver a generar un plan cada vez que cambie un ajuste predefinido, porque cada
propietario que lo importa puede recibir una política efectiva distinta.
