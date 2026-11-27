# API REST - Departamentos y Municipios (Relación 1:N)

API REST JSON desarrollada con Node.js, Express y MongoDB (driver oficial) que implementa una relación **1:N** mediante documentos embebidos: un **Departamento** contiene un arreglo embebido de **Municipios**.

## Requisitos previos
- Node.js 22.21 o superior
- pnpm 10 o superior
- Docker Engine / Docker Desktop

## Cómo ejecutar el proyecto

1. **Instalar dependencias:**
```bash
pnpm install
```

2. **Levantar MongoDB en Docker:**
```bash
docker run --detach \
  --name ucp-mongo \
  --publish 127.0.0.1:27017:27017 \
  --volume ucp-mongo-data:/data/db \
  mongodb/mongodb-community-server:9.0.4-ubuntu2204
```
*(Si el contenedor ya existe, solo inicia con `docker start ucp-mongo`).*

3. **Configurar variables de entorno:**
Crea un archivo `.env` en la raíz basado en `.env.example`:
```env
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB=ucp_departamentos
PORT=3000
```

4. **Iniciar el servidor:**
```bash
pnpm dev
```

## Tabla Resumen de Endpoints

| Método | Ruta | Descripción | Códigos HTTP |
| :--- | :--- | :--- | :--- |
| `GET` | `/departamentos` | Lista todos los departamentos con sus municipios embebidos | `200`, `500` |
| `GET` | `/departamentos/:id` | Consulta un departamento específico por su ID | `200`, `400`, `404` |
| `POST` | `/departamentos` | Crea un nuevo departamento (con o sin municipios iniciales) | `201`, `400`, `500` |
| `PUT` | `/departamentos/:id` | Actualiza completamente un departamento y su arreglo de municipios | `200`, `400`, `404` |
| `POST` | `/departamentos/:id/municipios` | Agrega un único municipio embebido al departamento (`$push`) | `201`, `400`, `404` |
| `DELETE` | `/departamentos/:id` | Elimina un departamento por su ID | `204`, `400`, `404` |

## Comandos `curl` para probar todo

**1. Crear un departamento (probando `.trim()`, tildes y `ñ`):**
```bash
curl -i -X POST http://localhost:3000/departamentos \
  -H 'Content-Type: application/json' \
  -d '{"nombre":"  Quindío  ","region":"Andina","municipios":[{"id":"mun-1","nombre":"Armenia","codigo":"63001"}]}'
```

**2. Listar todos los departamentos:**
```bash
curl -i http://localhost:3000/departamentos
```

**3. Consultar un departamento por ID (reemplaza `<ID>` por el devuelto en el POST):**
```bash
curl -i http://localhost:3000/departamentos/<ID>
```

**4. Agregar 1 municipio embebido (`POST /departamentos/:id/municipios`):**
```bash
curl -i -X POST http://localhost:3000/departamentos/<ID>/municipios \
  -H 'Content-Type: application/json' \
  -d '{"id":"mun-2","nombre":"Salento","codigo":"63690"}'
```

**5. Actualizar un departamento completo:**
```bash
curl -i -X PUT http://localhost:3000/departamentos/<ID> \
  -H 'Content-Type: application/json' \
  -d '{"nombre":"Quindío Actualizado","region":"Región Andina","municipios":[{"id":"mun-1","nombre":"Armenia","codigo":"63001"}]}'
```

**6. Eliminar un departamento:**
```bash
curl -i -X DELETE http://localhost:3000/departamentos/<ID>
```