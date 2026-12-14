# Ensayo remoto completado con participantes ficticios

14 de diciembre de 2026. Implementación solicitada por el responsable del curso; autorización del receptor confirmada por el usuario. Estado: **recepción Drive, índice Sheets, acuses e idempotencia comprobados; cotejo Vevox comprobado mediante su interfaz**. La descarga del Excel nuevo no quedó verificada. No se incorporó al libro ni se habilitó para alumnos reales.

## Receptor desplegado

Se verificó que el proyecto aún no tenía implementaciones activas y se completó el despliegue, sin ampliar acceso: ejecutar como propietario, usuarios con acceso **Solo yo**. Google confirmó la implementación versión 1.

[Aplicación web privada](https://script.google.com/macros/s/AKfycbyZTdDyqpoAIy2uYxkvOnYlZpKIQEubbkBPSPnStJ9Y5OxFJPHd54C2xw4u_0H6L7Xepw/exec). Su URL se incorporó a `../receptor-drive.js` y se recompilaron los tres prototipos independientes. No hay credenciales en la configuración del cliente.

## Envíos y acuses observados

| Participante | Intento | Resultado R | Folio del servidor | Recepción UTC |
|---|---|---|---|---|
| PRUEBA A | ca5e7913-6238-46d0-805e-6703b1ecba6b | diferencia 2, ajuste 0 | M3-4590cedd-2c45-4577-af87-26ac8e75f3ea | 2026-12-14T21:56:10.718Z |
| PRUEBA B | e9b60ea9-526f-45a9-9994-ae8659b154e4 | diferencia 3, ajuste 1 | M3-2880bba7-dfdc-4e04-b3ba-b811eb8c783b | 2026-12-14T21:58:07.567Z |

A se calculó nuevamente en webR y se envió con el botón de Quarto **Entregar en Drive y abrir acuse**. La pestaña recién creada todavía tenía una URL vacía cuando la herramienta intentó observarla y su política bloqueó esa observación. No se usó ese intento de lectura como prueba de recepción. Se verificaron el archivo creado y la fila de Sheets con el conector de Drive; luego se probó el formulario de respaldo del receptor, reenviando exactamente el mismo paquete A. Allí se observó la página **Entrega recibida**, con el mismo UUID, huella, fecha y folio originales. No se duplicó archivo ni fila.

B se recibió mediante el formulario de respaldo con el paquete completo generado previamente en webR y descargado del navegador. Se observó la página **Entrega recibida** con su folio propio. Se verificó después que Drive contenía exactamente los dos JSON de estos intentos y Sheets las dos filas correspondientes. Son dos perfiles ficticios, transportados mediante la cuenta propietaria autorizada: no son dos autenticaciones institucionales independientes.

Los [originales descargados de Drive](evidencias-remotas/originales/) conservan `{acuse, paquete}`. Cada paquete mantiene la cadena exacta de evidencia, huella, tres respuestas del piloto, código completo y resultado de R. Se comprobaron las huellas de ambos y la correspondencia con sus acuses.

## Cotejo con Vevox

Se agregó la **pregunta 2** a la sesión de ensayo 145-137-606: «PRUEBA v02 Drive: pega el recibo del paquete recibido en Drive y añade tu interpretación causal. Usa el mismo nombre ficticio A/B.». Se conservaron la pregunta 1 y sus respuestas v01.

El perfil **PRUEBA A** en el iframe del navegador integrado entregó el recibo A con su interpretación; se observó `Vote received`. Un perfil **PRUEBA B** en la app participante de Edge entregó el recibo B y mostró la misma confirmación. Se comprobó el nombre de cada perfil en la navegación de la app y la respuesta completa recibida. Se cerró la pregunta 2 y el administrador mostró ambas respuestas.

Hay tres perfiles históricos y cuatro respuestas en la sesión completa porque el ensayo anterior conserva otro perfil B. Los UUID de v02 identifican sin ambigüedad las dos entregas actuales. El número agregado de asistentes no se usó como identificador.

Se intentó descargar el Excel por `Data → Download → Data report`, pero no apareció un archivo nuevo verificable. Por ello el cotejo se registra como **coincide_ui**, no como cotejo de un Excel exportado. La [captura estructurada de observaciones](evidencias-remotas/vevox-captura-ui.json) indica explícitamente su procedencia; no se fabricó un reporte Excel. Sigue pendiente verificar la exportación y el cruce con ese reporte.

## Registro y consolidado

En [Sheets](https://docs.google.com/spreadsheets/d/1rPkbCYj6IXGmfKNrbeegHnRHr3I0ZG9gUBLA_yC3Waw/edit?usp=drivesdk), `Entregas!B6:M7` contiene los dos intentos recibidos. Se actualizaron únicamente `K6:L7` para indicar `coincide_ui` y los nombres observados. Se releyeron esas celdas. Se corrigió la zona horaria de la hoja a `America/Mexico_City`; las marcas originales UTC permanecen intactas.

[Consolidado local comprobado](evidencias-remotas/consolidado-verificado-ui.json) y [copia privada en Drive](https://drive.google.com/file/d/1WUXo3i3TEVpaW9vCykUTqdjQXhsbPKeS/view?usp=drivesdk). El consolidado se generó localmente a partir de los originales descargados y se subió mediante el conector de Drive; no se afirma que lo haya generado un activador ni la función `consolidarDocente`. Se verificó que la copia en Drive es JSON, está en la carpeta del piloto y no tiene acceso público.

```powershell
python consolidar-entregas.py evidencias-remotas/originales evidencias-remotas/consolidado-verificado-ui.json evidencias-remotas/vevox-captura-ui.json
```

Comprobaciones: dos entregas, dos folios distintos, ambas huellas coincidentes con el acuse, código no vacío, tres respuestas por participante y estado `coincide_ui` en ambos casos. Los originales no se sobrescribieron. Los archivos de la primera etapa local se mantienen separados para conservar la trazabilidad del desarrollo.

## Alcance probado y pendientes

- Probado: generación de código/resultados en webR, envío directo de A, respaldo por formulario, acuse visible, reenvío sin duplicación, almacenamiento privado, registro y unión de identidad declarada con recibos Vevox y resultados.
- Pendiente: exportación Excel nueva, dos cuentas estudiantiles independientes, flujo para todos los alumnos, autenticación institucional, cuestionario completo y red del aula. La versión actual sólo acepta PRUEBA A/B con número 0 y tiene acceso privado del propietario.
- El pegado del recibo y el cotejo siguen siendo pasos explícitos. El envío a Drive no entrega automáticamente la respuesta a Vevox. El consolidado es una instantánea, no un archivo compartido que los estudiantes editan a la vez.
