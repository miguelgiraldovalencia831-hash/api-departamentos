# API REST - Departamentos y Municipios (Relación 1:N)

API REST JSON desarrollada con Node.js, Express y MongoDB (driver oficial) que implementa una relación **1:N** mediante documentos embebidos: un **Departamento** contiene un arreglo embebido de **Municipios**.

## Requisitos previos
- Node.js 22 o superior (`npm` incluido)
- Cuenta en MongoDB Atlas (o instancia local de MongoDB)

## Cómo ejecutar el proyecto

1. **Instalar dependencias:**
```bash
npm install
```

2. **Configurar variables de entorno:**
Crea un archivo `.env` en la raíz del proyecto basado en `.env.example`:
```env
MONGODB_URI=mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net/
MONGODB_DB=ucp_departamentos
PORT=3000
```

3. **Iniciar el servidor en modo desarrollo:**
```bash
npm run dev
```
*(El servidor quedará disponible en `http://localhost:3000`).*

## Estructura del Documento (Ejemplo JSON)

```json
{
  "id": "6746b3e1f2a9c80012d45678",
  "nombre": "Quindío",
  "region": "Andina",
  "municipios": [
    {
      "id": "mun-1",
      "nombre": "Armenia",
      "codigo": "63001"
    }
  ]
}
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

## Comandos `curl` para probar todo (PowerShell)

**1. Crear un departamento (probando `.trim()`, tildes y `ñ`):**
```powershell
curl.exe --% -i -X POST http://localhost:3000/departamentos -H "Content-Type: application/json" -d "{\"nombre\":\"  Caldas \",\"region\":\"Andina\",\"municipios\":[{\"id\":\"mun-2\",\"nombre\":\"Risaralda\",\"codigo\":\"63001\"}]}"
```

**2. Listar todos los departamentos:**
```powershell
curl.exe -i http://localhost:3000/departamentos
```

**3. Consultar un departamento por ID (reemplaza `<ID>` por el devuelto en el POST):**
```powershell
curl.exe -i http://localhost:3000/departamentos/<ID>
```

**4. Agregar 1 municipio embebido (`POST /departamentos/:id/municipios`):**
```powershell
curl.exe --% -i -X POST http://localhost:3000/departamentos/<ID>/municipios -H "Content-Type: application/json" -d "{\"id\":\"mun-2\",\"nombre\":\"Salento\",\"codigo\":\"63690\"}"
```

**5. Actualizar un departamento completo:**
```powershell
curl.exe --% -i -X PUT http://localhost:3000/departamentos/<ID> -H "Content-Type: application/json" -d "{\"nombre\":\"Quindío Actualizado\",\"region\":\"Región Andina\",\"municipios\":[{\"id\":\"mun-1\",\"nombre\":\"Armenia\",\"codigo\":\"63001\"}]}"
```

**6. Eliminar un departamento:**
```powershell
curl.exe -i -X DELETE http://localhost:3000/departamentos/<ID>
```
```