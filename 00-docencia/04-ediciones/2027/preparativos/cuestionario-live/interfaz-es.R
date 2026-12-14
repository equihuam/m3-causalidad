# Interfaz del prototipo, separada de las consignas y respuestas.
print(learnr2::tutorial_options(
  allow_skip = FALSE,
  require_submission = TRUE,
  language = list(
    continue = "Continuar", continue_to = "Continuar: {title}",
    continue_note_one = "Confirma tu respuesta antes de continuar.",
    continue_note_other = "Confirma las {n} respuestas antes de continuar.",
    start_over = "Reiniciar esta prueba",
    start_over_confirm = "Se borrarán las respuestas guardadas de esta página en este navegador. Descarga tu copia antes de continuar. ¿Reiniciar?",
    cancel = "Cancelar", submit_answer = "Confirmar respuesta",
    try_again = "Intentar otra vez", edit_answer = "Editar respuesta",
    select_answer = "Selecciona una respuesta.",
    integer_required = "Escribe un número entero.",
    model_answer = "Respuesta orientativa:", quiz = "Cuestionario",
    editing_note = "Estás editando. Confirma para guardar los cambios.",
    not_saved = "No se pudo guardar. Revisa el aviso de la página.",
    storage_full = "No se guardó la última respuesta: el almacenamiento del navegador está lleno. Descarga tu trabajo y avisa al docente.",
    storage_blocked = "El navegador bloquea el guardado local. Descarga tus respuestas antes de cerrar o recargar.",
    submit = "Confirmar", edit = "Editar", field_required = "Completa este campo.",
    info_ok = "Identificación guardada en este navegador.",
    info_fix = "Revisa los campos señalados.",
    download_answers = "Descargar mis respuestas",
    download_answers_short = "Descargar respuestas",
    download_blocked = "Confirma tu identificación antes de descargar.",
    download_unanswered_one = "Hay 1 respuesta sin confirmar ({list}).",
    download_unanswered_other = "Hay {n} respuestas sin confirmar ({list}).",
    download_unreached_one = "Hay otra pregunta en una sección que no has abierto.",
    download_unreached_other = "Hay {n} preguntas en secciones que no has abierto.",
    download_anyway = "Descargar lo disponible",
    download_anyway_question = "¿Descargar de todos modos?",
    widget_broken = "Esta parte no se pudo mostrar. Avisa al docente y conserva lo que ya respondiste.",
    noscript_question = "El cuestionario necesita JavaScript.",
    noscript_info = "La identificación necesita JavaScript.",
    noscript_download = "La descarga necesita JavaScript.",
    run_code = "Ejecutar código", show_hint = "Mostrar pista",
    next_hint = "Siguiente pista", show_solution = "Mostrar solución",
    caption_exercise = "Ejercicio", caption_r = "Código R",
    load_answers = "Recuperar respuestas desde un archivo",
    load_answers_confirm = "¿Cargar {n} respuestas de {file}? Sustituirá lo guardado en este navegador para esta página.",
    load_answers_other_tutorial = "{file} corresponde a {tutorial}, no a esta página. ¿Cargar de todos modos?",
    load_answers_dropped = "No se incorporan {n} respuestas que no corresponden a esta página: {list}.",
    load_answers_invalid = "{file} no es un archivo de respuestas compatible.",
    load_answers_drop_hint = "También puedes arrastrar un archivo de respuestas descargado a esta página."
  )
))

pregunta <- function(id, texto) {
  learnr2::question(
    text = texto, type = "reflection", id = paste0("m3-2027-v01-", id),
    submit_button = "Confirmar respuesta", allow_retry = FALSE
  )
}
