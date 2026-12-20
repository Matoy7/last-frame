import type { Article } from './articles.ts'
import type { ReviewerId } from './reviewers.ts'

export interface Comment {
  id: string
  author: string
  /** Set when a member of the editorial team wrote it. */
  reviewer?: ReviewerId
  /** ISO time. */
  time: string
  text: string
  likes: number
  /** Id of the comment this one answers. */
  parent?: string
  /** Stored in the shared service: its like count already includes the visitor's like. */
  remote?: boolean
}

/** Sample readers' comments. Replace with the real service when there is one. */
const samples = [
  { author: 'מיכל אברהם', hours: 3, likes: 12, text: 'קראתי בנשימה אחת. יצאתי עם חשק לכבות את הטלפון וללכת לקולנוע עוד הערב.' },
  { author: 'איתי רוזן', hours: 6, likes: 5, text: 'לא מסכים עם הכול, אבל זה בדיוק סוג הכתיבה שחסר לי. תודה על הניסוח המדויק.' },
  { author: 'נועה פרץ', hours: 9, likes: 8, text: 'שלחתי לחברה שתמיד מתווכחת איתי על סרטים. עכשיו יש לנו על מה לדבר כל השבוע.' },
  { author: 'עומר דיין', hours: 14, likes: 3, text: 'הייתי שמח לקרוא עוד על הצילום ועל העבודה עם האור.' },
  { author: 'רותם שגב', hours: 20, likes: 9, text: 'הפסקה האחרונה נשארה איתי. כיף לקרוא ביקורת שלא ממהרת לשום מקום.' },
  { author: 'גיא לוינסון', hours: 27, likes: 4, text: 'מצטרף להמלצה, ומוסיף: כדאי לשבת קרוב למסך.' },
]

export function sampleComments(article: Article): Comment[] {
  const start = [...article.slug].reduce((sum, c) => sum + c.charCodeAt(0), 0) % samples.length
  const published = Date.parse(`${article.date}T08:00:00+02:00`)
  const at = (hours: number) => new Date(published + hours * 3_600_000).toISOString()
  const comments = [0, 1, 2]
    .map((n) => samples[(start + n) % samples.length])
    .sort((a, b) => a.hours - b.hours)
    .map(({ hours, ...c }, n): Comment => ({ ...c, id: `sample-${n}`, time: at(hours) }))
  const answer: Comment = {
    id: 'sample-reply', parent: 'sample-0', author: '', reviewer: article.reviewer, likes: 2,
    time: at(30), text: 'תודה על הקריאה! נשמח לשמוע מה חשבתם אחרי הצפייה.',
  }
  return [...comments, answer]
}
