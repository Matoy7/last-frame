import type { Rating, Scores } from './rating.ts'
import type { ReviewerId } from './reviewers.ts'
import { reviews } from './reviews.ts'

export type Section = 'reviews' | 'opinion' | 'events'
/** Cross-section categories listed in the footer. */
export type Category = 'israeli' | 'world' | 'documentary'

/** Page that lists each section; its navigation item is highlighted on the section's articles. */
export const sectionPath: Record<Section, string> = {
  reviews: '/reviews',
  opinion: '/opinions',
  events: '/events',
}

/** A paragraph is a plain string. Links are written [text](/path), bold text **like this**. */
export type Block =
  | string
  | { type: 'heading'; text: string }
  | { type: 'quote'; text: string }
  /** Landscape picture from src/assets/features. As the last block it closes the article. */
  | { type: 'image'; photo: string; caption: string; credit: string }

export interface Article {
  slug: string
  section: Section
  /** Label shown next to the reading time. */
  kicker: string
  /** Title broken into the lines used by the cards. */
  lines: string[]
  /** Line under the title on the cards, and in link previews. The article page shows the deck only. */
  subtitle?: string
  /**
   * Title on the small cards (topics, listings, search): two words, plus a number if needed.
   * Every opinion piece has one. Reviews and events go by the name of the film or the event.
   */
  cardTitle?: string
  /** Description on the small cards, four words or more. The subtitle is used when it is long enough. */
  teaser?: string
  /** Publication day, YYYY-MM-DD. */
  date: string
  minutes: number
  reviewer: ReviewerId
  /** Stars of a sample review. A real one has `scores` instead. */
  rating?: Rating
  /** Outside scores as published, the day they were collected, and what the writer read. Set together, on real reviews only. */
  scores?: Scores
  checked?: string
  sources?: { title: string; url: string }[]
  /** File name in src/assets/stills or src/assets/thumbs. */
  still?: string
  thumb?: string
  /** Landscape picture in src/assets/features. */
  wide?: string
  /** Cinema photograph from src/assets/features, for listing pages, when the article has no picture of its own. */
  photo?: string
  /** Focal point of the hero picture, as a CSS object-position. */
  focus?: string
  categories?: Category[]
  /** What the piece is about and how it looks at it, for the listing pages and search: two or three lines on desktop. */
  summary: string
  /** Short introduction under the headline, also shown on the homepage feature. */
  deck: string
  /** Sample editorial copy. Replace before launch. */
  body: Block[]
}

