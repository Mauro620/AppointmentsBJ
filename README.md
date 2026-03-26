# Prueba Tecnica BigJohn

Sistema fullstack para la gestion de citas de entrega en retail textil.

## 1. Descripcion General

Monorepo con backend en Django REST Framework y frontend en Next.js.
La solucion esta orientada a arquitectura por dominios y separacion por capas (presentacion, negocio, datos).

## 2. Arquitectura Del Proyecto

### 2.1 Estructura De Carpetas

- 1.planing: requisitos, ER y artefactos de diseno.
- 2.persistence: espacio para artefactos de persistencia.
- 3.elaboration/backend-djangorest: API DRF (auth, citas, reportes).
- 3.elaboration/frontend-nextjs: cliente web mobile-first en Next.js.

### 2.2 Diagrama De Arquitectura (ASCII)

```text
						  +-----------------------------+
						  |         Frontend            |
						  | Next.js + Tailwind + Axios  |
						  +--------------+--------------+
											  |
											  | HTTPS / JSON
											  v
						  +--------------+--------------+
						  |         Backend API          |
						  |    Django REST Framework     |
						  |  - Accounts (JWT/Cookies)    |
						  |  - Appointments (CRUD)       |
						  |  - Reports (SQL Nativo)      |
						  +--------------+--------------+
											  |
								  Django ORM + SQL Nativo
											  |
											  v
						  +--------------+--------------+
						  |          PostgreSQL          |
						  +-----------------------------+
```

## 3. Diagrama Entidad-Relacion

Fuente del modelo: 1.planing/appointments.dbml

Entidades principales:

- User
- Appointment
- AuthOTP
- PasswordResetToken

Relaciones:

- User 1:N Appointment (created_by)
- User 1:N AuthOTP
- User 1:N PasswordResetToken

## 4. Stack Tecnologico

### Backend

- Django REST Framework
- PostgreSQL
- JWT con djangorestframework-simplejwt
- django-filter para filtros
- drf-spectacular para OpenAPI/Swagger

### Frontend

- Next.js (App Router)
- React + TypeScript
- Tailwind CSS
- Axios

### DevOps

- Docker + Docker Compose
- CI en GitHub Actions (Flake8 backend + ESLint frontend)

## 5. Levantar Solucion Completa (Docker)

Desde la raiz del repo:

```bash
docker compose up --build
```

Servicios:

- Frontend: http://localhost:3000
- Backend: http://localhost:8000
- Swagger: http://localhost:8000/api/docs/
- OpenAPI: http://localhost:8000/api/schema/

## 6. Instalacion Sin Docker (Opcional)

### Backend

```bash
cd 3.elaboration/backend-djangorest
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

### Frontend

```bash
cd 3.elaboration/frontend-nextjs
npm install
npm run dev
```

## 7. Variables De Entorno

### Backend

- Archivo ejemplo: 3.elaboration/backend-djangorest/.env.example
- Copiar a .env y ajustar segun entorno.

### Frontend

- Archivo ejemplo: 3.elaboration/frontend-nextjs/.env.example

## 8. Documentacion De API

- Swagger UI: /api/docs/
- OpenAPI Schema: /api/schema/

Dominios principales:

- /api/v1/auth/
- /api/v1/appointments/

## 9. Ejecutar Pruebas Unitarias

Backend (Django tests):

```bash
docker compose exec backend python manage.py test
```

## 10. Migraciones Y Seed De Datos

Migraciones:

```bash
docker compose exec backend python manage.py makemigrations
docker compose exec backend python manage.py migrate
```

Seed:

```bash
docker compose exec backend python manage.py seed_data
```

Datos de prueba incluidos por seed:

- 3 usuarios
- hasta 20 citas

Credenciales de prueba:

1. admin@retail.local / Admin123!
2. operator1@retail.local / Operator123!
3. analyst1@retail.local / Analyst123!

## 11. Decisiones Tecnicas Y Justificacion

1. DRF + Service Layer:
	- Se separa la logica de negocio en services.py para mantener vistas delgadas y testeables.
2. JWT en cookies HttpOnly + soporte Bearer:
	- Cookies HttpOnly reducen exposicion XSS del token en navegador.
	- Bearer token habilita pruebas en Swagger/Postman.
3. SQL nativo para reporte:
	- Requisito explicito de la prueba.
	- Permite control de agregaciones y performance.
4. Next.js App Router:
	- Facilita proteccion de rutas y layout composition.
5. Tailwind mobile-first:
	- Acelera consistencia de UI responsive.

## 12. Supuestos Del Desarrollo

1. El flujo de autenticacion se considera valido con JWT y proteccion de rutas en frontend y backend.
2. La lista de citas opera con paginacion del backend DRF.
3. El reporte agrupa por sublinea de producto y usa citas entregadas.
4. Entorno objetivo de evaluacion: Docker Compose en local.

## 13. CI/CD

Pipeline configurado en .github/workflows/ci.yml:

- Backend: Flake8
- Frontend: ESLint

## 14. Seguridad

No subir secretos reales en archivos .env.
Si se utilizaron credenciales SMTP reales en pruebas locales, revocarlas antes de publicar.
