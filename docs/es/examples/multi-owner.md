---
title: Ejemplo de varios propietarios
description: Gobierna una organización y una cuenta personal desde un solo documento de Octoform revisado, sin repetir la política compartida.
---

# Varios propietarios

Un documento, dos cuentas y la política compartida escrita una sola vez. Es la
forma que introdujo la línea 0.4 y la razón de ser del resto de esa versión.

<div class="site-example" markdown>

```yaml title="octoform.yml"
--8<-- "docs/en/examples/files/multi-owner/octoform.yml"
```

[:material-download: Descargar YAML](files/multi-owner/octoform.yml){ .site-example-download download="octoform.yml" aria-label="Descargar YAML — la configuración de varios propietarios" }

</div>

## Qué se comparte y qué no {#what-is-shared-and-what-is-not}

`defaults` y `policies` están en la raíz, así que las dos cuentas los ven. El
bloque propio de cada cuenta declara solo lo que es cierto para ella: la
organización clasifica repositorios y aplica la política con nombre a un tipo, y la
cuenta personal aplica esa misma política a un repositorio por su nombre.

El bloque de una cuenta no es una copia del documento. Es una selección dentro de
él, y leerlo de arriba abajo sigue contando toda la historia de esa cuenta: una
política referenciada nunca sobrescribe una clave que declare la propia capa que
la referencia.

## Cómo ejecutarlo {#running-it}

```console
octoform plan --config octoform.yml --owner example-org
octoform plan --config octoform.yml
```

Sin `--owner` se ejecutan las dos cuentas, de una en una y en el orden de
declaración. Sus informes nunca se entremezclan. Un fallo en una no detiene la
otra a menos que pases `--fail-fast`, y la clase de salida de la ejecución es la
[más grave](../commands/execution-contract.md#when-accounts-end-differently) que
haya producido alguna cuenta.

Un nombre en `--repo` que existe en ambas cuentas se rechaza en lugar de
adivinarse, y el error enumera las formas cualificadas que lo resolverían:

```console
octoform plan --config octoform.yml --repo example-org/example-service
```

## Antes de la primera ejecución contra una cuenta nueva {#before-the-first-run-against-a-new-account}

```console
octoform inspect capabilities --config octoform.yml
```

Informa del tipo de cada cuenta, su identidad numérica, si están disponibles los
conjuntos de reglas (rulesets) de ámbito de organización y si se declara
`classify.property` para una cuenta que no puede tenerlo. La cuenta personal de
aquí no declara nada exclusivo de organizaciones, pero la comprobación es lo que lo
demuestra en lugar de darlo por hecho.

## Migrar un fichero existente de un solo propietario {#migrating-an-existing-single-owner-file}

Un fichero que nombra su cuenta en un campo `owner` de raíz conserva exactamente su
significado y produce los mismos planes. No hay que cambiar nada. Cuando quieras
esta forma:

```console
octoform config migrate --config octoform.yml
octoform config migrate --config octoform.yml --write
```

Muestra una vista previa por defecto, conserva los comentarios y el orden, y
rechaza `--write` cuando el fichero tiene cambios sin confirmar, de modo que la
conversión siempre se puede revisar como un diff. Consulta
[`octoform config`](../commands/config.md).
