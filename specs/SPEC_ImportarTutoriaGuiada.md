# SPEC: Importación de Preguntas de Tutoría Guiada (`quiz_data.js`)

## 1. Objetivo

Integrar las **108 preguntas** (`q1`: 48, `q2`: 60) contenidas en `content/certifications/claude-certified-developer/quiz_data.js` dentro del flujo estándar de datos de la certificación **Claude Certified Developer** (`claude-certified-developer`), bajo una nueva sección denominada **`Preguntas tutoría guiada`** en `balotarios.md`, manteniendo el formato bilingüe (`en` en Markdown + `es` en `translations-es.json`) y eliminando `quiz_data.js` una vez completado y verificado el procesamiento.

---

## 2. Alcance y Reglas de Negocio

| Aspecto | Definición |
| :--- | :--- |
| **Origen de datos** | `content/certifications/claude-certified-developer/quiz_data.js` (`window.QUIZ_DATA.q1` y `window.QUIZ_DATA.q2`, 108 preguntas en total). |
| **Destino Markdown** | `content/certifications/claude-certified-developer/balotarios.md`, nueva sección `# Preguntas tutoría guiada` (numeradas secuencialmente `Pregunta 1` a `Pregunta 108`). |
| **Destino Traducciones** | `content/certifications/claude-certified-developer/translations-es.json`, indexadas por el `id` generado por `scripts_prepare_questions.py`. |
| **Idioma por archivo** | `balotarios.md` conserva enunciado y opciones en **inglés** (`en.prompt`, `en.options`). `translations-es.json` almacena enunciado, opciones y explicación en **español** (`es.prompt`, `es.options`, `notes_es`). |
| **Fuente oficial** | Atribuida al profesor de la tutoría guiada, sin verificación contra documentación externa en esta fase. Se usará el formato requerido por el parser: `Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)` (o URL de referencia acordada). |
| **Limpieza** | Eliminar `content/certifications/claude-certified-developer/quiz_data.js` tras regenerar el JSON y aprobar la verificación. |

---

## 3. Cambios Técnicos Requeridos

### 3.1 Parser (`scripts_prepare_questions.py`)
Actualmente el parser solo reconoce encabezados `# Balotario \d+` y valida `expected_count = 308`:

1. **Soporte de secciones nombradas**:
   - Actualizar el `re.split` y `re.search` (líneas 107 y 110) para aceptar tanto `# Balotario \d+` como secciones con título personalizado (p. ej. `# Preguntas tutoría guiada`):
     ```python
     re.split(r"(?m)(?=^# (?:Balotario \d+|Preguntas tutoría guiada)\s*$)", text)
     balotario_match = re.search(r"^# (Balotario \d+|Preguntas tutoría guiada)\s*$", section, re.M)
     ```
2. **Generación de ID estable**:
   - Con `balotario = "Preguntas tutoría guiada"`, `item_id` resultante sigue la convención:
     `claude-certified-developer-preguntas-tutoría-guiada-<number>` (o slug ASCII normalizado si se prefiere evitar tildes en IDs, manteniendo coincidencia exacta con las claves de `translations-es.json`).
3. **Conteo esperado (`expected_count`)**:
   - Actualizar `CERT_CONFIGS["claude-certified-developer"]["expected_count"]` de `308` a `416` (`308 + 108`).
4. **Categorización**:
   - Se mantiene `determine_category(category_context, rules)` usando las 5 categorías oficiales de `claude-certified-developer`.

### 3.2 Conversión de `quiz_data.js` -> `balotarios.md` + `translations-es.json`
Para cada elemento de `q1` (1..48) y `q2` (1..60), renumerado de `1` a `108`:

- **En `balotarios.md` (bajo `# Preguntas tutoría guiada`)**:
  - `Pregunta <N>`
  - `<en.prompt>`
  - Opciones `A.` .. `D.` con `<en.options[K]>`
  - `Respuesta correcta: <correct>`
  - `Explicación` (contenido de `notes_es` unido por salto de línea, o su equivalente en inglés si se opta por mantener `balotarios.md` 100% en inglés)
  - `Fuente oficial: [Tutoría guiada - Profesor del curso](#tutoria-guiada)`
- **En `translations-es.json`**:
  - Clave: `<item_id>`
  - `question`: `<es.prompt>`
  - `options`: `[{"id": "A", "text": "..."}, ...]` desde `es.options`
  - `explanation`: `<notes_es>` unido en un string legible.

### 3.3 Interfaz y Documentación
- **Selector de tests (`src/scripts/quiz-client.ts`)**:
  - `b.replace(/Balotario/i, "Test")` deja `"Preguntas tutoría guiada"` intacto en el `<select>` de origen y en las etiquetas de historial/resultados.
  - Verificar que el orden alfabético en `balotarios.sort()` muestre `"Balotario 1"`..`"Balotario 6"` seguidos de `"Preguntas tutoría guiada"`.
- **Especificación principal (`specs/quiz-certification.md`)**:
  - Actualizar el inventario documentado de Claude Certified Developer de `308` a `416` preguntas (total global `874`).

---

## 4. Criterios de Aceptación (Verificables)

- [ ] **CA-1**: `content/certifications/claude-certified-developer/balotarios.md` contiene la sección `# Preguntas tutoría guiada` con las 108 preguntas (`Pregunta 1` a `Pregunta 108`) en inglés y con bloque `Respuesta correcta`, `Explicación` y `Fuente oficial`.
- [ ] **CA-2**: `content/certifications/claude-certified-developer/translations-es.json` contiene las 108 entradas correspondientes con `question`, `options` y `explanation` en español.
- [ ] **CA-3**: `python scripts_prepare_questions.py` finaliza con código `0` y genera `src/data/certifications/claude-certified-developer.json` con exactamente **416** preguntas (308 previas + 108 nuevas).
- [ ] **CA-4**: El selector de origen en la UI muestra la opción `"Preguntas tutoría guiada"` y permite filtrar, responder, revisar y traducir (`ES / EN`) esas 108 preguntas sin errores.
- [ ] **CA-5**: `content/certifications/claude-certified-developer/quiz_data.js` ha sido eliminado del repositorio.
- [ ] **CA-6**: La suite de verificación completa pasa tras los cambios: `bun test && npm run lint && npm run build`.
