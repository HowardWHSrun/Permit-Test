/**
 * PA Permit Prep - Practice test: 18 random questions, grade, pass/fail, save wrong for review
 */
(function () {
  const PRACTICE_SIZE = 18;
  const PASSING_SCORE = 15;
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

  function addWrongIds(ids) {
    const existing = getWrongIds();
    ids.forEach(function (id) {
      if (existing.indexOf(id) === -1) existing.push(id);
    });
    localStorage.setItem(STORAGE_KEY_WRONG, JSON.stringify(existing));
  }

  function getQuestions() {
    return window.PAPermitApp && window.PAPermitApp.getQuestions ? window.PAPermitApp.getQuestions() : [];
  }

  function shuffle(array) {
    const a = array.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickRandom(questions, n) {
    if (questions.length <= n) return shuffle(questions);
    const shuffled = shuffle(questions);
    return shuffled.slice(0, n);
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

  function renderPracticeQuestion(question, questionNumber, selectedIndex) {
    const name = 'practice-choice-' + questionNumber;
    let html = '<div class="question-block">';
    if (question.image) {
      html += '<img src="' + escapeAttr(question.image) + '" alt="Traffic sign" class="question-image" loading="lazy">';
    }
    html += '<h3>' + escapeHtml(question.question) + '</h3>';
    html += '<ul class="choices">';
    question.choices.forEach(function (c, i) {
      const id = name + '-' + i;
      const checked = selectedIndex === i ? ' checked' : '';
      html += '<li><label><input type="radio" name="' + name + '" value="' + i + '" data-index="' + i + '"' + checked + '> <span>' + escapeHtml(c) + '</span></label></li>';
    });
    html += '</ul>';
    html += '</div>';
    return html;
  }

  function getSelectedForQuestion(questionNumber) {
    const checked = document.querySelector('input[name="practice-choice-' + questionNumber + '"]:checked');
    return checked ? parseInt(checked.getAttribute('data-index'), 10) : -1;
  }

  function bindPractice() {
    const questions = getQuestions();
    if (!questions.length) {
      document.getElementById('practice-start').innerHTML = '<p>No questions loaded.</p>';
      return;
    }

    let practiceSet = [];
    let currentQuestionIndex = 0;
    var selectedAnswers = [];
    const startDiv = document.getElementById('practice-start');
    const testDiv = document.getElementById('practice-test');
    const resultsDiv = document.getElementById('practice-results');
    const contentEl = document.getElementById('practice-content');
    const indexEl = document.getElementById('practice-index');
    const prevBtn = document.getElementById('practice-prev');
    const nextBtn = document.getElementById('practice-next');
    const gradeBtn = document.getElementById('practice-grade');
    const beginBtn = document.getElementById('practice-begin');

    function startTest() {
      practiceSet = pickRandom(questions, Math.min(PRACTICE_SIZE, questions.length));
      selectedAnswers = new Array(practiceSet.length).fill(-1);
      currentQuestionIndex = 0;
      startDiv.classList.add('hidden');
      testDiv.classList.remove('hidden');
      resultsDiv.classList.add('hidden');
      showPracticeQuestion();
    }

    function saveCurrentSelection() {
      const sel = getSelectedForQuestion(currentQuestionIndex);
      if (sel >= 0) selectedAnswers[currentQuestionIndex] = sel;
    }

    function showPracticeQuestion() {
      const q = practiceSet[currentQuestionIndex];
      const selected = selectedAnswers[currentQuestionIndex] >= 0 ? selectedAnswers[currentQuestionIndex] : getSelectedForQuestion(currentQuestionIndex);
      if (selected >= 0) selectedAnswers[currentQuestionIndex] = selected;
      contentEl.innerHTML = renderPracticeQuestion(q, currentQuestionIndex, selected);
      contentEl.querySelectorAll('input[type="radio"]').forEach(function (radio) {
        radio.addEventListener('change', function () {
          selectedAnswers[currentQuestionIndex] = parseInt(radio.getAttribute('data-index'), 10);
        });
      });
      indexEl.textContent = currentQuestionIndex + 1;
      prevBtn.disabled = currentQuestionIndex <= 0;
      nextBtn.disabled = currentQuestionIndex >= practiceSet.length - 1;
    }

    function toPrev() {
      saveCurrentSelection();
      if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        showPracticeQuestion();
      }
    }

    function toNext() {
      saveCurrentSelection();
      if (currentQuestionIndex < practiceSet.length - 1) {
        currentQuestionIndex++;
        showPracticeQuestion();
      }
    }

    function gradeTest() {
      saveCurrentSelection();
      let correct = 0;
      const wrongQuestions = [];
      practiceSet.forEach(function (q, i) {
        const selected = selectedAnswers[i] >= 0 ? selectedAnswers[i] : -1;
        if (selected === q.correct) correct++;
        else wrongQuestions.push({ question: q, selected: selected, index: i });
      });

      const passed = correct >= PASSING_SCORE;
      resultsDiv.className = passed ? 'pass' : 'fail';
      resultsDiv.innerHTML = '';
      const h3 = document.createElement('h3');
      h3.textContent = passed ? 'You passed!' : 'You did not pass.';
      resultsDiv.appendChild(h3);
      const p = document.createElement('p');
      p.textContent = 'Score: ' + correct + ' out of ' + practiceSet.length + '. You need ' + PASSING_SCORE + ' correct to pass.';
      resultsDiv.appendChild(p);

      if (wrongQuestions.length > 0) {
        const wrongList = document.createElement('div');
        wrongList.className = 'wrong-list';
        const wrongTitle = document.createElement('h4');
        wrongTitle.textContent = 'Questions you missed:';
        wrongList.appendChild(wrongTitle);
        wrongQuestions.forEach(function (item) {
          const q = item.question;
          const correctAnswer = q.choices[q.correct];
          const div = document.createElement('div');
          div.className = 'wrong-item';
          let itemHtml = '';
          if (q.image) {
            itemHtml += '<img src="' + escapeAttr(q.image) + '" alt="Sign" class="question-image" loading="lazy">';
          }
          itemHtml += '<p><strong>' + escapeHtml(q.question) + '</strong></p><p>Correct answer: ' + escapeHtml(correctAnswer) + '</p>' + (q.explanation ? '<p class="explanation">' + escapeHtml(q.explanation) + '</p>' : '');
          div.innerHTML = itemHtml;
          wrongList.appendChild(div);
        });
        resultsDiv.appendChild(wrongList);

        const saveBtn = document.createElement('button');
        saveBtn.textContent = 'Save wrong answers for Review';
        saveBtn.addEventListener('click', function () {
          const ids = wrongQuestions.map(function (item) { return item.question.id; });
          addWrongIds(ids);
          saveBtn.textContent = 'Saved. Go to Review to study them.';
          saveBtn.disabled = true;
        });
        resultsDiv.appendChild(saveBtn);
      }

      const newBtn = document.createElement('button');
      newBtn.textContent = 'New Practice Test';
      newBtn.addEventListener('click', function () {
        testDiv.classList.add('hidden');
        resultsDiv.classList.add('hidden');
        startDiv.classList.remove('hidden');
        practiceSet = [];
      });
      resultsDiv.appendChild(newBtn);

      testDiv.classList.add('hidden');
      resultsDiv.classList.remove('hidden');
    }

    beginBtn.addEventListener('click', startTest);
    prevBtn.addEventListener('click', toPrev);
    nextBtn.addEventListener('click', toNext);
    gradeBtn.addEventListener('click', gradeTest);
  }

  window.practiceOnRoute = bindPractice;
})();
