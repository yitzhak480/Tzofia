/**
 * Per-route bilingual spotlight tour configuration for Chaim (חיים).
 *
 * Pose rules:
 * - wave: opening welcome step only
 * - pointing: buttons, header tools, links, or interactive controls
 * - scroll: charts, galleries, timelines, biographies, or research background
 * - thinking: search bars, filters, or advanced controls
 * - didYouKnow: tips and handy shortcuts
 * - excited: final completion step
 *
 * Selective props (never overused; `exclamation` used for unread fact badge):
 * - magnifier: zooming into charts or exploring fine details
 * - question: gently floating near Chaim on `thinking` steps
 * - lightbulb: gently floating near Chaim on `didYouKnow` tip steps
 */

export const CHAIM_EASEL_PROPS = new Set(['chartTorah', 'chartTalmud']);

export const tourStepsByRoute = {
  home: [
    {
      id: 'home-welcome',
      target: 'home-hero',
      pose: 'wave',
      title: {
        he: 'ברוכים הבאים לצופיה!',
        en: 'Welcome to Tzofia!',
      },
      description: {
        he: 'שלום! אני חיים, ואלווה אתכם בסיור קצר כאן בדף הבית כדי שתמצאו מהר את כל מה שמחכה לכם באתר.',
        en: "Hi! I'm Chaim. Let me give you a quick tour of the home page so you can jump right into everything here.",
      },
    },
    {
      id: 'home-trees',
      target: 'home-card-trees',
      pose: 'scroll',
      title: {
        he: 'אילנות היוחסין שלנו',
        en: 'Our Family Trees',
      },
      description: {
        he: 'מכאן נכנסים לשני הפוסטרים הגדולים שלנו: מתקופת התנ״ך והתנאים ועד האמוראים והגאונים — 4,800 שנות היסטוריה על פני שתי מפות.',
        en: 'Head here to explore our two detailed wall charts: from the Biblical era and the Tannaim through the Amoraim and Geonim — 4,800 years of Jewish history across two maps.',
      },
    },
    {
      id: 'home-encyclopedia',
      target: 'home-card-encyclopedia',
      pose: 'pointing',
      prop: 'magnifier',
      title: {
        he: 'לומדות האילן',
        en: 'Tree Learning Guides',
      },
      description: {
        he: 'רוצים להכיר את הדמויות שמאחורי השמות? בלומדות מחכים לכם ערכים מפורטים, קשרי משפחה וחיפוש מהיר.',
        en: 'Want to meet the people behind the names? Open the learning guides for biographies, family ties, and quick search.',
      },
    },
    {
      id: 'home-about',
      target: 'home-card-about',
      pose: 'scroll',
      title: {
        he: 'הסיפור שמאחורי היצירה',
        en: 'Our Story & Research',
      },
      description: {
        he: 'כאן תגלו איך נולדו האילנות, מי הצוות שמאחורי המחקר והעיצוב, וגם מכתבי הברכה וההמלצה מרבנים.',
        en: 'Read how the family trees came to life, meet the team behind the research, and browse rabbinical recommendations.',
      },
    },
    {
      id: 'home-theme-tip',
      target: 'header-theme',
      pose: 'didYouKnow',
      prop: 'lightbulb',
      title: {
        he: 'טיפ לקריאה נוחה בלילה',
        en: 'Tip for Night Reading',
      },
      description: {
        he: 'מעדיפים אווירה של מגילה לאור נרות? לחיצה אחת כאן מחליפה בין מצב בהיר למצב כהה ושומרת את הבחירה שלכם.',
        en: 'Prefer a warm candlelit scroll look? One click switches between light and dark mode and remembers your choice.',
      },
    },
    {
      id: 'home-header-tools',
      target: 'header-tools',
      pose: 'pointing',
      title: {
        he: 'כל הכלים תמיד בהישג יד',
        en: 'Quick Tools Always Handy',
      },
      description: {
        he: 'מכאן מחליפים שפה (עברית/אנגלית), עוברים לסל הקניות, וקוראים לי שוב בכל דף שתרצו.',
        en: 'Use these buttons anytime to switch language (Hebrew/English), check your cart, or call me back on any page.',
      },
    },
    {
      id: 'home-done',
      target: null,
      pose: 'excited',
      title: {
        he: 'צאו לדרך!',
        en: 'Ready to Explore!',
      },
      description: {
        he: 'זהו, אתם מוכנים! לחצו על כל כרטיסייה כדי להתחיל לחקור — ואני תמיד מחכה לכם למעלה. ואם יעלו לכם שאלות על האילנות, הדמויות או ההיסטוריה — אפשר תמיד לשאול אותי בצ׳אט.',
        en: "You're all set! Pick any card to start exploring — and I'll be waiting up top whenever you need a guide. And if any questions come up about the charts, figures, or history, you can always ask me in the chat.",
      },
    },
  ],

  tree: [
    {
      id: 'tree-welcome',
      target: 'tree-hero',
      pose: 'wave',
      title: {
        he: 'אילנות היוחסין של צופיה',
        en: 'Tzofia Family Trees',
      },
      description: {
        he: 'כאן תוכלו לבחור באיזה כרך תרצו להעמיק. שני הכרכים יחד פורסים 4,800 שנות היסטוריה יהודית — מאדם הראשון ועד תקופת הגאונים — על פני שתי מפות.',
        en: 'Choose which volume you want to explore first. Together, these two charts span 4,800 years of Jewish history — from Adam through the Geonim.',
      },
    },
    {
      id: 'tree-vol1',
      target: 'tree-card-torah',
      pose: 'scroll',
      title: {
        he: 'חלק ראשון: מאדם ועד התנאים',
        en: 'Volume 1: From Adam to the Tannaim',
      },
      description: {
        he: 'מעל 500 דמויות — מאדם וחווה, דרך האבות, המלכים והנביאים, ועד חתימת המשנה עם שני צירי זמן משולבים.',
        en: 'Over 500 figures — from Adam and Eve through the Patriarchs, Kings, and Prophets, all the way to R. Yehuda HaNasi.',
      },
    },
    {
      id: 'tree-vol2',
      target: 'tree-card-talmud',
      pose: 'scroll',
      title: {
        he: 'חלק שני: מאמוראים ועד גאונים',
        en: 'Volume 2: Amoraim to Geonim',
      },
      description: {
        he: 'מעל 600 חכמים ומנהיגים — חכמי הגמרא בבבל ובארץ ישראל, הסבוראים, הגאונים ואפילו מלכי הכוזרים.',
        en: 'Over 600 sages and leaders — covering the Talmudic Amoraim in Babylonia and Israel, the Savoraim, and the Geonim.',
      },
    },
    {
      id: 'tree-home-nav',
      target: 'header-home',
      pose: 'pointing',
      title: {
        he: 'ניווט מהיר חזרה',
        en: 'Quick Return Home',
      },
      description: {
        he: 'לחיצה על כפתור הבית תחזיר אתכם מיד לדף הראשי, ולידו תוכלו להחליף שפה או לפתוח את הסל.',
        en: 'Click Home anytime to jump back to the main page, or use the buttons beside it for language, theme, and cart.',
      },
    },
    {
      id: 'tree-done',
      target: null,
      pose: 'excited',
      title: {
        he: 'איזה אילן נפתח קודם?',
        en: 'Which Volume First?',
      },
      description: {
        he: 'לחצו על אחד הכרכים כדי לראות תקריבים מוגדלים, מקורות והזמנה. אני אצטרף אליכם גם שם! ואם יעלו לכם שאלות על האילנות, הדמויות או ההיסטוריה — אפשר תמיד לשאול אותי בצ׳אט.',
        en: "Click either volume to inspect close-up zooms, sources, and print details. I'll meet you there too! And if any questions come up about the charts, figures, or history, you can always ask me in the chat.",
      },
    },
  ],

  biblical: [
    {
      id: 'biblical-welcome',
      target: 'product-header',
      pose: 'wave',
      title: {
        he: 'כרך א׳: מאדם הראשון עד התנאים',
        en: 'Volume 1: Adam to the Tannaim',
      },
      description: {
        he: 'בואו נכיר מקרוב את אילן היוחסין הראשון שלנו — מהתצוגה המוגדלת ועד פרטי ההדפסה וההזמנה.',
        en: "Let's take a quick look around our first family tree — from close-up previews to print specs and ordering.",
      },
    },
    {
      id: 'biblical-poster',
      target: 'product-main-poster',
      pose: 'scroll',
      title: {
        he: 'מבט על האילן המלא',
        en: 'The Full Biblical Chart',
      },
      description: {
        he: 'זהו הפוסטר המלא במבט-על, שמחבר ברצף אחד את תקופת התנ״ך, בית ראשון, בית שני ודורות התנאים.',
        en: 'Here is the complete overview poster connecting the Biblical era, First & Second Temples, and the Tannaim in one flow.',
      },
    },
    {
      id: 'biblical-zoom-tip',
      target: 'product-thumbs',
      pose: 'didYouKnow',
      prop: 'magnifier',
      title: {
        he: 'טיפ: לחצו לזום מקרוב!',
        en: 'Tip: Click Any Image to Zoom!',
      },
      description: {
        he: 'לחיצה על התמונה הראשית או על כל אחד מהתקריבים תפתח מסך מלא. אפשר גם לדפדף בעזרת מקשי החצים במקלדת.',
        en: 'Click the main poster or any thumbnail to open a full-screen lightbox. You can even flip through shots with arrow keys.',
      },
    },
    {
      id: 'biblical-info',
      target: 'product-info',
      pose: 'scroll',
      title: {
        he: 'מקורות ומידות ההדפסה',
        en: 'Sources & Print Details',
      },
      description: {
        he: 'כאן תמצאו את תיאור התקופות, המקורות ההיסטוריים, סוג הנייר האיכותי ומידות הפוסטר המדויקות.',
        en: 'Read the historical overview, classical sources used in our research, paper quality, and exact poster dimensions.',
      },
    },
    {
      id: 'biblical-purchase',
      target: 'product-purchase',
      pose: 'pointing',
      title: {
        he: 'בחירת כמות והוספה לסל',
        en: 'Choose Quantity & Add to Cart',
      },
      description: {
        he: 'בחרו כמה עותקים תרצו (המחיר מתעדכן אוטומטית) ולחצו להוספה לסל הקניות.',
        en: 'Adjust your quantity — the total updates automatically — then add the chart straight to your cart.',
      },
    },
    {
      id: 'biblical-done',
      target: null,
      pose: 'excited',
      title: {
        he: 'מוכנים להתרשם מקרוב!',
        en: 'Enjoy Exploring the Chart!',
      },
      description: {
        he: 'לחצו על התקריבים כדי לראות את רמת הפירוט, וזכרו שאפשר לעבור גם לכרך ב׳ מתפריט האילנות. ואם יעלו לכם שאלות על האילנות, הדמויות או ההיסטוריה — אפשר תמיד לשאול אותי בצ׳אט.',
        en: 'Click the thumbnails to see the fine detail, and feel free to check out Volume 2 from the Family Trees page too. And if any questions come up about the charts, figures, or history, you can always ask me in the chat.',
      },
    },
  ],

  gmara: [
    {
      id: 'gmara-welcome',
      target: 'product-header',
      pose: 'wave',
      title: {
        he: 'כרך ב׳: מאמוראים עד הגאונים',
        en: 'Volume 2: Amoraim to Geonim',
      },
      description: {
        he: 'ברוכים הבאים להמשך הישיר של האילן הראשון! הנה סיור קצר בכל מה שמופיע כאן בדף.',
        en: "Welcome to the direct sequel to Volume 1! Here's a quick look at everything on this page.",
      },
    },
    {
      id: 'gmara-poster',
      target: 'product-main-poster',
      pose: 'scroll',
      title: {
        he: 'מפת חכמי התלמוד והגאונים',
        en: 'The Talmudic & Geonic Chart',
      },
      description: {
        he: 'מעל 600 דמויות — מרב ושמואל דרך ישיבות בבל וארץ ישראל, הסבוראים, הגאונים ועד תום התקופה.',
        en: 'Over 600 figures — mapping the academies of Babylonia and Israel, the Amoraim, Savoraim, and Geonim.',
      },
    },
    {
      id: 'gmara-zoom-tip',
      target: 'product-thumbs',
      pose: 'didYouKnow',
      prop: 'magnifier',
      title: {
        he: 'טיפ: תקריבים במסך מלא',
        en: 'Tip: Inspect Close-Ups Full-Screen',
      },
      description: {
        he: 'לחצו על כל תמונה כאן כדי להגדיל ולראות מקרוב את הקווים, הצבעים והחיבורים בין הדורות.',
        en: 'Click any preview image to zoom in full-screen and inspect the lines, color coding, and generational links.',
      },
    },
    {
      id: 'gmara-info',
      target: 'product-info',
      pose: 'scroll',
      title: {
        he: 'פירוט המחקר והאיכות',
        en: 'Research & Print Specs',
      },
      description: {
        he: 'כאן מפורטים המקורות מהתלמוד ומספרי היוחסין, לצד פרטי ההדפסה והגודל של הפוסטר.',
        en: 'Review the Talmudic and historical sources behind the chart along with the print material and poster size.',
      },
    },
    {
      id: 'gmara-purchase',
      target: 'product-purchase',
      pose: 'pointing',
      title: {
        he: 'הזמנה והוספה לסל',
        en: 'Order & Add to Cart',
      },
      description: {
        he: 'קבעו את מספר העותקים ולחצו על הכפתור להוספה לסל — אפשר כמובן לשלב עם כרך א׳ בהזמנה אחת.',
        en: 'Pick how many copies you want and add to your cart — you can combine both volumes in a single order.',
      },
    },
    {
      id: 'gmara-done',
      target: null,
      pose: 'excited',
      title: {
        he: 'צפייה מהנה!',
        en: 'Enjoy Exploring!',
      },
      description: {
        he: 'נסו לפתוח את התקריבים ולהציץ בדורות האמוראים והגאונים — אני תמיד כאן למעלה אם תצטרכו עזרה. ואם יעלו לכם שאלות על האילנות, הדמויות או ההיסטוריה — אפשר תמיד לשאול אותי בצ׳אט.',
        en: "Click a close-up to inspect the Talmudic generations — I'm right up in the header whenever you need me. And if any questions come up about the charts, figures, or history, you can always ask me in the chat.",
      },
    },
  ],

  encyclopedia: [
    {
      id: 'encyc-welcome',
      target: 'encyc-hero',
      pose: 'wave',
      title: {
        he: 'ברוכים הבאים ללומדות האילן!',
        en: 'Welcome to Tree Learning Guides!',
      },
      description: {
        he: 'כאן הופך כל שם באילנות שלנו לסיפור חי: ביוגרפיות, קשרי משפחה, רבותיהם ותלמידיהם ומיקום מדויק על המפות.',
        en: 'Here the names from our two charts come alive with biographies, family trees, teachers and students, and exact chart locations.',
      },
    },
    {
      id: 'encyc-search',
      target: 'encyc-search',
      pose: 'thinking',
      prop: 'question',
      title: {
        he: 'חיפוש מהיר לפי שם',
        en: 'Instant Figure Search',
      },
      description: {
        he: 'מחפשים דמות מסוימת? הקלידו כאן שם בעברית או באנגלית והתוצאות יופיעו מיד בזמן ההקלדה.',
        en: 'Looking for someone specific? Type a Hebrew or English name here and matching figures appear as you type.',
      },
    },
    {
      id: 'encyc-categories',
      target: 'encyc-categories',
      pose: 'scroll',
      prop: 'magnifier',
      title: {
        he: 'עיון לפי קבוצות ותקופות',
        en: 'Browse by Era & Group',
      },
      description: {
        he: 'מעדיפים לטייל בהיסטוריה? בחרו קבוצה כמו מלכים, נביאים או חכמים והתקדמו בין הדורות.',
        en: 'Prefer to wander through history? Pick a group like Kings, Prophets, or Sages to browse generation by generation.',
      },
    },
    {
      id: 'encyc-results',
      target: 'encyc-results',
      pose: 'scroll',
      prop: 'magnifier',
      title: {
        he: 'תוצאות החיפוש שלך',
        en: 'Your Search Results',
      },
      description: {
        he: 'לחצו על כל כרטיס דמות כדי לפתוח את הערך המלא, קשרי המשפחה והמיקום באילנות שלנו.',
        en: 'Click any figure card to open their full biography, family links, and spot on our charts.',
      },
    },
    {
      id: 'encyc-theme-tip',
      target: 'header-theme',
      pose: 'didYouKnow',
      prop: 'lightbulb',
      title: {
        he: 'טיפ לקריאת ערכים ארוכים',
        en: 'Tip for Long Reading Sessions',
      },
      description: {
        he: 'קוראים בערב? עברו למצב הכהה (מגילה לאור נרות) לקריאה רגועה ונעימה לעיניים.',
        en: 'Reading in the evening? Switch to dark mode for a warm candlelit parchment look that is easy on the eyes.',
      },
    },
    {
      id: 'encyc-done',
      target: null,
      pose: 'excited',
      title: {
        he: 'לימוד מהנה!',
        en: 'Happy Exploring!',
      },
      description: {
        he: 'חפשו דמות או היכנסו לאחת הקבוצות — כשתפתחו דף דמות, אוכל להראות לכם גם את המפה המשפחתית שבתוכו. ואם יעלו לכם שאלות על האילנות, הדמויות או ההיסטוריה — אפשר תמיד לשאול אותי בצ׳אט.',
        en: 'Search a name or pick a category — once you open a figure page, I can tour its family tree and chart viewer too! And if any questions come up about the charts, figures, or history, you can always ask me in the chat.',
      },
    },
  ],

  encyclopediaCategory: [
    {
      id: 'cat-welcome',
      target: 'encyc-cat-hero',
      pose: 'wave',
      title: {
        he: 'קבוצת דמויות בלומדות האילן',
        en: 'Category Overview',
      },
      description: {
        he: 'הגעתם לקבוצה ממוקדת מתוך האילנות שלנו. בואו נראה איך לנווט כאן בקלות בין תת-קבוצות ודמויות.',
        en: "You're inside a focused group from our charts. Let's see how to browse its sub-groups and figures.",
      },
    },
    {
      id: 'cat-breadcrumbs',
      target: 'encyc-breadcrumbs',
      pose: 'pointing',
      title: {
        he: 'שביל הניווט (פירורי לחם)',
        en: 'Breadcrumb Trail',
      },
      description: {
        he: 'רוצים לחזור שלב אחד אחורה או לראשי הלומדות? כל תחנה בשביל כאן היא קישור מהיר.',
        en: 'Want to step back a level or return to the main index? Every label in this breadcrumb trail is clickable.',
      },
    },
    {
      id: 'cat-subcategories',
      target: 'encyc-subcategories',
      pose: 'thinking',
      prop: 'question',
      title: {
        he: 'תת-קבוצות למיקוד',
        en: 'Sub-Groups to Narrow Down',
      },
      description: {
        he: 'הקבוצה הזו מחולקת לתת-קבוצות כדי שיהיה קל למצוא בדיוק את הדור או השושלת שאתם מחפשים.',
        en: 'This category is split into sub-groups so you can zero in on the exact dynasty or generation you want.',
      },
    },
    {
      id: 'cat-people',
      target: 'encyc-people-grid',
      pose: 'scroll',
      prop: 'magnifier',
      title: {
        he: 'כרטיסי הדמויות',
        en: 'Historical Figure Cards',
      },
      description: {
        he: 'לחצו על כל דמות כדי לקרוא את סיפורה המלא, לראות איפה היא מופיעה על האילן ולטייל בין קרובי המשפחה שלה.',
        en: 'Click any figure to read their full article, see their exact spot on our poster, and follow their family links.',
      },
    },
    {
      id: 'cat-done',
      target: null,
      pose: 'excited',
      title: {
        he: 'בחרו דמות והמשיכו!',
        en: 'Pick a Figure to Dive In!',
      },
      description: {
        he: 'מוכנים להעמיק? פתחו כל כרטיס שמסקרן אתכם — ואני תמיד זמין למעלה. ואם יעלו לכם שאלות על האילנות, הדמויות או ההיסטוריה — אפשר תמיד לשאול אותי בצ׳אט.',
        en: "Open any card that sparks your curiosity — I'm always right up in the header if you need another tour. And if any questions come up about the charts, figures, or history, you can always ask me in the chat.",
      },
    },
  ],

  encyclopediaPerson: [
    {
      id: 'person-welcome',
      target: 'person-hero',
      pose: 'wave',
      title: {
        he: 'דף דמות מפורט',
        en: 'Detailed Figure Page',
      },
      description: {
        he: 'ברוכים הבאים לערך המלא! כאן תמצאו סיפור חיים, מקורות, מיקום על האילן וקשרים היסטוריים.',
        en: 'Welcome to this figure page! Here you can read their story, check sources, spot them on our chart, and trace links.',
      },
      place: {
        title: {
          he: 'ערך מפורט בלומדות האילן',
          en: 'Detailed Study Entry',
        },
        description: {
          he: 'ברוכים הבאים לערך המלא! כאן תמצאו הסבר מפורט, מקורות, מיקום על האילן וקשרים היסטוריים.',
          en: 'Welcome to this entry! Here you can read the full overview, check sources, spot it on our chart, and explore links.',
        },
      },
    },
    {
      id: 'person-infobox',
      target: 'person-infobox',
      pose: 'pointing',
      title: {
        he: 'כרטיס מידע ומקורות במבט אחד',
        en: 'Quick Facts & Sources',
      },
      description: {
        he: 'תפקידים, תקופת חיים, מי קדם ומי המשיך אחריו, ורשימת המקורות — הכל מרוכז כאן בצורה מסודרת.',
        en: 'Roles, lifetime, predecessors, successors, and classical sources — all neatly summarized in one box.',
      },
      female: {
        description: {
          he: 'תפקידים, תקופת חיים, מי קדם ומי המשיך אחריה, ורשימת המקורות — הכל מרוכז כאן בצורה מסודרת.',
          en: 'Roles, lifetime, predecessors, successors, and classical sources — all neatly summarized in one box.',
        },
      },
      place: {
        description: {
          he: 'סוג הערך, תקופה, פרטים מרכזיים ורשימת המקורות — הכל מרוכז כאן בצורה מסודרת.',
          en: 'Entry type, era, key facts, and classical sources — all neatly summarized in one box.',
        },
      },
    },
    {
      id: 'person-article',
      target: 'person-article',
      pose: 'scroll',
      title: {
        he: 'הביוגרפיה וההקשר ההיסטורי',
        en: 'Biography & Context',
      },
      description: {
        he: 'כאן מופיע הסיפור המלא והתפקיד ההיסטורי של הדמות לאורך הדורות.',
        en: 'Read the full story and historical significance of this figure across the generations.',
      },
      place: {
        title: {
          he: 'הסבר והקשר היסטורי',
          en: 'Overview & Historical Context',
        },
        description: {
          he: 'כאן מופיע ההסבר המלא וההקשר ההיסטורי לאורך הדורות.',
          en: 'Read the full background and historical significance across the generations.',
        },
      },
    },
    {
      id: 'person-in-tree',
      target: 'person-in-tree',
      pose: 'didYouKnow',
      prop: 'magnifier',
      title: {
        he: 'מצאתי אותו על האילן!',
        en: 'Spot Him on Our Chart!',
      },
      description: {
        he: 'כאן מסומן בדיוק איפה הדמות נמצאת על הפוסטר המלא לצד תקריב מוגדל. לחיצה על המפה תוביל לעמוד האילן.',
        en: 'See the exact highlighted spot on the full poster right next to a close-up zoom. Click the chart to open its page.',
      },
      female: {
        title: {
          he: 'מצאתי אותה על האילן!',
          en: 'Spot Her on Our Chart!',
        },
      },
      place: {
        title: {
          he: 'מצאתי את זה על האילן!',
          en: 'Spot It on Our Chart!',
        },
        description: {
          he: 'כאן מסומן בדיוק איפה הערך מופיע על הפוסטר המלא לצד תקריב מוגדל. לחיצה על המפה תוביל לעמוד האילן.',
          en: 'See the exact highlighted spot on the full poster right next to a close-up zoom. Click the chart to open its page.',
        },
      },
    },
    {
      id: 'person-family',
      target: 'person-family-tree',
      pose: 'scroll',
      title: {
        he: 'קשרי משפחה ושרשרת המסירה',
        en: 'Family & Lineage Links',
      },
      description: {
        he: 'כל שם מודגש כאן הוא קישור חי — לחצו על הורים, צאצאים, רבותיו או תלמידיו כדי לקפוץ ישירות לדף שלהם!',
        en: 'Every highlighted name is interactive — click parents, children, teachers, or students to jump straight to their page!',
      },
      female: {
        title: {
          he: 'קשרי משפחה ודורות',
          en: 'Family & Generation Links',
        },
        description: {
          he: 'כל שם מודגש כאן הוא קישור חי — לחצו על הורים, צאצאים ובני משפחה כדי לקפוץ ישירות לדף שלהם!',
          en: 'Every highlighted name is interactive — click parents, children, and relatives to jump straight to their page!',
        },
      },
    },
    {
      id: 'person-done',
      target: null,
      pose: 'excited',
      title: {
        he: 'המשיכו לעקוב אחרי השורשים!',
        en: 'Keep Tracing the Roots!',
      },
      description: {
        he: 'נסו ללחוץ על אחד מקרובי המשפחה או התלמידים ולדלג מדור לדור — קריאה מהנה! ואם יעלו לכם שאלות על האילנות, הדמויות או ההיסטוריה — אפשר תמיד לשאול אותי בצ׳אט.',
        en: 'Try clicking a family member or student to hop across generations — enjoy exploring! And if any questions come up about the charts, figures, or history, you can always ask me in the chat.',
      },
      female: {
        description: {
          he: 'נסו ללחוץ על אחד מקרובי המשפחה ולדלג מדור לדור — קריאה מהנה! ואם יעלו לכם שאלות על האילנות, הדמויות או ההיסטוריה — אפשר תמיד לשאול אותי בצ׳אט.',
          en: 'Try clicking a family member to hop across generations — enjoy exploring! And if any questions come up about the charts, figures, or history, you can always ask me in the chat.',
        },
      },
    },
  ],

  about: [
    {
      id: 'about-welcome',
      target: 'about-title',
      pose: 'wave',
      title: {
        he: 'הסיפור של צופיה',
        en: 'The Story of Tzofia',
      },
      description: {
        he: 'שמח שהגעתם לכאן! הנה סיור קצר מאחורי הקלעים של המחקר, הצוות וההמלצות שלנו.',
        en: "Glad you stopped by! Let's take a quick peek behind the scenes at our research, team, and recommendations.",
      },
    },
    {
      id: 'about-history',
      target: 'about-history',
      pose: 'scroll',
      title: {
        he: 'איך נולדו אילנות היוחסין',
        en: 'How the Charts Were Born',
      },
      description: {
        he: 'מהסקיצה הראשונה ועד שני אילנות מקיפים עם מאות דמויות וצירי זמן — כאן מסופר כל תהליך היצירה.',
        en: 'From the very first sketch to two sweeping charts with hundreds of figures and timelines — read our journey here.',
      },
    },
    {
      id: 'about-team',
      target: 'about-team',
      pose: 'pointing',
      title: {
        he: 'הכירו את הצוות וצרו קשר',
        en: 'Meet the Team & Contact Us',
      },
      description: {
        he: 'כאן תכירו את האנשים שמאחורי המחקר, העיצוב והפיתוח — כולל פרטי קשר ישירים לכל שאלה.',
        en: 'Meet the people behind the research, logo design, and development — including direct contact details.',
      },
    },
    {
      id: 'about-recs',
      target: 'about-recommendations',
      pose: 'didYouKnow',
      prop: 'magnifier',
      title: {
        he: 'טיפ: לחצו לקריאת המכתבים מקרוב',
        en: 'Tip: Click Any Letter to Zoom',
      },
      description: {
        he: 'לחצו על כל מכתב ברכה והמלצה מרבנים כדי לפתוח אותו בגדול ולדפדף ביניהם בנוחות.',
        en: 'Click any rabbinical endorsement letter to view it full-screen and flip between letters easily.',
      },
    },
    {
      id: 'about-done',
      target: null,
      pose: 'excited',
      title: {
        he: 'תודה שהכרתם אותנו!',
        en: 'Thanks for Getting to Know Us!',
      },
      description: {
        he: 'מוזמנים לדפדף במכתבים או לחזור לאילנות וללומדות דרך הכפתורים שבראש הדף. ואם יעלו לכם שאלות על האילנות, הדמויות או ההיסטוריה — אפשר תמיד לשאול אותי בצ׳אט.',
        en: 'Feel free to browse the letters or jump back to the charts and learning guides from the top bar. And if any questions come up about the charts, figures, or history, you can always ask me in the chat.',
      },
    },
  ],

  cart: [
    {
      id: 'cart-welcome',
      target: 'cart-heading',
      pose: 'wave',
      title: {
        he: 'סל הקניות שלכם',
        en: 'Your Shopping Cart',
      },
      description: {
        he: 'כאן תוכלו לבדוק את האילנות שבחרתם ולשלוח הזמנה לבדיקה אישית ותיאום.',
        en: 'Review the charts you picked here and send your order for personal verification and coordination.',
      },
    },
    {
      id: 'cart-empty',
      target: 'cart-empty',
      pose: 'thinking',
      prop: 'question',
      title: {
        he: 'הסל עדיין ריק',
        en: 'Your Cart Is Empty',
      },
      description: {
        he: 'רוצים להוסיף אילן יוחסין? חזרו לדף הבית או לעמוד האילנות ובחרו את הכרכים שתרצו להזמין.',
        en: 'Ready to pick a chart? Head back to Home or Family Trees to choose which volumes to add.',
      },
    },
    {
      id: 'cart-items',
      target: 'cart-items',
      pose: 'pointing',
      title: {
        he: 'הפריטים שבחרתם',
        en: 'Your Chosen Charts',
      },
      description: {
        he: 'בדקו כאן את הפוסטרים והכמויות, ואפשר להסיר פריט בכל רגע בלחיצה על כפתור ההסרה.',
        en: 'Double-check your posters and quantities here — you can remove any item with one click.',
      },
    },
    {
      id: 'cart-summary',
      target: 'cart-summary',
      pose: 'didYouKnow',
      prop: 'lightbulb',
      title: {
        he: 'איך עובדת ההזמנה?',
        en: 'How Ordering Works',
      },
      description: {
        he: 'הפוסטרים מטופלים אישית: לוחצים להמשך, משאירים פרטים, ואנחנו חוזרים אליכם לאישור ותיאום תשלום נוח.',
        en: "Every poster is handled personally: click proceed, leave your details, and we'll contact you to confirm and arrange payment.",
      },
    },
    {
      id: 'cart-form',
      target: 'cart-checkout-form',
      pose: 'pointing',
      title: {
        he: 'טופס פרטי ההזמנה',
        en: 'Order Details Form',
      },
      description: {
        he: 'מלאו שם, טלפון, אימייל וכתובת מלאה ולחצו לשליחה — ניצור איתכם קשר בהקדם.',
        en: "Fill in your name, phone, email, and full address, then submit — we'll reach out shortly.",
      },
    },
    {
      id: 'cart-done',
      target: 'header-home',
      pose: 'excited',
      title: {
        he: 'צריכים להמשיך לטייל באתר?',
        en: 'Want to Keep Browsing?',
      },
      description: {
        he: 'כפתור הבית למעלה מחזיר אתכם בקלות לכל האילנות והלומדות — והסל שלכם נשמר אוטומטית! ואם יעלו לכם שאלות על האילנות, הדמויות או ההיסטוריה — אפשר תמיד לשאול אותי בצ׳אט.',
        en: 'Hit Home anytime to keep exploring the charts and guides — your cart is saved automatically! And if any questions come up about the charts, figures, or history, you can always ask me in the chat.',
      },
    },
  ],

  accessibility: [
    {
      id: 'acc-welcome',
      target: 'accessibility-content',
      pose: 'wave',
      title: {
        he: 'הצהרת הנגישות ויצירת קשר',
        en: 'Accessibility & Direct Help',
      },
      description: {
        he: 'כאן מפורטת הצהרת הנגישות שלנו וגם דרכי קשר ישירות בטלפון, בוואטסאפ או במייל לכל עזרה אישית.',
        en: 'Read our accessibility statement and find direct phone, WhatsApp, and email contact options for personal assistance.',
      },
    },
    {
      id: 'acc-theme',
      target: 'header-theme',
      pose: 'didYouKnow',
      prop: 'lightbulb',
      title: {
        he: 'מצב בהיר או כהה לנוחותך',
        en: 'Light or Dark Reading Mode',
      },
      description: {
        he: 'תמיד אפשר להחליף כאן בין מצב בהיר למצב כהה כדי להתאים את הניגודיות לנוחות הקריאה.',
        en: 'You can switch between light and dark themes here anytime to match your reading comfort.',
      },
    },
    {
      id: 'acc-done',
      target: 'header-home',
      pose: 'excited',
      title: {
        he: 'תמיד כאן לשירותכם!',
        en: 'Always Here to Help!',
      },
      description: {
        he: 'מכאן אפשר לחזור לדף הבית ולהמשיך לחקור את אילנות היוחסין והלומדות. ואם יעלו לכם שאלות על האילנות, הדמויות או ההיסטוריה — אפשר תמיד לשאול אותי בצ׳אט.',
        en: 'Click Home anytime to jump back to our family trees and learning guides. And if any questions come up about the charts, figures, or history, you can always ask me in the chat.',
      },
    },
  ],

  fallback: [
    {
      id: 'fallback-welcome',
      target: 'header-tools',
      pose: 'wave',
      title: {
        he: 'שלום! אני חיים',
        en: "Hi! I'm Chaim",
      },
      description: {
        he: 'בסרגל למעלה נמצאים כל הכלים המהירים של האתר: שפה, מצב כהה/בהיר, סל הקניות ודף הבית.',
        en: 'Up here in the header are all your quick site tools: language, dark/light mode, cart, and home.',
      },
    },
    {
      id: 'fallback-theme',
      target: 'header-theme',
      pose: 'didYouKnow',
      prop: 'lightbulb',
      title: {
        he: 'מצב מגילה כהה',
        en: 'Candlelit Dark Mode',
      },
      description: {
        he: 'לחיצה אחת מחליפה בין מצב בהיר למצב כהה ושומרת את ההעדפה שלכם לכל הדפים.',
        en: 'One click toggles between light and dark scroll mode across every page.',
      },
    },
    {
      id: 'fallback-done',
      target: null,
      pose: 'excited',
      title: {
        he: 'קריאה וחקירה מהנה!',
        en: 'Enjoy Exploring!',
      },
      description: {
        he: 'אני תמיד מחכה לכם בראש הדף לכל סיור, עובדה מעניינת או החלפת תקופה. ואם יעלו לכם שאלות על האילנות, הדמויות או ההיסטוריה — אפשר תמיד לשאול אותי בצ׳אט.',
        en: "I'm always up in the header whenever you want a page tour, fun fact, or a new era! And if any questions come up about the charts, figures, or history, you can always ask me in the chat.",
      },
    },
  ],
};

