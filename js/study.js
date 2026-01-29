/**
 * PA Permit Prep - Study mode: browse all questions with show answer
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

  function addWrongId(id) {
    const ids = getWrongIds();
    if (ids.indexOf(id) === -1) ids.push(id);
    localStorage.setItem(STORAGE_KEY_WRONG, JSON.stringify(ids));
  }

  function getQuestions() {
    return window.PAPermitApp && window.PAPermitApp.getQuestions ? window.PAPermitApp.getQuestions() : [];
  }

  function escapeAttr(s) {
    if (typeof s !== 'string') return '';
    return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function renderQuestion(question, index, total, selectedIndex, showAnswer) {
    const correctIndex = question.correct;
    const correctAnswer = question.choices[correctIndex];
    const isCorrect = selectedIndex === correctIndex;
    const name = 'study-choice';

    let html = '<div class="question-block">';
    if (question.image) {
      html += '<img src="' + escapeAttr(question.image) + '" alt="Traffic sign" class="question-image" loading="lazy">';
    }
    html += '<h3>' + escapeHtml(question.question) + '</h3>';
    html += '<ul class="choices">';
    question.choices.forEach(function (c, i) {
      const id = name + '-' + index + '-' + i;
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

  function escapeHtml(s) {
    if (typeof s !== 'string') return '';
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function getSelectedIndex() {
    const checked = document.querySelector('#view-study input[name="study-choice"]:checked');
    return checked ? parseInt(checked.getAttribute('data-index'), 10) : -1;
  }

  function bindStudy() {
    const questions = getQuestions();
    if (!questions.length) {
      document.getElementById('study-content').innerHTML = '<p>No questions loaded. Check data/questions.json.</p>';
      return;
    }

    let currentIndex = 0;
    let answered = false;

    const contentEl = document.getElementById('study-content');
    const indexEl = document.getElementById('study-index');
    const totalEl = document.getElementById('study-total');
    const prevBtn = document.getElementById('study-prev');
    const nextBtn = document.getElementById('study-next');
    const submitBtn = document.getElementById('study-submit');
    const wrongBtn = document.getElementById('study-wrong');

    totalEl.textContent = questions.length;

    function showQuestion() {
      const q = questions[currentIndex];
      const selected = answered ? getSelectedIndex() : -1;
      contentEl.innerHTML = renderQuestion(q, currentIndex, questions.length, selected, answered);
      indexEl.textContent = currentIndex + 1;
      answered = false;
      submitBtn.textContent = 'Show Answer';

      if (currentIndex <= 0) prevBtn.disabled = true;
      else prevBtn.disabled = false;
      if (currentIndex >= questions.length - 1) nextBtn.disabled = true;
      else nextBtn.disabled = false;
    }

    function toNext() {
      if (currentIndex < questions.length - 1) {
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
      const q = questions[currentIndex];
      contentEl.innerHTML = renderQuestion(q, currentIndex, questions.length, selected, true);
      submitBtn.textContent = 'Next';
    }

    function onMarkWrong() {
      const q = questions[currentIndex];
      if (q && q.id) addWrongId(q.id);
      toNext();
    }

    prevBtn.addEventListener('click', toPrev);
    nextBtn.addEventListener('click', function () {
      if (answered) toNext();
      else onSubmit();
    });
    submitBtn.addEventListener('click', onSubmit);
    wrongBtn.addEventListener('click', onMarkWrong);

    showQuestion();
  }

  window.studyOnRoute = bindStudy;
})();
