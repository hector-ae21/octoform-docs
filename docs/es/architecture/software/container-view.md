---
title: Vista de contenedores
description: Sitúa las fronteras del entorno de ejecución de Octoform, las entradas locales, la credencial, el transporte, la salida y el estado de GitHub.
---

# Vista de contenedores

En esta vista, un contenedor es una unidad que se ejecuta o se almacena por
separado, no necesariamente una imagen de Docker. Octoform se ejecuta como un
único proceso de Node.js, tanto si se invoca por su CLI como si se importa como
biblioteca ESM.

<div class="site-diagram" role="region" aria-label="Diagrama de contenedores UML desplazable" tabindex="0" markdown>

![Diagrama de contenedores UML con el proceso de Octoform, sus ficheros de políticas, la credencial del entorno, el plan guardado y la salida, y los transportes Octokit y GraphQL que llegan a las dos API de GitHub](../../../assets/diagrams/container-view.svg)

</div>

[Abrir la fuente PlantUML](../../../assets/diagrams/sources/container-view.puml)

## Contenedores y almacenes en ejecución {#runtime-containers-and-stores}

| Elemento | Frontera |
| --- | --- |
| Proceso Node.js de Octoform | Ejecuta en memoria los adaptadores de la CLI, los servicios exportados, la planificación del dominio y la orquestación del apply. |
| YAML raíz e importaciones | Estado deseado bajo control de versiones, gestionado por el operador o por la revisión del workflow extraída. |
| Ficheros semilla locales | Contenido que se lee solo cuando una política `files` efectiva lo nombra. |
| Entorno del proceso | Aporta `GITHUB_TOKEN` o `GH_TOKEN`; la configuración no puede llevar un token. |
| Cliente Octokit | Añade la autenticación y transporta las peticiones REST por HTTPS. |
| Transporte GraphQL | Lee los cuatro ajustes que REST no expone y escribe cinco, con la misma credencial, y normaliza sus fallos al mismo vocabulario. |
| Plan guardado | Fichero JSON que escribe `plan --out` y verifica `apply --plan`. No está firmado ni cifrado. |
| Salida estándar y de errores | Lleva hallazgos, planes, fallos y resultados como texto, o como un único documento JSON en los comandos que aceptan `--format json`. |
| Estado de GitHub | Fuente externa de verdad para la identidad, los permisos, los repositorios, los ajustes y el resultado de los recursos. |

## Dos transportes, un vocabulario {#two-transports-one-vocabulary}

!!! info "Disponible desde 0.5.0"

    Cuatro ajustes de repositorio existen solo en la API GraphQL de GitHub:
    `features.sponsorships`, `features.pull_requests`, `repo.issue_creation`
    y `repo.pull_request_creation`. Un quinto, `features.discussions`, se lee
    por REST y se cambia por GraphQL. Una configuración que no gestiona ninguno
    de los cinco no hace ninguna petición GraphQL.

El segundo transporte es un contenedor y no un detalle porque GraphQL falla de
otra manera, y la diferencia había que contenerla en algún sitio:

- **Una respuesta de GraphQL puede traer datos y errores juntos, con HTTP
  `200`.** Por eso una petición informa de lo que ha llegado junto con lo que ha
  fallado, en lugar de dejar que una observación parcial parezca completa.
- **Los fallos se reducen al mismo vocabulario que lleva un estado REST**, y un
  tipo de error no reconocido se trata como no disponible y no como una ausencia
  confirmada.
- **Un campo fallido se reduce al mismo centinela ilegible que produce una
  lectura REST**, así que el planificador lo bloquea por el mismo motivo y no
  puede saber qué transporte lo observó.
- **Las lecturas se reintentan, como mucho dos veces, solo mientras todos los
  fallos sean temporales y no haya llegado nada. Una mutación nunca se
  reintenta**, porque una mutación que ha agotado el tiempo puede haber ocurrido.

Un cambio en uno de los cinco se bloquea en lugar de intentarse cuando no se ha
podido leer la identidad de nodo GraphQL del repositorio.

## Consecuencias para el despliegue {#deployment-consequences}

No hay servidor, base de datos ni cola de Octoform. Lo único que sobrevive al
proceso es un plan que el operador pidió con `plan --out`: un fichero, no un
servicio, que un `apply --plan` posterior verifica antes de actuar. La
[vista de despliegue](deployment-view.md) muestra dónde se ejecuta cada elemento.
Sin un plan guardado, al salir el proceso se pierde el plan calculado y una
invocación posterior observa y planifica de nuevo. El historial de la
configuración pertenece al control de versiones, mientras que el estado aplicado y
la evidencia de auditoría de las mutaciones pertenecen a GitHub.

Consulta [confianza y flujo de datos](../trust/trust-and-data-flow.md) para ver
las implicaciones sobre la divulgación y las credenciales.
