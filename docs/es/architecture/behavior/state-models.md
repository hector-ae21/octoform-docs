---
title: Modelos de estados
description: Sigue el procesamiento de la configuración y los cambios planificados a lo largo de los ciclos de vida completos de Octoform 1.x.
---

# Modelos de estados

Tres máquinas de estados describen cómo se procesa una configuración, cómo
termina una diferencia respecto al estado deseado y cómo una persona entra en una
organización y sale de ella.

## Ciclo de vida de la configuración {#configuration-lifecycle}

<div class="site-diagram" role="region" aria-label="Diagrama de estados UML desplazable del ciclo de vida de la configuración" tabindex="0" markdown>

![Diagrama de estados UML de una configuración, desde sin cargar, pasando por la carga, resolución y observación, hasta planificada, omitida o sin examinar](../../../assets/diagrams/configuration-lifecycle.svg){ width="864" height="1056" }

</div>

[Abrir la fuente PlantUML](../../../assets/diagrams/sources/configuration-lifecycle.puml)

Una configuración solo queda normalizada tras la composición y la validación. La
resolución se repite para cada repositorio. Un repositorio con `manage: false` se
lee y sigue visible, y no se planifica nada para él. Un repositorio archivado se
omite y se nombra, salvo que su política lo desarchive. La observación puede
conservar un valor explícitamente ilegible dentro de un plan válido: eso bloquea
el cambio al que pertenece. Un repositorio que no se puede leer en absoluto se
informa como no examinado, y el resto de la ejecución continúa.

## Ciclo de vida de un cambio {#change-lifecycle}

<div class="site-diagram" role="region" aria-label="Diagrama de estados UML desplazable del ciclo de vida de un cambio" tabindex="0" markdown>

![Diagrama de estados UML de un cambio: candidato, sin desviación, bloqueado, planificado, rechazado, caducado, aceptado, aplicado y fallido](../../../assets/diagrams/change-lifecycle.svg){ width="1292" height="705" }

</div>

[Abrir la fuente PlantUML](../../../assets/diagrams/sources/change-lifecycle.puml)

Un candidato solo pasa a ser ejecutable cuando el estado actual se puede leer,
hay desviación y la evidencia de capacidad respalda la operación. Los cambios
bloqueados terminan como evidencia que solo se informa. Un cambio planificado
puede terminar tras una planificación de solo lectura, tras una confirmación
rechazada o porque su plan guardado ha quedado obsoleto: falló una comprobación
sobre el fichero o GitHub ha cambiado. Una vez aceptado, termina exactamente con
un resultado.

Por eso "bloqueado" aparece dos veces, con el mismo significado en dos momentos:
al planificar, porque no se puede demostrar que el cambio sea seguro, y al
aplicar, porque ha fallado algo de lo que depende. En ninguno de los dos casos se
envía una petición.

No existe ninguna transición directa de bloqueado a aceptado. La causa tiene que
cambiar, y una nueva invocación tiene que observar y planificar de nuevo.

## Ciclo de vida de la pertenencia {#membership-lifecycle}

<div class="site-diagram" role="region" aria-label="Diagrama de estados UML desplazable del ciclo de vida de la pertenencia a una organización" tabindex="0" markdown>

![Diagrama de estados UML de cómo una persona pasa de desconocida a invitada, miembro, propietaria o colaboradora externa, y qué comando provoca cada paso](../../../assets/diagrams/membership-lifecycle.svg){ width="1244" height="619" }

</div>

[Abrir la fuente PlantUML](../../../assets/diagrams/sources/membership-lifecycle.puml)

Los tres comandos de miembros provocan algunos de estos pasos; los demás los
provocan la persona o GitHub. Cada comando pregunta antes, salvo que `--yes`
sustituya la pregunta. Tras una invitación fallida, `members invite` puede enviar
una nueva. Octoform no guarda ninguna copia de este estado y lo lee de nuevo cada
vez. `inspect members` lo informa, con la antigüedad de cada invitación
pendiente. Una persona ya invitada no se vuelve a invitar.

`members remove` informa de que un colaborador externo no es miembro y no cambia
nada.
