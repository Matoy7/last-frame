/** The bios are placeholders, marked as such in the text. Replace each with the writer's own words, two or three lines. */
export const reviewers = {
  'dana-sela': {
    name: 'דנה סלע',
    role: 'מבקרת קולנוע',
    bio: 'טקסט זמני. כאן תבוא היכרות אישית עם דנה: אילו סרטים מסקרנים אותה, מה היא מחפשת כשהיא כותבת ביקורת, ולאיזה סרט היא חוזרת שוב ושוב.',
  },
  'yotam-eliraz': {
    name: 'יותם אלירז',
    role: 'עורך ראשי',
    bio: 'טקסט זמני. כאן תבוא היכרות אישית עם יותם: איך הוא רואה את תפקיד המגזין, אילו סרטים מסקרנים אותו, ומה הקשר האישי שלו לקולנוע.',
  },
  'yael-bar-on': {
    name: 'יעל בר און',
    role: 'מבקרת קולנוע',
    bio: 'טקסט זמני. כאן תבוא היכרות אישית עם יעל: על אילו סרטים היא אוהבת לכתוב, מה חשוב לה להראות לקוראים, ומה משך אותה לקולנוע.',
  },
} as const

export type ReviewerId = keyof typeof reviewers
