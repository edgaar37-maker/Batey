# Flujo de trabajo con Claude Code

GitHub es la versión oficial del proyecto. Claude propone cambios; usted decide cuáles entran.

```
Usted pide → Claude escribe y prueba en una rama → PR en GitHub → Usted aprueba (Merge) → Supabase / web / app se actualizan
```

## 1. Abrir una sesión

**Opción A, en el navegador (sin instalar nada):** entrar a claude.ai/code, elegir el repositorio `edgaar37-maker/Batey` y escribir el pedido.

**Opción B, en su computadora:** instalar Claude Code (guía en docs.claude.com), abrir una terminal dentro de la carpeta del repositorio y escribir `claude`.

En ambos casos, Claude lee `CLAUDE.md` al empezar y ya conoce las reglas del proyecto. Lo recomendable es **una sesión por tarea**: así cada conversación es corta y enfocada.

## 2. Pedir el trabajo

Se puede escribir normal o usar los atajos del proyecto:

| Atajo | Para qué | Ejemplo |
|---|---|---|
| `/tarea` | Cualquier cambio: funciones, diseño, base de datos | `/tarea crear la tabla de comentarios con votos «útil»` |
| `/agregar-dato` | Agregar o corregir un dato con su fuente | `/agregar-dato votación final del P. de la C. 1251 en el Senado` |
| `/estado` | Saber qué está en revisión y qué sigue | `/estado` |

## 3. Revisar y aprobar

1. Claude termina con un enlace a una **pull request (PR)**.
2. En la PR, leer las tres secciones: **Qué cambia**, **Cómo se probó** y **Qué revisar**.
3. Las **pruebas automáticas** corren solas en GitHub: una marca verde ✓ significa que pasaron.
4. Si todo está bien: **Merge pull request**. Si algo no convence, se deja un comentario en la PR o se le pide el ajuste a Claude en la misma sesión.

Nada llega a producción sin ese clic de **Merge**.

## 4. Qué se actualiza solo

| Al aprobar una PR que cambia… | Se actualiza |
|---|---|
| `supabase/migrations/` | La base de datos en Supabase (integración con GitHub) |
| `index.html`, `data/` | La página web (cuando se conecte la publicación) |
| Código de la app | La app de iPhone (fase 5) |

## 5. Reglas de seguridad

- Nunca pegar en ningún chat la contraseña de la base de datos, la clave `service_role` ni tokens.
- Claude no tiene acceso directo a Supabase ni a Apple: solo propone cambios en GitHub.
- Claude nunca hace merge ni sube cambios directo a `main`.
