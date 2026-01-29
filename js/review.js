/**
 * PA Permit Prep - Review mode: questions marked wrong or missed on practice test (from localStorage)
 */
(function () {
  const STORAGE_KEY_WRONG = 'pa_permit_wrong_ids';

  function getWrongIds() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_WRONG);
      if (!raw) return [];
      const ids = JSON.parse(raw);
      return Array.isArray(ids) ? ids : [];
    } catch (_) {
      return [];
    }
  }

  function removeWrongId(id) {
    const ids = getWrongIds().filter(function (x) { return x !== id; });
    localStorage.setItem(STORAGE_KEY_WRONG, JSON.stringify(ids));
  }

  function setWrongIds(ids) {
    localStorage.setItem(STORAGE_KEY_WRONG, JSON.stringify(ids));
  }

  function getQuestions() {
    return window.PAPermitApp && window.PAPermitApp.getQuestions ? window.PAPermitApp.getQuestions() : [];
  }

  function getReviewQuestions(allQuestions, wrongIds) {
    const idSet = {};
    wrongIds.forEach(function (id) { idSet[id] = true; });
    return allQuestions.filter(function (q) { return idSet[q.id]; });
  }

  function escapeHtml(s) {
    if (typeof s !== 'string') return '';
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function escapeAttr(s) {
    if (typeof s !== 'string') return '';
    return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function renderQuestion(question, index, total, selectedIndex, showAnswer) {
    const correctIndex = question.correct;
    const correctAnswer = question.choices[correctIndex];
    const isCorrect = selectedIndex === correctIndex;
    const name = 'review-choice';

    let html = '<div class="question-block">';
    if (question.image) {
      html += '<img src="' + escapeAttr(question.image) + '" alt="Traffic sign" class="question-image" loading="lazy">';
    }
    html += '<h3>' + escapeHtml(question.question) + '</h3>';
    html += '<ul class="choices">';
    question.choices.forEach(function (c, i) {
      const checked = selectedIndex === i ? ' checked' : '';
      let cls = '';
      if (showAnswer) {
        if (i === correctIndex) cls = ' correct';
        else if (i === selectedIndex && selectedIndex !== correctIndex) cls = ' wrong';
      }
      html += '<li class="' + cls + '"><label><input type="radio" name="' + name + '" value="' + i + '" data-index="' + i + '"' + checked + '> <span>' + escapeHtml(c) + '</span></label></li>';
    });
    html += '</ul>';

    if (showAnswer) {
      html += '<div class="answer-feedback ' + (isCorrect ? 'correct' : 'wrong') + '">';
      html += '<strong>' + (isCorrect ? 'Correct.' : 'Correct answer: ' + escapeHtml(correctAnswer)) + '</strong>';
      if (question.explanation) {
        html += '<div class="explanation">' + escapeHtml(question.explanation) + '</div>';
      }
      html += '</div>';
    }
    html += '</div>';
    return html;
  }

  function getSelectedIndex() {
    const checked = document.querySelector('#view-review input[name="review-choice"]:checked');
    return checked ? parseInt(checked.getAttribute('data-index'), 10) : -1;
  }

  function bindReview() {
    const allQuestions = getQuestions();
    const wrongIds = getWrongIds();
    const reviewQuestions = getReviewQuestions(allQuestions, wrongIds);

    const emptyEl = document.getElementById('review-empty');
    const contentEl = document.getElementById('review-content');
    const actionsEl = document.getElementById('review-actions');
    const prevBtn = document.getElementById('review-prev');
    const nextBtn = document.getElementById('review-next');
    const submitBtn = document.getElementById('review-submit');
    const removeBtn = document.getElementById('review-remove');

    if (!reviewQuestions.length) {
      emptyEl.classList.remove('hidden');
      contentEl.classList.add('hidden');
      actionsEl.classList.add('hidden');
      return;
    }

    emptyEl.classList.add('hidden');
    contentEl.classList.remove('hidden');
    actionsEl.classList.remove('hidden');

    var progressEl = document.getElementById('review-progress');
    if (progressEl) progressEl.textContent = 'Question 1 of ' + reviewQuestions.length + ' in your review list.';

    let currentIndex = 0;
    let answered = false;

    function showQuestion() {
      const q = reviewQuestions[currentIndex];
      const selected = answered ? getSelectedIndex() : -1;
      contentEl.innerHTML = renderQuestion(q, currentIndex, reviewQuestions.length, selected, answered);
      answered = false;
      submitBtn.textContent = 'Show Answer';
      if (progressEl) progressEl.textContent = 'Question ' + (currentIndex + 1) + ' of ' + reviewQuestions.length + ' in your review list.';

      prevBtn.disabled = currentIndex <= 0;
      nextBtn.disabled = currentIndex >= reviewQuestions.length - 1;
    }

    function toNext() {
      if (currentIndex < reviewQuestions.length - 1) {
        currentIndex++;
        showQuestion();
      }
    }

    function toPrev() {
      if (currentIndex > 0) {
        currentIndex--;
        showQuestion();
      }
    }

    function onSubmit() {
      if (answered) {
        toNext();
        return;
      }
      const selected = getSelectedIndex();
      if (selected < 0) {
        alert('Please select an answer.');
        return;
      }
      answered = true;
      const q = reviewQuestions[currentIndex];
      contentEl.innerHTML = renderQuestion(q, currentIndex, reviewQuestions.length, selected, true);
      submitBtn.textContent = 'Next';
    }

    function onRemoveFromReview() {
      const q = reviewQuestions[currentIndex];
      if (q && q.id) {
        removeWrongId(q.id);
        reviewQuestions.splice(currentIndex, 1);
        if (reviewQuestions.length === 0) {
          emptyEl.classList.remove('hidden');
          contentEl.classList.add('hidden');
          actionsEl.classList.add('hidden');
          contentEl.innerHTML = '';
          return;
        }
        if (currentIndex >= reviewQuestions.length) currentIndex = reviewQuestions.length - 1;
      }
      showQuestion();
    }

    prevBtn.addEventListener('click', toPrev);
    nextBtn.addEventListener('click', function () {
      if (answered) toNext();
      else onSubmit();
    });
    submitBtn.addEventListener('click', onSubmit);
    removeBtn.addEventListener('click', onRemoveFromReview);

    showQuestion();
  }

  window.reviewOnRoute = bindReview;
})();
