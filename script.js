// Game State
let currentLevel = 'easy';
let currentQuestion = null;
let currentQuestionIndex = 0; // Keeps track of how many questions asked in this session
let score = 0;
let timer;
let timeLeft = 15;
let correctAnswers = 0;
const TIME_PER_QUESTION = 15;
const QUESTIONS_PER_ROUND = 10; // Number of questions per round before "Level Complete"

// Track used question IDs to prevent repetition
// Structure: { easy: [1, 2, ...], medium: [], hard: [] }
let usedQuestionIds = {
    easy: [],
    medium: [],
    hard: []
};

// ... (DOM Elements - existing code) ...

// Game Logic
function startQuiz(level) {
    currentLevel = level;
    currentQuestionIndex = 0;
    score = 0;
    correctAnswers = 0;

    // Update UI
    levelIndicator.textContent = level.charAt(0).toUpperCase() + level.slice(1);

    showScreen(quizScreen);
    loadQuestion();
}

function getRandomQuestion(level) {
    const allLevelQuestions = questionsData[level];

    // Filter out used questions
    const availableQuestions = allLevelQuestions.filter(q => !usedQuestionIds[level].includes(q.id));

    // If all questions used, reset for this level (or show completion message first)
    if (availableQuestions.length === 0) {
        usedQuestionIds[level] = []; // Reset used IDs for this level
        return getRandomQuestion(level); // Try again with fresh pool
    }

    // Pick random question
    const randomIndex = Math.floor(Math.random() * availableQuestions.length);
    const question = availableQuestions[randomIndex];

    // Mark as used
    usedQuestionIds[level].push(question.id);

    return question;
}

function loadQuestion() {
    resetState();

    if (currentQuestionIndex >= QUESTIONS_PER_ROUND) {
        showResults();
        return;
    }

    // Get a random unique question
    currentQuestion = getRandomQuestion(currentLevel);

    questionText.textContent = currentQuestion.question;
    questionCountDisplay.textContent = `${currentQuestionIndex + 1}/${QUESTIONS_PER_ROUND}`;
    scoreDisplay.textContent = score;

    optionBtns.forEach((btn, index) => {
        btn.textContent = currentQuestion.options[index];
        btn.disabled = false;
        btn.classList.remove('correct', 'wrong', 'disabled');
        // Clear old event listeners (optional, but cleaner)
    });

    startTimer();
}

function handleTimeOut() {
    optionBtns.forEach(btn => {
        btn.disabled = true;
        btn.classList.add('disabled');
    });

    // Highlight correct answer
    optionBtns[currentQuestion.answer].classList.add('correct');

    setTimeout(nextQuestion, 2000);
}

function checkAnswer(selectedIndex, selectedBtn) {
    clearInterval(timer);

    optionBtns.forEach(btn => {
        btn.disabled = true;
        btn.classList.add('disabled');
    });

    if (selectedIndex === currentQuestion.answer) {
        score += 10;
        correctAnswers++;
        selectedBtn.classList.add('correct');
        playSound('correct');
    } else {
        selectedBtn.classList.add('wrong');
        optionBtns[currentQuestion.answer].classList.add('correct');
        playSound('wrong');
    }

    scoreDisplay.textContent = score;
    setTimeout(nextQuestion, 1500); // 1.5s delay
}

function nextQuestion() {
    currentQuestionIndex++;
    loadQuestion();
}

function showResults() {
    showScreen(resultScreen);

    totalQuestionsDisplay.textContent = QUESTIONS_PER_ROUND;
    correctAnswersDisplay.textContent = correctAnswers;

    // Animate Score
    let tempScore = 0;
    const scoreInterval = setInterval(() => {
        if (tempScore < score) {
            tempScore++;
            finalScore.textContent = tempScore;
        } else {
            finalScore.textContent = score;
            clearInterval(scoreInterval);
        }
    }, 20);

    // Feedback
    const percentage = (correctAnswers / QUESTIONS_PER_ROUND) * 100;
    if (percentage === 100) {
        feedbackText.textContent = "Perfect! You're a Legend! 🏆";
        feedbackText.style.color = "#00b894";
    } else if (percentage >= 60) {
        feedbackText.textContent = "Great Job! Keep it up! 👍";
        feedbackText.style.color = "#0984e3";
    } else {
        feedbackText.textContent = "Practice makes perfect! 💪";
        feedbackText.style.color = "#d63031";
    }
}
