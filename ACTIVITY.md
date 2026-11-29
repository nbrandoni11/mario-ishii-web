# Mario Ishii · Actividad institucional

Implementación: 29 de noviembre de 2026. Sitio: https://nbrandoni11.github.io/mario-ishii-web/

## Resumen ejecutivo

La tarjeta digital incorpora actividad institucional reciente sin convertirse en un portal de noticias. La portada presenta tres publicaciones y un acceso al historial por temas. Conserva identidad, fotografías históricas, biografía, contacto, navegación móvil y dirección del QR.

El contenido procede de información pública ya capturada por JCP Intelligence. Un exportador independiente consulta datos existentes; no escribe en sus tablas, no dispara capturas ni modelos y no cambia sus funciones, cron, permisos o políticas de acceso. GitHub Actions recibe únicamente los campos publicables, valida y actualiza un JSON estático. Los visitantes nunca consultan JCP ni Supabase.

## Arquitectura

```mermaid
flowchart TD
  A[Medios y fuentes institucionales] --> B[Captura existente de JCP Intelligence]
  B -->|Solo lectura| C[Exportador aislado con reglas editoriales]
  D[GitHub Actions: identidad OIDC temporal] -->|Solicitud autenticada| C
  C -->|Publicaciones sanitizadas| D
  E[Controles editoriales versionados] --> C
  E --> D
  D -->|Validar y conservar historial| F[activity.json público]
  F --> G[GitHub Pages: tarjeta y actividad]
```

La función `ishii-public-activity` es nueva e independiente. Usa exclusivamente SELECT sobre `workspaces` y `content_items`. La identidad del workspace se resuelve internamente; no se exporta. La clave de servicio queda en el entorno seguro de Supabase y no se copia a GitHub ni al navegador. La función valida criptográficamente OIDC de GitHub: audiencia, repositorio e ID, rama main, workflow exacto y eventos permitidos. Peticiones anónimas o identidades distintas reciben 401. `verify_jwt=false` permite ese verificador OIDC propio; no significa acceso anónimo.

## Inventario

| Componente | Función |
|---|---|
| `activity.js`, `activity.css` | Presentación editorial, últimos tres, historial por temas, carga progresiva, ES/EN |
| `activity.json` | Última versión pública válida, sin análisis ni datos privados |
| `activity-controls.json` | Pausa, exclusiones, correcciones y traducciones verificadas |
| `activity-rules.mjs` | Reglas deterministas, validación, selección y deduplicación |
| `activity-edge.ts` | Exportador aislado de solo lectura, desplegado en Supabase |
| `activity-pipeline.mjs` | Autenticación OIDC, tres intentos, validación, fusión y reemplazo atómico |
| `.github/workflows/actividad.yml` | Actualización, controles, publicación y registros en nube |
| `activity.test.mjs` | Pruebas de contenido, privacidad, seguridad y continuidad |

## Fuentes

Fuentes efectivamente presentes en el historial inicial: Municipalidad de José C. Paz, Zona Norte Diario, Informe Norte, Agencia Comunas y Qué Pasa Web.

También están admitidas por las reglas: Senado de la Provincia de Buenos Aires, UNPAZ, UNESCO, UNESCO Institute for Lifelong Learning e Infocronos. Admitir una fuente no asegura que JCP la capture; solo habilita noticias ya capturadas y verificables en su dominio exacto. No se implementó otra captura, scraping social ni proveedor de noticias. Se excluyen URLs agregadoras de Google News sin enlace directo resuelto, comentarios sociales y extractos sin texto de artículo completo.

Las diez publicaciones iniciales proceden de artículos reales del 31 de octubre al 23 de noviembre de 2026. La primera selección fue revisada con el contenido original, con títulos y resúmenes editoriales ES/EN. No se copiaron fotografías de medios: no había constancia de autorización. Las imágenes futuras requieren archivo local y registro explícito de permiso, texto alternativo y crédito en los controles.

## Selección editorial

1. Datos observados de News/Web; análisis existente listo y relevancia confirmada. No se utiliza el sentimiento como criterio de publicación.
2. Artículo con cuerpo completo, fecha válida y antigüedad máxima de 90 días al incorporarlo. Las publicaciones históricas ya admitidas permanecen.
3. URL HTTPS de dominio expresamente admitido, sin credenciales, puertos alternativos o redirecciones arbitrarias.
4. Referencia directa a Mario Ishii/Mario Alberto Ishii en el título o contexto inicial y un acontecimiento identificable. Categorías: educación, salud, obras, legislación, relaciones internacionales, encuentros y programas.
5. Se excluyen rumores, hipótesis, opinión, internas electorales y fechas contradictorias. Es un filtro conservador: ante insuficiencia de evidencia se omite.
6. Se distingue **Anuncio**, **En curso** y **Realizado**. El futuro en un título tiene prioridad; una obra anunciada no se presenta como terminada. “Realizado” se refiere al acontecimiento descrito, no a la ejecución de todo un programa.
7. Se eliminan enlaces repetidos y coberturas del mismo evento por similitud y anclas temáticas, dentro de siete días. Se priorizan fuentes institucionales; fases diferentes pueden permanecer como acontecimientos diferentes.
8. Cada publicación contiene título, resumen, fecha de la publicación fuente, tema, estado, fuente y enlace original. Nunca se interpreta la fecha de captura como fecha del acontecimiento.
9. Las novedades automáticas usan extractos breves del texto fuente, sin generación de afirmaciones, cifras o traducciones por IA. La interfaz, fechas, temas y estados funcionan en ES/EN. Cuando no hay traducción revisada, el contenido original se conserva en español y se identifica como tal en inglés. No se promete traducción automática.

