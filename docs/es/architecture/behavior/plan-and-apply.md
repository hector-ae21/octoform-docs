---
title: Secuencia de plan y apply
description: Ordena en secuencia la configuración, el descubrimiento, la observación, la planificación, la confirmación, la mutación y los informes de Octoform.
---

# Secuencia de plan y apply

La vista de secuencia sigue una invocación de `apply`. Muestra que el comando
llama una sola vez a la implementación de planificación compartida y conserva su
resultado para la confirmación y la ejecución. Con varias cuentas lo repite, una
cada vez.

<div class="site-diagram" role="region" aria-label="Diagrama de secuencia UML desplazable de plan y apply" tabindex="0" markdown>

![Diagrama de secuencia UML de una ejecución de apply entre la CLI, los comandos apply, plan y execute, el motor de recursos y GitHub, desde la carga de la configuración hasta un resultado por cambio](../../../assets/diagrams/plan-apply-sequence.svg)

</div>

[Abrir la fuente PlantUML](../../../assets/diagrams/sources/plan-apply-sequence.puml)

## Frontera de consistencia {#consistency-boundary}

El plan mostrado y los cambios que se intentan comparten un mismo `Change[]` en
memoria. Las entradas bloqueadas se conservan para informar y se filtran antes
del aplicador. Rechazar la confirmación termina la invocación sin escrituras.

`octoform plan` seguido de un `octoform apply` por separado supone dos
observaciones y dos planes, que es la forma correcta en un uso interactivo y la
incorrecta cuando hay un salto entre jobs. Para cerrar ese hueco, `plan --out`
escribe el plan revisado y `apply --plan` ejecuta exactamente ese, o se niega.

## Verificación del plan guardado {#saved-plan-verification}

Cada afirmación que hace un plan guardado se vuelve a comprobar antes de tocar
nada, y cada fallo es un motivo distinto con nombre propio en lugar de un único
y genérico "plan caducado": el operador necesita saber qué comprobación ha
fallado para decidir si vuelve a planificar o investiga.

<div class="site-diagram" role="region" aria-label="Diagrama de actividad UML desplazable de la verificación del plan guardado" tabindex="0" markdown>

![Diagrama de actividad UML que comprueba el fichero de un plan guardado, su versión y caducidad, el actor autenticado y las cuentas y los resúmenes de la configuración, y después vuelve a leer GitHub antes de aplicar sus operaciones](../../../assets/diagrams/saved-plan-verification.svg)

</div>

[Abrir la fuente PlantUML](../../../assets/diagrams/sources/saved-plan-verification.puml)

Hay dos grupos de comprobaciones:

1. **Lo que afirma el fichero.** La forma del fichero se comprueba antes que
   nada. Después, Octoform resuelve el actor y la identidad de cada cuenta, y
   comprueba la versión del esquema, la versión de Octoform, la caducidad, el
   actor, las identidades y los dos resúmenes de la configuración.
2. **Lo que tiene GitHub.** Tras la confirmación, se lee y se planifica de nuevo
   cada cuenta con cambios registrados. Si algún cambio registrado ya no se
   enviaría sin modificaciones, no se escribe nada en ninguna cuenta.

[UC-09](../requirements/use-cases/apply-saved-plan.md) enumera cada
comprobación con el motivo que informa.

Cada comprobación detecta una cosa:

| Comprobación | Qué detecta |
| --- | --- |
| Los dos resúmenes | Una configuración cambiada, y nada más |
| El login registrado | Un token de otra cuenta |
| Las identidades numéricas registradas | Un login que ahora pertenece a otra cuenta |
| La segunda lectura | Un cambio en GitHub |

Una cuenta cuyo login ya no existe termina la ejecución antes de las
comprobaciones, con código de salida `5`, porque no hay identidad que comparar.

La frontera de confianza del artefacto es la del sistema de ficheros. Ninguna
comprobación detiene a un atacante que pueda reescribir ficheros en el espacio de
trabajo. El artefacto no está firmado ni cifrado, ni pretende estarlo.

## Orden de las escrituras {#order-of-the-writes}

Dentro de una cuenta, primero se envían los cambios de la propia cuenta, después
los valores de propiedades que comparten varios repositorios y por último los
repositorios, varios a la vez. Un repositorio mantiene este orden:

1. Desarchivar, cuando la política lo pide.
2. Los ajustes que comparten una petición, incluidos un cambio de nombre y la
   visibilidad privada. Las peticiones posteriores usan el nombre nuevo.
3. Los ajustes que se cambian por GraphQL, los temas y los interruptores de
   seguridad.
4. El cambio de nombre de la rama por defecto y después las ramas que faltan.
5. Accesos, etiquetas, milestones, valores de propiedades y entornos.
6. Protección de ramas clásica, conjuntos de reglas y ficheros semilla.
7. La visibilidad pública, cuando la política la pide y no ha fallado lo que
   protege el repositorio.
8. Archivar, cuando la política lo pide y nada anterior ha fallado.

[Reconciliación del propietario](owner-reconciliation.md) describe la etapa de la
cuenta.

## Frontera de los fallos {#failure-boundary}

Cada cambio aceptado termina exactamente con un resultado: aplicado, fallido o
bloqueado porque falló un requisito previo. Un cambio del que nadie ha informado
cuenta como fallido. El fallo de un grupo no detiene a los grupos no
relacionados, y ninguna transacción distribuida revierte los grupos que han
tenido éxito. Tras un fallo parcial, la fuente de verdad es un plan nuevo.

Usa la [guía de plan y apply](../../guides/plan-and-apply.md) para el
procedimiento del operador y la
[referencia del comando](../../commands/apply.md) para el comportamiento exacto
de salida.
