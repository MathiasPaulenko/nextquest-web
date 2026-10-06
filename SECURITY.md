# Política de Seguridad

## Versiones soportadas

Este es un proyecto de portfolio en desarrollo activo. Solo la rama `main` recibe correcciones de seguridad.

## Reportar una vulnerabilidad

Si encontrás una vulnerabilidad, **no abras un issue público** con los detalles.

Reportala de forma privada por alguna de estas vías:

- [GitHub Security Advisories](https://github.com/MathiasPaulenko/nextquest-web/security/advisories/new) del repositorio (preferido)
- Contacto directo al mantenedor a través de su [perfil de GitHub](https://github.com/MathiasPaulenko)

Incluí en lo posible:

- Descripción del problema y su impacto
- Pasos para reproducirlo
- Versión/commit afectado

Vas a recibir una respuesta en un plazo razonable. Si el reporte se confirma, se trabaja en el fix antes de cualquier divulgación pública.

## Notas

- Las credenciales de IGDB/Twitch van en `.env` y nunca deben commitearse. El `.gitignore` ya lo cubre — si encontrás un secreto expuesto en el historial, reportalo.
