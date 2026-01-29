/**
 * PA Permit Prep - App shell: routing and question loading
 */
(function () {
  const VIEW_IDS = ['view-home', 'view-study', 'view-practice', 'view-review'];
  let questions = [];

  function getRoute() {
    const hash = window.location.hash.slice(1) || 'home';
    return hash;
  }

  function showView(route) {
    const id = route === 'home' ? 'view-home' : 'view-' + route;
    VIEW_IDS.forEach(function (vid) {
      const el = document.getElementById(vid);
      if (el) el.classList.toggle('hidden', vid !== id);
    });
    document.querySelectorAll('.main-nav a').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-route') === route);
    });
    return id;
  }

  function loadQuestions() {
    return fetch('data/questions.json')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        questions = Array.isArray(data) ? data : (data.questions || []);
        return questions;
      });
  }

  function getQuestions() {
    return questions;
  }

  function init() {
    function fireRoute(route) {
      if (typeof window.studyOnRoute === 'function' && route === 'study') window.studyOnRoute();
      if (typeof window.practiceOnRoute === 'function' && route === 'practice') window.practiceOnRoute();
      if (typeof window.reviewOnRoute === 'function' && route === 'review') window.reviewOnRoute();
    }

    loadQuestions().then(function () {
      const route = getRoute();
      showView(route);
      fireRoute(route);
    });

    window.addEventListener('hashchange', function () {
      const route = getRoute();
      showView(route);
      fireRoute(route);
    });

    document.querySelectorAll('.main-nav a[data-route]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        const route = a.getAttribute('data-route');
        if (route && route !== 'home') {
          window.location.hash = route;
        } else {
          window.location.hash = '';
        }
        e.preventDefault();
      });
    });
  }

  window.PAPermitApp = {
    getRoute: getRoute,
    showView: showView,
    getQuestions: getQuestions,
    loadQuestions: loadQuestions,
    init: init
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
