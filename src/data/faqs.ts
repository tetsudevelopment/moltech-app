export const FAQS = [
  { id: 'faq-rent', questionKey: 'faqs.rent.question', answerKey: 'faqs.rent.answer' },
  { id: 'faq-price', questionKey: 'faqs.price.question', answerKey: 'faqs.price.answer' },
  { id: 'faq-return', questionKey: 'faqs.return.question', answerKey: 'faqs.return.answer' },
  { id: 'faq-overdue', questionKey: 'faqs.overdue.question', answerKey: 'faqs.overdue.answer' },
  { id: 'faq-payment', questionKey: 'faqs.payment.question', answerKey: 'faqs.payment.answer' },
  {
    id: 'faq-not-charging',
    questionKey: 'faqs.notCharging.question',
    answerKey: 'faqs.notCharging.answer',
  },
  { id: 'faq-cancel', questionKey: 'faqs.cancel.question', answerKey: 'faqs.cancel.answer' },
  { id: 'faq-damaged', questionKey: 'faqs.damaged.question', answerKey: 'faqs.damaged.answer' },
] as const;

export type Faq = (typeof FAQS)[number];
