// 间隔复习：学过的课隔几天考一题。答对间隔拉长，答错回到第二天。
export const REVIEW_DAYS = [1, 3, 7, 14, 30];

export function addDays(day, count) {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date + count).toLocaleDateString('sv-SE');
}

/** 通过一节课后写入第一次复习的日期 */
export const firstReview = today => ({ step: 0, due: addDays(today, REVIEW_DAYS[0]) });

export function gradeReview(review, correct, today) {
  const step = correct ? Math.min((review?.step ?? -1) + 1, REVIEW_DAYS.length - 1) : 0;
  return { step, due: addDays(today, REVIEW_DAYS[step]) };
}

/**
 * 找出今天该考的题，最久没复习的排前面。
 * @param {object} progress 每节课的进度
 * @param {{id:string,title:string}[]} lessons
 * @param {(id:string)=>object[]} quizzesOf 这节课的选择题
 */
export function dueReviews(progress, lessons, quizzesOf, today, { exclude, limit = 2 } = {}) {
  return lessons
    .filter(lesson => lesson.id !== exclude && progress[lesson.id]?.passed && quizzesOf(lesson.id).length)
    .map(lesson => ({ lesson, review: progress[lesson.id].review }))
    .filter(({ review }) => !review || review.due <= today)
    .sort((a, b) => (a.review?.due ?? '').localeCompare(b.review?.due ?? ''))
    .slice(0, limit)
    .map(({ lesson, review }) => {
      const quizzes = quizzesOf(lesson.id);
      return { lessonId: lesson.id, title: lesson.title, quiz: quizzes[(review?.step ?? 0) % quizzes.length] };
    });
}
