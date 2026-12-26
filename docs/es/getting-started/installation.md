---
title: Instalar Octoform
description: Instala un parche verificado de Octoform 1.x y confirma el ejecutable antes de conectarte a GitHub.
---

# Instalar Octoform

Elige la línea de documentación `MAJOR.MINOR` que corresponde al paquete y fija
después un parche exacto. Esta página verifica actualmente la `1.3.0`; el
[registro de cambios](../releases/changelog.md) indica cuándo empiezan a
aplicarse las indicaciones específicas de cada parche.

## Comprueba el entorno de ejecución {#check-the-runtime}

```console
node --version
npm --version
```

Octoform `1.x` requiere Node.js 22 o posterior. Usa una versión de Node.js con
soporte en desarrollo local y en la automatización.

## Elige una forma de invocarlo {#choose-an-invocation-model}

=== "Ejecutar sin instalar globalmente"

    Úsalo para evaluarlo, en trabajos de CI y para tareas de administración
    ocasionales:

    ```console
    npx --yes @hector21/octoform@1.3.0 --help
    ```

=== "Instalar en un proyecto"

    Úsalo cuando un repositorio es dueño de su automatización de gobernanza y de
    su fichero de bloqueo:

    ```console
    npm install --save-dev --save-exact @hector21/octoform@1.3.0
    npx octoform --help
    ```

=== "Instalar globalmente"

    Úsalo en una estación de trabajo controlada por un administrador donde las
    actualizaciones de paquetes globales son deliberadas:

    ```console
    npm install --global @hector21/octoform@1.3.0
    octoform --help
    ```

## Verifica qué se va a ejecutar {#verify-what-will-run}

La salida de la ayuda debe mostrar `audit`, `plan`, `apply`, `classify`,
`properties sync`, `config`, `inspect` y `members`. No imprime la versión, así
que comprueba cuál está instalada con tu gestor de paquetes. Si el shell
resuelve una instalación distinta, revisa la ruta del ejecutable o usa la forma
`npx` con la versión totalmente fijada.

!!! note "Versiones de la documentación y del paquete"

    El selector indica `1.x` para todas las versiones desde la `1.0.0`. Lo que
    llegó después lo señala con **Disponible desde**. Los ejemplos usan la versión
    exacta con la que se comprobó esta documentación.

## Siguiente paso {#next-step}

[Elige y expón una credencial de GitHub](authentication.md).
