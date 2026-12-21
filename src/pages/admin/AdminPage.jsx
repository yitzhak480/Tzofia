import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import PageTitle from '../../components/PageTitle';
import AdminLogin from './AdminLogin';
import AdminCategories from './AdminCategories';
import AdminChecklist from './AdminChecklist';
import AdminAmoraimTable from './AdminAmoraimTable';
import AdminPeople from './AdminPeople';
import AdminChaimFacts from './AdminChaimFacts';
import { loadToken, makeAdminApi, saveToken } from './adminApi';

const TABS = [
  { id: 'people', label: 'ערכים' },
  { id: 'categories', label: 'קטגוריות' },
  { id: 'checklist', label: 'רשימת האילן' },
  { id: 'amoraim', label: 'טבלת האמוראים' },
  { id: 'chaim-facts', label: 'עובדות של חיים' },
];

// /admin — manage the encyclopedia. Shows the login until the admin signs in.
const AdminPage = () => {
  const [token, setToken] = useState(loadToken);
  const [tab, setTab] = useState('people');

  const logout = useCallback((expired = false) => {
    saveToken(null);
    setToken(null);
    if (expired) toast.error('פג תוקף ההתחברות, יש להתחבר מחדש');
  }, []);

  const adminApi = useMemo(() => makeAdminApi(token, () => logout(true)), [token, logout]);

  // On opening the page, make sure a saved login is still valid.
  useEffect(() => {
    if (token) adminApi.call('/auth/check').catch(() => {});
  }, [token, adminApi]);

  const handleLogin = (newToken) => {
    saveToken(newToken);
    setToken(newToken);
  };

  return (
    <div className="page-wrapper" dir="rtl">
      <Helmet>
        <title>Tzofia Art | ניהול</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <Header />

      <main className="admin-container admin-wide">
        <PageTitle className="admin-main-title">ניהול לומדות האילן</PageTitle>

        {!token ? (
          <AdminLogin onLogin={handleLogin} />
        ) : (
          <>
            <div className="admin-topbar">
              <div className="admin-tabs" role="tablist">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    role="tab"
                    aria-selected={tab === t.id}
                    className={`filter-btn ${tab === t.id ? 'active' : ''}`}
                    onClick={() => setTab(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <button className="admin-btn" onClick={() => logout()}>יציאה</button>
            </div>

            {tab === 'categories' && <AdminCategories adminApi={adminApi} />}
            {tab === 'people' && <AdminPeople adminApi={adminApi} />}
            {tab === 'checklist' && <AdminChecklist adminApi={adminApi} />}
            {tab === 'amoraim' && <AdminAmoraimTable adminApi={adminApi} />}
            {tab === 'chaim-facts' && <AdminChaimFacts adminApi={adminApi} />}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default AdminPage;
