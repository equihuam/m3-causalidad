# Ensayo Quarto Live + Vevox · 14 de diciembre de 2026

**Estado:** prototipo técnico probado con dos participantes ficticios; propuesta del asistente implementada por solicitud del responsable del curso. No es una decisión de usar esta plataforma en 2027. Está fuera del libro y del paquete estudiantil.

## Cómo abrirlo

La fuente es [hibrido-live-vevox.qmd](hibrido-live-vevox.qmd). Compilar desde PowerShell con `./compilar-prototipo.ps1`. El script compila sólo este proyecto independiente, usando una ruta temporal corta para evitar un problema de rutas de Windows en la extensión. Mantiene también el diagnóstico íntegro anterior.

Desde esta carpeta, servir los resultados completos con:

```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory _salida
```

Abrir <http://127.0.0.1:8765/hibrido-live-vevox.html>. Si el puerto ya está ocupado por el servidor del prototipo, usar el que está en marcha. No abrir sólo el archivo HTML ni distribuirlo separado de sus recursos. Para el curso se necesitaría alojamiento HTTPS; localhost funciona únicamente en este equipo. El alumno sólo necesita navegador e internet para cargar webR y Vevox. No instala Python, R ni Quarto.

El panel izquierdo ejecuta R, muestra el resultado y produce un recibo; el derecho contiene la app participante de Vevox. En pantallas estrechas los paneles se apilan. Hay un enlace alternativo por si el navegador restringe el iframe o sus cookies. Se comprobó la carga del iframe en IAB y Edge, sin tomar su identidad desde JavaScript de Quarto.

## Sesión preparada

Se utilizó la sesión vacía **prueba**, identificador **145-137-606**, reunión interna 1012939. Estaba anónima e inactiva. Se cambió a **Identified**, se agregó una sola pregunta de texto de ensayo y se inició para recibir las dos entregas ficticias. No se modificaron las sesiones anteriores del curso. Al terminar se cerró la pregunta para conservar sus resultados; la sesión permanece disponible en la cuenta.

Para repetir, abrir la sesión en el administrador, seleccionar la pregunta y abrirla. Para personas nuevas usar otro navegador/perfil; no cambiar el nombre de un participante existente para simular otra persona. No reiniciar ni borrar el ensayo si se quieren conservar sus datos. Para aplicar al curso crear una sesión propia, reemplazar el enlace en el Qmd y recompilar.

El enlace usado en el iframe es el **App link** leído de Sharing: <https://vevox.app/#/m/145137606>. Integrations ofrece Copy embed code; se observó la confirmación de copia, pero la herramienta no recuperó el contenido del portapapeles. Se usó el enlace participante observado y se comprobó su funcionamiento dentro del iframe; no se afirma que sea una copia literal del código oficial.

## Vínculo que sí quedó comprobado

1. R calcula y exporta `resultado_recibo` a OJS mediante la opción pública `define` de Quarto Live. El estudiante no transcribe los números.
2. El botón genera un UUID de intento y un JSON con código visible, resultado exportado, versión de datos y fecha del cliente. Calcula SHA-256 del objeto de evidencia. El código visible se obtiene del editor CodeMirror; esta parte debe volver a probarse si cambia la extensión.
3. Se copia manualmente el recibo completo a una pregunta de texto en Vevox, junto con la interpretación. El recibo mide unos 190 caracteres y cabe en el límite de 2000 observado; el código completo queda en el JSON, no en la respuesta de Vevox.
4. Vevox relaciona esa respuesta con el participante identificado. En el Excel, **Polling Results**, columnas A/B contienen First Name/Last Name y E contiene Response en la misma fila.
5. El verificador une por UUID y compara resultado y huella; informa faltantes, duplicados y discrepancias. La interpretación permanece en el registro de Vevox.

| Participante ficticio | Cambio en R | Resultado ejecutado | Intento | Cruce Excel–JSON |
|---|---|---|---|---|
| PRUEBA A | ajuste = 0 | diferencia = 2 | 73fb9bcb-29aa-41cf-a473-38666defbcd4 | coincide |
| PRUEBA B | ajuste = 1 | diferencia = 3 | 72930523-6eac-46de-9dbb-7676e09267cd | coincide |

Los dos cálculos se ejecutaron en webR dentro del navegador y las entregas se hicieron desde el iframe. Vevox mostró **Vote received** para cada uno y luego 2 participantes, 2 respuestas y 100% de participación. El segundo ajuste es deliberadamente artificial para verificar que no se confundan los resultados; no representa un efecto causal.

