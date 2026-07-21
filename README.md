# Módulo 6 lección 2 -API Express + SQL API Conductores y Automoviles

Este proyecto usa Node.js + Express + PostgreSQL.

## Clonar repositorio

1. Clonar el repositorio:

```bash
git clone <URL_DEL_REPOSITORIO>
```

2. Entrar a la carpeta del proyecto:

```bash
cd ejercicio2
```

3. Instalar dependencias:

```bash
npm install
```

## Importante: credenciales

No subas credenciales reales al repositorio.
El archivo `.env` esta ignorado por Git y solo se sube `.env.example` como plantilla.

## Configuracion para alumnos

1. Crear archivo `.env` en la raiz del proyecto, copiando `.env.example`.
2. Completar sus propios datos de PostgreSQL.

Ejemplo:

```env
DB_USER=tu_usuario_postgres
DB_HOST=localhost
DB_NAME=conductores_db
DB_PASSWORD=tu_password_postgres
DB_PORT=5432
PORT=3000
```

### Explicacion de DB_NAME

- `DB_NAME` es el nombre de la base de datos a la que se conectara la aplicacion.
- Debe coincidir exactamente con una base existente en PostgreSQL.
- En este ejercicio se recomienda usar `conductores_db`.

### Explicacion de DB_PASSWORD

- `DB_PASSWORD` es la contraseña del usuario de PostgreSQL indicado en `DB_USER`.
- No se comparte ni se sube al repositorio.
- Cada alumno debe usar su propia contraseña local.

## Ejecutar el proyecto

Modo desarrollo (reinicio automatico):

```bash
npm run dev
```

Modo normal:

```bash
npm start
```

## Endpoints

- GET /conductores
- GET /automoviles
- GET /automóviles
- GET /conductoressinauto?edad=30
- GET /solitos
- GET /auto?patente=HXJH55
- GET /auto?iniciopatente=H

## Interfaz web

Abrir en navegador:

http://localhost:3000

La interfaz incluye botones para consultar los endpoints y mostrar resultados en tablas/listados.

## Estructura del proyecto (con comentarios)

```text
ejercicio2/
├─ server.js                    # Servidor Express, conexion PostgreSQL y endpoints
├─ package.json                 # Dependencias y scripts npm
├─ package-lock.json            # Versiones exactas de dependencias instaladas
├─ .env.example                 # Plantilla de variables de entorno para alumnos
├─ .gitignore                   # Archivos/carpetas ignorados por Git
├─ README.md                    # Guia de instalacion, uso y endpoints
├─ database/
│  ├─ crear_base_datos.sql      # Script para crear la base de datos en PostgreSQL
│  └─ actividad2.sql            # Script de tablas y datos de ejemplo del ejercicio
├─ public/
│  ├─ index.html                # Interfaz principal del frontend
│  ├─ script.js                 # Llamadas fetch a endpoints y render de tablas
│  └─ style.css                 # Estilos adicionales del frontend
└─ node_modules/                # Dependencias instaladas (no se sube a Git)
```
