# Deep Learning, Step by Step

A study website in simple English for a deep learning exam:

- 12 lectures with 47 interactive animations, practice tasks with solutions, exam questions and quizzes
- **Calculate**: 72 kinds of exam calculations. Every task has new numbers, the site checks the result, and the solution shows every step
- **Cards**: exam questions, formulas and words. A card that you know comes back after 1, 3, 7, 16 and 35 days
- **12 mock exams** with clock, points table, grade and advice. They can be printed without the solutions
- **Videos**: 54 lessons in Hindi with English maths. The site remembers where you stopped and what you have watched
- **Study view** in lectures 01 to 03: the video stays on the left while you read its text on the right, and the next video comes with the next topic. The line between them can be moved
- Formula page, word list, and a search over everything (Ctrl+K)

## Open it
Double-click `index.html`. It works without internet and without installation. Your progress is saved in the browser, only on your computer. On the start page you can save it to a file and load it on another device.

## Share it
Upload the contents of this `website` folder to any static host (GitHub Pages, Netlify, Cloudflare Pages).
Upload only this folder. The course PDFs and exercises are for private use and must not be published.

## Change it
- Lectures, exams, formulas and words: `js/content/`. In every quiz question, the first option is the correct one. The page shuffles them.
- Calculations and cards: `js/train/`
- Page with all videos: `js/videos.js` reads them from the lecture texts, so a new video appears there by itself
- Pages: `js/pages/`. The list of addresses is in `js/app.js`
- Study view: `js/pages/study.js` and `css/study.css`. `PARTS` in `js/study.js` lists the parts of the course that have it. After a change, also run `node --test website-tests/study-view.browser.mjs`. It needs Chrome
- Animations: `js/widgets/`
- Video lessons: `videos/`, shown with `<figure class="lesson-video">` in the lecture text
- Colours and basic layout: `css/style.css`. Pages, phones and print: `css/pages.css`. Animations: `css/widgets.css`

After a change, run the tests in the folder above this one: `node --test website-tests/`. They calculate the numbers a second time. Then look at the page that you changed.

Third-party files: KaTeX (MIT) and the fonts Schibsted Grotesk (OFL) and Latin Modern (GUST Font License). Their licences are in `vendor/`.
