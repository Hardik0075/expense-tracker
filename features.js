// Additional Features Implementation
// This file extends app.js with full implementations of all features

// To-Do List Functions
async function loadTodos() {
    if (!currentUser) return;
    
    try {
        const todosRef = db.collection('users').doc(currentUser.uid).collection('todos');
        const snapshot = await todosRef.orderBy('timestamp', 'desc').get();
        
        const todoList = document.getElementById('todo-list');
        todoList.innerHTML = '';
        
        if (snapshot.empty) {
            todoList.innerHTML = '<p class="text-muted text-center">No todos yet. Add your first todo!</p>';
            return;
        }
        
        snapshot.forEach(doc => {
            const data = doc.data();
            const todoItem = createTodoItem(data, doc.id);
            todoList.appendChild(todoItem);
        });
        
    } catch (error) {
        console.error('Error loading todos:', error);
        showNotification('Error loading todos', 'error');
    }
}

function createTodoItem(data, id) {
    const item = document.createElement('div');
    item.className = `todo-item ${data.done ? 'completed' : ''}`;
    
    item.innerHTML = `
        <input type="checkbox" ${data.done ? 'checked' : ''} onchange="toggleTodo('${id}', this.checked)">
        <span class="todo-text">${data.text}</span>
        <button class="btn-icon" onclick="deleteTodo('${id}')" title="Delete">🗑️</button>
    `;
    
    return item;
}

