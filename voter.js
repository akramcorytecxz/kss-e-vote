document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('voter-module')) {
        const db = evAPI.getDatabase();
        if (db.system_status && !db.system_status.enabled) {
            document.body.innerHTML = `
                <div class="system-disabled-message">
                    <h1><i class="fas fa-exclamation-triangle"></i> System is Currently Disabled</h1>
                    <p>The voting system is currently offline. Please contact the ICT administrator for more information.</p>
                </div>
            `;
            return;
        }
        initVoterModule();
    }
});

function initVoterModule() {
    // State management
    const state = {
        currentScreen: 'auth',
        studentId: '',
        studentInfo: null,
        posts: [],
        currentPostIndex: 0,
        selections: {}
    };

    // DOM Elements
    const screens = {
        auth: document.getElementById('auth-screen'),
        guidelines: document.getElementById('guidelines-screen'),
        ballot: document.getElementById('ballot-screen'),
        review: document.getElementById('review-screen'),
        confirmation: document.getElementById('confirmation-screen')
    };

    // Authentication elements
    const studentIdInput = document.getElementById('voter-student-id');
    const studentNameInput = document.getElementById('voter-name');
    const studentClassInput = document.getElementById('voter-class');
    const studentHouseInput = document.getElementById('voter-house');
    const authContinueBtn = document.getElementById('auth-continue');

    // Guidelines elements
    const guidelinesAgree = document.getElementById('guidelines-agree');
    const guidelinesContinueBtn = document.getElementById('guidelines-continue');
    const guidelinesContent = document.getElementById('guidelines-content');

    // Ballot elements
    const postTitle = document.getElementById('post-title');
    const currentStep = document.getElementById('current-step');
    const totalSteps = document.getElementById('total-steps');
    const candidatesContainer = document.getElementById('candidates-container');
    const confirmSelection = document.getElementById('confirm-selection');
    const ballotContinueBtn = document.getElementById('ballot-continue');

    // Review elements
    const reviewSummary = document.getElementById('review-summary');
    const editBallotBtn = document.getElementById('edit-ballot');
    const submitVoteBtn = document.getElementById('submit-vote');

    // Confirmation elements
    const returnToAuthBtn = document.getElementById('return-to-auth');

    // Theme toggle
    const themeToggle = document.getElementById('voter-theme-toggle');
    themeToggle.addEventListener('click', function () {
        document.body.classList.toggle('dark-mode');
        localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
    });

    // Load saved theme
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
    }

    // Get student ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const studentIdFromUrl = urlParams.get('studentId');
    if (studentIdFromUrl) {
        studentIdInput.value = studentIdFromUrl;
        verifyStudentId();
    }

    // Verify student ID
    function verifyStudentId() {
        const id = studentIdInput.value.trim();
        if (!id) return;

        const voter = evAPI.getVoter(id);

        if (voter) {
            if (voter.voted) {
                alert('This student ID has already voted. Each student can only vote once.');
                resetAuthForm();
                return;
            }

            studentNameInput.value = voter.name;
            studentClassInput.value = voter.className;
            studentHouseInput.value = voter.house;
            state.studentId = id;
            state.studentInfo = voter;
            authContinueBtn.disabled = false;
        } else {
            alert('Student ID not found. Please check your ID and try again.');
            resetAuthForm();
        }
    }

    // Reset authentication form
    function resetAuthForm() {
        studentIdInput.value = '';
        studentNameInput.value = '';
        studentClassInput.value = '';
        studentHouseInput.value = '';
        authContinueBtn.disabled = true;
        state.studentId = '';
        state.studentInfo = null;
    }

    // Toggle guidelines continue button
    function toggleGuidelinesContinue() {
        guidelinesContinueBtn.disabled = !guidelinesAgree.checked;
    }

    // Start the voting process
    function startVotingProcess() {
        state.posts = evAPI.getPosts().filter(post => post.active);
        state.currentPostIndex = 0;
        state.selections = {};
        totalSteps.textContent = state.posts.length;
        showScreen('ballot');
        renderBallot();
    }

    // Render the ballot for the current post
    function renderBallot() {
        const post = state.posts[state.currentPostIndex];
        if (!post) return;

        postTitle.textContent = post.title;
        currentStep.textContent = state.currentPostIndex + 1;

        const stepElements = document.querySelectorAll('.progress-steps .step');
        stepElements.forEach((step, index) => {
            if (index < state.posts.length) {
                step.style.display = 'block';
                step.classList.toggle('active', index <= state.currentPostIndex);
            } else {
                step.style.display = 'none';
            }
        });

        candidatesContainer.innerHTML = '';

        // Load candidates for this post without exposing vote counts or leading indicators
        const candidates = evAPI.getCandidates().filter(c => c.postId === post.id);

        candidates.forEach(candidate => {
            const isSelected = state.selections[post.id] === candidate.id;

            const card = document.createElement('div');
            card.className = `candidate-card ${isSelected ? 'selected' : ''}`;
            card.dataset.candidateId = candidate.id;
            card.innerHTML = `
                <div class="candidate-photo" style="background-image: url('${candidate.photoUrl || ''}')">
                    ${!candidate.photoUrl ? '<i class="fas fa-user"></i>' : ''}
                </div>
                <div class="candidate-info">
                    <div class="candidate-name">${candidate.name}</div>
                    <div class="candidate-class">${candidate.class} - ${candidate.stream}</div>
                    <div class="candidate-slogan">"${candidate.slogan}"</div>
                </div>
            `;

            card.addEventListener('click', () => selectCandidate(post.id, candidate.id));
            candidatesContainer.appendChild(card);
        });

        confirmSelection.checked = false;
        ballotContinueBtn.disabled = true;
    }

    // Select a candidate
    function selectCandidate(postId, candidateId) {
        state.selections[postId] = candidateId;
        renderBallot();
    }

    // Toggle ballot continue button
    function toggleBallotContinue() {
        ballotContinueBtn.disabled = !confirmSelection.checked;
    }

    // Go to the next post
    function goToNextPost() {
        const currentPostId = state.posts[state.currentPostIndex].id;

        if (!state.selections[currentPostId]) {
            alert('Please select a candidate before continuing.');
            return;
        }

        state.currentPostIndex++;

        if (state.currentPostIndex < state.posts.length) {
            renderBallot();
        } else {
            showScreen('review');
            renderReviewSummary();
        }
    }

    // Render review summary
    function renderReviewSummary() {
        reviewSummary.innerHTML = '';

        state.posts.forEach(post => {
            const candidateId = state.selections[post.id];
            const candidate = evAPI.getCandidates().find(c => c.id === candidateId);

            if (candidate) {
                const item = document.createElement('div');
                item.className = 'review-item';
                item.innerHTML = `
                    <div class="review-post">${post.title}:</div>
                    <div class="review-candidate">${candidate.name}</div>
                    <div class="review-candidate">${candidate.class} ${candidate.stream}</div>
                `;
                reviewSummary.appendChild(item);
            }
        });
    }

    // Submit vote
    function submitVote() {
        const vote = {
            studentId: state.studentId,
            timestamp: new Date().toISOString(),
            selections: state.posts.map(post => ({
                postId: post.id,
                candidateId: state.selections[post.id]
            }))
        };

        evAPI.saveVote(vote);

        showScreen('confirmation');
    }

    // Reset the system
    function resetSystem() {
        window.location.href = 'Voter-module.html';
    }

    // Show a specific screen
    function showScreen(screenName) {
        Object.values(screens).forEach(screen => {
            if (screen) screen.style.display = 'none';
        });

        if (screens[screenName]) screens[screenName].style.display = 'block';
        state.currentScreen = screenName;

        if (screenName === 'guidelines') {
            guidelinesContent.innerHTML = evAPI.getGuidelines();
        } else if (screenName === 'review') {
            renderReviewSummary();
        }
    }

    // Event listeners
    studentIdInput.addEventListener('blur', verifyStudentId);
    authContinueBtn.addEventListener('click', function () {
        showScreen('guidelines');
    });

    guidelinesAgree.addEventListener('change', toggleGuidelinesContinue);
    guidelinesContinueBtn.addEventListener('click', startVotingProcess);

    confirmSelection.addEventListener('change', toggleBallotContinue);
    ballotContinueBtn.addEventListener('click', goToNextPost);

    editBallotBtn.addEventListener('click', function () {
        state.currentPostIndex = 0;
        showScreen('ballot');
        renderBallot();
    });

    submitVoteBtn.addEventListener('click', submitVote);

    returnToAuthBtn.addEventListener('click', resetSystem);

    showScreen('auth');
}