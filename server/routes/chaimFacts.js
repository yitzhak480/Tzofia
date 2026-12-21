const express = require('express');
const mongoose = require('mongoose');
const ChaimFact = require('../models/ChaimFact');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();
const SORT = { order: 1, createdAt: 1 };

const normalizeKey = (raw) =>
  String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');

const buildPayload = (body = {}) => {
  const titleHe = String(body.title?.he || '').trim();
  const titleEn = String(body.title?.en || '').trim();
  const textHe = String(body.text?.he || '').trim();
  const textEn = String(body.text?.en || '').trim();

  const relatedTerms = Array.isArray(body.relatedTerms)
    ? body.relatedTerms.map((t) => String(t).trim()).filter(Boolean)
    : typeof body.relatedTerms === 'string'
      ? body.relatedTerms.split(/[,\n/]+/).map((t) => t.trim()).filter(Boolean)
      : [];

  const payload = {
    title: { he: titleHe, en: titleEn },
    text: { he: textHe, en: textEn },
    relatedSlug: String(body.relatedSlug || '').trim().toLowerCase(),
    relatedType: body.relatedType === 'category' ? 'category' : 'person',
    relatedTerms,
    active: body.active !== undefined ? Boolean(body.active) : true,
  };

  if (body.order !== undefined && Number.isFinite(Number(body.order))) {
    payload.order = Number(body.order);
  }

  const key = normalizeKey(body.key || body.id);
  if (key) {
    payload.key = key;
  }

  return payload;
};

// GET /api/chaim-facts -> public list of active facts
router.get('/', async (req, res) => {
  const facts = await ChaimFact.find({ active: true }).sort(SORT).lean();
  res.json(facts);
});

// GET /api/chaim-facts/admin/all -> all facts (including inactive drafts) for Admin Panel
router.get('/admin/all', requireAdmin, async (req, res) => {
  const facts = await ChaimFact.find().sort(SORT).lean();
  res.json(facts);
});

// POST /api/chaim-facts/seed -> idempotently import default seed facts into MongoDB
router.post('/seed', requireAdmin, async (req, res) => {
  const incoming = Array.isArray(req.body?.facts) ? req.body.facts : [];
  if (incoming.length === 0) {
    return res.status(400).json({ message: 'No facts provided to seed' });
  }

  const existing = await ChaimFact.find().select('key').lean();
  const existingKeys = new Set(existing.map((f) => f.key).filter(Boolean));
  let orderBase = existing.length;

  const toInsert = [];
  for (const item of incoming) {
    const payload = buildPayload(item);
    if (!payload.title.he || !payload.text.he) continue;
    if (payload.key && existingKeys.has(payload.key)) continue;
    if (payload.key) existingKeys.add(payload.key);
    payload.order = orderBase++;
    toInsert.push(payload);
  }

  if (toInsert.length > 0) {
    await ChaimFact.insertMany(toInsert);
  }

  const allFacts = await ChaimFact.find().sort(SORT).lean();
  res.status(201).json({ inserted: toInsert.length, facts: allFacts });
});

// POST /api/chaim-facts -> create a new fact
router.post('/', requireAdmin, async (req, res) => {
  const payload = buildPayload(req.body);
  if (!payload.title.he) {
    return res.status(400).json({ message: 'Hebrew title is required' });
  }
  if (!payload.text.he) {
    return res.status(400).json({ message: 'Hebrew fact text is required' });
  }
  if (payload.order === undefined) {
    payload.order = await ChaimFact.countDocuments();
  }
  if (!payload.key) {
    payload.key = `fact-${Date.now().toString(36)}`;
  }

  const created = await ChaimFact.create(payload);
  res.status(201).json(created.toObject());
});

// PUT /api/chaim-facts/:id -> update an existing fact
router.put('/:id', requireAdmin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Fact not found' });
  }

  const payload = buildPayload(req.body);
  if (!payload.title.he) {
    return res.status(400).json({ message: 'Hebrew title is required' });
  }
  if (!payload.text.he) {
    return res.status(400).json({ message: 'Hebrew fact text is required' });
  }

  const updated = await ChaimFact.findByIdAndUpdate(
    req.params.id,
    payload,
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    return res.status(404).json({ message: 'Fact not found' });
  }
  res.json(updated);
});

// DELETE /api/chaim-facts/:id -> delete a fact
router.delete('/:id', requireAdmin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Fact not found' });
  }

  const deleted = await ChaimFact.findByIdAndDelete(req.params.id).lean();
  if (!deleted) {
    return res.status(404).json({ message: 'Fact not found' });
  }
  res.json({ deleted: true, id: req.params.id });
});

module.exports = router;