Evidencia conservada en [evidencias-ficticias/](evidencias-ficticias/): el Excel exportado por Vevox, ambos JSON originales y [cruce-verificado.csv](evidencias-ficticias/cruce-verificado.csv). Sólo hay nombres ficticios. El Excel contiene encabezados administrativos de la cuenta; no publicarlo con materiales para alumnos.

```powershell
python verificar-entregas.py evidencias-ficticias/vevox-prueba.xlsx evidencias-ficticias/json evidencias-ficticias/cruce-verificado.csv
```

La salida comprobada fue `PRUEBA A: coincide` y `PRUEBA B: coincide`. En Edge las descargas estaban pendientes de elegir **Guardar**; se completaron con ese botón, sin cambiar la configuración del navegador.

También se probó editar el código después de generar un recibo: la página lo retiró, desactivó la descarga y pidió volver a ejecutar. Después de reejecutar permitió generar y descargar un nuevo recibo con resultado 3. No se envió ese recibo adicional al ensayo.

## Qué significa la identidad en este ensayo

**Identified pidió nombre y apellido escritos por el participante. No se observó un inicio de sesión institucional ni se probó SSO.** Eso permite atribuir respuestas al perfil declarado, pero no autentica la matrícula ni impide la suplantación. Vevox distingue identificación por nombre de [autenticación institucional SAML/SSO](https://help.vevox.com/hc/en-us/articles/360001038537-Identifying-participants).

Para el curso, la propuesta mínima es usar `número de lista + nombre` en Vevox y cotejar el padrón en privado. Si se requiere autenticación real, comprobar con la cuenta institucional la disponibilidad y el flujo SSO antes de aplicarlo. No publicar el padrón dentro del HTML. El JSON no duplica el nombre: su identidad se recupera del reporte de Vevox mediante el intento.

La separación de dominios impide que la página Quarto lea directamente el perfil del iframe. No se implementó una API ni un intercambio de mensajes de identidad. El enlace entre plataformas es el recibo que el estudiante entrega conscientemente. Quarto Live documenta el [puente R–OJS](https://r-wasm.github.io/quarto-live/interactive/reactivity.html), no un puente de autenticación con Vevox.

## Límites y siguiente decisión

- La huella comprueba correspondencia de copias, no identidad, autoría, honestidad ni corrección del análisis. El alumno controla su navegador y podría modificar evidencia y recalcular huellas. No es evaluación certificada en servidor.
- El resultado numérico es descriptivo. La interpretación debe distinguir plausibilidad, evidencia e inferencia causal y justificar unidad experimental, diseño y supuestos. No usar las columnas automáticas de aciertos de esta pregunta abierta como calificación.
- El JSON necesita un canal de entrega privado todavía por definir. Descargarlo no lo envía al docente. Vevox conserva resultado/recibo/interpretación; por sí solo no recibe el código completo del JSON. Para el siguiente piloto basta una carpeta privada de entregas y el Excel; Sheets o Supabase siguen siendo opciones, sin integración activada ni credenciales en el HTML.
- No hay autocalificación del código ni verificación en servidor. La captación de una única pregunta se probó; falta migrar y validar el cuestionario pedagógico completo, su duración, la revisión de sesión 5 y las adaptaciones de accesibilidad.
- Se comprobó la distribución horizontal mediante los rectángulos DOM de ambos paneles (555 px cada uno, misma coordenada vertical, sin solaparse). El apilado móvil está definido por CSS, pero falta una prueba con dispositivos reales y la red del aula.
- En la primera carga, OJS puede mostrar temporalmente que `resultado_recibo` no está definido mientras carga webR. Los botones permanecen desactivados hasta recibir una cadena de resultado válida. Esperar la carga y ejecutar. Es una limitación conocida de la integración reactiva.
- En esta sesión las respuestas quedaron visibles en el panel de resultados al cerrar la pregunta. Antes de una aplicación diagnóstica real se debe comprobar la configuración de visibilidad; no mostrar respuestas ajenas durante la toma individual.

**Recomendación provisional:** el híbrido es viable para un piloto de baja consecuencia con recibo manual. La ventaja demostrada de Vevox es conservar nombre y respuesta en el mismo reporte. Aún no queda demostrada la autenticación institucional ni una entrega automática del código completo.

Verificación adicional del cruce: en copias temporales se alteró el resultado de un JSON, se retiró una entrega y se duplicó un archivo. El verificador detectó, respectivamente, evidencia_no_coincide, falta_json y json_duplicado. Los originales ficticios quedaron intactos.
