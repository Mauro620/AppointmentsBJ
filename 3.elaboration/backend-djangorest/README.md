# Backend - Sistema de Gestion de Citas

## Stack
- Django REST Framework
- PostgreSQL
- JWT (djangorestframework-simplejwt)
- OpenAPI/Swagger (drf-spectacular)

## Levantar proyecto
1. Copia .env.example a .env y ajusta variables.
2. Ejecuta docker compose up --build desde la raiz del monorepo.

## Setup validado (estado actual)
Se validaron estos comandos en Docker y el backend responde correctamente:

```bash
docker compose run --rm backend python manage.py check
docker compose run --rm backend python manage.py makemigrations --check --dry-run
docker compose run --rm backend python manage.py migrate
docker compose run --rm backend python manage.py seed_data
```

Resultado esperado:
- check sin errores.
- makemigrations reporta No changes detected.
- migrate reporta No migrations to apply (si ya estaba al dia).
- seed_data reporta Seed completed successfully.

## Migraciones
Cada vez que el modelo cambie ejecuta:

```bash
docker compose exec backend python manage.py makemigrations
docker compose exec backend python manage.py migrate
```

## Seeders
Para cargar usuarios y citas de prueba:

```bash
docker compose exec backend python manage.py seed_data
```

## Endpoints clave
- Swagger: /api/docs/
- Schema OpenAPI: /api/schema/
- Auth: /api/v1/auth/
- Appointments: /api/v1/appointments/

## JWT y pruebas en Swagger
- El login devuelve tokens en response body y tambien los guarda en cookies HttpOnly.
- El schema OpenAPI expone seguridad con bearerAuth y cookieAuth.
- Los endpoints estan agrupados por tags: Auth y Appointments.

Flujo recomendado para pruebas:
1. Ejecutar POST /api/v1/auth/login/.
2. Probar endpoints de Appointments:
- por cookie (sesion del navegador Swagger), o
- con boton Authorize usando access_token (Bearer).

## Usuarios seed habilitados
Credenciales creadas por el comando seed_data:

1. admin@retail.local / Admin123!
2. operator1@retail.local / Operator123!
3. analyst1@retail.local / Analyst123!

Nota: estas credenciales son solo para entorno de prueba.

## Nota de integracion frontend
En Next.js prioriza mobile-first para componentes de agenda/listado usando utilidades de Tailwind como w-full md:w-1/2.

## Reporte SQL nativo
El reporte de tiempos promedio se implementa en la capa de servicio con connection.cursor() para ejecutar SQL puro, agrupando por product_line y filtrando por rango de fechas.
