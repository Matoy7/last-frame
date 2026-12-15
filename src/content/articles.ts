import type { ReviewerId } from './reviewers.ts'

export type Section = 'reviews' | 'lists' | 'festivals' | 'opinion'
/** Cross-section categories listed in the footer. */
export type Category = 'israeli' | 'world' | 'documentary'
export type Rating = 1 | 2 | 3 | 4 | 5

export interface Article {
  slug: string
  section: Section
  /** Label shown next to the reading time. */
  kicker: string
  /** Title broken into the lines used by the cards. */
  lines: string[]
  minutes: number
  reviewer: ReviewerId
  rating?: Rating
  /** File name in src/assets/stills or src/assets/thumbs. */
  still?: string
  thumb?: string
  /** Landscape picture in src/assets/features. */
  wide?: string
  categories?: Category[]
  /** Short introduction, shown on the homepage feature. */
  deck?: string
  /** Sample editorial copy. Replace before launch. */
  body: string[]
}

export const articles: Article[] = [
  {
    slug: 'why-we-still-go-to-the-movies', section: 'opinion', kicker: 'מאמר מיוחד', minutes: 8, reviewer: 'uri-gal',
    wide: 'projector', lines: ['למה אנחנו עדיין הולכים', 'לקולנוע?'],
    deck: 'בעידן של סטרימינג אינסופי, מסכים בכל מקום ותוכן זמין בלחיצת כפתור – הקולנוע עדיין מצליח לרגש, לאחד וליצור חוויה שאין לה תחליף.',
    body: [
      'בעידן של סטרימינג אינסופי, מסכים בכל מקום ותוכן זמין בלחיצת כפתור, ההחלטה לצאת מהבית, לקנות כרטיס ולשבת בחושך עם זרים נראית כמעט לא הגיונית. ובכל זאת, אנחנו ממשיכים לעשות את זה.',
      'אולי כי האולם דורש מאיתנו משהו שהבית כבר לא מבקש: להישאר. אי אפשר לעצור, אי אפשר להעביר קדימה, והטלפון נשאר בכיס. הוויתור הקטן הזה על שליטה הוא בדיוק מה שמאפשר לסרט לקחת אותנו למקום אחר.',
      'ויש גם האנשים שמסביב. צחוק שמתחיל בשורה השלישית ומתפשט, שקט שנופל על כולם באותה שנייה. אלה רגעים שלא קורים מול מסך פרטי, כי הם שייכים לקהל ולא לצופה.',
      'לכן השאלה היא לא אם הקולנוע ישרוד, אלא מה אנחנו מוכנים לתת לו. שעתיים של תשומת לב מלאה הן מחיר קטן. מה שמקבלים בתמורה נשאר גם אחרי שהפריים האחרון נעלם.',
    ],
  },
  {
    slug: 'end-of-season', section: 'reviews', categories: ['israeli'], kicker: 'ביקורת', minutes: 6, reviewer: 'yael-bar-on', rating: 4,
    still: 'end-of-season', lines: ['״סוף העונה״\u00A0–', 'פרידה שקטה', 'מול הים'],
    body: [
      'כיסא אחד נשאר על המזח אחרי שכולם הלכו. ״סוף העונה״ פותח בתמונה הזו וחוזר אליה שוב ושוב, ובכל פעם היא אומרת משהו אחר: המתנה, ויתור, ולפעמים גם הקלה.',
      'העלילה פשוטה עד כדי עקשנות. עיירת חוף מתרוקנת לקראת החורף, ומי שנשאר בה צריך להחליט אם הוא נשאר מבחירה. הבמאי נותן לרוח ולים לדבר במקום הדמויות, ורוב הזמן זה עובד נפלא.',
      'באמצע הסרט מאבד מעט גובה, וכמה שתיקות נמתחות יותר מדי. אבל הדקות האחרונות מחזירות הכול למקום, ומשאירות אותנו עם פריים שקשה להיפרד ממנו.',
    ],
  },
  {
    slug: 'until-he-returns', section: 'reviews', categories: ['israeli'], kicker: 'ביקורת', minutes: 7, reviewer: 'dana-sela', rating: 4,
    still: 'until-he-returns', lines: ['״עד שיחזור״\u00A0–', 'סרט נוגע, בוגר', 'ומטלטל'],
    body: [
      'אישה עומדת ליד חלון ומחכה. זה כמעט כל מה שקורה בדקות הראשונות של ״עד שיחזור״, וזה מספיק. המצלמה לא ממהרת להסביר למי היא מחכה או כמה זמן עבר, והשתיקה הזו הופכת מהר מאוד לדמות נוספת בבית.',
      'הסרט בוטח בקהל שלו. הוא נותן למחוות קטנות לעשות את העבודה: כוס שנשארת על השולחן, מעיל שלא זז מהקולב. כשהמילים מגיעות סוף סוף, הן נאמרות בשקט, ודווקא לכן הן פוגעות.',
      'לא הכול מדויק. המערכה האחרונה מתפתה לסגור קצוות שהיה עדיף להשאיר פתוחים. ועדיין, זה קולנוע בוגר שיודע להקשיב, וקשה להשתחרר ממנו גם אחרי שהאורות נדלקים.',
    ],
  },
  {
    slug: 'dune-part-two', section: 'reviews', categories: ['world'], kicker: 'ביקורת', minutes: 10, reviewer: 'uri-gal', rating: 5,
    still: 'dune', lines: ['חולית: חלק שני\u00A0–', 'גדול, מרשים,', 'ובעיקר קולנוע'],
    body: [
      'יש סרטים שרואים, ויש סרטים שנכנסים אליהם. החלק השני של ״חולית״ שייך לסוג השני. החול, הרוח והרעש העמוק שעולה מהאדמה הם לא תפאורה, אלא הדרך שבה הסרט מספר את הסיפור.',
      'מתחת לקנה המידה העצום מסתתר סיפור אינטימי על אמונה, ועל המחיר שמשלם מי שאחרים מאמינים בו. הסרט לא מציע גיבור נקי, והחשדנות שלו כלפי גיבורים היא הדבר המעניין ביותר בו.',
      'זה סרט שצריך מסך גדול, אבל לא רק בגלל הגודל. הוא צריך אולם חשוך וקהל שנושם יחד. במילה אחת: קולנוע.',
    ],
  },
  {
    slug: 'close-to-me', section: 'reviews', categories: ['israeli'], kicker: 'ביקורת', minutes: 8, reviewer: 'yael-bar-on', rating: 4,
    still: 'close-to-me', lines: ['״קרוב אליי״ – דרמה', 'ישראלית קטנה עם', 'לב גדול'],
    body: [
      '״קרוב אליי״ הוא סרט קטן במובן הטוב של המילה. מעט דמויות, מעט לוקיישנים, והרבה תשומת לב. הוא מתבונן בגיבורה שלו כמו שמתבוננים במישהו קרוב: בלי למהר ובלי לשפוט.',
      'הצילום נצמד לפנים ולאור הטבעי, והנוף שמסביב נשאר תמיד קצת מחוץ לפוקוס. התחושה היא של זיכרון שעדיין לא הסתדר לסיפור.',
      'פה ושם התסריט אומר בקול דברים שהתמונה כבר אמרה טוב יותר. אבל כשהסרט סומך על עצמו, הוא מזכיר כמה כוח יש לקולנוע ישראלי עצמאי שעשוי מהלב.',
    ],
  },
  {
    slug: 'best-israeli-films', section: 'lists', categories: ['israeli'], kicker: 'רשימה', minutes: 5, reviewer: 'uri-gal',
    lines: ['הסרטים הישראליים המצטיינים', 'של השנה'],
    body: [
      'כל סוף שנה אנחנו יושבים במערכת ומתווכחים. לא על הסרט הטוב ביותר, אלא על הסרטים שנשארו איתנו: אלה שחזרנו אליהם בשיחה, בדרך הביתה, שבועות אחרי ההקרנה.',
      'הרשימה נותנת מקום מיוחד להפקות עצמאיות, שלא תמיד זוכות להישאר באולמות מספיק זמן כדי למצוא את הקהל שלהן. אם פספסתם, זו ההזדמנות להשלים.',
    ],
  },
  {
    slug: 'haifa-what-to-see', section: 'festivals', kicker: 'סקירה', minutes: 6, reviewer: 'dana-sela',
    lines: ['פסטיבל חיפה 2026:', 'כל מה שכדאי לראות'],
    body: [
      'תוכנייה של פסטיבל יכולה לשתק. עשרות סרטים, מעט ימים, ותמיד החשש שפספסתם את הסרט שכולם ידברו עליו. הסקירה הזו נועדה לעזור לכם לבחור בלי להילחץ.',
      'ההמלצה שלנו: לשלב. סרט אחד שחיכיתם לו, סרט ישראלי אחד שלא שמעתם עליו, וסרט אחד שבחרתם רק בגלל התמונה בתוכנייה. כמעט תמיד השלישי יהיה ההפתעה.',
    ],
  },
  {
    slug: 'how-barbie-changed-cinema', section: 'opinion', categories: ['world'], kicker: 'מאמר דעה', minutes: 8, reviewer: 'yael-bar-on',
    lines: ['איך ״ברבי״ שינה את', 'תעשיית הקולנוע?'],
    body: [
      'קל להיזכר בצבע הוורוד ולשכוח את השאלה המעניינת באמת: מה קורה כשסרט אולפנים גדול מקבל קול אישי ומובחן של יוצרת?',
      '״ברבי״ הוכיח שקהל רחב מוכן להגיע לאולם בשביל רעיון, לא רק בשביל מותג. השאלה שנשארה פתוחה היא איזה לקח האולפנים בחרו ללמוד ממנו: לתת ליוצרים חופש, או פשוט לחפש את הצעצוע הבא.',
      'הטענה שלי היא שההשפעה האמיתית לא נמדדת בסרטי המשך, אלא במידת האומץ של מי שמאשר את הסרט הבא.',
    ],
  },
  {
    slug: 'best-closing-scenes', section: 'lists', kicker: 'רשימה', minutes: 7, reviewer: 'uri-gal',
    lines: ['10 סצנות הסיום הטובות', 'ביותר בקולנוע'],
    body: [
      'הפריים האחרון הוא הדבר שלוקחים הביתה. הוא יכול לסגור סיפור, לפתוח אותו מחדש, או להשאיר אותנו עם מבט אחד שלא נגמר. לא במקרה קראנו למגזין על שמו.',
      'ברשימה הזו חיפשנו סיומים שמשנים את כל מה שבא לפניהם: כאלה שבלעדיהם הסרט היה סרט אחר. אזהרה מתבקשת: יהיו ספוילרים.',
    ],
  },
  {
    slug: 'small-things-like-these', section: 'reviews', categories: ['world'], kicker: 'ביקורת', minutes: 6, reviewer: 'dana-sela', rating: 4,
    thumb: 'small-things', lines: ['״עניינים קטנים כאלה״\u00A0–', 'סרט צנוע ומדויק'],
    body: [
      'זה סרט שמדבר בלחש על דברים שצריך לצעוק. במרכזו אדם שקט שרואה משהו שאסור היה לו לראות, והשאלה מה עושים עם מה שיודעים.',
      'הכוח של הסרט נמצא באיפוק. הוא לא מסמן לנו מתי להתרגש, ורק מצטבר, רגע אחרי רגע, עד שאי אפשר להסיט את המבט.',
    ],
  },
  {
    slug: 'black-notebooks', section: 'reviews', categories: ['israeli', 'documentary'], kicker: 'ביקורת', minutes: 9, reviewer: 'yael-bar-on', rating: 5,
    thumb: 'black-notebooks', lines: ['״מחברות שחורות״\u00A0–', 'תיעוד מרגש ומשכנע'],
    body: [
      'התיעוד כאן אינו ניסיון לשחזר את מה שהיה, אלא להחזיק בו עוד רגע. החומרים האישיים נערכים כמו זיכרון: בקפיצות, בחזרות, ובמבטים שמקבלים משמעות רק בדיעבד.',
      'זה סרט על קולנוע ועל משפחה, ועל האופן שבו שניהם מתערבבים עד שאי אפשר להפריד. צפייה חשופה, לא קלה, ומתגמלת מאוד.',
    ],
  },
  {
    slug: 'mission-impossible-8', section: 'reviews', categories: ['world'], kicker: 'ביקורת', minutes: 6, reviewer: 'uri-gal', rating: 3,
    thumb: 'mission-impossible', lines: ['״משימה בלתי אפשרית 8״\u00A0–', 'אקשן קלאסי שעובד'],
    body: [
      'כשהסרט זז, הוא עובד. קטעי הפעולה בנויים בסבלנות, ברורים לעין ומותחים באמת, ומזכירים כמה נדיר לראות אקשן שמבינים איפה כל אחד עומד בו.',
      'הבעיה מתחילה כשהוא עוצר להסביר. העלילה עמוסה, והנוסטלגיה כבדה ממה שצריך. ועדיין, כבידור של מסך גדול הוא מספק את הסחורה.',
    ],
  },
  {
    slug: 'jerusalem-festival', section: 'festivals', kicker: 'סיכום', minutes: 5, reviewer: 'dana-sela',
    thumb: 'jerusalem', lines: ['פסטיבל ירושלים 2026:', 'הרגעים הגדולים'],
    body: [
      'פסטיבל טוב נמדד לא רק בסרטים, אלא במה שקורה ביניהם: בתור לקפה, בשיחה עם זרים על המדרגות, ובוויכוח שממשיך עד ההקרנה הבאה.',
      'אספנו את הרגעים שנשארו איתנו, מהאולם ומחוצה לו, בדגש על הקולות החדשים של הקולנוע הישראלי.',
    ],
  },
  {
    slug: 'cannes', section: 'festivals', categories: ['world'], kicker: 'סקירה', minutes: 9, reviewer: 'uri-gal',
    thumb: 'cannes', lines: ['קאן 2026:', 'הזוכים, ההפתעות והסיפורים', 'מאחורי הקלעים'],
    body: [
      'מאחורי השטיח האדום מסתתר פסטיבל אחר לגמרי: של הקרנות בוקר מוקדמות, של ויכוחים לוהטים ביציאה מהאולם, ושל סרטים קטנים שמוצאים פתאום קהל.',
      'בסקירה הזו אנחנו מנסים להסתכל מעבר לרשימת הזוכים, ולשאול אילו סרטים ימשיכו ללוות אותנו גם בעוד כמה שנים.',
    ],
  },
  {
    slug: 'haifa-festival-guide', section: 'festivals', kicker: 'מדריך', minutes: 4, reviewer: 'yael-bar-on',
    thumb: 'haifa', lines: ['פסטיבל חיפה:', 'מדריך לצופים'],
    body: [
      'פעם ראשונה בפסטיבל? הכלל החשוב ביותר הוא להשאיר רווחים. בין סרט לסרט צריך זמן לאכול, לנשום ולדבר על מה שראיתם.',
      'ריכזנו טיפים לבניית לוח צפייה, לבחירת מושבים ולשמירה על סקרנות גם בסרט הרביעי של היום. את שעות ההקרנה המדויקות בדקו תמיד באתר הפסטיבל.',
    ],
  },
  {
    slug: 'sci-fi-must-see', section: 'lists', categories: ['world'], kicker: 'רשימה', minutes: 8, reviewer: 'uri-gal',
    thumb: 'sci-fi', lines: ['10 סרטי המדע הבדיוני', 'שחייבים לראות'],
    body: [
      'מדע בדיוני טוב אף פעם לא עוסק באמת בעתיד. הוא לוקח פחד או תקווה של ההווה, שולח אותם לכוכב אחר, ונותן לנו להסתכל עליהם מרחוק.',
      'הרשימה נעה בין קלאסיקות שקטות לבין סרטים עמוסי אפקטים, ומה שמחבר ביניהם הוא רעיון אחד גדול שמסרב להשתחרר.',
    ],
  },
  {
    slug: 'charlie-chaplin', section: 'lists', categories: ['world'], kicker: 'רשימה', minutes: 7, reviewer: 'dana-sela',
    thumb: 'chaplin', lines: ['הסרטים הבולטים של', 'צ׳רלי צ׳פלין'],
    body: [
      'מה שמפתיע בצפייה בצ׳פלין היום הוא כמה מעט הזדקן. הבדיחות מדויקות, הקצב חד, והעצב שמתחת לחיוך עדיין חשוף לגמרי.',
      'בחרנו נקודות כניסה טובות למי שעוד לא צפה, וסיבות לחזור למי שבטוח שהוא כבר מכיר.',
    ],
  },
  {
    slug: 'israeli-coming-of-age', section: 'lists', categories: ['israeli'], kicker: 'רשימה', minutes: 5, reviewer: 'yael-bar-on',
    thumb: 'coming-of-age', lines: ['5 סרטי התבגרות ישראליים', 'שכדאי להכיר'],
    body: [
      'סרטי התבגרות הם המקום שבו הקולנוע הישראלי מרשה לעצמו להיות הכי פגיע: קיץ ארוך, חברות שמשתנה, ובית שפתאום נראה קטן מדי.',
      'חמשת הסרטים ברשימה שונים זה מזה בסגנון ובתקופה, אבל כולם מבינים שגיל ההתבגרות הוא לא שלב שעוברים, אלא משהו שנושאים.',
    ],
  },
]

