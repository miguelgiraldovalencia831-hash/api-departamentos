// Instalar dependencias: pnpm add express mongodb
// Iniciar el servidor: pnpm exec node --env-file-if-exists=.env --watch server.cjs

const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Funciones auxiliares para limpiar espacios (.trim) y validar tildes y ñ
function limpiarTexto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

function esTextoValido(texto) {
  const regex = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ\s.,-]+$/;
  return regex.test(texto);
}

// 1. Listar departamentos.
app.get('/departamentos', async (req, res) => {
  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();
    const db = client.db(process.env.MONGODB_DB);
    const collection = db.collection('departamentos');

    const documents = await collection.find({}).toArray();
    const departamentos = documents.map(({ _id, ...departamento }) => ({
      id: _id.toString(),
      ...departamento,
    }));

    res.status(200).json(departamentos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'No se pudieron listar los departamentos' });
  } finally {
    await client.close();
  }
});

// 2. Consultar un departamento por ID.
app.get('/departamentos/:id', async (req, res) => {
  // Validación 1: Verificar que el ID sea un ObjectId válido de MongoDB
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: 'El ID del departamento no tiene un formato válido' });
  }

  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();
    const db = client.db(process.env.MONGODB_DB);
    const collection = db.collection('departamentos');

    const doc = await collection.findOne({ _id: new ObjectId(req.params.id) });

    if (!doc) {
      return res.status(404).json({ message: 'Departamento no encontrado' });
    }

    const { _id, ...departamento } = doc;
    res.status(200).json({
      id: _id.toString(),
      ...departamento,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al consultar el departamento' });
  } finally {
    await client.close();
  }
});

// 3. Crear un departamento con municipios embebidos.
app.post('/departamentos', async (req, res) => {
  const nombre = limpiarTexto(req.body?.nombre);
  const region = limpiarTexto(req.body?.region);
  const rawMunicipios = Array.isArray(req.body?.municipios) ? req.body.municipios : [];

  // Validación 2: Campos obligatorios (no vacíos tras .trim()) y soporte para tildes y ñ
  if (!nombre || !region) {
    return res.status(400).json({ message: 'Los campos nombre y region son obligatorios y no pueden estar vacíos' });
  }
  if (!esTextoValido(nombre) || !esTextoValido(region)) {
    return res.status(400).json({ message: 'Los textos contienen caracteres no permitidos' });
  }

  // Validación 3: Validar cada municipio embebido si se envían en el arreglo
  const municipios = [];
  for (const m of rawMunicipios) {
    const mId = limpiarTexto(m?.id);
    const mNombre = limpiarTexto(m?.nombre);
    const mCodigo = limpiarTexto(m?.codigo);

    if (!mId || !mNombre || !mCodigo) {
      return res.status(400).json({ message: 'Cada municipio debe incluir id, nombre y codigo no vacíos' });
    }
    if (!esTextoValido(mNombre)) {
      return res.status(400).json({ message: 'El nombre del municipio contiene caracteres no permitidos' });
    }

    municipios.push({ id: mId, nombre: mNombre, codigo: mCodigo });
  }

  const departamento = { nombre, region, municipios };
  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();
    const db = client.db(process.env.MONGODB_DB);
    const collection = db.collection('departamentos');

    const result = await collection.insertOne(departamento);
    res.status(201).json({
      id: result.insertedId.toString(),
      nombre: departamento.nombre,
      region: departamento.region,
      municipios: departamento.municipios,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'No se pudo crear el departamento' });
  } finally {
    await client.close();
  }
});

// 4. Actualizar un departamento completo.
app.put('/departamentos/:id', async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: 'El ID del departamento no tiene un formato válido' });
  }

  const nombre = limpiarTexto(req.body?.nombre);
  const region = limpiarTexto(req.body?.region);
  const rawMunicipios = req.body?.municipios;

  if (!nombre || !region || !Array.isArray(rawMunicipios)) {
    return res.status(400).json({ message: 'nombre, region y el arreglo municipios son obligatorios' });
  }
  if (!esTextoValido(nombre) || !esTextoValido(region)) {
    return res.status(400).json({ message: 'Los textos contienen caracteres no permitidos' });
  }

  const municipios = [];
  for (const m of rawMunicipios) {
    const mId = limpiarTexto(m?.id);
    const mNombre = limpiarTexto(m?.nombre);
    const mCodigo = limpiarTexto(m?.codigo);

    if (!mId || !mNombre || !mCodigo) {
      return res.status(400).json({ message: 'Cada municipio debe incluir id, nombre y codigo no vacíos' });
    }
    if (!esTextoValido(mNombre)) {
      return res.status(400).json({ message: 'El nombre del municipio contiene caracteres no permitidos' });
    }

    municipios.push({ id: mId, nombre: mNombre, codigo: mCodigo });
  }

  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();
    const db = client.db(process.env.MONGODB_DB);
    const collection = db.collection('departamentos');

    const result = await collection.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { nombre, region, municipios } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'Departamento no encontrado' });
    }

    res.status(200).json({
      id: req.params.id,
      nombre,
      region,
      municipios,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'No se pudo actualizar el departamento' });
  } finally {
    await client.close();
  }
});

// 5. Endpoint del tablero: Agregar 1 registro embebido (1 municipio a un departamento).
app.post('/departamentos/:id/municipios', async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: 'El ID del departamento no tiene un formato válido' });
  }

  const id = limpiarTexto(req.body?.id);
  const nombre = limpiarTexto(req.body?.nombre);
  const codigo = limpiarTexto(req.body?.codigo);

  if (!id || !nombre || !codigo) {
    return res.status(400).json({ message: 'Los campos id, nombre y codigo del municipio son obligatorios' });
  }
  if (!esTextoValido(nombre)) {
    return res.status(400).json({ message: 'El nombre del municipio contiene caracteres no permitidos' });
  }

  const nuevoMunicipio = { id, nombre, codigo };
  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();
    const db = client.db(process.env.MONGODB_DB);
    const collection = db.collection('departamentos');
    const objectId = new ObjectId(req.params.id);

    const result = await collection.updateOne(
      { _id: objectId },
      { $push: { municipios: nuevoMunicipio } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'Departamento no encontrado' });
    }

    const actualizado = await collection.findOne({ _id: objectId });
    const { _id, ...departamento } = actualizado;

    res.status(201).json({
      id: _id.toString(),
      ...departamento,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'No se pudo agregar el municipio' });
  } finally {
    await client.close();
  }
});

// 6. Eliminar un departamento.
app.delete('/departamentos/:id', async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: 'El ID del departamento no tiene un formato válido' });
  }

  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();
    const db = client.db(process.env.MONGODB_DB);
    const collection = db.collection('departamentos');

    const result = await collection.deleteOne({ _id: new ObjectId(req.params.id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Departamento no encontrado' });
    }

    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'No se pudo eliminar el departamento' });
  } finally {
    await client.close();
  }
});

// Al importar la app en las pruebas, no iniciar el servidor principal.
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor disponible en http://localhost:${PORT}`);
  });
}

module.exports = app;