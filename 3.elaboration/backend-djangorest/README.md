# Backend - Sistema de Gestion de Citas

## Stack
- Django REST Framework
- PostgreSQL
- JWT (djangorestframework-simplejwt)
- OpenAPI/Swagger (drf-spectacular)

## Levantar proyecto
1. Copia .env.example a .env y ajusta variables.
2. Ejecuta docker compose up --build desde la raiz del monorepo.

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

## Nota de integracion frontend
En Next.js prioriza mobile-first para componentes de agenda/listado usando utilidades de Tailwind como w-full md:w-1/2.

## Reporte SQL nativo
El reporte de tiempos promedio se implementa en la capa de servicio con connection.cursor() para ejecutar SQL puro, agrupando por product_line y filtrando por rango de fechas.
