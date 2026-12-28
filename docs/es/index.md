---
title: Gobierna organizaciones y repositorios de GitHub como estado declarado
description: Revisa y aplica una gobernanza coherente en GitHub, desde las políticas de miembros de una organización hasta las etiquetas de un repositorio, a partir de una única política explícita.
hide:
  - toc
---

<div class="site-hero" markdown>

<div class="site-hero__copy" markdown>

<p class="site-eyebrow">Gobernanza declarativa de GitHub · Octoform 1.x</p>

# Haz visible la política de GitHub <span>antes de que sea real</span>

<p class="site-lead">Octoform compara una política YAML explícita con el estado
actual de tu organización de GitHub y de sus repositorios, construye un plan
determinista y aplica solo los cambios que apruebas.</p>

<div class="site-actions" markdown>

[Crea tu primer plan](getting-started/index.md){ .md-button .md-button--primary }
[Explora la arquitectura](architecture/index.md){ .md-button }

</div>

</div>

<div class="site-preview" markdown>

<div class="site-logo-row" markdown>

![Un pulpo, el logotipo de Octoform, que coordina repositorios de GitHub como política declarada](../assets/brand/octoform-logo.png){ loading=eager width="1080" height="1078" }

<p>octoform plan</p>

</div>

```text
3 change(s) across 1 repositories:

  (example-org: the organization itself)
    organization.members.base_permission: write -> read
    organization.teams.platform-on-call: (unset) -> platform-on-call (Platform on-call); closed; under platform

  example-service
    access.teams.platform: (unset) -> maintain
```

</div>

</div>

<div class="site-facts" markdown>

