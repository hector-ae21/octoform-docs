---
title: Versionado y URL
description: Cómo una edición de la documentación abarca todas las versiones 1.x de Octoform y qué direcciones se mantienen.
---

# Versionado y URL

Hay una edición de esta documentación por cada versión mayor de Octoform. La edición
`1.x` describe la `1.x` más reciente y crece con ella.

## Una edición por cada versión mayor {#one-edition-for-each-major-version}

Una versión menor añade algo y [no rompe nada](compatibility.md), así que no
necesita una copia de cada página. La página de una novedad dice desde qué versión
funciona:

> **Disponible desde 1.2.0**

Si tienes instalada una `1.x` más antigua, omite lo marcado como más nuevo o
actualiza.

Un cambio que rompa lo que funcionaba espera a la `2.0`, que tendrá su propia
edición.

## Averigua qué contiene una versión {#find-what-a-version-contains}

- [Qué aporta cada versión](index.md#what-each-version-brings): una línea por
  versión.
- [Registro de cambios de `1.x`](changelog.md): todos los cambios, por versión
  exacta.
- [Registro de cambios de `0.x`](changelog-0.x.md): las versiones anteriores a la
  `1.0`.

## Direcciones {#addresses}

| Dirección | Qué abre | ¿Cambia? |
| --- | --- | --- |
| `/octoform-docs/1.x/` | La documentación de la `1.x` más reciente | Se actualiza con cada versión |
| `/octoform-docs/latest/` y `/octoform-docs/stable/` | La edición más nueva | Pasan a una nueva versión mayor |
| Una versión exacta, como `/octoform-docs/1.0.1/` | Una redirección a su edición | No |
| `/octoform-docs/1.0/` | La documentación publicada con la `1.0.0` | Congelada |
| `/octoform-docs/0.9/`, y hasta `/octoform-docs/0.3/` | La documentación de esa versión | Congelada |

Enlaza a `/1.x/` desde tus propios documentos. Las ediciones congeladas muestran un
aviso que lleva a la actual.

## El texto tal como estaba en una fecha {#the-text-as-it-was-on-a-date}

Cada cambio aprobado de esta documentación recibe una etiqueta de Git y una Release
de GitHub en [su repositorio](https://github.com/hector-ae21/octoform-docs/releases).
La etiqueta empieza por el `MAJOR.MINOR` de la versión que describe, y su último
número cuenta las publicaciones. No es la versión del paquete: la publicación
`v1.0.6` puede describir Octoform `1.0.1`. El título de la Release indica cuál.

Para una auditoría, anota esa etiqueta y la versión exacta del paquete.
