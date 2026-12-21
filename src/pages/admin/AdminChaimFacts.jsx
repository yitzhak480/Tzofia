import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CHAIM_SEED_FACTS } from '../../components/chaim/chaimFacts';

const EMPTY_FORM = {
  key: '',
  titleHe: '',
  titleEn: '',
  textHe: '',
  textEn: '',
  relatedSlug: '',
  relatedType: 'person',
  relatedTerms: '',
  active: true,
};

const toFormState = (fact) => ({
  key: fact.key || '',
  titleHe: fact.title?.he || '',
  titleEn: fact.title?.en || '',
  textHe: fact.text?.he || '',
  textEn: fact.text?.en || '',
  relatedSlug: fact.relatedSlug || '',
  relatedType: fact.relatedType === 'category' ? 'category' : 'person',
  relatedTerms: Array.isArray(fact.relatedTerms) ? fact.relatedTerms.join(', ') : '',
  active: fact.active !== false,
});

const AdminChaimFacts = ({ adminApi }) => {
  const { call } = adminApi;
  const [facts, setFacts] = useState(null);
  const [people, setPeople] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  // null = list view; { mode: 'new' } or { mode: 'edit', fact }
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [linkQuery, setLinkQuery] = useState('');
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const formRef = useRef(null);

  const reload = useCallback(async () => {
    try {
      const [factList, peopleList, catList] = await Promise.all([
        call('/chaim-facts/admin/all'),
        call('/people/admin/all').catch(() => []),
        call('/categories').catch(() => []),
      ]);
      setFacts(Array.isArray(factList) ? factList : []);
      setPeople(Array.isArray(peopleList) ? peopleList : []);
      setCategories(Array.isArray(catList) ? catList : []);
      setLoadError('');
    } catch (err) {
      setLoadError(err.message);
    }
  }, [call]);

  useEffect(() => {
    reload();
  }, [reload]);

  useEffect(() => {
    if (editing) {
      formRef.current?.scrollIntoView({ block: 'start' });
    }
  }, [editing]);

  const entryLookup = useMemo(() => {
    const map = new Map();
    for (const p of people) {
      map.set(`person:${p.slug}`, { label: p.name?.he || p.slug, to: `/encyclopedia/person/${p.slug}` });
    }
    for (const c of categories) {
      map.set(`category:${c.slug}`, { label: c.name?.he || c.slug, to: `/encyclopedia/${c.slug}` });
    }
    return map;
  }, [people, categories]);

  const linkSuggestions = useMemo(() => {
    const q = linkQuery.trim().toLowerCase();
    if (!q) return [];
    const matches = [];
    for (const p of people) {
      const he = p.name?.he || '';
      const en = (p.name?.en || '').toLowerCase();
      if (he.includes(q) || en.includes(q) || p.slug.includes(q)) {
        matches.push({ type: 'person', slug: p.slug, label: he, sub: 'ערך דמות' });
      }
      if (matches.length >= 6) break;
    }
    for (const c of categories) {
      const he = c.name?.he || '';
      const en = (c.name?.en || '').toLowerCase();
      if (he.includes(q) || en.includes(q) || c.slug.includes(q)) {
        matches.push({ type: 'category', slug: c.slug, label: he, sub: 'קטגוריה' });
      }
      if (matches.length >= 10) break;
    }
    return matches;
  }, [linkQuery, people, categories]);

  const visibleFacts = useMemo(() => {
    const list = facts || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((f) =>
      (f.title?.he || '').toLowerCase().includes(q) ||
      (f.title?.en || '').toLowerCase().includes(q) ||
      (f.text?.he || '').toLowerCase().includes(q) ||
      (f.text?.en || '').toLowerCase().includes(q) ||
      (f.relatedSlug || '').toLowerCase().includes(q)
    );
  }, [facts, search]);

  const missingSeedCount = useMemo(() => {
    if (!facts) return 0;
    const keys = new Set(facts.map((f) => f.key).filter(Boolean));
    return CHAIM_SEED_FACTS.filter((s) => !keys.has(s.id)).length;
  }, [facts]);

  const openNew = () => {
    setForm(EMPTY_FORM);
    setLinkQuery('');
    setEditing({ mode: 'new' });
  };

  const openEdit = (fact) => {
    setForm(toFormState(fact));
    setLinkQuery('');
    setEditing({ mode: 'edit', fact });
  };

  const handleSeedDefaults = async () => {
    setSeeding(true);
    try {
      const res = await call('/chaim-facts/seed', {
        method: 'POST',
        body: { facts: CHAIM_SEED_FACTS },
      });
      setFacts(res.facts || []);
      toast.success(
        res.inserted > 0
          ? `נטענו ${res.inserted} עובדות ברירת מחדל למסד הנתונים`
          : 'כל עובדות ברירת המחדל כבר קיימות במסד הנתונים'
      );
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSeeding(false);
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!form.titleHe.trim() || !form.textHe.trim()) {
      toast.error('יש למלא כותרת וטקסט בעברית');
      return;
    }

    const body = {
      key: form.key.trim() || undefined,
      title: { he: form.titleHe.trim(), en: form.titleEn.trim() },
      text: { he: form.textHe.trim(), en: form.textEn.trim() },
      relatedSlug: form.relatedSlug.trim().toLowerCase(),
      relatedType: form.relatedType,
      relatedTerms: form.relatedTerms
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      active: form.active,
    };

    setSaving(true);
    try {
      if (editing.mode === 'edit') {
        await call(`/chaim-facts/${editing.fact._id}`, { method: 'PUT', body });
        toast.success('העובדה עודכנה בהצלחה');
      } else {
        await call('/chaim-facts', { method: 'POST', body });
        toast.success('העובדה נוספה בהצלחה');
      }
      await reload();
      setEditing(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (fact) => {
    if (!window.confirm(`למחוק את העובדה "${fact.title?.he}"?`)) return;
    setBusyId(fact._id);
    try {
      await call(`/chaim-facts/${fact._id}`, { method: 'DELETE' });
      toast.success('העובדה נמחקה');
      await reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  if (editing) {
    const selectedLink = form.relatedSlug
      ? entryLookup.get(`${form.relatedType}:${form.relatedSlug}`)
      : null;

    return (
      <div className="admin-card" ref={formRef}>
        <div className="admin-card-header">
          <h2>{editing.mode === 'edit' ? 'עריכת עובדה של חיים' : 'עובדה חדשה של חיים'}</h2>
          <button type="button" className="admin-btn" onClick={() => setEditing(null)}>
            חזרה לרשימה
          </button>
        </div>

        <form className="admin-form" onSubmit={handleSave}>
          <section className="admin-section">
            <h3>תוכן בעברית</h3>
            <label>
              כותרת (עברית) *
              <input
                type="text"
                required
                value={form.titleHe}
                onChange={(e) => setForm((f) => ({ ...f, titleHe: e.target.value }))}
                placeholder='לדוגמה: מאיפה הגיע השם "חיים"?'
              />
            </label>
            <label>
              טקסט העובדה (עברית) *
              <textarea
                rows={4}
                required
                value={form.textHe}
                onChange={(e) => setForm((f) => ({ ...f, textHe: e.target.value }))}
                placeholder="כתבו כאן את העובדה ההיסטורית הקצרה והמעניינת..."
              />
            </label>
          </section>

          <section className="admin-section">
            <h3>תוכן באנגלית (אופציונלי)</h3>
            <p className="admin-hint">אם יישאר ריק, האתר יציג את הגרסה העברית גם באנגלית.</p>
            <label>
              Title (English)
              <input
                type="text"
                dir="ltr"
                value={form.titleEn}
                onChange={(e) => setForm((f) => ({ ...f, titleEn: e.target.value }))}
                placeholder="English fact title..."
              />
            </label>
            <label>
              Fact Text (English)
              <textarea
                rows={4}
                dir="ltr"
                value={form.textEn}
                onChange={(e) => setForm((f) => ({ ...f, textEn: e.target.value }))}
                placeholder="English fact description..."
              />
            </label>
          </section>

          <section className="admin-section">
            <h3>קישור ללומדות האילן (אופציונלי)</h3>
            <p className="admin-hint">
              בחרו דמות או קטגוריה מהאנציקלופדיה כדי להציג בחלון העובדה כפתור &quot;קרא עוד בלומדות האילן&quot;.
            </p>

            <label>
              חיפוש מהיר של ערך או קטגוריה
              <input
                type="text"
                value={linkQuery}
                onChange={(e) => setLinkQuery(e.target.value)}
                placeholder="הקלידו שם דמות או קטגוריה..."
              />
            </label>

            {linkSuggestions.length > 0 && (
              <div className="admin-suggest">
                {linkSuggestions.map((item) => (
                  <button
                    key={`${item.type}:${item.slug}`}
                    type="button"
                    onClick={() => {
                      setForm((f) => ({
                        ...f,
                        relatedSlug: item.slug,
                        relatedType: item.type,
                      }));
                      setLinkQuery('');
                    }}
                  >
                    <strong>{item.label}</strong>
                    <span className="admin-muted"> ({item.sub} · {item.slug})</span>
                  </button>
                ))}
              </div>
            )}

            <div className="admin-filters" style={{ marginTop: '0.6rem' }}>
              <select
                value={form.relatedType}
                onChange={(e) => setForm((f) => ({ ...f, relatedType: e.target.value }))}
                aria-label="סוג קישור"
              >
                <option value="person">ערך דמות (/encyclopedia/person/...)</option>
                <option value="category">קטגוריה (/encyclopedia/...)</option>
              </select>

              <input
                type="text"
                dir="ltr"
                value={form.relatedSlug}
                onChange={(e) => setForm((f) => ({ ...f, relatedSlug: e.target.value }))}
                placeholder="slug (לדוגמה: rav-ashi)"
              />

              {form.relatedSlug && (
                <button
                  type="button"
                  className="admin-btn"
                  onClick={() => setForm((f) => ({ ...f, relatedSlug: '' }))}
                >
                  נקה קישור
                </button>
              )}
            </div>

            {selectedLink && (
              <p className="admin-hint">
                מקושר אל:{' '}
                <Link to={selectedLink.to} target="_blank" rel="noreferrer">
                  {selectedLink.label}
                </Link>
              </p>
            )}

            <label style={{ marginTop: '0.6rem' }}>
              מילות מפתח להתאמה אוטומטית (מופרדות בפסיק, אופציונלי)
              <input
                type="text"
                value={form.relatedTerms}
                onChange={(e) => setForm((f) => ({ ...f, relatedTerms: e.target.value }))}
                placeholder="לדוגמה: רב אשי, ישיבת סורא"
              />
            </label>
          </section>

          <label className="admin-publish-toggle">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
            />
            פעילה ומוצגת לגולשים באתר
          </label>

          <div className="admin-form-actions">
            <button type="submit" className="admin-submit-btn" disabled={saving}>
              {saving ? 'שומר...' : 'שמור עובדה'}
            </button>
            <button type="button" className="admin-btn" onClick={() => setEditing(null)}>
              ביטול
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2>עובדות של חיים ({facts ? facts.length : '...'})</h2>
        <div className="admin-row-actions">
          {missingSeedCount > 0 && (
            <button
              type="button"
              className="admin-btn"
              disabled={seeding}
              onClick={handleSeedDefaults}
            >
              {seeding ? 'טוען...' : `ייבוא ${missingSeedCount} עובדות ברירת מחדל`}
            </button>
          )}
          <button type="button" className="admin-add-btn" onClick={openNew}>
            + עובדה חדשה
          </button>
        </div>
      </div>

      <p className="admin-hint">
        ניהול העובדות המוצגות לגולשים בחלון &quot;הידעת?&quot; של חיים. אם מסד הנתונים ריק או לא זמין, האתר מציג אוטומטית את 15 עובדות ברירת המחדל.
      </p>

      {loadError && (
        <div className="admin-notice">
          <p className="admin-error" style={{ margin: 0 }}>
            לא ניתן לטעון עובדות מהשרת ({loadError}). ודאו שהנתיב <code>/api/chaim-facts</code> פעיל בשרת.
          </p>
        </div>
      )}

      {!loadError && facts && facts.length === 0 && (
        <div className="admin-notice">
          <p style={{ margin: '0 0 0.6rem' }}>
            עדיין אין עובדות שמורות במסד הנתונים (כרגע האתר מציג את 15 עובדות ברירת המחדל מהקוד).
          </p>
          <button
            type="button"
            className="admin-btn"
            disabled={seeding}
            onClick={handleSeedDefaults}
          >
            {seeding ? 'מייבא...' : 'טען את 15 עובדות הפתיחה לעריכה'}
          </button>
        </div>
      )}

      {facts && facts.length > 0 && (
        <>
          <div className="admin-filters">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="חיפוש עובדה לפי כותרת או תוכן..."
              aria-label="חיפוש עובדה"
            />
          </div>

          {visibleFacts.length === 0 ? (
            <p className="admin-muted">לא נמצאו עובדות תואמות לחיפוש.</p>
          ) : (
            <ul className="admin-tree">
              {visibleFacts.map((fact) => {
                const linked = fact.relatedSlug
                  ? entryLookup.get(`${fact.relatedType || 'person'}:${fact.relatedSlug}`)
                  : null;
                return (
                  <li key={fact._id} className="admin-tree-item">
                    <div className="admin-tree-text">
                      <strong>
                        {fact.title?.he}
                        {!fact.active && <span className="admin-badge admin-badge-draft">מושבתת</span>}
                      </strong>
                      {fact.title?.en && (
                        <div className="admin-muted" dir="ltr" style={{ textAlign: 'right' }}>
                          {fact.title.en}
                        </div>
                      )}
                      <div className="admin-muted" style={{ marginTop: '0.25rem' }}>
                        {fact.text?.he}
                      </div>
                      {(fact.relatedSlug || fact.relatedTerms?.length > 0) && (
                        <div className="admin-hint" style={{ marginTop: '0.25rem' }}>
                          {linked ? (
                            <>
                              קישור:{' '}
                              <Link to={linked.to} target="_blank" rel="noreferrer">
                                {linked.label}
                              </Link>
                            </>
                          ) : fact.relatedSlug ? (
                            `קישור: ${fact.relatedSlug}`
                          ) : (
                            `התאמה אוטומטית: ${fact.relatedTerms.join(' · ')}`
                          )}
                        </div>
                      )}
                    </div>

                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="admin-btn"
                        disabled={busyId === fact._id}
                        onClick={() => openEdit(fact)}
                      >
                        עריכה
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn-danger"
                        disabled={busyId === fact._id}
                        onClick={() => handleDelete(fact)}
                      >
                        מחיקה
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}

      {!facts && !loadError && <p className="loading-text">טוען...</p>}
    </div>
  );
};

export default AdminChaimFacts;
