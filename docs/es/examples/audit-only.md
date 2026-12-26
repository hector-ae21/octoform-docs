---
title: Ejemplo de solo auditoría
description: Inspecciona los metadatos de los repositorios sin declarar ningún estado deseado modificable.
---

# Solo auditoría

Esta configuración define comprobaciones de cumplimiento, pero ningún
`defaults`, `types` ni ajuste específico de repositorio. Es adecuada cuando la
visibilidad debe preceder a la imposición de políticas.

## Configuración {#configuration}

<div class="site-example" markdown>

```yaml title="octoform.yml"
--8<-- "docs/en/examples/files/audit-only/octoform.yml"
```

[:material-download: Descargar YAML](files/audit-only/octoform.yml){ .site-example-download download="octoform.yml" aria-label="Descargar YAML — la política de solo auditoría" }

</div>

## Qué informa {#what-it-reports}

- Repositorios públicos sin descripción.
- Repositorios públicos sin temas.
- Repositorios con más de 20 temas.
- Ningún hallazgo de tipo ausente, porque `require_type` está desactivado de forma
  explícita.

Ejecuta `octoform audit --config octoform.yml`. El comando de auditoría observa e
informa; no construye una cola de aplicación. Como además este fichero no declara
ninguna política deseada, invocar `apply` no puede deducir modificaciones a partir
de las reglas de auditoría.

## Cuándo usarlo {#when-to-use-it}

Usa esta forma para establecer una línea base del conjunto de repositorios,
introducir informes programados o descubrir la deuda de metadatos antes de
decidir qué ajustes debe gestionar Octoform.
