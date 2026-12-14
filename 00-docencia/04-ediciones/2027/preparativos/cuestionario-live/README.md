# Cuestionario en Quarto Live — prototipo v0.1

Preparado por el asistente el 14 de diciembre de 2026 tras el acuerdo del responsable de explorar un cuestionario completo en navegador. Permanece fuera del libro. No es una evaluación publicada ni tiene un receptor de respuestas conectado.

## Qué funciona y qué falta

- [Fuente del diagnóstico](diagnostico-inicial-live.qmd): ocho respuestas abiertas, una celda de R y formulario de identificación declarada por número de lista y nombre; equipo opcional. Sin correo obligatorio ni padrón incluido en la página.
- Respuestas confirmadas antes de continuar, sin soluciones ni corrección automática durante el diagnóstico. La predicción precede al editor de R.
- Exportación de identificación, respuestas confirmadas y código conservado del editor a un JSON que el alumno puede entregar. El texto de salida es una respuesta del alumno, no un log de ejecución certificado.
- [Arquitectura de captación e integración con Vevox](captacion-identidad-vevox-borrador.qmd): recomendación actualizada después de la captura del responsable; distingue integración visual, identificación y vinculación de evidencias.

Se probó en navegador con identidad ficticia: número 0 y «Participante de prueba». Se ejecutó R: 12 macetas, medias 11 y 9 cm, diferencia 2 cm. La descarga contenía ocho respuestas, código y los campos de identidad. No se probaron todavía aplicación al grupo, tiempo de 20 minutos, compatibilidad en móviles ni recepción en Sheets/Supabase/Vevox. No se usaron datos de alumnos en las pruebas.

La última propuesta del responsable es considerar Vevox embebido aprovechando su identificación. Este prototipo de cuestionario completo conserva identificación propia para ensayar la alternativa Quarto solamente. **No es todavía la versión híbrida sin identificación duplicada**. Antes de aplicarlo se elegirá una ruta y se retirarán campos duplicados de la interfaz correspondiente.

## Construir y abrir

Para el alumno: únicamente navegador y conexión para cargar la página y webR. No necesita R, Quarto, una cuenta paga ni instalar extensiones. Para el autor: Quarto, R, knitr, rmarkdown y `learnr2` 0.2.0; la extensión Quarto Live incluida procede de ese paquete (declara versión 0.1.3-dev) y conserva su licencia.

Desde esta carpeta, ejecutar en PowerShell:

```powershell
./compilar-prototipo.ps1
python -m http.server 8765 --bind 127.0.0.1 --directory _salida
```

Abrir [vista previa local](http://127.0.0.1:8765/diagnostico-inicial-live.html). El servidor es sólo para el equipo donde se ejecuta; no publica el cuestionario para estudiantes. Para una entrega web se alojará **todo `_salida/`**, no sólo el HTML; la carga de webR puede requerir recursos externos. No se verificó una modalidad sin conexión.

El compilador utiliza una carpeta temporal de ruta corta: la compilación directa en esta ruta larga de Windows falló al cargar un módulo Lua de la extensión; el mismo material compiló desde la carpeta temporal. No se alteró Quarto global ni el libro. `interfaz-es.R` aplica una configuración regional sólo al proceso de render de Windows para manejar texto UTF-8.

La salida, caché y futuras entregas locales están excluidas de Git en este subproyecto. No guardar respuestas reales dentro de una carpeta pública ni versionarlas junto con las consignas. Los paquetes de autor se instalaron en la biblioteca personal de R de este equipo; no en los equipos de estudiantes.

## Límites de identidad y evidencia

Una identificación escrita no equivale a autenticación institucional. Un archivo generado en el navegador no es una firma del alumno ni del servidor. La huella que ofrece el exportador sirve como comprobación técnica, no como garantía inviolable. Una descarga no es recepción: el sistema elegido debe emitir y conservar un acuse.

El ejercicio web no mide por sí mismo control de archivos locales, uso de RStudio, recuperación de versiones ni operación agéntica. La revisión local de sesión 5 continúa siendo necesaria para ese alcance.

No borrar ni reiniciar el trabajo antes de descargarlo. En dispositivos compartidos se requiere un procedimiento de separación de sesiones acordado. La conservación local puede fallar por restricciones del navegador; se mantiene la alternativa de respuesta en archivo o papel.

Fuentes técnicas: [Quarto Live](https://r-wasm.github.io/quarto-live/), [persistencia de las celdas](https://r-wasm.github.io/quarto-live/reference/cell-options.html), [exportación de respuestas de learnr2](https://ppbds.github.io/learnr2/reference/download_answers_button.html) y [campos de identificación](https://ppbds.github.io/learnr2/reference/student_info.html). Las opciones usadas se contrastaron también con las funciones instaladas de `learnr2` 0.2.0.

## Ensayo híbrido Quarto Live + Vevox

Prototipo dividido: [hibrido-live-vevox.qmd](hibrido-live-vevox.qmd). Guía, evidencia de dos participantes ficticios y límites de identidad: [PRUEBA-HIBRIDA.md](PRUEBA-HIBRIDA.md). El script de compilación genera ambos prototipos; ninguno forma parte del libro.

## Recepción Drive y Sheets (v0.2)

Nueva etapa: [entregas-drive/README.md](entregas-drive/README.md). Incluye código del receptor, registro privado en Sheets, paquetes completos A/B y consolidación. Pruebas locales y remotas realizadas: recepción, acuses A/B e idempotencia verificadas; cotejo Vevox por interfaz. [Resultados vigentes](entregas-drive/PRUEBA-REMOTA.md).
