# Requisitos

## Documento de Requisitos: Sistema de Gestión de Citas

### 1. Descripción del producto

- **Tipo:** Aplicación Web Fullstack (SPA/PWA) para Retail.
- **Objetivo:** Gestionar citas de entrega de mercancía para proveedores de textiles, asegurando trazabilidad y reportes de eficiencia.
- **Stack:** Django REST Framework (Backend) + Next.js (Frontend) + PostgreSQL.

### 2. Características de Calidad (Criterios de Aceptación)

| Característica | Subcaracterística | Criterio de Aceptación |
| --- | --- | --- |
| **Usabilidad** | **Mobile-First** | La interfaz debe adaptarse primero a móviles y luego a escritorio. |
| **Seguridad** | **Integridad de Sesión** | Uso de JWT con almacenamiento seguro y expiración controlada. |
| **Eficiencia** | **SQL Nativo** | El reporte de promedios debe ejecutarse mediante consultas SQL puras, no vía ORM, para optimizar el rendimiento. |
| **Fiabilidad** | **Reglas de Negocio** | No se permiten citas en el pasado ni transiciones de estado inválidas (ej. de "Entregada" a "Programada"). |

Exportar a Hojas de cálculo

---

### 3. Requisitos Funcionales (RF)

### **RF01: Autenticación y Autorización Segura**

**Descripción:** Sistema de acceso para usuarios de la empresa de retail.

- **Proceso:**
    1. Registro con validación robusta: 8 caracteres, mayúscula, minúscula, número y símbolo.
    2. Envío de OTP de 6 dígitos al correo (Valor agregado propuesto).
    3. Login genera JWT almacenado en **Cookie HttpOnly**.
    4. Recuperación de contraseña vía link con token de 5 minutos de vida.
- **Criterios de Aceptación:**
    - **CA01:** Rutas protegidas en Frontend y Middleware en Backend (401 Unauthorized si no hay token).
    - **CA02:** Endpoint de Logout que invalide la sesión/borre la cookie.

### **RF02: CRUD de Citas de Entrega**

**Descripción:** Gestión completa del ciclo de vida de una entrega.

- **Proceso:**
    1. El usuario crea una cita seleccionando Proveedor (A, B, C) y Sublínea (Camisetas, Pantalones, etc.).
    2. Se define `scheduled_at` (fecha/hora programada).
    3. Al recibir la mercancía, se actualiza a "Entregada" y se captura `delivered_at`.
- **Criterios de Aceptación:**
    - **CA01:** Validación de fecha: No se pueden agendar citas retroactivas.
    - **CA02:** Paginación y filtros obligatorios por proveedor, sublínea y estado.
    - **CA03:** No eliminación física: La cancelación solo cambia el estado a "Cancelada".

### **RF03: Reporte de Rendimiento (Tiempo Real)**

**Descripción:** Cálculo del tiempo promedio que tarda un proveedor en entregar desde su hora pactada.

- **Proceso:**
    1. El sistema ejecuta una `SELECT` nativa calculando `AVG(delivered_at - scheduled_at)`.
    2. Se agrupa por sublínea de producto.**Criterios de Aceptación:**
- **CA01:** Debe permitir filtrar por rango de fechas (`date_from`, `date_to`).
- **CA02:** La tabla debe mostrar: Total de entregas, promedio en horas y promedio en minutos.
- **CA03 (Bonus):** Visualización mediante gráfico de barras (Chart.js/Recharts).

---

### 4. Requisitos de Infraestructura (DevOps)

- **Docker:** Un solo comando `docker compose up --build` debe levantar DB, API y Web.
- **CI/CD:** Pipeline que ejecute Flake8 (Backend) y ESLint (Frontend) en cada Push.
- **Seeds:** Script para cargar al menos 3 usuarios y 20 citas de prueba automáticamente.