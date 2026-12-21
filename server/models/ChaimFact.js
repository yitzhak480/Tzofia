// A "Did You Know?" historical fact presented by Chaim (חיים).
const mongoose = require('mongoose');
const { localized } = require('./shared');

const chaimFactSchema = new mongoose.Schema(
  {
    // Stable identifier (matches seed IDs like "chaim-name" or auto-generated slug)
    key: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
    },
    title: { type: localized(true), required: true },
    text: { type: localized(true), required: true },
    // Optional direct link to a Study Guide ("לומדות האילן") person or category
    relatedSlug: { type: String, trim: true, lowercase: true, default: '' },
    relatedType: { type: String, enum: ['person', 'category'], default: 'person' },
    // Optional fallback Hebrew/English terms for auto-matching Study Guide entries
    relatedTerms: { type: [String], default: [] },
    active: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ChaimFact', chaimFactSchema);