const bySlug = new Map(articles.map((a) => [a.slug, a]))

export function findArticle(slug: string | undefined) {
  return slug ? bySlug.get(slug) : undefined
}

function pick(...slugs: string[]): Article[] {
  return slugs.map((slug) => {
    const article = bySlug.get(slug)
    if (!article) throw new Error(`Unknown article: ${slug}`)
    return article
  })
}

export const articleTitle = (a: Article) => a.lines.join(' ')
export const articlePath = (a: Article) => `/article/${a.slug}`

/** Homepage curation. */
export const featured = pick('end-of-season', 'until-he-returns', 'dune-part-two', 'close-to-me')

export const spotlight = pick('why-we-still-go-to-the-movies')[0]

export type TopicTone = 'cream' | 'lavender' | 'dark'
export interface Topic {
  tone: TopicTone
  lines: string[]
  path: string
  items: Article[]
}

export const topics: Topic[] = [
  { tone: 'cream', lines: ['ביקורות חדשות'], path: '/reviews', items: pick('small-things-like-these', 'black-notebooks', 'mission-impossible-8') },
  { tone: 'lavender', lines: ['פסטיבלים'], path: '/festivals', items: pick('jerusalem-festival', 'cannes', 'haifa-festival-guide') },
  { tone: 'dark', lines: ['רשימות', 'וקטגוריות'], path: '/lists', items: pick('sci-fi-must-see', 'charlie-chaplin', 'israeli-coming-of-age') },
]