async function addTodo() {
    const text = prompt('Enter todo item:');
    if (!text || !currentUser) return;
    
    try {
        await db.collection('users').doc(currentUser.uid).collection('todos').add({
            text: text.trim(),
            done: false,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        loadTodos();
        showNotification('Todo added!', 'success');
        
    } catch (error) {
        console.error('Error adding todo:', error);
        showNotification('Error adding todo', 'error');
    }
}

async function toggleTodo(id, done) {
    if (!currentUser) return;
    
    try {
        await db.collection('users').doc(currentUser.uid).collection('todos').doc(id).update({
            done: done
        });
        
        loadTodos();
        
    } catch (error) {
        console.error('Error updating todo:', error);
        showNotification('Error updating todo', 'error');
    }
}

async function deleteTodo(id) {
    if (!currentUser || !confirm('Delete this todo?')) return;
    
    try {
        await db.collection('users').doc(currentUser.uid).collection('todos').doc(id).delete();
        loadTodos();
        showNotification('Todo deleted', 'success');
        
    } catch (error) {
        console.error('Error deleting todo:', error);
        showNotification('Error deleting todo', 'error');
    }
}

// Notes Functions
async function loadNotes() {
    if (!currentUser) return;
    
    try {
        const notesRef = db.collection('users').doc(currentUser.uid).collection('notes');
        const snapshot = await notesRef.orderBy('timestamp', 'desc').get();
        
        const notesList = document.getElementById('notes-list');
        notesList.innerHTML = '';
        
        if (snapshot.empty) {
            notesList.innerHTML = '<p class="text-muted text-center">No notes yet. Add your first note!</p>';
            return;
        }
        
        snapshot.forEach(doc => {
            const data = doc.data();
            const noteItem = createNoteItem(data, doc.id);
            notesList.appendChild(noteItem);
        });
        
    } catch (error) {
        console.error('Error loading notes:', error);
        showNotification('Error loading notes', 'error');
    }
}

function createNoteItem(data, id) {
    const item = document.createElement('div');
    item.className = 'note-item';
    
    const colors = ['#ffeaa7', '#fab1a0', '#fd79a8', '#e17055', '#00b894', '#74b9ff'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    item.style.backgroundColor = randomColor + '20';
    item.style.borderLeft = `4px solid ${randomColor}`;
    
    item.innerHTML = `
        <h4>${data.title}</h4>
        <p>${data.body}</p>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px;">
            <small class="text-muted">${data.timestamp ? new Date(data.timestamp.toDate()).toLocaleDateString() : ''}</small>
            <button class="btn-icon" onclick="deleteNote('${id}')" title="Delete">🗑️</button>
        </div>
    `;
    
    return item;
}

async function addNote() {
    const title = prompt('Note title:');
    if (!title) return;
    
    const body = prompt('Note content:');
    if (!body || !currentUser) return;
    
    try {
        await db.collection('users').doc(currentUser.uid).collection('notes').add({
            title: title.trim(),
            body: body.trim(),
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        loadNotes();
        showNotification('Note added!', 'success');
        
    } catch (error) {
        console.error('Error adding note:', error);
        showNotification('Error adding note', 'error');
    }
}

async function deleteNote(id) {
    if (!currentUser || !confirm('Delete this note?')) return;
    
    try {
        await db.collection('users').doc(currentUser.uid).collection('notes').doc(id).delete();
        loadNotes();
        showNotification('Note deleted', 'success');
        
    } catch (error) {
        console.error('Error deleting note:', error);
        showNotification('Error deleting note', 'error');
    }
}

// Goals Functions
async function loadGoals() {
    if (!currentUser) return;
    
    try {
        const goalsRef = db.collection('users').doc(currentUser.uid).collection('goals');
        const snapshot = await goalsRef.orderBy('timestamp', 'desc').get();
        
        const goalsList = document.getElementById('goals-list');
        goalsList.innerHTML = '';
        
        if (snapshot.empty) {
            goalsList.innerHTML = '<p class="text-muted text-center">No goals yet. Add your first savings goal!</p>';
            return;
        }
        
        snapshot.forEach(doc => {
            const data = doc.data();
            const goalItem = createGoalItem(data, doc.id);
            goalsList.appendChild(goalItem);
        });
        
    } catch (error) {
        console.error('Error loading goals:', error);
        showNotification('Error loading goals', 'error');
    }
}

function createGoalItem(data, id) {
    const item = document.createElement('div');
    item.className = 'goal-item';
    
    const progress = Math.min((data.progress / data.targetAmount) * 100, 100);
    
    item.innerHTML = `
        <div class="goal-header">
            <h4>${data.title}</h4>
            <button class="btn-icon" onclick="deleteGoal('${id}')" title="Delete">🗑️</button>
        </div>
        <p>Target: ₹${data.targetAmount} | Progress: ₹${data.progress}</p>
        <div class="progress-bar">
            <div class="progress-fill" style="width: ${progress}%"></div>
        </div>
        <div style="margin-top: 10px;">
            <button class="btn btn-outline" onclick="updateGoalProgress('${id}', ${data.progress})">Update Progress</button>
        </div>
    `;
    
    return item;
}

async function addGoal() {
    const title = prompt('Goal title:');
    if (!title) return;
    
    const targetAmount = parseFloat(prompt('Target amount (₹):'));
    if (!targetAmount || targetAmount <= 0 || !currentUser) return;
    
    try {
        await db.collection('users').doc(currentUser.uid).collection('goals').add({
            title: title.trim(),
            targetAmount: targetAmount,
            progress: 0,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        loadGoals();
        showNotification('Goal added!', 'success');
        
    } catch (error) {
        console.error('Error adding goal:', error);
        showNotification('Error adding goal', 'error');
    }
}

async function updateGoalProgress(id, currentProgress) {
    const newProgress = parseFloat(prompt(`Current progress: ₹${currentProgress}\nEnter new progress amount:`));
    if (isNaN(newProgress) || newProgress < 0 || !currentUser) return;
    
    try {
        await db.collection('users').doc(currentUser.uid).collection('goals').doc(id).update({
            progress: newProgress
        });
        
        loadGoals();
        showNotification('Goal updated!', 'success');
        
    } catch (error) {
        console.error('Error updating goal:', error);
        showNotification('Error updating goal', 'error');
    }
}

async function deleteGoal(id) {
    if (!currentUser || !confirm('Delete this goal?')) return;
    
    try {
        await db.collection('users').doc(currentUser.uid).collection('goals').doc(id).delete();
        loadGoals();
        showNotification('Goal deleted', 'success');
        
    } catch (error) {
        console.error('Error deleting goal:', error);
        showNotification('Error deleting goal', 'error');
    }
}

// Mood Tracker Functions
async function loadMoodData() {
    if (!currentUser) return;
    
    try {
        const moodRef = db.collection('users').doc(currentUser.uid).collection('mood');
        const snapshot = await moodRef.orderBy('date', 'desc').limit(30).get();
        
        const moodData = {};
        snapshot.forEach(doc => {
            const data = doc.data();
            if (moodData[data.emoji]) {
                moodData[data.emoji]++;
            } else {
                moodData[data.emoji] = 1;
            }
        });
        
        updateMoodChart(moodData);
        
    } catch (error) {
        console.error('Error loading mood data:', error);
    }
}

function updateMoodChart(moodData) {
    const ctx = document.getElementById('mood-chart');
    if (!ctx) return;
    
    if (charts.mood) {
        charts.mood.destroy();
    }
    
    const labels = Object.keys(moodData);
    const data = Object.values(moodData);
    const colors = ['#6c5ce7', '#a29bfe', '#fd79a8', '#fdcb6e', '#00b894', '#e17055'];
    
    charts.mood = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Mood Count (Last 30 days)',
                data: data,
                backgroundColor: colors.slice(0, labels.length),
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

async function setMood(emoji) {
    if (!currentUser) return;
    
    const today = new Date().toISOString().split('T')[0];
    
    try {
        // Check if mood already set for today
        const existingMood = await db.collection('users').doc(currentUser.uid)
            .collection('mood').where('date', '==', today).get();
        
        if (!existingMood.empty) {
            // Update existing mood
            const docId = existingMood.docs[0].id;
            await db.collection('users').doc(currentUser.uid)
                .collection('mood').doc(docId).update({
                    emoji: emoji,
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });
        } else {
            // Add new mood
            await db.collection('users').doc(currentUser.uid).collection('mood').add({
                emoji: emoji,
                date: today,
                timestamp: firebase.firestore.FieldValue.serverTimestamp()
            });
        }
        
        loadMoodData();
        showNotification(`Mood set to ${emoji}`, 'success');
        
    } catch (error) {
        console.error('Error setting mood:', error);
        showNotification('Error setting mood', 'error');
    }
}

// Memories Functions
async function loadMemories() {
    if (!currentUser) return;
    
    try {
        const memoriesRef = db.collection('users').doc(currentUser.uid).collection('memories');
        const snapshot = await memoriesRef.orderBy('timestamp', 'desc').get();
        
        const memoriesGallery = document.getElementById('memories-gallery');
        memoriesGallery.innerHTML = '';
        
        if (snapshot.empty) {
            memoriesGallery.innerHTML = '<p class="text-muted text-center">No memories yet. Add your first memory!</p>';
            return;
        }
        
        snapshot.forEach(doc => {
            const data = doc.data();
            const memoryItem = createMemoryItem(data, doc.id);
            memoriesGallery.appendChild(memoryItem);
        });
        
    } catch (error) {
        console.error('Error loading memories:', error);
        showNotification('Error loading memories', 'error');
    }
}

function createMemoryItem(data, id) {
    const item = document.createElement('div');
    item.className = 'memory-item';
    
    item.innerHTML = `
        <img src="${data.imageDataURL}" alt="${data.title}" class="memory-image" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkltYWdlPC90ZXh0Pjwvc3ZnPg=='">
        <div class="memory-content">
            <h4>${data.title}</h4>
            <p>${data.note}</p>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px;">
                <small class="text-muted">${data.date}</small>
                <button class="btn-icon" onclick="deleteMemory('${id}')" title="Delete">🗑️</button>
            </div>
        </div>
    `;
    
    return item;
}

async function addMemory() {
    const title = prompt('Memory title:');
    if (!title) return;
    
    const note = prompt('Memory description:');
    if (!note) return;
    
    // Create file input for image
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    
    fileInput.onchange = async function(e) {
        const file = e.target.files[0];
        if (!file || !currentUser) return;
        
        // Convert to base64
        const reader = new FileReader();
        reader.onload = async function(event) {
            try {
                await db.collection('users').doc(currentUser.uid).collection('memories').add({
                    title: title.trim(),
                    note: note.trim(),
                    imageDataURL: event.target.result,
                    date: new Date().toISOString().split('T')[0],
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });
                
                loadMemories();
                showNotification('Memory added!', 'success');
                
            } catch (error) {
                console.error('Error adding memory:', error);
                showNotification('Error adding memory', 'error');
            }
        };
        reader.readAsDataURL(file);
    };
    
    fileInput.click();
}

async function deleteMemory(id) {
    if (!currentUser || !confirm('Delete this memory?')) return;
    
    try {
        await db.collection('users').doc(currentUser.uid).collection('memories').doc(id).delete();
        loadMemories();
        showNotification('Memory deleted', 'success');
        
    } catch (error) {
        console.error('Error deleting memory:', error);
        showNotification('Error deleting memory', 'error');
    }
}

// Mini Game - Enhanced Star Catcher
let gameState = {
    score: 0,
    timeLeft: 30,
    gameRunning: false,
    stars: [],
    player: { x: 50, y: 80 },
    gameInterval: null,
    spawnInterval: null,
    level: 1,
    combo: 0,
    highScore: localStorage.getItem('starCatcherHighScore') || 0
};

function featuresInitGame() {
    const gameArea = document.getElementById('game-area');
    if (!gameArea) return;
    
    // Reset game state
    gameState.score = 0;
    gameState.timeLeft = 30;
    gameState.stars = [];
    gameState.level = 1;
    gameState.combo = 0;
    gameState.player = { x: 50, y: 80 };
    
    gameArea.innerHTML = `
        <div class="game-header">
            <div class="game-stats">
                <div>Score: <span id="game-score">0</span></div>
                <div>Time: <span id="game-time">30</span>s</div>
                <div>Level: <span id="game-level">1</span></div>
                <div>Combo: <span id="game-combo">0</span>x</div>
            </div>
            <div class="high-score">High Score: ${gameState.highScore}</div>
        </div>
        <div class="game-canvas" id="game-canvas">
            <div class="player" id="player">🚀</div>
        </div>
        <div class="game-controls">
            <button class="btn btn-primary" onclick="featuresStartGame()" id="start-btn">Start Game</button>
            <button class="btn btn-secondary" onclick="featuresPauseGame()" id="pause-btn" style="display: none;">Pause</button>
        </div>
        <div class="game-instructions">
            <p>🎮 Move your rocket with mouse/touch to catch falling stars!</p>
            <p>⭐ Different colored stars give different points</p>
            <p>🔥 Build combos for bonus points!</p>
        </div>
    `;
    
    // Add mouse/touch controls
    const canvas = document.getElementById('game-canvas');
    const player = document.getElementById('player');
    
    if (canvas && player) {
        canvas.addEventListener('mousemove', (e) => {
            if (!gameState.gameRunning) return;
            const rect = canvas.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            gameState.player.x = Math.max(5, Math.min(95, x));
            player.style.left = gameState.player.x + '%';
        });
        
        canvas.addEventListener('touchmove', (e) => {
            if (!gameState.gameRunning) return;
            e.preventDefault();
            const rect = canvas.getBoundingClientRect();
            const x = ((e.touches[0].clientX - rect.left) / rect.width) * 100;
            gameState.player.x = Math.max(5, Math.min(95, x));
            player.style.left = gameState.player.x + '%';
        });
    }
}

function featuresStartGame() {
    const startBtn = document.getElementById('start-btn');
    const pauseBtn = document.getElementById('pause-btn');
    
    if (startBtn) startBtn.style.display = 'none';
    if (pauseBtn) pauseBtn.style.display = 'inline-block';
    
    gameState.gameRunning = true;
    gameState.timeLeft = 30;
    gameState.score = 0;
    gameState.stars = [];
    gameState.level = 1;
    gameState.combo = 0;
    
    updateGameDisplay();
    
    // Game loop
    gameState.gameInterval = setInterval(() => {
        gameState.timeLeft--;
        updateGameDisplay();
        
        if (gameState.timeLeft <= 0) {
            featuresEndGame();
        }
        
        // Level up every 10 seconds
        const newLevel = Math.floor((30 - gameState.timeLeft) / 10) + 1;
        if (newLevel > gameState.level) {
            gameState.level = newLevel;
        }
    }, 1000);
    
    // Star spawning
    gameState.spawnInterval = setInterval(spawnStar, Math.max(500, 1500 - gameState.level * 100));
}

function featuresPauseGame() {
    const startBtn = document.getElementById('start-btn');
    const pauseBtn = document.getElementById('pause-btn');
    
    if (gameState.gameRunning) {
        gameState.gameRunning = false;
        if (startBtn) {
            startBtn.textContent = 'Resume';
            startBtn.style.display = 'inline-block';
        }
        if (pauseBtn) pauseBtn.style.display = 'none';
        
        clearInterval(gameState.gameInterval);
        clearInterval(gameState.spawnInterval);
    } else {
        featuresStartGame();
    }
}

function featuresEndGame() {
    gameState.gameRunning = false;
    clearInterval(gameState.gameInterval);
    clearInterval(gameState.spawnInterval);
    
    const startBtn = document.getElementById('start-btn');
    const pauseBtn = document.getElementById('pause-btn');
    
    if (startBtn) {
        startBtn.textContent = 'Start Game';
        startBtn.style.display = 'inline-block';
    }
    if (pauseBtn) pauseBtn.style.display = 'none';
    
    // Update high score
    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
        localStorage.setItem('starCatcherHighScore', gameState.highScore);
        
        const highScoreEl = document.querySelector('.high-score');
        if (highScoreEl) {
            highScoreEl.textContent = `High Score: ${gameState.highScore}`;
            highScoreEl.style.animation = 'pulse 1s ease-in-out 3';
        }
    }
    
    // Clear stars
    gameState.stars = [];
    const canvas = document.getElementById('game-canvas');
    if (canvas) {
        const stars = canvas.querySelectorAll('.star');
        stars.forEach(star => star.remove());
    }
}

function spawnStar() {
    if (!gameState.gameRunning) return;
    
    const starTypes = [
        { emoji: '⭐', points: 10, color: '#FFD700' },
        { emoji: '🌟', points: 20, color: '#FF6B6B' },
        { emoji: '💫', points: 30, color: '#4ECDC4' },
        { emoji: '✨', points: 50, color: '#45B7D1' }
    ];
    
    const starType = starTypes[Math.floor(Math.random() * starTypes.length)];
    
    const star = {
        id: Date.now() + Math.random(),
        x: Math.random() * 90 + 5,
        y: -5,
        speed: 1 + (gameState.level * 0.3) + Math.random(),
        ...starType
    };
    
    gameState.stars.push(star);
}

function updateGameDisplay() {
    const scoreEl = document.getElementById('game-score');
    const timeEl = document.getElementById('game-time');
    const levelEl = document.getElementById('game-level');
    const comboEl = document.getElementById('game-combo');
    
    if (scoreEl) scoreEl.textContent = gameState.score;
    if (timeEl) timeEl.textContent = gameState.timeLeft;
    if (levelEl) levelEl.textContent = gameState.level;
    if (comboEl) comboEl.textContent = gameState.combo;
}

function renderGame() {
    const canvas = document.getElementById('game-canvas');
    if (!canvas) return;
    
    // Remove old stars
    canvas.querySelectorAll('.star').forEach(star => star.remove());
    
    // Render stars
    gameState.stars.forEach(star => {
        const starElement = document.createElement('div');
        starElement.className = 'star';
        starElement.textContent = star.emoji;
        starElement.style.left = star.x + '%';
        starElement.style.top = star.y + '%';
        starElement.style.color = star.color;
        starElement.style.fontSize = '24px';
        starElement.style.position = 'absolute';
        starElement.style.transform = 'translate(-50%, -50%)';
        starElement.style.textShadow = '0 0 10px ' + star.color;
        starElement.style.animation = 'twinkle 0.5s infinite alternate';
        
        canvas.appendChild(starElement);
    });
}

function updateGame() {
    if (!gameState.gameRunning) return;
    
    // Update star positions
    gameState.stars.forEach((star, index) => {
        star.y += star.speed;
        
        // Check collision with player
        const playerSize = 8;
        const starSize = 6;
        
        if (Math.abs(star.x - gameState.player.x) < playerSize && 
            Math.abs(star.y - gameState.player.y) < starSize) {
            
            // Caught star!
            gameState.combo++;
            const points = star.points * Math.max(1, Math.floor(gameState.combo / 3));
            gameState.score += points;
            
            document.getElementById('game-score').textContent = gameState.score;
            document.getElementById('game-combo').textContent = gameState.combo;
            
            // Show points animation
            showPointsAnimation(star.x, star.y, `+${points}`);
            
            gameState.stars.splice(index, 1);
        }
        
        // Remove stars that fell off screen
        if (star.y > 105) {
            gameState.stars.splice(index, 1);
            gameState.combo = 0; // Reset combo when missing stars
            document.getElementById('game-combo').textContent = gameState.combo;
        }
    });
}

function showPointsAnimation(x, y, text) {
    const canvas = document.getElementById('game-canvas');
    if (!canvas) return;
    
    const pointsElement = document.createElement('div');
    pointsElement.className = 'points-animation';
    pointsElement.textContent = text;
    pointsElement.style.position = 'absolute';
    pointsElement.style.left = x + '%';
    pointsElement.style.top = y + '%';
    pointsElement.style.color = '#FFD700';
    pointsElement.style.fontWeight = 'bold';
    pointsElement.style.fontSize = '18px';
    pointsElement.style.textShadow = '0 0 10px #FFD700';
    pointsElement.style.animation = 'pointsFloat 1s ease-out forwards';
    pointsElement.style.pointerEvents = 'none';
    pointsElement.style.zIndex = '1000';
    
    canvas.appendChild(pointsElement);
    
    setTimeout(() => {
        if (pointsElement.parentNode) {
            pointsElement.remove();
        }
    }, 1000);
}

function showGameNotification(message, type) {
    const canvas = document.getElementById('game-canvas');
    if (!canvas) return;
    
    const notification = document.createElement('div');
    notification.className = 'game-notification';
    notification.textContent = message;
    notification.style.position = 'absolute';
    notification.style.top = '20%';
    notification.style.left = '50%';
    notification.style.transform = 'translate(-50%, -50%)';
    notification.style.background = type === 'success' ? '#4ECDC4' : '#FF6B6B';
    notification.style.color = 'white';
    notification.style.padding = '10px 20px';
    notification.style.borderRadius = '20px';
    notification.style.fontWeight = 'bold';
    notification.style.fontSize = '16px';
    notification.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
    notification.style.animation = 'gameNotificationSlide 2s ease-out forwards';
    notification.style.zIndex = '1001';
    
    canvas.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 2000);
}

// Export Functions
async function exportCSV() {
    if (!currentUser) return;
    
    try {
        showNotification('Generating CSV...', 'info');
        
        const spendingsRef = db.collection('users').doc(currentUser.uid).collection('spendings');
        const snapshot = await spendingsRef.orderBy('date', 'desc').get();
        
        if (snapshot.empty) {
            showNotification('No data to export', 'info');
            return;
        }
        
        const csvData = [];
        csvData.push(['Date', 'Category', 'Amount', 'Note']);
        
        snapshot.forEach(doc => {
            const data = doc.data();
            csvData.push([data.date, data.category, data.amount, data.note || '']);
        });
        
        const csv = Papa.unparse(csvData);
        downloadFile(csv, 'our-shared-wallet-expenses.csv', 'text/csv');
        
        showNotification('CSV exported successfully!', 'success');
        
    } catch (error) {
        console.error('Error exporting CSV:', error);
        showNotification('Error exporting CSV', 'error');
    }
}

async function exportPDF() {
    if (!currentUser) return;
    
    try {
        showNotification('Generating PDF...', 'info');
        
        const spendingsRef = db.collection('users').doc(currentUser.uid).collection('spendings');
        const snapshot = await spendingsRef.orderBy('date', 'desc').limit(50).get();
        
        if (snapshot.empty) {
            showNotification('No data to export', 'info');
            return;
        }
        
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Title
        doc.setFontSize(20);
        doc.text('Our Shared Wallet - Expense Report', 20, 20);
        
        // Date
        doc.setFontSize(12);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 35);
        
        // Table headers
        let y = 50;
        doc.setFontSize(10);
        doc.text('Date', 20, y);
        doc.text('Category', 60, y);
        doc.text('Amount', 120, y);
        doc.text('Note', 160, y);
        
        y += 10;
        
        // Table data
        snapshot.forEach(docSnap => {
            const data = docSnap.data();
            doc.text(data.date, 20, y);
            doc.text(data.category, 60, y);
            doc.text(`₹${data.amount}`, 120, y);
            doc.text((data.note || '').substring(0, 20), 160, y);
            y += 8;
            
            // Add new page if needed
            if (y > 280) {
                doc.addPage();
                y = 20;
            }
        });
        
        doc.save('our-shared-wallet-expenses.pdf');
        showNotification('PDF exported successfully!', 'success');
        
    } catch (error) {
        console.error('Error exporting PDF:', error);
        showNotification('Error exporting PDF', 'error');
    }
}

function downloadFile(content, filename, contentType) {
    const blob = new Blob([content], { type: contentType });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}
