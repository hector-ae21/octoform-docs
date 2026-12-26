---
title: Ejemplos validados
description: Elige y descarga una configuración completa de Octoform 1.x para un flujo de gobernanza concreto.
---

# Ejemplos validados

Cada configuración raíz de este catálogo se carga con el parche exacto de
Octoform que fija la compilación de la documentación antes de publicarla. Los
propietarios y repositorios son ficticios a propósito.

!!! tip "Empieza con un plan"

    Sustituye el propietario de muestra, proporciona un token con el alcance
    adecuado y ejecuta `octoform plan` antes de plantearte `apply`.

<div class="site-grid" markdown>

<div class="site-card site-card--linked" markdown>

## Organización {#organization}

Gobierna la propia cuenta (perfil, políticas de miembros, propiedades
personalizadas y conjuntos de reglas de organización) en el mismo plan revisado
que sus repositorios.

[Abrir la política de organización](organization.md)

</div>

<div class="site-card site-card--linked" markdown>

## Equipos y accesos {#teams-and-access}

Declara los equipos y su anidamiento, quién está en cada uno, quién tiene un rol de
organización y a qué puede llegar cada uno.

[Abrir la política de equipos y accesos](teams-and-access.md)

</div>

<div class="site-card site-card--linked" markdown>

## Varios propietarios {#multi-owner}

Gobierna una organización y una cuenta personal desde un solo documento, con la
política compartida escrita una sola vez.

[Abrir la política de varios propietarios](multi-owner.md)

</div>

<div class="site-card site-card--linked" markdown>

## Plan revisado {#reviewed-plan}

Separa la aprobación de un cambio de su ejecución mediante un plan guardado que se
niega a desviarse entre ambas.

[Abrir la política de plan revisado](reviewed-plan.md)

</div>

<div class="site-card site-card--linked" markdown>

## Política mínima {#minimal-policy}

Gestiona un ajuste de merge en todos los repositorios seleccionados. Es la
configuración más pequeña que produce un plan con modificaciones.

[Abrir la política mínima](minimal.md)

</div>

<div class="site-card site-card--linked" markdown>

## Solo auditoría {#audit-only}

Informa de los metadatos públicos que faltan sin declarar ajustes deseados de
repositorio ni hacer posible ninguna modificación.

[Abrir la política de solo auditoría](audit-only.md)

</div>

<div class="site-card site-card--linked" markdown>

## Cuenta personal {#personal-account}

Clasifica repositorios a partir de evidencia local y usa conjuntos de reglas de
repositorio sin depender de las propiedades personalizadas de organización.

[Abrir la política de cuenta personal](personal-account.md)

</div>

<div class="site-card site-card--linked" markdown>

## Patrones de ramas {#branch-patterns}

Compara el token de rama por defecto, las ramas exactas, los patrones glob y un
conjunto fijo de ramas mantenidas.

[Abrir los ejemplos de patrones de ramas](branch-patterns.md)

</div>

<div class="site-card site-card--linked" markdown>

## Auditoría programada {#scheduled-audit}

Usa una política que se limita a observar aunque alguien invoque `apply` contra el
mismo fichero.

[Abrir la política de auditoría programada](scheduled-audit.md)

</div>

<div class="site-card site-card--linked" markdown>

## Ajustes predefinidos compartidos {#shared-presets}

Compón políticas de proyecto y de seguridad neutrales respecto al propietario desde
configuraciones raíz de organizaciones o cuentas personales.

[Abrir el ejemplo de ajustes compartidos](shared-presets.md)

</div>

</div>

## Qué demuestra la validación {#what-validation-proves}

La compilación de la documentación analiza cada fichero raíz, resuelve sus
importaciones y rechaza las configuraciones no válidas. La validación demuestra la
compatibilidad con la versión de Octoform documentada; no demuestra que la
política de muestra sea adecuada para un repositorio, token o plan de GitHub en
particular.

En los dos ejemplos de organización demuestra menos de lo habitual, y merece la
pena conocer la diferencia. Cargar un fichero establece que cada clave está escrita
como la admite la versión. No puede establecer a qué llegaría un
`base_permission` o una condición `~ALL` en *tu* organización; eso solo puede
hacerlo un plan contra esa organización, y por eso ambos ejemplos dicen que
ejecutes uno primero.
