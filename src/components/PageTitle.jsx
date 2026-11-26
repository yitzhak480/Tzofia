import React from 'react';

const isStandalonePunctuation = (token) => /^[–—|:•·-]+$/.test(token);

// מחבר את שתי המילים האחרונות ברווח בלתי-שביר כדי שלא תישאר מילה אחת בודדה בשורה האחרונה
const keepLastTwoTogether = (tokens) => {
  if (tokens.length < 2) return tokens.join(' ');
  const last = tokens[tokens.length - 1];
  const prev = tokens[tokens.length - 2];
  if (isStandalonePunctuation(last) || isStandalonePunctuation(prev)) {
    return tokens.join(' ');
  }
  return `${tokens.slice(0, -2).join(' ')}${tokens.length > 2 ? ' ' : ''}${prev}\u00A0${last}`;
};

// מחלק כותרת של יותר מ-6 מילים לשתי שורות מאוזנות, עם מינימום 2 מילים בשורה השנייה
const splitPageTitle = (text) => {
  if (typeof text !== 'string') return { isSplit: false, text };

  const trimmed = text.trim();
  if (!trimmed) return { isSplit: false, text: trimmed };

  const tokens = trimmed.split(/\s+/);
  const wordCount = tokens.filter((t) => !isStandalonePunctuation(t)).length;

  if (wordCount <= 6) {
    return {
      isSplit: false,
      text: wordCount >= 4 ? keepLastTwoTogether(tokens) : trimmed,
    };
  }

  let bestIndex = -1;
  let bestScore = Infinity;

  for (let i = 1; i < tokens.length; i++) {
    if (isStandalonePunctuation(tokens[i])) continue;

    const firstTokens = tokens.slice(0, i);
    const secondTokens = tokens.slice(i);

    const firstWords = firstTokens.filter((t) => !isStandalonePunctuation(t)).length;
    const secondWords = secondTokens.filter((t) => !isStandalonePunctuation(t)).length;

    // לפחות 2 מילים בשורה השנייה (וגם לפחות 2 בראשונה לאיזון)
    if (firstWords < 2 || secondWords < 2) continue;

    const line1 = firstTokens.join(' ');
    const line2 = secondTokens.join(' ');
    let score = Math.abs(line1.length - line2.length);

    // עדיפות קלה לשבירה טבעית אחרי מקף מפריד או נקודתיים
    const lastOfFirst = firstTokens[firstTokens.length - 1];
    if (isStandalonePunctuation(lastOfFirst) || /[:–—-]$/.test(lastOfFirst)) {
      score -= 8;
    }

    if (score < bestScore) {
      bestScore = score;
      bestIndex = i;
    }
  }

  if (bestIndex === -1) {
    return { isSplit: false, text: keepLastTwoTogether(tokens) };
  }

  return {
    isSplit: true,
    line1: tokens.slice(0, bestIndex).join(' '),
    line2: keepLastTwoTogether(tokens.slice(bestIndex)),
  };
};

const PageTitle = ({ children, className = '', ...rest }) => {
  const result = splitPageTitle(children);

  if (!result.isSplit) {
    return (
      <h1 className={className || undefined} {...rest}>
        {result.text}
      </h1>
    );
  }

  const combinedClass = className ? `${className} is-split-title` : 'is-split-title';

  return (
    <h1 className={combinedClass} {...rest}>
      <span className="page-title-line">{result.line1}</span>
      {' '}
      <span className="page-title-line">{result.line2}</span>
    </h1>
  );
};

export default PageTitle;
