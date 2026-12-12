import * as Tag from '../models/tag.model.js';
import { notFound } from '../utils/errors.js';

// GET /api/tags?search=node
export async function getAll(req, res) {
  const { search } = req.query;
  res.json(await Tag.findAll(search ? { name: { contains: search, mode: 'insensitive' } } : {}));
}

export async function getOne(req, res) {
  const tag = await Tag.findById(req.params.id);
  if (!tag) throw notFound('Тег');
  res.json(tag);
}

export async function create(req, res) {
  res.status(201).json(await Tag.create({ name: req.body.name.trim() }));
}

export async function update(req, res) {
  res.json(await Tag.update(req.params.id, { name: req.body.name.trim() }));
}

export async function remove(req, res) {
  await Tag.remove(req.params.id);
  res.status(204).send();
}
