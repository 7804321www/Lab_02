import * as Category from '../models/category.model.js';
import { notFound } from '../utils/errors.js';

// GET /api/categories?search=тех
export async function getAll(req, res) {
  const { search } = req.query;
  res.json(await Category.findAll(search ? { name: { contains: search, mode: 'insensitive' } } : {}));
}

export async function getOne(req, res) {
  const category = await Category.findById(req.params.id);
  if (!category) throw notFound('Категорію');
  res.json(category);
}

export async function create(req, res) {
  const { name, description } = req.body;
  res.status(201).json(await Category.create({ name: name.trim(), description }));
}

export async function update(req, res) {
  const { name, description } = req.body;
  const data = {};
  if (name !== undefined) data.name = name.trim();
  if (description !== undefined) data.description = description;
  res.json(await Category.update(req.params.id, data));
}

export async function remove(req, res) {
  await Category.remove(req.params.id);
  res.status(204).send();
}
