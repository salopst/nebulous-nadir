// Blackadder Quiz Engine
document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const allowedQuizzes = new Set(['characters', 'quotes', 'world-trivia']);
  const requestedQuiz = urlParams.get('quiz') || 'characters';
  const quizId = allowedQuizzes.has(requestedQuiz) ? requestedQuiz : 'characters';

  let currentQuestions = [];
  let currentIndex = 0;
  let score = 0;

  const titleEl = document.getElementById('quiz-title');
  const descEl = document.getElementById('quiz-desc');
  const questionText = document.getElementById('question-text');
  const optionsContainer = document.getElementById('options-container');
  const explanationBox = document.getElementById('explanation-box');
  const progressBar = document.getElementById('progress-bar');
  const nextBtn = document.getElementById('next-btn');

  const quizApp = document.getElementById('quiz-app');
  const resultsView = document.getElementById('results-view');
  const scoreText = document.getElementById('score-text');
  const scoreComment = document.getElementById('score-comment');

  // Load JSON
  fetch(`./data/${quizId}.json`)
    .then(res => {
      if (!res.ok) throw new Error('Quiz data not found');
      return res.json();
    })
    .then(data => {
      titleEl.textContent = data.title;
      descEl.textContent = data.description;
      if (!Array.isArray(data.questions) || data.questions.length === 0) {
        throw new Error('Quiz contains no questions');
      }
      currentQuestions = data.questions;
      showQuestion();
    })
    .catch(err => {
      titleEl.textContent = "Error Loading Quiz";
      descEl.textContent = "The quiz could not load. Serve the site over HTTP and check that the quiz data files are present.";
      console.error(err);
    });

  function showQuestion() {
    const q = currentQuestions[currentIndex];
    document.body.dataset.quizSeries = q.series || 'all';
    questionText.textContent = `Q${currentIndex + 1}. ${q.question}`;
    optionsContainer.innerHTML = '';
    explanationBox.style.display = 'none';
    nextBtn.style.display = 'none';

    // Update progress
    const pct = ((currentIndex) / currentQuestions.length) * 100;
    progressBar.style.width = `${pct}%`;

    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.textContent = opt;
      btn.addEventListener('click', () => selectAnswer(idx, q.correct_index, q.explanation));
      optionsContainer.appendChild(btn);
    });
  }

  function selectAnswer(selectedIdx, correctIdx, explanation) {
    const buttons = optionsContainer.querySelectorAll('.option-btn');
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === correctIdx) {
        btn.classList.add('correct');
      } else if (idx === selectedIdx) {
        btn.classList.add('incorrect');
      }
    });

    if (selectedIdx === correctIdx) {
      score++;
    }

    if (explanation) {
      explanationBox.textContent = explanation;
      explanationBox.style.display = 'block';
    }

    if (currentIndex < currentQuestions.length - 1) {
      nextBtn.textContent = 'Next Question →';
    } else {
      nextBtn.textContent = 'See Final Results →';
    }
    nextBtn.style.display = 'inline-block';
  }

  nextBtn.addEventListener('click', () => {
    currentIndex++;
    if (currentIndex < currentQuestions.length) {
      showQuestion();
    } else {
      showResults();
    }
  });

  function showResults() {
    quizApp.style.display = 'none';
    resultsView.style.display = 'block';
    scoreText.textContent = `${score} / ${currentQuestions.length}`;

    const pct = (score / currentQuestions.length) * 100;
    if (pct === 100) {
      scoreComment.textContent = "A triumph! Lord Blackadder himself would be forced to pay you a grudging compliment.";
    } else if (pct >= 70) {
      scoreComment.textContent = "Splendid effort! You clearly have a cunning plan or two up your sleeve.";
    } else if (pct >= 40) {
      scoreComment.textContent = "Not bad, but your knowledge is about as thin as Baldrick's turnip soup.";
    } else {
      scoreComment.textContent = "Utter catastrophe! Baldrick appears to have written your answers for you.";
    }
  }
});
