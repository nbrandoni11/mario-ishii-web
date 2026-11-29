# Historial institucional y filtros

Se incorporaron 20 publicaciones históricas de 2017 a 2025, verificadas en artículos individuales del archivo oficial de la Municipalidad de José C. Paz. Se suman a las 10 publicaciones recientes. Es una selección inicial, no un registro exhaustivo de toda la trayectoria.

## Criterios de la ampliación

- Fuente directa, vínculo verificable con Mario Ishii, acontecimiento concreto y resumen neutral.
- Fechas de publicación originales. La hora de las entradas históricas es un soporte técnico para conservar el día argentino, no la hora del acontecimiento. En Wuhan, HAIFU y Scholas el cuerpo y la cabecera difieren: se conserva la fecha de publicación visible de la cabecera.
- No se reutilizaron imágenes sin permiso acreditado; no se incorporaron citas, cifras de impacto ni afirmaciones promocionales.
- Cada entrada incluye resumen en español e inglés y enlace al artículo original.
- La fecha de una noticia histórica no se cambia por la fecha de incorporación al sitio.

## Conservación y automatización

El historial forma parte de `activity.json`. El proceso diario continúa leyendo el mismo export sanitizado de JCP mediante OIDC, sin modificar JCP ni sumar llamadas a modelos. `mergeFeed` conserva las entradas anteriores sin límite de antigüedad, incorpora novedades válidas y elimina duplicados. No se amplió indiscriminadamente la ventana de 90 días de captura automática. Las exclusiones y correcciones de `activity-controls.json` se aplican también al historial y durante fallos de la fuente.

`topics` permite varios temas en la misma publicación, conservando `category` para compatibilidad con el export existente. La clasificación adicional ocurre en el publicador y se conserva en la web. Una mención a UNESCO o al Polo Universitario Internacional por sí sola no implica relaciones internacionales. Los filtros de tema y año se combinan y los años se calculan en horario de Argentina. La portada conserva únicamente las tres publicaciones más recientes; el historial muestra 12 y permite cargar más.

## Correcciones editoriales

Se puede retirar por ID o URL en los controles habituales. Un override `topics` permite corregir los temas de una publicación; debe incluir temas válidos y la categoría principal se conserva. Las correcciones de título y resumen no alteran los datos privados ni la fuente original.

## Fuentes históricas incorporadas

