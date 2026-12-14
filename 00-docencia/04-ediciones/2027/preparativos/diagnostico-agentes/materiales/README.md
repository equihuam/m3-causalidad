# Materiales mínimos para los instrumentos — borrador

Caso sintético construido para estos instrumentos; los números no proceden de estudiantes ni de un experimento real. No se usan para probar eficacia de fertilización. Requiere R base, sin paquetes adicionales, IA web ni acceso de pago.

Preparar una **copia local de esta carpeta** para cada equipo. En RStudio, el directorio de trabajo debe ser esa copia de `materiales/`. El docente lo deja resuelto antes del diagnóstico; no se pide memorizar rutas ni instalar programas en clase.

```r
source("scripts/diagnostico.R", encoding = "UTF-8")
```

## Datos

`datos/macetas.csv`: una fila por maceta. `maceta` identifica la unidad; `tratamiento` toma valores `sin` y `con`; `n_hojas` indica dos mediciones resumidas; `longitud_media_cm` es la media de esas dos hojas a cuatro semanas. No contiene sus valores individuales. Obtener los resúmenes siguiendo la consigna, distinguiendo predicción y ejecución.

`datos/macetas-error-id.csv`: copia didáctica con la etiqueta de M12 cambiada a M11; conserva filas, tratamiento y respuesta. Es un **error intencional de identificador**, no una nueva observación biológica. No se corrige este archivo durante la revisión de sesión 5.

## Sesión 5

```r
source("scripts/revision-sesion5.R", encoding = "UTF-8")
```

El script deja a propósito desactivada la comprobación de unicidad. Es un insumo para auditar y modificar en una copia identificada, no un validador listo para producción. `version` y `validar_id` son los dos únicos valores que la consigna pide cambiar.

Imprime comprobaciones de ambos CSV y escribe una salida con la versión en `trabajo/`. Si esa salida ya existe, se detiene para no reemplazar evidencia. Para repetir, usar otra etiqueta de versión y conservar el archivo y código anteriores. El script no modifica los CSV.

El ejercicio no solicita elegir modelo, estimar intervalos, deduplicar filas ni programar una prueba nueva. Un identificador correcto es necesario para este esquema de datos; no demuestra independencia, causalidad ni adecuación del análisis.