<div markdown>**MIT**<span markdown>Licencia de código abierto</span></div>
<div markdown>**Node.js 22+**<span markdown>Requisito de Octoform `1.x`</span></div>
<div markdown>**npm**<span markdown>Publicado como [`@hector21/octoform`](https://www.npmjs.com/package/@hector21/octoform)</span></div>
<div markdown>**1.x**<span markdown>Línea documentada, con su [contrato estable](releases/compatibility.md)</span></div>

</div>

## La gobernanza es un flujo que se revisa {#governance-is-a-reviewable-workflow}

<p class="site-section-intro">Cada ejecución separa lo que quieres, lo que GitHub
expone en este momento y lo que Octoform tiene permitido cambiar de verdad.</p>

<div class="site-grid" markdown>

<div class="site-card site-step" markdown>

<span class="site-step-number">01 · Declarar</span>

### Describe solo lo que gestionas {#describe-only-what-you-manage}

Los ajustes omitidos no se tocan y nada se elimina porque se haya dejado fuera
una línea. Los valores por defecto, los tipos de repositorio y las excepciones
por repositorio se resuelven campo a campo en una única política efectiva.

</div>

<div class="site-card site-step" markdown>

<span class="site-step-number">02 · Revisar</span>

### Ve la desviación y el trabajo bloqueado {#see-drift-and-blocked-work}

El plan identifica los valores actuales y los deseados, los avisos, las
capacidades no disponibles y las operaciones que el token suministrado no puede
demostrar que sean seguras.

</div>

<div class="site-card site-step" markdown>

<span class="site-step-number">03 · Aplicar</span>

### Confirma los cambios deliberados {#confirm-deliberate-changes}

Octoform presenta las operaciones previstas antes de modificar nada e informa de
cada resultado sin tratar un estado ilegible como permiso para sobrescribirlo.

</div>

</div>

## Empieza con la política útil más pequeña {#start-with-the-smallest-useful-policy}

<div class="site-split" markdown>

<div markdown>

```yaml title="octoform.yml"
owner: your-account

defaults:
  features:
    wiki: false
  security:
    vulnerability_alerts: true
```

</div>

<div markdown>

El ejemplo gestiona dos ajustes explícitos y no afirma nada sobre el resto. Genera
un plan de solo lectura antes de plantearte aplicarlo:

```console
octoform plan --config octoform.yml
```

[Sigue el inicio rápido completo →](getting-started/index.md)

</div>

</div>

## La seguridad forma parte del modelo {#safety-is-part-of-the-model}

<div class="site-grid" markdown>

<div class="site-card" markdown>

### Omitir significa no gestionar {#omission-means-unmanaged}

Una configuración corta no puede convertirse en silencio en una orden de
desactivar o borrar ajustes que nunca declaraste.

</div>

<div class="site-card" markdown>

### La capacidad sale de las pruebas {#capability-comes-from-evidence}

El tipo de propietario, la visibilidad del repositorio, los permisos del token y
las respuestas de GitHub deciden si una operación está disponible, no el nombre
de un plan comercial escrito en el código.

</div>

<div class="site-card" markdown>

### La incertidumbre bloquea la escritura {#uncertainty-blocks-mutation}

Si Octoform no puede leer suficiente estado para producir una comparación fiable,
el plan muestra el bloqueo en lugar de inventar una respuesta de apariencia
segura.

</div>

</div>

## La cuenta, no solo sus repositorios {#the-account-not-only-its-repositories}

<p class="site-section-intro">Octoform 1.x gobierna la organización que está por
encima de los repositorios: su perfil, lo que pueden hacer los miembros, sus
ajustes de GitHub Actions, sus propiedades personalizadas, los rulesets que
dirige a los repositorios que selecciona, sus equipos y sus roles. Todo aparece en
el mismo plan y todo se confirma del mismo modo.</p>

<div class="site-grid" markdown>

<div class="site-card site-card--linked" markdown>

### El alcance se declara, no se descubre {#reach-is-stated-not-discovered}

Un permiso base, un ruleset de organización y un rol de organización llegan cada
uno a todos los repositorios de la cuenta, incluidos los que ninguna política
nombra. Cada uno se marca como `sensitive` antes de aplicarse.

[Lee el bloque de organización](configuration/organization.md)

</div>

<div class="site-card site-card--linked" markdown>

### La pertenencia pregunta antes {#membership-asks-first}

Invitar, quitar o convertir a una persona es un comando que la nombra, dice lo que
va a pasar y espera. Una invitación va dirigida a una persona y no se reconcilia
según un horario.

[Lee los comandos de miembros](commands/members.md)

</div>

<div class="site-card site-card--linked" markdown>

### Nada se elimina por omisión {#nothing-is-removed-by-omission}

Cada recurso eliminable tiene una palabra que hay que escribir: `none` para una
concesión, `mode: absent` para un equipo, una etiqueta o la definición de una
propiedad. Borrar una línea deja de gestionar algo; nunca lo destruye.

[Sigue la guía de organización](guides/organization-governance.md)

</div>

</div>

<div class="site-callout" markdown>

**Documentación vigente:** este sitio cubre todas las versiones `1.x` de Octoform.
Lo que llegó después de `1.0.0` indica desde qué versión funciona. Consulta
[qué trae cada versión](releases/index.md#what-each-version-brings).

</div>

## Encuentra tu camino {#find-your-way}

<div class="site-grid site-grid--two" markdown>

<div class="site-card" markdown>

### Guías {#guides}

Planificar y aplicar, gobernar una organización y trabajar con varias cuentas.

[Abre las guías](guides/index.md)

</div>

<div class="site-card" markdown>

### Referencia {#reference}

Comandos, claves de configuración, códigos de salida y el esquema de la política.

[Abre la referencia](reference/index.md)

</div>

<div class="site-card" markdown>

### Arquitectura {#architecture}

Requisitos, estructura, comportamiento, confianza y entrega, con diagramas.

[Abre la arquitectura](architecture/index.md)

</div>

<div class="site-card" markdown>

### Versiones {#releases}

Qué trae cada versión y qué se mantiene igual en 1.x.

[Abre las versiones](releases/index.md)

</div>

</div>

## GitHub o GitLab {#github-or-gitlab}

¿Cuál necesitas? Octoform es para GitHub. El mismo enfoque para GitLab es
Kitsuform. Son dos herramientas independientes y sus ficheros de política no son
intercambiables.

<div class="site-grid site-grid--two" markdown>

<div class="site-card" markdown>

### GitHub {#github}

Octoform, documentado aquí.

[Empieza con Octoform](getting-started/index.md)

</div>

<div class="site-card" markdown>

### GitLab {#gitlab}

Kitsuform tiene su propio sitio.

[Abre la documentación de Kitsuform](https://hector-ae21.github.io/kitsuform-docs/latest/es/)

</div>

</div>
