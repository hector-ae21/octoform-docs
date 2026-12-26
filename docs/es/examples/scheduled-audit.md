---
title: Ejemplo de auditoría programada
description: Ejecuta un informe de cumplimiento periódico con una configuración que no declara ninguna política modificable.
---

# Auditoría de cumplimiento programada

Esta configuración raíz está pensada para un workflow periódico de observación.
Comprueba los metadatos públicos y deja sin gestionar todos los ajustes de
repositorio.

## Configuración {#configuration}

<div class="site-example" markdown>

```yaml title="octoform.yml"
--8<-- "docs/en/examples/files/self-audit/octoform.yml"
```

[:material-download: Descargar YAML](files/self-audit/octoform.yml){ .site-example-download download="octoform.yml" aria-label="Descargar YAML — la política de auditoría programada" }

</div>

## Frontera de la automatización {#automation-boundary}

Usa el comando `audit` con una credencial que solo pueda leer los repositorios y
metadatos que requiere el informe. Guarda el token en el almacén de secretos de la
plataforma de automatización y evita imprimir variables de entorno o respuestas en
bruto de la API.

La [guía de automatización de CI/CD](../automation/index.md) ofrece un workflow
programado completo y explica el tratamiento de fallos, la elección de
credenciales y la aplicación protegida como una frontera de confianza aparte.

## Resultado esperado {#expected-result}

El comando informa de los repositorios a los que les falta una descripción o temas
públicos y de los que superan el límite de temas. No propone cambios para corregir
esos hallazgos.
