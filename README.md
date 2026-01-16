# Prueba Frontend - Angular 20

Aplicación web desarrollada con Angular 20 que incluye sistema de login, gestión de roles, tablero Kanban de tareas, integración con API pública de Pokémon y modo oscuro/claro.

## 🚀 Características Principales

- ✅ Sistema de login con validación de campos
- ✅ Gestión de roles (admin y usuario)
- ✅ Menú lateral responsive con acceso diferenciado según rol
- ✅ Tablero Kanban de tareas con drag & drop
- ✅ Integración avanzada con Pokémon API
- ✅ Modo oscuro/claro con toggle en sidebar
- ✅ Diseño responsive (móvil, tablet, escritorio)
- ✅ CSS puro (sin frameworks)
- ✅ Dockerización completa

## 📋 Requisitos Previos

- Node.js 20.x o superior
- npm 10.x o superior
- Docker (opcional, para ejecutar en contenedor)

## 🛠️ Instalación

### Desarrollo Local

1. **Instalar dependencias**:
   ```bash
   npm install
   ```

2. **Iniciar servidor de desarrollo**:
   ```bash
   npm start
   ```

   La aplicación estará disponible en `http://localhost:4200`

### Docker

#### Construir la imagen:
```bash
docker build -t prueba-frontend .
```

#### Ejecutar el contenedor:
```bash
docker run -p 3005:80 prueba-frontend
```

La aplicación estará disponible en `http://localhost:3005`

#### Docker Compose:
```bash
docker compose up -d
```

La aplicación estará disponible en `http://localhost:3005`

## 👤 Credenciales de Acceso

- **Administrador**:
  - Usuario: `admin`
  - Contraseña: `admin123`
  - Acceso: Completo a todas las funcionalidades

- **Usuario normal**:
  - Usuario: `user`
  - Contraseña: `user123`
  - Acceso: Tareas, Pokémon y Configuración

## 🎨 Funcionalidades Detalladas

### 🔐 Sistema de Login
- Validación de campos requeridos (usuario y contraseña)
- Manejo de credenciales incorrectas con mensajes de error
- Persistencia de sesión en localStorage
- Redirección automática según rol

### 👥 Gestión de Roles
- **Administrador**: Acceso completo a todas las opciones del menú
  - Tareas (Kanban board)
  - Pokémon Explorer
  - Configuración
  - Administración
  - Reportes
  - Usuarios

- **Usuario**: Acceso limitado
  - Tareas (Kanban board)
  - Pokémon Explorer
  - Configuración

### 📱 Menú Lateral Responsive
- Diseño moderno con iconos y efectos hover
- Botón de tema (modo claro/oscuro) en el footer del sidebar
- Responsive: se oculta automáticamente en móviles (< 768px)
- Indicador visual de ruta activa
- Animaciones suaves en transiciones

### 📋 Tablero Kanban de Tareas
- **Columnas**: To Do, In Work, Done
- **Funcionalidades**:
  - Drag & Drop entre columnas
  - Crear nuevas tareas (modal con formulario)
  - Editar tareas existentes
  - Eliminar tareas
  - Indicadores de prioridad (alta, media, baja)
  - Barras de progreso visuales
  - Asignación de miembros del equipo
  - Fechas de vencimiento
  - Búsqueda de tareas

- **Panel de Llamadas Programadas**:
  - Vista de llamadas agrupadas por fecha
  - Indicadores de llamadas activas
  - Botón "Join Call" para reuniones activas
  - Mensaje para fechas sin llamadas

### ⚡ Pokémon Explorer
- **Visualización**:
  - Grid responsive de tarjetas de Pokémon
  - Imágenes de Pokémon en cada tarjeta
  - Información básica: nombre, número, tipos

- **Filtros Avanzados**:
  - Búsqueda por nombre o ID
  - Filtro por tipos (selección múltiple)
  - Filtro por habilidades
  - Filtro por estadísticas (HP, Ataque) con sliders

- **Detalle del Pokémon**:
  - Imagen oficial del Pokémon
  - Altura y peso
  - Tipos con badges de colores
  - Lista de habilidades (normales y ocultas)
  - Estadísticas base con barras de progreso animadas:
    - HP
    - Ataque
    - Defensa
    - Ataque Especial
    - Defensa Especial
    - Velocidad

- **Optimizaciones**:
  - Scroll infinito para cargar más Pokémon
  - Carga en lotes paralelos para mejor performance
  - Caché inteligente del navegador
  - Carga instantánea si el Pokémon ya está en memoria

### 🌓 Modo Oscuro/Claro
- Toggle de tema en el footer del sidebar
- Persistencia de preferencia en localStorage
- Transiciones suaves entre modos
- Variables CSS para fácil mantenimiento
- Paleta de colores optimizada para ambos modos

### 👤 Perfil de Usuario
- Menú desplegable al hacer click en el nombre
- Opción de cerrar sesión
- Animación suave de apertura/cierre

## 🐳 Dockerización

### Dockerfile
- Multi-stage build para optimizar tamaño de imagen
- Build stage: Node.js 20-alpine
- Production stage: Nginx Alpine
- Configuración optimizada de Nginx

### docker-compose.yml
- Servicio configurado en puerto 3005
- Build automático desde Dockerfile

### Nginx Configuration
- Configuración para SPA (Single Page Application)
- Manejo correcto de rutas de Angular
- Caché optimizado para assets estáticos

## 📁 Estructura del Proyecto

