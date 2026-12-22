import React, { useContext, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import PageTitle from '../../components/PageTitle';
import CategoryCard from '../../components/encyclopedia/CategoryCard';
import PersonCard from '../../components/encyclopedia/PersonCard';
import Breadcrumbs from '../../components/encyclopedia/Breadcrumbs';
import LoadingState from '../../components/encyclopedia/LoadingState';
import { useChaim } from '../../components/chaim';
import { CartContext } from '../../context/context';
import { tr, useApi } from '../../api';

// /encyclopedia/kings — shows the subcategories of a category (as large cards)
// and/or the people in it (as person cards).
// Alphabetical order is done here, in the visitor's language.
const sortPeople = (people, category, lang) => {
  if (category?.sortMode !== 'alpha') return people;
  const collator = new Intl.Collator(lang === 'he' ? 'he' : 'en');
  return [...people].sort((a, b) => collator.compare(tr(a.name, lang), tr(b.name, lang)));
};

const EncyclopediaCategory = () => {
  const { slug } = useParams();
  const { lang } = useContext(CartContext);
  const { setChatEntityContext } = useChaim();
  const he = lang === 'he';
  const { data, loading, error } = useApi(`/categories/${encodeURIComponent(slug)}`);

  const name = data ? tr(data.category.name, lang) : '';
  const description = data ? tr(data.category.description, lang) : '';

  useEffect(() => {
    if (!data?.category) return undefined;
    setChatEntityContext({ type: 'category', slug, name });
    return () => setChatEntityContext(null);
  }, [data, slug, name, setChatEntityContext]);

  return (
    <div className="page-wrapper">
      <Helmet>
        <title>{`Tzofia | ${name || (he ? 'לומדות האילן' : 'Tree Learning Guides')}`}</title>
      </Helmet>

      <Header />

      <main className="home-main">
        {!data ? (
          <LoadingState loading={loading} error={error} />
        ) : (
          <>
            <section className="home-hero encyc-hero" data-chaim-target="encyc-cat-hero" style={{ paddingBottom: '2rem' }}>
              <PageTitle>{name}</PageTitle>
              <div data-chaim-target="encyc-breadcrumbs">
                <Breadcrumbs categories={data.ancestors} current={name} />
              </div>
              {description && <p>{description}</p>}
            </section>

            {data.children.length > 0 && (
              <section className="picture-cards" data-chaim-target="encyc-subcategories">
                {data.children.map((c) => <CategoryCard key={c._id} category={c} />)}
              </section>
            )}

            {data.people.length > 0 && (
              <div className="gallery-grid encyc-bottom-space" data-chaim-target="encyc-people-grid">
                {sortPeople(data.people, data.category, lang).map((p) => <PersonCard key={p._id} person={p} category={data.category} />)}
              </div>
            )}

            {data.children.length === 0 && data.people.length === 0 && (
              <div className="encyc-status">
                <p>{he ? 'עדיין אין תוכן בקטגוריה זו.' : 'Nothing here yet.'}</p>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default EncyclopediaCategory;
