# Prueba Tecnica BigJohn

Monorepo del Sistema de Gestion de Citas de Entrega para Retail.

## Estructura
- 1.planing: requisitos y modelado inicial.
- 2.persistence: espacio para artefactos de persistencia.
- 3.elaboration/backend-djangorest: API Django REST.
- 3.elaboration/frontend-nextjs: cliente Next.js.

## Levantar proyecto completo
Desde la raiz:

```bash
docker compose up --build
```

Servicios principales:
- Backend: http://localhost:8000
- Swagger: http://localhost:8000/api/docs/
- OpenAPI: http://localhost:8000/api/schema/
- Frontend: http://localhost:3000

## Setup backend (validado)
Ruta backend: 3.elaboration/backend-djangorest

Comandos validados:

```bash
docker compose run --rm backend python manage.py check
docker compose run --rm backend python manage.py makemigrations --check --dry-run
docker compose run --rm backend python manage.py migrate
docker compose run --rm backend python manage.py seed_data
```

Resultado validado:
- check sin errores.
- makemigrations sin cambios pendientes.
- migrate sin migraciones pendientes.
- seed_data ejecuta correctamente.

## Migraciones y seeders (uso diario)
Cuando cambien modelos:

```bash
docker compose exec backend python manage.py makemigrations
docker compose exec backend python manage.py migrate
```

Para cargar datos de prueba:

```bash
docker compose exec backend python manage.py seed_data
```

## JWT y pruebas desde Swagger
- Login en /api/v1/auth/login/ devuelve tokens en body y setea cookies HttpOnly.
- Los endpoints de Appointments requieren autenticacion.
- En Swagger puedes autenticarte por cookie (tras login) o por bearer token con el boton Authorize.
- La documentacion esta separada por tags: Auth y Appointments.

## Usuarios de prueba (seed_data)
1. admin@retail.local / Admin123!
2. operator1@retail.local / Operator123!
3. analyst1@retail.local / Analyst123!

## Nota de seguridad
Si se usaron credenciales SMTP reales en .env, revocalas y genera nuevas claves antes de compartir repositorio.