export const articles: Article[] = [
  ...reviews,
  {
    slug: 'why-we-still-go-to-the-movies', date: '2026-12-13', section: 'opinion', kicker: 'דעה', minutes: 8, reviewer: 'yotam-eliraz',
    wide: 'projector', lines: ['למה אנחנו עדיין הולכים', 'לקולנוע?'], cardTitle: 'ללכת לקולנוע', teaser: 'למה אנחנו עדיין יוצאים מהבית',
    summary: 'באולם אי אפשר לעצור או להעביר קדימה, והטלפון נשאר בכיס. מחשבות על הוויתור הקטן שהופך סרט לחוויה, ועל הצחוק שמתפשט בין זרים.',
    deck: 'בעידן של סטרימינג אינסופי, מסכים בכל מקום ותוכן זמין בלחיצת כפתור, הקולנוע עדיין מצליח לרגש, לאחד וליצור חוויה שאין לה תחליף.',
    body: [
      'על הנייר, ההחלטה לצאת מהבית, לקנות כרטיס ולשבת בחושך עם זרים נראית כמעט לא הגיונית. כל סרט כמעט יגיע אלינו הביתה ממילא, למסך גדול מספיק ולספה נוחה יותר. ובכל זאת, אנחנו ממשיכים לעשות את זה.',
      { type: 'heading', text: 'להישאר במקום' },
      'אולי כי האולם דורש מאיתנו משהו שהבית כבר לא מבקש: להישאר. אי אפשר לעצור, אי אפשר להעביר קדימה, והטלפון נשאר בכיס. הוויתור הקטן הזה על שליטה הוא בדיוק מה שמאפשר לסרט לקחת אותנו למקום אחר.',
      { type: 'quote', text: 'הוויתור הקטן על שליטה הוא מה שמאפשר לסרט לקחת אותנו למקום אחר.' },
      { type: 'image', photo: 'theatre', caption: 'אולם קולנוע, רגע לפני שהסרט מתחיל', credit: 'הדמיה' },
      'ויש גם האנשים שמסביב. צחוק שמתחיל בשורה השלישית ומתפשט, שקט שנופל על כולם באותה שנייה. אלה רגעים שלא קורים מול מסך פרטי, כי הם שייכים לקהל ולא לצופה.',
      { type: 'heading', text: 'מה שנשאר אחרי האור' },
      'לכן השאלה היא לא אם הקולנוע ישרוד, אלא מה אנחנו מוכנים לתת לו. שעתיים של תשומת לב מלאה הן מחיר קטן. מה שמקבלים בתמורה נשאר גם אחרי ש[הפריים האחרון](/article/best-closing-scenes) נעלם.',
      { type: 'image', photo: 'archive', caption: 'גלילי פילם בארכיון', credit: 'הדמיה' },
    ],
  },
  {
    slug: 'end-of-season', date: '2026-12-10', section: 'reviews', categories: ['israeli'], kicker: 'ביקורת', minutes: 6, reviewer: 'yael-bar-on', rating: 4,
    focus: '50% 12%', still: 'end-of-season', lines: ['סוף העונה'], subtitle: 'פרידה שקטה מול הים',
    summary: 'עיירת חוף מתרוקנת לקראת החורף, ומי שנשאר צריך להחליט אם הוא נשאר מבחירה. דרמה על המתנה וויתור, שבה הרוח והים מדברים במקום הדמויות.',
    deck: 'עיירת חוף מתרוקנת לקראת החורף, וסרט אחד בוחר להישאר. דרמה שקטה על המתנה, ויתור והקלה.',
    body: [
      'כיסא אחד נשאר על המזח אחרי שכולם הלכו. הסרט סוף העונה פותח בתמונה הזו וחוזר אליה שוב ושוב, ובכל פעם היא אומרת משהו אחר: המתנה, ויתור, ולפעמים גם הקלה.',
      { type: 'quote', text: 'רוב הזמן, הרוח והים מדברים במקום הדמויות.' },
      'העלילה פשוטה עד כדי עקשנות. עיירת חוף מתרוקנת לקראת החורף, ומי שנשאר בה צריך להחליט אם הוא נשאר מבחירה. הבמאי נותן לרוח ולים לדבר במקום הדמויות, ורוב הזמן זה עובד נפלא.',
      { type: 'heading', text: 'הדקות האחרונות' },
      'באמצע הסרט מאבד מעט גובה, וכמה שתיקות נמתחות יותר מדי. אבל הדקות האחרונות מחזירות הכול למקום, ומשאירות אותנו עם פריים שקשה להיפרד ממנו.',
    ],
  },
  {
    slug: 'until-he-returns', date: '2026-12-06', section: 'reviews', categories: ['israeli'], kicker: 'ביקורת', minutes: 7, reviewer: 'dana-sela', rating: 4,
    focus: '50% 12%', still: 'until-he-returns', lines: ['עד שיחזור'], subtitle: 'סרט נוגע, בוגר ומטלטל',
    summary: 'אישה עומדת ליד חלון ומחכה, והשתיקה הופכת לדמות נוספת בבית. דרמה ישראלית מאופקת שבוטחת בקהל שלה ובכוחן של מחוות קטנות.',
    deck: 'דרמה ישראלית מאופקת שבוטחת בקהל שלה, ונותנת לשתיקות לעשות את העבודה.',
    body: [
      'אישה עומדת ליד חלון ומחכה. זה כמעט כל מה שקורה בדקות הראשונות של הסרט עד שיחזור, וזה מספיק. המצלמה לא ממהרת להסביר למי היא מחכה או כמה זמן עבר, והשתיקה הזו הופכת מהר מאוד לדמות נוספת בבית.',
      { type: 'heading', text: 'כוחן של מחוות קטנות' },
      'הסרט בוטח בקהל שלו. הוא נותן למחוות קטנות לעשות את העבודה: כוס שנשארת על השולחן, מעיל שלא זז מהקולב. כשהמילים מגיעות סוף סוף, הן נאמרות בשקט, ודווקא לכן הן פוגעות.',
      { type: 'quote', text: 'כשהמילים מגיעות סוף סוף, הן נאמרות בשקט, ודווקא לכן הן פוגעות.' },
      'לא הכול מדויק. המערכה האחרונה מתפתה לסגור קצוות שהיה עדיף להשאיר פתוחים. ועדיין, זה קולנוע בוגר שיודע להקשיב, וקשה להשתחרר ממנו גם אחרי שהאורות נדלקים.',
    ],
  },
  {
    slug: 'dune-part-two', date: '2026-11-29', section: 'reviews', categories: ['world'], kicker: 'ביקורת', minutes: 10, reviewer: 'yotam-eliraz', rating: 5,
    focus: '50% 12%', still: 'dune', lines: ['חולית: חלק שני'], subtitle: 'גדול, מרשים, ובעיקר קולנוע',
    summary: 'מתחת לקנה המידה העצום מסתתר סיפור אינטימי על אמונה ועל המחיר שלה. סרט שחושד בגיבורים שלו, וצריך מסך גדול וקהל שנושם יחד.',
    deck: 'מתחת לקנה המידה העצום מסתתר סיפור אינטימי על אמונה, ועל המחיר שלה.',
    body: [
      'יש סרטים שרואים, ויש סרטים שנכנסים אליהם. החלק השני של חולית שייך לסוג השני. החול, הרוח והרעש העמוק שעולה מהאדמה הם לא תפאורה, אלא הדרך שבה הסרט מספר את הסיפור.',
      { type: 'heading', text: 'גיבור שלא כדאי להאמין בו' },
      'מתחת לקנה המידה העצום מסתתר סיפור אינטימי על אמונה, ועל המחיר שמשלם מי שאחרים מאמינים בו. הסרט לא מציע גיבור נקי, והחשדנות שלו כלפי גיבורים היא הדבר המעניין ביותר בו.',
      { type: 'quote', text: 'הסרט לא מציע גיבור נקי, והחשדנות שלו היא הדבר המעניין ביותר בו.' },
      { type: 'image', photo: 'theatre', caption: 'אולם קולנוע, רגע לפני שהסרט מתחיל', credit: 'הדמיה' },
      'זה סרט שצריך מסך גדול, אבל לא רק בגלל הגודל. הוא צריך אולם חשוך וקהל שנושם יחד. במילה אחת: קולנוע.',
    ],
  },
  {
    slug: 'close-to-me', date: '2026-11-22', section: 'reviews', categories: ['israeli'], kicker: 'ביקורת', minutes: 8, reviewer: 'yael-bar-on', rating: 4,
    focus: '50% 12%', still: 'close-to-me', lines: ['קרוב אליי'], subtitle: 'דרמה ישראלית קטנה עם לב גדול',
    summary: 'מעט דמויות, מעט לוקיישנים והרבה תשומת לב. הצילום נצמד לפנים ולאור הטבעי, והסרט מתבונן בגיבורה שלו בלי למהר ובלי לשפוט.',
    deck: 'מעט דמויות, מעט לוקיישנים והרבה תשומת לב. סרט שמתבונן בגיבורה שלו בלי למהר ובלי לשפוט.',
    body: [
      'קרוב אליי הוא סרט קטן במובן הטוב של המילה. מעט דמויות, מעט לוקיישנים, והרבה תשומת לב. הוא מתבונן בגיבורה שלו כמו שמתבוננים במישהו קרוב: בלי למהר ובלי לשפוט.',
      { type: 'quote', text: 'התחושה היא של זיכרון שעדיין לא הסתדר לסיפור.' },
      'הצילום נצמד לפנים ולאור הטבעי, והנוף שמסביב נשאר תמיד קצת מחוץ לפוקוס. התחושה היא של זיכרון שעדיין לא הסתדר לסיפור.',
      { type: 'heading', text: 'כשהסרט סומך על עצמו' },
      'פה ושם התסריט אומר בקול דברים שהתמונה כבר אמרה טוב יותר. אבל כשהסרט סומך על עצמו, הוא מזכיר כמה כוח יש לקולנוע ישראלי עצמאי שעשוי מהלב.',
    ],
  },
  {
    slug: 'best-israeli-films', date: '2026-12-08', section: 'opinion', categories: ['israeli'], kicker: 'רשימה', minutes: 5, reviewer: 'yotam-eliraz',
    photo: 'theatre', lines: ['הסרטים הישראליים המצטיינים', 'של השנה'], cardTitle: 'סרטי השנה', teaser: 'הסרטים הישראליים שנשארו איתנו',
    summary: 'לא רשימה של הסרטים הטובים ביותר, אלא של אלה שחזרנו אליהם בשיחות שבועות אחרי ההקרנה, עם מקום מיוחד להפקות העצמאיות.',
    deck: 'הסרטים שנשארו איתנו שבועות אחרי ההקרנה, עם מקום מיוחד להפקות העצמאיות.',
    body: [
      'כל סוף שנה אנחנו יושבים במערכת ומתווכחים. לא על הסרט הטוב ביותר, אלא על הסרטים שנשארו איתנו: אלה שחזרנו אליהם בשיחה, בדרך הביתה, שבועות אחרי ההקרנה.',
      { type: 'quote', text: 'לא הסרט הטוב ביותר, אלא הסרטים שנשארו איתנו.' },
      { type: 'image', photo: 'theatre', caption: 'אולם קולנוע, רגע לפני שהסרט מתחיל', credit: 'הדמיה' },
      'הרשימה נותנת מקום מיוחד להפקות עצמאיות, שלא תמיד זוכות להישאר באולמות מספיק זמן כדי למצוא את הקהל שלהן. אם פספסתם, זו ההזדמנות להשלים.',
    ],
  },
  {
    slug: 'haifa-what-to-see', date: '2026-09-20', section: 'events', kicker: 'סקירה', minutes: 6, reviewer: 'dana-sela',
    photo: 'premiere', lines: ['פסטיבל חיפה 2026'], subtitle: 'כל מה שכדאי לראות',
    summary: 'עשרות סרטים, מעט ימים, והחשש לפספס את הסרט שכולם ידברו עליו. כך בוחרים בלי להילחץ, ולמה כדאי להשאיר מקום להפתעה.',
    deck: 'עשרות סרטים, מעט ימים. איך בוחרים בלי להילחץ, ולמה כדאי להשאיר מקום להפתעה.',
    body: [
      'תוכנייה של פסטיבל יכולה לשתק. עשרות סרטים, מעט ימים, ותמיד החשש שפספסתם את הסרט שכולם ידברו עליו. הסקירה הזו נועדה לעזור לכם לבחור בלי להילחץ.',
      { type: 'image', photo: 'theatre', caption: 'אולם קולנוע, רגע לפני שהסרט מתחיל', credit: 'הדמיה' },
      { type: 'heading', text: 'כלל שלושת הסרטים' },
      'ההמלצה שלנו: לשלב. סרט אחד שחיכיתם לו, סרט ישראלי אחד שלא שמעתם עליו, וסרט אחד שבחרתם רק בגלל התמונה בתוכנייה. כמעט תמיד השלישי יהיה ההפתעה.',
      { type: 'quote', text: 'כמעט תמיד הסרט השלישי יהיה ההפתעה.' },
    ],
  },
  {
    slug: 'how-barbie-changed-cinema', date: '2026-11-15', section: 'opinion', categories: ['world'], kicker: 'דעה', minutes: 8, reviewer: 'yael-bar-on',
    photo: 'premiere', lines: ['איך ברבי שינה את', 'תעשיית הקולנוע?'], cardTitle: 'מהפכת ברבי', teaser: 'איך סרט אחד שינה את התעשייה',
    summary: 'מה קורה כשסרט אולפנים גדול מקבל קול אישי של יוצרת? על קהל שמגיע בשביל רעיון ולא רק בשביל מותג, ועל הלקח שהאולפנים בחרו ללמוד.',
    deck: 'מה קורה כשסרט אולפנים גדול מקבל קול אישי ומובחן של יוצרת, ואיזה לקח בחרו האולפנים ללמוד ממנו?',
    body: [
      'קל להיזכר בצבע הוורוד ולשכוח את השאלה המעניינת באמת: מה קורה כשסרט אולפנים גדול מקבל קול אישי ומובחן של יוצרת?',
      { type: 'heading', text: 'רעיון, לא רק מותג' },
      'ברבי הוכיח שקהל רחב מוכן להגיע לאולם בשביל רעיון, לא רק בשביל מותג. השאלה שנשארה פתוחה היא איזה לקח האולפנים בחרו ללמוד ממנו: לתת ליוצרים חופש, או פשוט לחפש את הצעצוע הבא.',
      { type: 'quote', text: 'לתת ליוצרים חופש, או פשוט לחפש את הצעצוע הבא?' },
      'הטענה שלי היא שההשפעה האמיתית לא נמדדת בסרטי המשך, אלא במידת האומץ של מי שמאשר את הסרט הבא.',
    ],
  },
  {
    slug: 'best-closing-scenes', date: '2026-12-01', section: 'opinion', kicker: 'רשימה', minutes: 7, reviewer: 'yotam-eliraz',
    photo: 'archive', lines: ['10 סצנות הסיום הטובות', 'ביותר בקולנוע'], cardTitle: 'סצנות סיום', teaser: 'עשרה סיומים שאי אפשר לשכוח',
    summary: 'הפריים האחרון הוא הדבר שלוקחים הביתה. עשר סצנות שסוגרות סיפור, פותחות אותו מחדש או משנות את כל מה שבא לפניהן. כולל ספוילרים.',
    deck: 'הפריים האחרון הוא הדבר שלוקחים הביתה. עשרה סיומים שמשנים את כל מה שבא לפניהם.',
    body: [
      'הפריים האחרון הוא הדבר שלוקחים הביתה. הוא יכול לסגור סיפור, לפתוח אותו מחדש, או להשאיר אותנו עם מבט אחד שלא נגמר. לא במקרה קראנו למגזין על שמו.',
      { type: 'quote', text: 'סיומים שבלעדיהם הסרט היה סרט אחר.' },
      { type: 'image', photo: 'projector', caption: 'האור שעושה את כל העבודה', credit: 'הדמיה' },
      'ברשימה הזו חיפשנו סיומים שמשנים את כל מה שבא לפניהם: כאלה שבלעדיהם הסרט היה סרט אחר. אזהרה מתבקשת: יהיו ספוילרים.',
    ],
  },
  {
    slug: 'small-things-like-these', date: '2026-11-18', section: 'reviews', categories: ['world'], kicker: 'ביקורת', minutes: 6, reviewer: 'dana-sela', rating: 4,
    focus: '50% 45%', still: 'small-things', thumb: 'small-things', lines: ['עניינים קטנים כאלה'], subtitle: 'סרט צנוע ומדויק', teaser: 'סרט צנוע ומדויק שמדבר בלחש',
    summary: 'אדם שקט רואה משהו שאסור היה לו לראות, וצריך להחליט מה לעשות עם מה שהוא יודע. סרט מאופק שמצטבר לאט, עד שאי אפשר להסיט את המבט.',
    deck: 'אדם שקט רואה משהו שאסור היה לו לראות. סרט שמדבר בלחש על דברים שצריך לצעוק.',
    body: [
      'זה סרט שמדבר בלחש על דברים שצריך לצעוק. במרכזו אדם שקט שרואה משהו שאסור היה לו לראות, והשאלה מה עושים עם מה שיודעים.',
      { type: 'quote', text: 'השאלה היא מה עושים עם מה שיודעים.' },
      'הכוח של הסרט נמצא באיפוק. הוא לא מסמן לנו מתי להתרגש, ורק מצטבר, רגע אחרי רגע, עד שאי אפשר להסיט את המבט.',
    ],
  },
  {
    slug: 'black-notebooks', date: '2026-11-08', section: 'reviews', categories: ['israeli', 'documentary'], kicker: 'ביקורת', minutes: 9, reviewer: 'yael-bar-on', rating: 5,
    focus: '50% 30%', still: 'black-notebooks', thumb: 'black-notebooks', lines: ['מחברות שחורות'], subtitle: 'תיעוד מרגש ומשכנע', teaser: 'תיעוד מרגש ומשכנע שנערך כמו זיכרון',
    summary: 'חומרים אישיים שנערכים כמו זיכרון, בקפיצות ובחזרות. סרט תיעודי על קולנוע ועל משפחה, ועל הרגע שבו כבר אי אפשר להפריד ביניהם.',
    deck: 'חומרים אישיים שנערכים כמו זיכרון: בקפיצות, בחזרות, ובמבטים שמקבלים משמעות רק בדיעבד.',
    body: [
      'התיעוד כאן אינו ניסיון לשחזר את מה שהיה, אלא להחזיק בו עוד רגע. החומרים האישיים נערכים כמו זיכרון: בקפיצות, בחזרות, ובמבטים שמקבלים משמעות רק בדיעבד.',
      { type: 'quote', text: 'לא לשחזר את מה שהיה, אלא להחזיק בו עוד רגע.' },
      { type: 'image', photo: 'archive', caption: 'גלילי פילם בארכיון', credit: 'הדמיה' },
      'זה סרט על קולנוע ועל משפחה, ועל האופן שבו שניהם מתערבבים עד שאי אפשר להפריד. צפייה חשופה, לא קלה, ומתגמלת מאוד.',
    ],
  },
  {
    slug: 'mission-impossible-8', date: '2026-10-25', section: 'reviews', categories: ['world'], kicker: 'ביקורת', minutes: 6, reviewer: 'yotam-eliraz', rating: 3,
    focus: '50% 30%', still: 'mission-impossible', thumb: 'mission-impossible', lines: ['משימה בלתי אפשרית 8'], subtitle: 'אקשן קלאסי שעובד', teaser: 'אקשן קלאסי שעובד על מסך גדול',
    summary: 'קטעי הפעולה בנויים בסבלנות, ברורים לעין ומותחים באמת. כשהסרט עוצר להסביר הוא מאבד גובה, ועדיין מספק בידור של מסך גדול.',
    deck: 'כשהסרט זז, הוא עובד. כשהוא עוצר להסביר, פחות. ועדיין, בידור של מסך גדול.',
    body: [
      'כשהסרט זז, הוא עובד. קטעי הפעולה בנויים בסבלנות, ברורים לעין ומותחים באמת, ומזכירים כמה נדיר לראות אקשן שמבינים איפה כל אחד עומד בו.',
      { type: 'quote', text: 'כמה נדיר לראות אקשן שמבינים איפה כל אחד עומד בו.' },
      { type: 'heading', text: 'הבעיה עם ההסברים' },
      'הבעיה מתחילה כשהוא עוצר להסביר. העלילה עמוסה, והנוסטלגיה כבדה ממה שצריך. ועדיין, כבידור של מסך גדול הוא מספק את הסחורה.',
    ],
  },
  {
    slug: 'jerusalem-festival', date: '2026-07-26', section: 'events', kicker: 'סיכום', minutes: 5, reviewer: 'dana-sela',
    thumb: 'jerusalem', lines: ['פסטיבל ירושלים 2026'], subtitle: 'הרגעים הגדולים', teaser: 'הסרטים, השיחות והרגעים הגדולים',
    summary: 'השיחות עם זרים על המדרגות, הוויכוחים שנמשכו עד ההקרנה הבאה והקולות החדשים של הקולנוע הישראלי. הרגעים שנשארו איתנו מהפסטיבל.',
    deck: 'הסרטים, השיחות על המדרגות והוויכוחים שנמשכו עד ההקרנה הבאה.',
    body: [
      'פסטיבל טוב נמדד לא רק בסרטים, אלא במה שקורה ביניהם: בתור לקפה, בשיחה עם זרים על המדרגות, ובוויכוח שממשיך עד ההקרנה הבאה.',
      { type: 'quote', text: 'פסטיבל טוב נמדד גם במה שקורה בין הסרטים.' },
      { type: 'image', photo: 'theatre', caption: 'אולם קולנוע, רגע לפני שהסרט מתחיל', credit: 'הדמיה' },
      'אספנו את הרגעים שנשארו איתנו, מהאולם ומחוצה לו, בדגש על הקולות החדשים של הקולנוע הישראלי.',
    ],
  },
  {
    slug: 'cannes', date: '2026-05-24', section: 'events', categories: ['world'], kicker: 'סקירה', minutes: 9, reviewer: 'yotam-eliraz',
    thumb: 'cannes', lines: ['קאן 2026'], subtitle: 'הזוכים, ההפתעות והסיפורים מאחורי הקלעים', teaser: 'הזוכים, ההפתעות ומאחורי הקלעים',
    summary: 'הקרנות בוקר מוקדמות, ויכוחים לוהטים ביציאה מהאולם וסרטים קטנים שמצאו פתאום קהל. מבט על מה שיישאר איתנו גם אחרי רשימת הזוכים.',
    deck: 'מעבר לשטיח האדום ולרשימת הזוכים: הסרטים שעשויים ללוות אותנו גם בעוד כמה שנים.',
    body: [
      'מאחורי השטיח האדום מסתתר פסטיבל אחר לגמרי: של הקרנות בוקר מוקדמות, של ויכוחים לוהטים ביציאה מהאולם, ושל סרטים קטנים שמוצאים פתאום קהל.',
      { type: 'image', photo: 'theatre', caption: 'אולם קולנוע, רגע לפני שהסרט מתחיל', credit: 'הדמיה' },
      { type: 'heading', text: 'מעבר לרשימת הזוכים' },
      'בסקירה הזו אנחנו מנסים להסתכל מעבר לרשימת הזוכים, ולשאול אילו סרטים ימשיכו ללוות אותנו גם בעוד כמה שנים.',
    ],
  },
  {
    slug: 'haifa-festival-guide', date: '2026-09-13', section: 'events', kicker: 'מדריך', minutes: 4, reviewer: 'yael-bar-on',
    thumb: 'haifa', lines: ['פסטיבל חיפה'], subtitle: 'מדריך לצופים', teaser: 'מדריך לצופים בפעם הראשונה',
    summary: 'איך בונים לוח צפייה, איך בוחרים מושב ולמה חשוב להשאיר רווחים בין הסרטים. כל מה שעוזר להישאר סקרנים גם בסרט הרביעי של היום.',
    deck: 'פעם ראשונה בפסטיבל? כך בונים לוח צפייה, בוחרים מושב ונשארים סקרנים גם בסרט הרביעי.',
    body: [
      'פעם ראשונה בפסטיבל? הכלל החשוב ביותר הוא להשאיר רווחים. בין סרט לסרט צריך זמן לאכול, לנשום ולדבר על מה שראיתם.',
      { type: 'quote', text: 'הכלל החשוב ביותר הוא להשאיר רווחים.' },
      'ריכזנו טיפים לבניית לוח צפייה, לבחירת מושבים ולשמירה על סקרנות גם בסרט הרביעי של היום. את שעות ההקרנה המדויקות בדקו תמיד באתר הפסטיבל.',
      { type: 'image', photo: 'projector', caption: 'האור שעושה את כל העבודה', credit: 'הדמיה' },
    ],
  },
  {
    slug: 'sci-fi-must-see', date: '2026-10-18', section: 'opinion', categories: ['world'], kicker: 'רשימה', minutes: 8, reviewer: 'yotam-eliraz',
    thumb: 'sci-fi', lines: ['10 סרטי המדע הבדיוני', 'שחייבים לראות'], cardTitle: 'מדע בדיוני', teaser: 'עשרה סרטים שחייבים לראות',
    summary: 'מדע בדיוני טוב לוקח פחד או תקווה של ההווה ושולח אותם לכוכב אחר. קלאסיקות שקטות לצד סרטים עמוסי אפקטים, עם רעיון אחד גדול.',
    deck: 'קלאסיקות שקטות לצד סרטים עמוסי אפקטים, ורעיון אחד גדול שמסרב להשתחרר.',
    body: [
      'מדע בדיוני טוב אף פעם לא עוסק באמת בעתיד. הוא לוקח פחד או תקווה של ההווה, שולח אותם לכוכב אחר, ונותן לנו להסתכל עליהם מרחוק.',
      { type: 'quote', text: 'מדע בדיוני טוב אף פעם לא עוסק באמת בעתיד.' },
      { type: 'image', photo: 'projector', caption: 'האור שעושה את כל העבודה', credit: 'הדמיה' },
      'הרשימה נעה בין קלאסיקות שקטות לבין סרטים עמוסי אפקטים, ומה שמחבר ביניהם הוא רעיון אחד גדול שמסרב להשתחרר.',
    ],
  },
  {
    slug: 'charlie-chaplin', date: '2026-10-04', section: 'opinion', categories: ['world'], kicker: 'רשימה', minutes: 7, reviewer: 'dana-sela',
    thumb: 'chaplin', lines: ['הסרטים הבולטים של', 'צ׳רלי צ׳פלין'], cardTitle: 'צ׳רלי צ׳פלין', teaser: 'הסרטים שכדאי להתחיל מהם',
    summary: 'הבדיחות עדיין מדויקות, הקצב חד, והעצב שמתחת לחיוך חשוף לגמרי. נקודות כניסה למי שעוד לא צפה, וסיבות לחזור למי שכבר מכיר.',
    deck: 'נקודות כניסה למי שעוד לא צפה, וסיבות לחזור למי שבטוח שהוא כבר מכיר.',
    body: [
      'מה שמפתיע בצפייה בצ׳פלין היום הוא כמה מעט הזדקן. הבדיחות מדויקות, הקצב חד, והעצב שמתחת לחיוך עדיין חשוף לגמרי.',
      { type: 'quote', text: 'העצב שמתחת לחיוך עדיין חשוף לגמרי.' },
      { type: 'image', photo: 'projector', caption: 'האור שעושה את כל העבודה', credit: 'הדמיה' },
      'בחרנו נקודות כניסה טובות למי שעוד לא צפה, וסיבות לחזור למי שבטוח שהוא כבר מכיר.',
    ],
  },
  {
    slug: 'israeli-coming-of-age', date: '2026-09-27', section: 'opinion', categories: ['israeli'], kicker: 'רשימה', minutes: 5, reviewer: 'yael-bar-on',
    thumb: 'coming-of-age', lines: ['5 סרטי התבגרות ישראליים', 'שכדאי להכיר'], cardTitle: 'סרטי התבגרות', teaser: 'חמישה סרטים ישראליים מומלצים',
    summary: 'קיץ ארוך, חברות שמשתנה ובית שפתאום נראה קטן מדי. חמישה סרטים ישראליים שמבינים שגיל ההתבגרות הוא משהו שנושאים, לא שלב שעוברים.',
    deck: 'קיץ ארוך, חברות שמשתנה ובית שפתאום נראה קטן מדי. חמישה סרטים שכדאי להכיר.',
    body: [
      'סרטי התבגרות הם המקום שבו הקולנוע הישראלי מרשה לעצמו להיות הכי פגיע: קיץ ארוך, חברות שמשתנה, ובית שפתאום נראה קטן מדי.',
      { type: 'quote', text: 'גיל ההתבגרות הוא לא שלב שעוברים, אלא משהו שנושאים.' },
      { type: 'image', photo: 'theatre', caption: 'אולם קולנוע, רגע לפני שהסרט מתחיל', credit: 'הדמיה' },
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
/** The two texts of every small card, the same on phones and desktop. */
export const cardTitle = (a: Article) => a.cardTitle ?? articleTitle(a)
export const cardText = (a: Article) => a.teaser ?? a.subtitle ?? ''
/** Title and subtitle on one line, for browser tabs, link previews and search. */
export const articleFullTitle = (a: Article) =>
  a.subtitle ? `${articleTitle(a)}${articleTitle(a).includes(':') ? ',' : ':'} ${a.subtitle}` : articleTitle(a)
/** Plain text of the running copy, for search. */
export const articleText = (a: Article) =>
  a.body
    .map((b) => (typeof b === 'string' ? b.replace(/\[(.+?)\]\(.+?\)/g, '$1').replaceAll('**', '') : b.type === 'image' ? b.caption : b.text))
    .join(' ')

export const articlePath = (a: Article) => `/article/${a.slug}`

/** Homepage curation. */
export const featured = pick('the-odyssey', 'backrooms', 'toy-story-5', 'until-he-returns')

export const spotlight = pick('why-we-still-go-to-the-movies')[0]

export type TopicTone = 'cream' | 'lavender' | 'dark'
export interface Topic {
  tone: TopicTone
  lines: string[]
  /** Link to the whole section, on phones. */
  all: string
  path: string
  items: Article[]
}

export const topics: Topic[] = [
  { tone: 'cream', lines: ['ביקורות חדשות'], all: 'לכל הביקורות', path: '/reviews', items: pick('small-things-like-these', 'black-notebooks', 'mission-impossible-8') },
  { tone: 'lavender', lines: ['אירועים'], all: 'לכל האירועים', path: '/events', items: pick('jerusalem-festival', 'cannes', 'haifa-festival-guide') },
  { tone: 'dark', lines: ['דעות'], all: 'לכל הדעות', path: '/opinions', items: pick('sci-fi-must-see', 'charlie-chaplin', 'israeli-coming-of-age') },
]
