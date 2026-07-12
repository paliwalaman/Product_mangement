import 'dotenv/config';
import express from 'express';
import mysql from 'mysql2/promise';

const app = express();
const port = Number(process.env.PORT || 3001);

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'brands',
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  charset: 'utf8mb4'
});

app.use(express.json({ limit: '1mb' }));

const asyncRoute = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

const asTrimmedString = (value) => (typeof value === 'string' ? value.trim() : '');
const uniquePositiveIds = (values) => [...new Set((Array.isArray(values) ? values : [])
  .map(Number)
  .filter((id) => Number.isInteger(id) && id > 0))];

function validateBrandPayload(payload) {
  const brandName = asTrimmedString(payload.brandName ?? payload.name);
  const categories = uniquePositiveIds(payload.categories);
  if (!brandName) throw Object.assign(new Error('Brand name is required.'), { status: 400 });
  if (!categories.length) throw Object.assign(new Error('Select at least one category.'), { status: 400 });

  const models = (Array.isArray(payload.models) ? payload.models : [])
    .map((model) => typeof model === 'string'
      ? { name: asTrimmedString(model), categoryId: categories[0] }
      : { id: model.id, name: asTrimmedString(model.name), categoryId: Number(model.categoryId) || categories[0] })
    .filter((model) => model.name);

  if (models.some((model) => !categories.includes(model.categoryId))) {
    throw Object.assign(new Error('Every model must belong to a selected category.'), { status: 400 });
  }
  return { brandName, website: asTrimmedString(payload.website), country: asTrimmedString(payload.country), categories, models };
}

async function assertCategoriesExist(connection, categoryIds) {
  const [rows] = await connection.query('SELECT id FROM categories WHERE id IN (?)', [categoryIds]);
  if (rows.length !== categoryIds.length) {
    throw Object.assign(new Error('One or more selected categories do not exist.'), { status: 400 });
  }
}

async function getBootstrap(connection = pool) {
  const [categoryRows, brandRows, productRows, modelRows] = await Promise.all([
    connection.query('SELECT id, category_name AS name FROM categories ORDER BY category_name'),
    connection.query('SELECT id, brand_name AS name, website, country, created_at AS createdAt FROM brands ORDER BY created_at DESC, id DESC'),
    connection.query(`SELECT p.id AS product_id, p.brand_id, pc.category_id
      FROM products p LEFT JOIN product_categories pc ON pc.product_id = p.id`),
    connection.query('SELECT id, product_id, model_name AS name FROM models ORDER BY id')
  ]);

  const products = new Map();
  for (const row of productRows[0]) {
    const product = products.get(row.product_id) || { brandId: row.brand_id, categoryIds: [] };
    if (row.category_id) product.categoryIds.push(row.category_id);
    products.set(row.product_id, product);
  }

  const brandMap = new Map(brandRows[0].map((brand) => [brand.id, { ...brand, categories: [], models: [] }]));
  for (const product of products.values()) {
    const brand = brandMap.get(product.brandId);
    if (brand) brand.categories.push(...product.categoryIds);
  }
  for (const model of modelRows[0]) {
    const product = products.get(model.product_id);
    const brand = product && brandMap.get(product.brandId);
    if (brand) brand.models.push({ id: model.id, name: model.name, categoryId: product.categoryIds[0] || null });
  }
  const brands = [...brandMap.values()].map((brand) => ({ ...brand, categories: [...new Set(brand.categories)] }));
  return { brands, categories: categoryRows[0] };
}

async function replaceBrandProducts(connection, brandId, categories, models) {
  // A product is the schema's grouping record between a brand and its models/categories.
  // Rebuilding this private grouping in one transaction keeps the public brand payload consistent.
  await connection.query('DELETE FROM products WHERE brand_id = ?', [brandId]);
  const modelsByCategory = new Map(categories.map((categoryId) => [categoryId, []]));
  models.forEach((model) => modelsByCategory.get(model.categoryId).push(model));

  for (const categoryId of categories) {
    const [productResult] = await connection.query('INSERT INTO products (brand_id) VALUES (?)', [brandId]);
    await connection.query('INSERT INTO product_categories (product_id, category_id) VALUES (?, ?)', [productResult.insertId, categoryId]);
    const categoryModels = modelsByCategory.get(categoryId);
    if (categoryModels.length) {
      await connection.query(
        'INSERT INTO models (product_id, model_name) VALUES ?',
        [categoryModels.map((model) => [productResult.insertId, model.name])]
      );
    }
  }
}

app.get('/api/health', asyncRoute(async (_req, res) => {
  await pool.query('SELECT 1');
  res.json({ ok: true });
}));

app.get('/api/bootstrap', asyncRoute(async (_req, res) => res.json(await getBootstrap())));

