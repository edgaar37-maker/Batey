---
description: Empezar una tarea nueva en una rama propia y terminar con una PR
argument-hint: descripción de lo que se quiere hacer
---
Tarea pedida: $ARGUMENTS

1. Leer `README.md`, `docs/` y el código relacionado para entender el estado actual.
2. Si la tarea es ambigua o costosa de rehacer, hacer como máximo tres preguntas concretas antes de empezar. Si es clara, empezar.
3. Crear una rama desde `main` con el prefijo que corresponda (`fase-N/`, `datos/`, `arreglo/` o `config/`).
4. Hacer el cambio siguiendo `CLAUDE.md`: fuentes obligatorias, formato es-PR y sin datos inventados.
5. Probar: `npm run test:db` si existe, más pruebas nuevas para lo que se agregó. Si cambia la interfaz, revisarla en un navegador.
6. Hacer commit, subir la rama y abrir la PR (REST API) con las secciones **Qué cambia**, **Cómo se probó** y **Qué revisar**.
7. Informar en 2–4 líneas, en español impersonal, con el enlace a la PR.