/**
 * Resolve the route key for a given React Router pathname.
 */
export function getTourRouteKey(pathname) {
  const normalized = (pathname || '/').replace(/\/+$/, '').toLowerCase() || '/';

  if (normalized === '/') return 'home';
  if (normalized === '/tree') return 'tree';
  if (normalized === '/biblical') return 'biblical';
  if (normalized === '/gmara') return 'gmara';
  if (normalized === '/encyclopedia') return 'encyclopedia';
  if (normalized.startsWith('/encyclopedia/person/')) return 'encyclopediaPerson';
  if (normalized.startsWith('/encyclopedia/')) return 'encyclopediaCategory';
  if (normalized === '/about') return 'about';
  if (normalized === '/cart') return 'cart';
  if (normalized === '/accessibility') return 'accessibility';
  return 'fallback';
}

export function getTourStepsForPath(pathname) {
  const key = getTourRouteKey(pathname);
  return tourStepsByRoute[key] ?? tourStepsByRoute.fallback;
}

/**
 * Resolve localized title & description for a tour step, adapting to
 * entity gender (`female` / `male`) and non-person entries (`kind !== 'person'`).
 */
export function resolveTourStepText(step, langKey = 'he', meta = {}) {
  const isPlace = Boolean(meta.kind && meta.kind !== 'person');
  const isFemale = !isPlace && meta.gender === 'female';
  const variant = isPlace ? step.place : isFemale ? step.female : null;

  return {
    title: variant?.title?.[langKey] ?? step.title?.[langKey] ?? '',
    description: variant?.description?.[langKey] ?? step.description?.[langKey] ?? '',
  };
}