Las reglas deterministas reducen errores, pero no equivalen a una verificación humana universal. La fecha o exactitud de una fuente puede ser incorrecta; una fuente corregida no puede detectarse si JCP no vuelve a capturarla. Por eso se incluyen retiradas y correcciones. La deduplicación es conservadora, no una garantía semántica absoluta.

## Automatización y continuidad

- Programación principal: **09:47 de Argentina**, todos los días. Segunda pasada: **12:47**, para recuperar demoras o fallos.
- Eventos adicionales: ejecución manual y cambios relevantes en main, incluidos controles editoriales.
- Dependencia: se reutiliza la captura matutina de JCP, sin bloquearla ni llamar a sus endpoints de ejecución.
- Tres intentos de red, con espera creciente y tiempo máximo por petición. Trabajo limitado a ocho minutos.
- Se consulta como máximo la muestra más reciente de 400 registros de News/Web en 90 días y se exportan hasta 100 candidatos válidos por ejecución. No es una promesa de cobertura exhaustiva de Internet.
- Identidad OIDC temporal, sin claves nuevas almacenadas en GitHub. El exportador no acepta filtros del solicitante.
- Caché del exportador: cinco minutos. Los visitantes descargan solo el JSON estático, con revalidación HTTP; no hay una consulta a la base por visita.
- Se valida antes de reemplazar `activity.json`. Se conserva el historial y la última versión válida ante respuestas inválidas, timeouts o falta de novedades. No se agregan piezas de relleno ni se cambia la fecha del JSON por una consulta sin cambios.
- Sin novedades válidas no se despliega de nuevo por horario. Un commit de mantenimiento vacío después de 28 días de inactividad mantiene habilitada la programación pública de GitHub, sin alterar la página.
- GitHub Actions deja estado, duración, resultados de pruebas y cantidades. No registra textos privados, tokens o respuestas crudas de la base. Un fallo de origen se marca como error, aunque se mantenga publicada la versión válida.
- El despliegue se hace explícitamente con GitHub Pages; no depende de que un commit del bot dispare otro workflow. Solo se empaquetan archivos públicos necesarios.
- GitHub puede demorar o saltar ejecuciones programadas por carga. La segunda pasada reduce ese riesgo; no se ofrece un SLA de disponibilidad 24/7 de terceros.

## Correcciones y retiradas

Editar `activity-controls.json` desde el repositorio. No requiere acceso a JCP:

- `paused: true`: detiene nuevas incorporaciones; siguen aplicándose exclusiones y correcciones.
- `excludedIds`: ID público `act-…` a retirar.
- `excludedUrls`: enlace original a excluir.
- `excludedTerms`: frase específica del acontecimiento para impedir que otra cobertura equivalente vuelva a incorporarlo. Evitar términos generales.
- `overrides`: título/resumen corregidos y traducción inglesa revisada. Mantener fidelidad al enlace fuente; no colocar datos privados en este archivo público.

Ejemplo de retirada: agregar el ID del artículo y una frase específica del evento a `excludedIds`/`excludedTerms`, guardar en main. El workflow aplica la exclusión incluso si la conexión a JCP falla. Para una retirada urgente puede editarse también `activity.json` y ejecutar el workflow. La reversión de controles no restaura inmediatamente el historial retirado si ya está fuera de la ventana de captura; usar el historial Git para recuperarlo si corresponde.

Las actualizaciones de las reglas del exportador necesitan desplegar `activity-edge.ts` y su módulo `activity-rules.mjs` en esa función concreta. No desplegar todas las funciones de JCP. El workflow valida y sirve información; no modifica código del exportador automáticamente.

## Respaldo y recuperación

La rama `backup/pre-actividad-2026-11-29` conserva el sitio aprobado, commit `3563288acb44bf9354add446d7d5d9797f9e61b0`. No borrarla. La URL y el repositorio no se reemplazan.

Para revertir la nueva funcionalidad, restaurar los archivos de la rama de respaldo, conservar una copia del historial público y deshabilitar el workflow de actividad. Si se conserva la publicación por Actions, el workflow de reversión debe empaquetar el sitio restaurado. Alternativamente volver a GitHub Pages desde main/raíz, su configuración original. Ninguna de estas operaciones necesita tocar JCP.

