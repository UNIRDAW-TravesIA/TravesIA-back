# TravesIA Back

API REST de TravesIA, una aplicación web de planificación de viajes con IA que convierte las preferencias del usuario en itinerarios día a día. Este repositorio contiene el servidor; el cliente está en [TravesIA-front](https://github.com/UNIRDAW-TravesIA/TravesIA-front).

Proyecto intermodular del ciclo DAW. Todo el código debe ser comprendido y defendible por quien lo integra.

## Stack

- Node.js 24 y Express 5 (módulos ES).
- PostgreSQL (Neon) con `pg`, y `zod` para validar la entrada.
- Documentación de la API con `swagger-jsdoc` y `swagger-ui-express`.
- Login con Google: `google-auth-library` verifica el token de Google y `jsonwebtoken` firma la sesión.
- nodemon para el entorno de desarrollo.
- Despliegue en Render, con deploy automático al hacer merge en `main`.

## Requisitos previos

- [Node.js 24](https://nodejs.org) (incluye npm 11). Comprueba con `node -v`.
- [Git](https://git-scm.com).

## Puesta en marcha

```bash
git clone https://github.com/UNIRDAW-TravesIA/TravesIA-back.git
cd TravesIA-back
git checkout dev
npm install
# crea un archivo .env con las variables de la sección "Variables de entorno"
npm run dev
```

El servidor queda disponible en `http://localhost:3000`.

Ejecuta `npm install` cada vez que cambies de rama o hagas `git pull`, por si alguien ha añadido dependencias.

### Comandos

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor con recarga automática (nodemon) |
| `npm start` | Servidor para producción |

## Estructura

```
index.js                    Arranque: lee PORT y escucha peticiones
app.js                      Configura Express, monta las rutas y el manejo de errores
db.js                       Pool de conexiones a PostgreSQL
routes/                     Un archivo por grupo de endpoints
middleware/                 CORS, usuario de la sesión, validación, carga del chat y errores
services/                   Consultas a la base de datos y lógica de cada recurso
services/llm/               Acceso al modelo de lenguaje (un archivo por proveedor)
schemas/                    Esquema de la respuesta que debe devolver la IA
constants/                  Valores compartidos (presupuestos, ritmos, límites)
data/mock-trip-reply.json   Respuesta de ejemplo del proveedor simulado
```

Cada grupo de endpoints vive en su propio archivo dentro de `routes/` y se monta en `app.js`.

## Variables de entorno

Se definen en `.env`, que no se sube al repositorio. Pídele los valores al responsable del backend.

| Variable | Descripción |
|---|---|
| `PORT` | Puerto en el que escucha el servidor. Render lo asigna automáticamente. |
| `DATABASE_URL` | Cadena de conexión a PostgreSQL (Neon), con `sslmode=verify-full`. |
| `CLIENT_ORIGIN` | Orígenes del cliente que pueden llamar a la API, separados por comas. Ej.: `http://localhost:4200,https://<dominio-de-vercel>`. |
| `GOOGLE_CLIENT_ID` | Client ID de OAuth de Google Cloud. Es el mismo que usa el front para mostrar el botón. |
| `JWT_SECRET` | Clave larga y aleatoria para firmar los tokens de sesión. |
| `JWT_EXPIRES_IN` | Duración de la sesión. Opcional; por defecto `7d`. |
| `LLM_PROVIDER` | Proveedor del modelo de lenguaje. Opcional; por defecto `mock`, que devuelve la respuesta de `data/mock-trip-reply.json`. |

## API

Todas las respuestas son JSON. Los errores devuelven el código HTTP correspondiente y `{ "error": "mensaje" }`; los de validación añaden `detalles` por campo. Las rutas de `/api/chats` necesitan la cabecera `Authorization: Bearer <token>`, con el token que devuelve el login; sin él responden `401`.

| Método | Ruta | Respuesta |
|---|---|---|
| `GET` | `/api/health` | `{ "status": "ok" }` |
| `POST` | `/api/auth/google` | Recibe `{ credential }` (el token del botón de Google). Crea o actualiza el usuario y devuelve `{ token, usuario }`. `401` si el token de Google no es válido. |
| `GET` | `/api-docs` | Documentación interactiva (Swagger). El botón Authorize acepta el JWT del login. |
| `GET` | `/api/auth/me` | Usuario de la sesión actual. Necesita `Authorization`. |
| `GET` | `/api/chats` | Chats del usuario, del más reciente al más antiguo. |
| `POST` | `/api/chats` | `201` con el chat creado. |
| `GET` | `/api/chats/:chatId/mensajes` | Mensajes del chat en orden cronológico. |
| `POST` | `/api/chats/:chatId/mensajes` | `201` con `{ mensajes, itinerario }`: el mensaje del usuario, la respuesta de la IA y la nueva versión del itinerario (o `null`). `502` si la IA devuelve una respuesta no válida. |
| `GET` | `/api/chats/:chatId/itinerario` | Última versión del itinerario. `404` si todavía no hay ninguno. |

Las rutas con `:chatId` devuelven `400` si el identificador no es válido y `404` si el chat no existe o es de otro usuario.

**Cuerpo de `POST /api/chats`:** `destino` (texto), `fecha_inicio` (`AAAA-MM-DD`), `num_dias` (entero de 1 a 14), `presupuesto` (`bajo`, `medio`, `alto`), `ritmo` (`tranquilo`, `normal`, `intenso`) y `titulo` (opcional).

**Cuerpo de `POST /api/chats/:chatId/mensajes`:** `contenido` (texto de 1 a 2000 caracteres).

**Formato del itinerario** (campo `datos`):

```json
{
  "destino": "Lisboa",
  "dias": [
    { "dia": 1, "actividades": [{ "hora": "09:30", "titulo": "Castillo de San Jorge", "descripcion": "Vistas sobre la ciudad" }] }
  ]
}
```

`descripcion` es opcional.

## Flujo de trabajo con Git

| Rama | Uso |
|---|---|
| `main` | Producción. Cada merge despliega automáticamente. |
| `dev` | Integración. Aquí se juntan las features antes de pasar a producción. |
| `feature/<nombre>` | Una rama por tarea, creada siempre desde `dev`. |

Nunca se hace push directo a `main` ni a `dev`. Todo entra mediante Pull Request.

1. Actualiza `dev` y crea tu rama:

```bash
git checkout dev
git pull origin dev
git checkout -b feature/nombre-descriptivo
```

2. Trabaja y haz commits pequeños y frecuentes:

```bash
git add <archivos>
git commit -m "feat: añade endpoint de itinerarios"
```

3. Sube la rama:

```bash
git push -u origin feature/nombre-descriptivo
```

4. En GitHub abre un Pull Request con **base `dev`** y **compare tu rama**. Comprueba el desplegable de base antes de crearlo, por defecto GitHub propone `main`.
5. Pide revisión a otro miembro del equipo. El CI debe pasar y debe haber al menos una aprobación.
6. Tras el merge, borra la rama y vuelve a empezar desde `dev` actualizado.

Cuando `dev` esté estable, se abre un Pull Request con **base `main`** y **compare `dev`**. Al hacer merge se dispara el deploy.

### Convención de commits

Formato `tipo: descripción` en español, corto y en imperativo.

| Tipo | Uso |
|---|---|
| `feat` | Nueva funcionalidad |
| `fix` | Corrección de un error |
| `refactor` | Cambio interno sin modificar el comportamiento |
| `docs` | Documentación |
| `chore` | Configuración, dependencias y tareas de mantenimiento |

## Convenciones de código

- Documentación y commits en español; identificadores de código en inglés.
- Sin comentarios que expliquen lo obvio. Solo se comenta el porqué de una decisión no evidente.
- Los endpoints que usen un LLM deben forzar una respuesta JSON estricta, sin Markdown ni texto adicional.
- Los secretos van siempre en variables de entorno.
- Si se usa IA como apoyo, hay que entender el código que se integra y saber justificarlo en la demo.

## Reuniones

Sesiones de trabajo los sábados de 11:00 a 13:00. Los primeros 15-20 minutos son para la demo de lo realizado y la explicación técnica de las decisiones.