app.post('/api/brands', asyncRoute(async (req, res) => {
  const payload = validateBrandPayload(req.body);
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await assertCategoriesExist(connection, payload.categories);
    const [duplicate] = await connection.query('SELECT id FROM brands WHERE LOWER(brand_name) = LOWER(?) LIMIT 1', [payload.brandName]);
    if (duplicate.length) throw Object.assign(new Error('A brand with this name already exists.'), { status: 409 });
    const [brandResult] = await connection.query(
      'INSERT INTO brands (brand_name, website, country) VALUES (?, ?, ?)',
      [payload.brandName, payload.website, payload.country]
    );
    await replaceBrandProducts(connection, brandResult.insertId, payload.categories, payload.models);
    await connection.commit();
    res.status(201).json({ id: brandResult.insertId });
  } catch (error) { await connection.rollback(); throw error; } finally { connection.release(); }
}));

app.put('/api/brands/:id', asyncRoute(async (req, res) => {
  const brandId = Number(req.params.id);
  const payload = validateBrandPayload(req.body);
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [brand] = await connection.query('SELECT id FROM brands WHERE id = ? FOR UPDATE', [brandId]);
    if (!brand.length) throw Object.assign(new Error('Brand not found.'), { status: 404 });
    await assertCategoriesExist(connection, payload.categories);
    const [duplicate] = await connection.query('SELECT id FROM brands WHERE LOWER(brand_name) = LOWER(?) AND id <> ? LIMIT 1', [payload.brandName, brandId]);
    if (duplicate.length) throw Object.assign(new Error('A brand with this name already exists.'), { status: 409 });
    await connection.query('UPDATE brands SET brand_name = ?, website = ?, country = ? WHERE id = ?', [payload.brandName, payload.website, payload.country, brandId]);
    await replaceBrandProducts(connection, brandId, payload.categories, payload.models);
    await connection.commit();
    res.status(204).end();
  } catch (error) { await connection.rollback(); throw error; } finally { connection.release(); }
}));

app.delete('/api/brands/:id', asyncRoute(async (req, res) => {
  const [result] = await pool.query('DELETE FROM brands WHERE id = ?', [Number(req.params.id)]);
  if (!result.affectedRows) return res.status(404).json({ message: 'Brand not found.' });
  res.status(204).end();
}));

app.post('/api/categories', asyncRoute(async (req, res) => {
  const name = asTrimmedString(req.body.name);
  if (!name) return res.status(400).json({ message: 'Category name is required.' });
  const [duplicate] = await pool.query('SELECT id FROM categories WHERE LOWER(category_name) = LOWER(?) LIMIT 1', [name]);
  if (duplicate.length) return res.status(409).json({ message: 'A category with this name already exists.' });
  const [result] = await pool.query('INSERT INTO categories (category_name) VALUES (?)', [name]);
  res.status(201).json({ id: result.insertId, name });
}));

app.put('/api/categories/:id', asyncRoute(async (req, res) => {
  const name = asTrimmedString(req.body.name);
  if (!name) return res.status(400).json({ message: 'Category name is required.' });
  const [result] = await pool.query('UPDATE categories SET category_name = ? WHERE id = ?', [name, Number(req.params.id)]);
  if (!result.affectedRows) return res.status(404).json({ message: 'Category not found.' });
  res.status(204).end();
}));

app.delete('/api/categories/:id', asyncRoute(async (req, res) => {
  const categoryId = Number(req.params.id);
  const [usage] = await pool.query('SELECT COUNT(*) AS count FROM product_categories WHERE category_id = ?', [categoryId]);
  if (usage[0].count) return res.status(409).json({ message: 'This category is in use. Remove it from brands before deleting it.' });
  const [result] = await pool.query('DELETE FROM categories WHERE id = ?', [categoryId]);
  if (!result.affectedRows) return res.status(404).json({ message: 'Category not found.' });
  res.status(204).end();
}));

app.patch('/api/models/:id', asyncRoute(async (req, res) => {
  const name = asTrimmedString(req.body.name);
  if (!name) return res.status(400).json({ message: 'Model name is required.' });
  const [result] = await pool.query('UPDATE models SET model_name = ? WHERE id = ?', [name, Number(req.params.id)]);
  if (!result.affectedRows) return res.status(404).json({ message: 'Model not found.' });
  res.status(204).end();
}));

app.delete('/api/models/:id', asyncRoute(async (req, res) => {
  const [result] = await pool.query('DELETE FROM models WHERE id = ?', [Number(req.params.id)]);
  if (!result.affectedRows) return res.status(404).json({ message: 'Model not found.' });
  res.status(204).end();
}));

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(error.status || 500).json({ message: error.status ? error.message : 'Unexpected server error.' });
});

app.listen(port, () => console.log(`Product Registry API listening on http://localhost:${port}`));