## Calidad y pruebas

Las pruebas automatizadas verifican admisión con evidencia; exclusión de rumores, opiniones, fuentes no admitidas, mocks, publicaciones sociales, extractos insuficientes y fechas inválidas; anuncios frente a hechos completados; duplicados; campos públicos permitidos; rechazo de HTML y campos privados; pausa, retiradas, correcciones, conservación del historial e IDs estables.

La validación visual incluye móvil, escritorio, filtros, cambio ES/EN, tres publicaciones en portada y las rutas originales. La comprobación del QR consiste en abrir la URL de siempre: no cambia su destino. No se dispone de una tarjeta física para probar cámara/impresión.

Medición de rendimiento: sección en JavaScript y CSS estáticos, sin frameworks nuevos ni librerías en el navegador. JSON inicial de aproximadamente 9 KB sin comprimir. Fotografías actuales y fuentes locales se conservan. Las imágenes nuevas autorizadas usarán carga diferida y dimensiones declaradas. No se afirma una puntuación Lighthouse sin ejecutar esa herramienta.

Accesibilidad: títulos semánticos, fechas `<time>`, lista de artículos, selector etiquetado, foco visible, estado de carga anunciado y respeto a movimiento reducido. Verificación de escritorio/móvil y contraste de los nuevos textos; no se declara certificación WCAG completa.

## Costos y alcance

- Sin nuevas llamadas a modelos, tokens o APIs de noticias.
- Sin dependencia de una computadora personal o AI Workstation.
- GitHub Pages y runners estándar del repositorio público; se reutiliza el proyecto Supabase existente.
- Uso incremental previsto: dos ejecuciones breves al día, dos llamadas al exportador en condiciones normales y lecturas acotadas. Puede haber más llamadas por reintentos o cambios. No se contrató plan, servicio o capacidad de pago.
- No se puede garantizar gasto cero si se superan cuotas del plan existente; vigilar consumo agregado de Supabase. La identidad y autenticación no requieren suscripción nueva.
- No se añadió chatbot, asistente conversacional, interfaz LLM ni Q&A.

## Estado de entrega

**Publicado y operativo.** La URL pública y el destino del QR permanecen exactamente iguales.

### Registro de verificación · 29/11/2026

| Verificación | Resultado |
|---|---|
| Respaldo remoto del sitio anterior | Rama `backup/pre-actividad-2026-11-29`, commit `3563288` |
| Exportación desde JCP autenticada con OIDC | Correcta; diez publicaciones válidas; sin cambios innecesarios al JSON |
| Workflow completo con despliegue Pages | [Ejecución 46306374126](https://github.com/nbrandoni11/mario-ishii-web/actions/runs/46306374126), éxito, 42 segundos |
| Programación | Habilitada a las 09:47 y 12:47 de Argentina; próxima ejecución a cargo de GitHub |
| Motor editorial y publicación aislada | 20 pruebas aprobadas localmente |
| Incorporación, falla de origen y retiradas | Probadas en directorios temporales con transportes simulados; sin retirar noticias de producción |
| Petición anónima al exportador | HTTP 401, sin datos |
| Portada | Tres artículos verificados |
| Historial | Diez artículos con sus enlaces originales y filtro por tema |
| Idiomas | ES/EN verificados, con traducciones revisadas para las diez piezas iniciales |
| Móvil | Anchos de marco 320 y 390 px; contenido sin desborde horizontal en 305 y 375 px útiles |
| Tablet y escritorio | 820 px y ventana de escritorio; navegación y contenido sin desborde observado |
| Galerías originales | Navegación de Salud comprobada: contador 01/03 a 02/03 |
| Contenido previo | Fotografías, `content.js` y `style.css` idénticos al respaldo |
| Accesibilidad visual | Contraste calculado 5,02:1 a 9,92:1 de los colores nuevos contra fondo claro de referencia |
| Recursos nuevos | JS 6.314 B, CSS 4.605 B, JSON inicial 8.821 B; total gzip calculado 6.897 B |

La primera ejecución encontró una referencia inválida de `deploy-pages`; se corrigió con la versión fijada verificada `d6db90164ac5ed86f2b6aed7e0febac5b3c0c03e` y se comprobó el despliegue completo posterior. No queda ese error activo.

Los cinco escenarios de publicación aislada ejercitan el programa real `activity-pipeline.mjs`: incorporación de artículo válido, conservación tras tres errores HTTP, rechazo de campos privados, retirada durante una falla y pausa sin solicitudes. La autenticación y el despliegue de producción se comprobaron mediante el workflow real. No se simularon fallos ni se retiraron notas reales en la web pública.

### Capturas reales de la web publicada

Escritorio, con la nueva sección integrada después de Trayectoria y gestión:

Captura de escritorio adjunta a la entrega.

Historial móvil, capturado desde la URL pública en un marco de 390 px:

Captura móvil adjunta a la entrega.

Las capturas son registros reales del navegador, no imágenes generadas ni propuestas gráficas.