| Fecha de publicación | Acontecimiento | Fuente original |
| --- | --- | --- |
| 2025-11-28 | Entrega de las Llaves de la Ciudad de Miraflores | [Municipalidad](https://josecpaz.gob.ar/el-intendente-mario-ishii-distinguido-en-miraflores-peru-con-la-llave-de-la-ciudad/) |
| 2025-11-13 | Exposición sobre educación para la paz en Santo Domingo | [Municipalidad](https://josecpaz.gob.ar/mario-ishii-diserto-sobre-educacion-transformadora-en-la-cumbre-regional-unesco-america-latina-y-el-caribe-como-territorio-de-paz/) |
| 2025-11-06 | Designación en la Red de Ciudades del Aprendizaje de Latinoamérica | [Municipalidad](https://josecpaz.gob.ar/mario-ishii-designado-vicepresidente-de-ciudades-del-aprendizaje-de-unescoun-reconocimiento-mundial-a-la-gestion-educativa-de-jose-c-paz/) |
| 2025-08-22 | Inauguración del Polideportivo Municipal de Alto Rendimiento | [Municipalidad](https://josecpaz.gob.ar/mario-ishii-inauguro-el-polideportivo-municipal-de-alto-rendimiento-en-jose-c-paz/) |
| 2025-03-06 | Apertura del período legislativo municipal de 2025 | [Municipalidad](https://josecpaz.gob.ar/mario-ishii-encabezo-la-30-apertura-de-sesiones-ordinarias-en-jose-c-paz/) |
| 2025-01-07 | Apertura de la temporada 2025 de la colonia municipal | [Municipalidad](https://josecpaz.gob.ar/el-intendente-mario-ishii-inauguro-la-temporada-de-la-colonia-municipalen-jose-c-paz/) |
| 2024-08-29 | Encuentro con la delegación oficial de Hubei | [Municipalidad](https://josecpaz.gob.ar/el-intendente-mario-ishii-recibio-comitiva-oficial-de-la-provincia-de-hubei-republica-popular-china/) |
| 2024-08-23 | Acuerdos de cooperación y hermanamiento en China | [Municipalidad](https://josecpaz.gob.ar/el-intendente-mario-ishii-mantuvo-importantes-reuniones-en-la-republica-popular-china-firmo-acuerdos-de-cooperacion-para-el-desarrollo-tecnologico-de-jose-c-paz/) |
| 2024-06-29 | Visita de la Universidad Politécnica de Wuhan | [Municipalidad](https://josecpaz.gob.ar/el-intendente-mario-ishii-recibio-importante-comitiva-de-la-universidad-politecnica-de-wuhan-republica-popular-de-china/) |
| 2024-03-27 | Acuerdo de reciprocidad con Ciudad del Este | [Municipalidad](https://josecpaz.gob.ar/el-intendente-mario-ishii-afianza-lazos-de-cooperacion-con-ciudad-del-este-de-la-republica-del-paraguay/) |
| 2024-01-13 | Encuentro con el director de Scholas Occurrentes | [Municipalidad](https://josecpaz.gob.ar/mario-ishii-recibio-al-director-mundial-de-scholas-ocurrentes-del-vaticanojose-maria-del-corral/) |
| 2024-01-10 | Puesta en funcionamiento de una Unidad de Gestión SUBE | [Municipalidad](https://josecpaz.gob.ar/en-jose-c-paz-comenzo-a-funcionar-la-unidad-de-gestion-s-u-b-e/) |
| 2023-04-25 | Intercambio médico con el Hospital Mútua de Terrassa | [Municipalidad](https://josecpaz.gob.ar/el-intendente-ishii-encabezo-la-charla-del-sistema-haifu-del-hospital-oncologico-jose-c-paz-en-comunicacion-directa-con-hospital-de-espana/) |
| 2023-03-21 | Inicio del ciclo lectivo 2023 del programa FinEs 2 | [Municipalidad](https://josecpaz.gob.ar/el-intendente-mario-ishii-inauguro-el-ciclo-lectivo-del-programa-finalizacion-de-estudios-en-jose-c-paz/) |
| 2022-12-06 | Inauguración de la Escuela Primaria N.º 41 | [Municipalidad](https://josecpaz.gob.ar/el-intendente-ishii-con-el-gobernador-kicillof-inauguraron-la-escuela-deeducacion-primaria-n-41/) |
| 2021-10-15 | Inauguración de la Biblioteca José Alberto Mondoví | [Municipalidad](https://josecpaz.gob.ar/el-intendente-mario-ishii-inauguro-junto-a-kicillof-el-nuevo-edificio-de-biblioteca-de-la-unpaz/) |
| 2021-10-12 | Apertura del centro para adultos mayores La Bella Estación | [Municipalidad](https://josecpaz.gob.ar/ishii-inauguro-el-centro-para-adultos-mayores-la-bella-estacion/) |
| 2018-02-15 | Inauguración del octavo Hospital de Emergencias Médicas | [Municipalidad](https://josecpaz.gob.ar/inauguracion-de-un-nuevo-hospital-para-todos-realizado-con-nuestras-propias-manos/) |
| 2017-11-09 | Inauguración del Hospital Oncológico de José C. Paz | [Municipalidad](https://josecpaz.gob.ar/sueno-cumplido-ishii-inauguro-el-hospital-oncologico-de-jose-c-paz/) |
| 2017-07-30 | Inauguración del Hospital Miguel Bulján | [Municipalidad](https://josecpaz.gob.ar/mario-ishii-inauguro-otro-hospital-en-jose-c-paz/) |