```
src/
├── app/
│   ├── core/
│   │   ├── guards/
│   │   │   └── auth.guard.ts           # Protección de rutas
│   │   ├── models/
│   │   │   └── task.model.ts           # Interfaces de Tarea y ScheduledCall
│   │   └── services/
│   │       ├── auth.service.ts         # Autenticación y roles
│   │       └── theme.service.ts        # Gestión de tema
│   ├── features/
│   │   ├── login/                      # Componente de login
│   │   ├── dashboard/                  # Layout principal con sidebar
│   │   ├── tasks/                      # Tablero Kanban
│   │   ├── pokemon/                    # Explorador de Pokémon
│   │   ├── admin/                      # Panel de administración
│   │   ├── reports/                    # Reportes
│   │   ├── settings/                   # Configuración
│   │   └── users/                      # Gestión de usuarios
│   ├── app.component.ts
│   └── app.routes.ts                   # Configuración de rutas con lazy loading
├── environments/                       # Configuración de entornos
└── styles.scss                         # Estilos globales con variables CSS
```

## 🎯 Principios de Diseño Aplicados

### Principio de Responsabilidad Única
- **AuthService**: Solo maneja autenticación y gestión de usuarios
- **ThemeService**: Solo gestiona el tema oscuro/claro
- **Componentes**: Solo se encargan de su propia vista y lógica de presentación

### Arquitectura Modular
- Separación clara entre Core, Features y Shared
- Lazy loading de módulos para optimizar carga inicial
- Servicios singleton donde corresponde

### Sin Sobreingeniería
- Solo lo necesario para cumplir los requisitos
- Código limpio y mantenible
- Sin abstracciones innecesarias

## 🧪 Comandos Disponibles

```bash
# Desarrollo
npm start                  # Inicia servidor de desarrollo en http://localhost:4200
npm run build             # Compila para producción
npm run watch             # Compila en modo watch

# Calidad de Código
npm run lint              # Ejecuta ESLint
npm run format            # Formatea código con Prettier
npm test                  # Ejecuta tests unitarios

# Docker
docker compose build      # Construye la imagen
docker compose up -d      # Inicia contenedor en background
docker compose down       # Detiene y elimina contenedor
docker compose logs -f    # Ver logs del contenedor
```

## 📱 Responsive Design

La aplicación se adapta perfectamente a diferentes tamaños de pantalla:

- **Móvil** (< 768px):
  - Menú lateral oculto con botón hamburguesa
  - Tarjetas de Pokémon en 1-2 columnas
  - Panel de detalle de Pokémon a pantalla completa
  - Tablero Kanban con scroll horizontal

- **Tablet** (768px - 1024px):
  - Menú lateral colapsable
  - Grid de Pokémon optimizado
  - Layout adaptable

- **Desktop** (≥ 1024px):
  - Menú lateral siempre visible
  - Grid de Pokémon en múltiples columnas
  - Panel de detalle sticky al lado

## 🎨 Paleta de Colores

### Modo Oscuro (Por defecto)
- Fondo principal: `#0f111a`
- Fondo de tarjetas: `#1f212d`
- Color primario: `#7c88ff`
- Texto principal: `#ffffff`
- Texto secundario: `#8c90a0`

### Modo Claro
- Fondo principal: `#f5f5f5`
- Fondo de tarjetas: `#ffffff`
- Color primario: `#6366f1`
- Texto principal: `#1a1a1a`
- Texto secundario: `#666666`

## 🔧 Tecnologías Utilizadas

- **Framework**: Angular 20 (standalone components)
- **Lenguaje**: TypeScript 5.8
- **Estilos**: CSS puro (SCSS con variables CSS)
- **Estado**: RxJS (Observables)
- **HTTP**: HttpClient de Angular
- **Routing**: Angular Router con lazy loading
- **Contenedorización**: Docker + Nginx
- **Linting**: ESLint + Angular ESLint
- **Formateo**: Prettier

## 📝 Notas Técnicas

- La autenticación es simulada (sin backend real)
- El tema se persiste en localStorage del navegador
- Las rutas están protegidas con guards basados en roles
- Lazy loading implementado para todos los módulos de features
- Scroll infinito implementado para Pokémon API
- Drag & Drop nativo del navegador (HTML5 Drag API)
- Variables CSS para fácil mantenimiento de temas
- Diseño mobile-first con media queries
- Optimización de imágenes y assets

## 🚀 Performance

- Lazy loading de módulos reduce bundle inicial
- Scroll infinito evita cargar todos los datos de una vez
- Caché del navegador para requests a API
- Build optimizado con tree-shaking
- Assets optimizados en producción

## 📦 Build de Producción

El build de producción incluye:
- Minificación de código
- Optimización de CSS
- Tree-shaking
- Source maps (configurable)
- Output hashing para caché

## 🐛 Troubleshooting

### Error de presupuesto en build
Si encuentras errores de presupuesto de tamaño, los límites están configurados en `angular.json`:
- `anyComponentStyle`: 15kb warning, 20kb error

### Problemas con scroll en Pokémon
Asegúrate de que el contenedor tenga altura definida. El CSS usa `calc(100vh - 200px)` para calcular la altura.

### Docker build falla
Verifica que tengas suficiente espacio en disco y que Node.js 20 esté disponible en la imagen base.

## 📄 Licencia

Este proyecto es una prueba técnica desarrollada con Angular 20.

---

**Desarrollado con ❤️ usando Angular 20 y mejores prácticas**
