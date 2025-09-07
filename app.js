// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyCqcgQwcmCF8SPI9TuJstHtggTe-j8M2Fs",
  authDomain: "dbtracker-530cb.firebaseapp.com",
  projectId: "dbtracker-530cb",
  storageBucket: "dbtracker-530cb.firebasestorage.app",
  messagingSenderId: "593386598771",
  appId: "1:593386598771:web:53f6e5d31ba8a54b1ad506",
  measurementId: "G-DYECEJCM0Z"
};

// EmailJS Configuration
const EMAILJS_SERVICE_ID = "service_50xi86q";
const EMAILJS_TEMPLATE_ID = "template_grlm0cq";
const EMAILJS_USER_ID = "eyweKtoDlOwhKdjlY";

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// Initialize EmailJS
emailjs.init(EMAILJS_USER_ID);

// Global Variables
let currentUser = null;
let currentScreen = 'dashboard';
let charts = {};
let authInitialized = false;

// App Initialization
document.addEventListener('DOMContentLoaded', async function() {
    await initializeApp();
});

async function initializeApp() {
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('spending-date');
    if (dateInput) dateInput.value = today;
    
    // Auth state listener with better error handling
    auth.onAuthStateChanged(async (user) => {
        authInitialized = true;
        if (user) {
            currentUser = user;
            console.log('User authenticated:', user.email);
            showMainApp();
            await loadDashboardData();
        } else {
            currentUser = null;
            console.log('No user authenticated');
            showAuthScreen();
        }
        hideLoadingScreen();
    }, (error) => {
        console.error('Auth state change error:', error);
        authInitialized = true;
        hideLoadingScreen();
        showNotification('Authentication error. Please refresh the page.', 'error');
    });
    
    // Form event listeners
    setupEventListeners();
    
    // Initialize theme
    initializeTheme();
    
    // Add connection state monitoring
    db.enableNetwork().catch((error) => {
        console.error('Firebase connection error:', error);
        showNotification('Connection error. Some features may not work.', 'error');
    });
}

function setupEventListeners() {
    // Auth form
    const authForm = document.getElementById('auth-form');
    if (authForm) {
        authForm.addEventListener('submit', handleAuth);
    }
    
    // Spending form
    const spendingForm = document.getElementById('spending-form');
    if (spendingForm) {
        spendingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            addSpending();
        });
    }
    
    // Initialize theme
    initializeTheme();
}

// Authentication Functions
async function handleAuth(e) {
    e.preventDefault();
    
    const isLogin = document.querySelector('.tab-btn.active').textContent === 'Login';
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    const errorDiv = document.getElementById('auth-error');
    
    if (!email || !password) {
        errorDiv.textContent = 'Please fill in all fields';
        return;
    }
    
    // Show loading state
    const submitBtn = document.querySelector('.auth-form button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = isLogin ? 'Signing in...' : 'Creating account...';
    submitBtn.disabled = true;
    
    try {
        if (isLogin) {
            const userCredential = await auth.signInWithEmailAndPassword(email, password);
            console.log('Login successful:', userCredential.user.email);
        } else {
            if (password !== confirmPassword) {
                throw new Error('Passwords do not match');
            }
            if (password.length < 6) {
                throw new Error('Password must be at least 6 characters');
            }
            const userCredential = await auth.createUserWithEmailAndPassword(email, password);
            console.log('Registration successful:', userCredential.user.email);
        }
        errorDiv.textContent = '';
        showNotification(isLogin ? 'Login successful!' : 'Account created successfully!', 'success');
        
    } catch (error) {
        console.error('Authentication error:', error);
        let errorMessage = 'Authentication failed. Please try again.';
        
        if (error.code === 'auth/user-not-found') {
            errorMessage = 'No account found with this email. Please register first.';
        } else if (error.code === 'auth/wrong-password') {
            errorMessage = 'Incorrect password. Please try again.';
        } else if (error.code === 'auth/email-already-in-use') {
            errorMessage = 'An account with this email already exists. Please login instead.';
        } else if (error.code === 'auth/weak-password') {
            errorMessage = 'Password is too weak. Please use at least 6 characters.';
        } else if (error.code === 'auth/invalid-email') {
            errorMessage = 'Please enter a valid email address.';
        } else if (error.message) {
            errorMessage = error.message;
        }
        
        errorDiv.textContent = errorMessage;
        showNotification(errorMessage, 'error');
    } finally {
        // Reset button state
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

async function logout() {
    await auth.signOut().then(() => {
        console.log('User logged out');
        showNotification('Logged out successfully', 'success');
    }).catch((error) => {
        console.error('Logout error:', error);
        showNotification('Error logging out', 'error');
    });
}

async function showScreen(screenName) {
    // Hide all screens
    const screens = document.querySelectorAll('.main-content');
    screens.forEach(screen => screen.classList.add('hidden'));
    
    // Show selected screen
    const targetScreen = document.getElementById(screenName + '-screen');
    if (targetScreen) {
        targetScreen.classList.remove('hidden');
        currentScreen = screenName;
        
        // Update navigation
        const navBtns = document.querySelectorAll('.nav-btn');
        navBtns.forEach(btn => {
            const screenAttr = btn.getAttribute('data-screen');
            if (screenAttr === screenName) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    } else {
        console.error(`Screen not found: ${screenName}-screen`);
    }
    
    // Load screen-specific data
    if (currentUser) {
        switch (screenName) {
            case 'dashboard':
                await loadDashboardData();
                break;
            case 'spending':
                await loadRecentSpendings();
                break;
            case 'reports':
                await loadReportsData();
                break;
            case 'features':
                // Features screen doesn't need data loading
                break;
            case 'todo':
                loadTodos();
                break;
            case 'notes':
                loadNotes();
                break;
            case 'goals':
                loadGoals();
                break;
            case 'mood':
                loadMood();
                break;
            case 'memories':
                loadMemories();
                break;
            case 'game':
                initGame();
                break;
        }
    }
}

// Dashboard Functions
async function loadDashboardData() {
    if (!currentUser) {
        console.log('No user authenticated, skipping dashboard load');
        return;
    }
    
    console.log('Loading dashboard data for user:', currentUser.uid);
    
    try {
        // Add loading state
        const dashboardContent = document.querySelector('#dashboard .dashboard-content');
        if (dashboardContent) {
            dashboardContent.style.opacity = '0.6';
        }
        
        // Get spendings with error handling
        const spendingsRef = db.collection('users').doc(currentUser.uid).collection('spendings');
        const snapshot = await spendingsRef.get();
        
        let todayTotal = 0;
        let weekTotal = 0;
        let monthTotal = 0;
        const categoryData = {};
        const trendData = Array(7).fill(0);
        
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];
        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
        
        snapshot.forEach(doc => {
            const data = doc.data();
            const amount = parseFloat(data.amount) || 0;
            const spendingDate = new Date(data.date);
            
            // Today's total
            if (data.date === todayStr) {
                todayTotal += amount;
            }
            
            // Week total
            if (spendingDate >= weekAgo) {
                weekTotal += amount;
                
                // Trend data for last 7 days
                const daysDiff = Math.floor((today - spendingDate) / (1000 * 60 * 60 * 24));
                if (daysDiff >= 0 && daysDiff < 7) {
                    trendData[6 - daysDiff] += amount;
                }
            }
            
            // Month total
            if (spendingDate >= monthAgo) {
                monthTotal += amount;
            }
            
            // Category data for current month
            if (spendingDate >= monthAgo) {
                categoryData[data.category] = (categoryData[data.category] || 0) + amount;
            }
        });
        
        // Update UI elements safely
        const todayElement = document.getElementById('today-total');
        const weekElement = document.getElementById('week-total');
        const monthElement = document.getElementById('month-total');
        
        if (todayElement) todayElement.textContent = `₹${todayTotal.toFixed(2)}`;
        if (weekElement) weekElement.textContent = `₹${weekTotal.toFixed(2)}`;
        if (monthElement) monthElement.textContent = `₹${monthTotal.toFixed(2)}`;
        
        // Update charts
        updateCategoryChart(categoryData);
        updateTrendChart(trendData);
        
        // Remove loading state
        if (dashboardContent) {
            dashboardContent.style.opacity = '1';
        }
        
        console.log('Dashboard data loaded successfully');
        
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        
        // Remove loading state
        const dashboardContent = document.querySelector('#dashboard .dashboard-content');
        if (dashboardContent) {
            dashboardContent.style.opacity = '1';
        }
        
        if (error.code === 'permission-denied') {
            showNotification('Access denied. Please check your permissions.', 'error');
        } else if (error.code === 'unavailable') {
            showNotification('Service temporarily unavailable. Please try again.', 'error');
        } else {
            showNotification('Error loading dashboard data. Please refresh the page.', 'error');
        }
    }
}

// Spending Functions
async function addSpending() {
    if (!currentUser) {
        showNotification('Please log in to add spending', 'error');
        return;
    }
    
    const date = document.getElementById('spending-date').value;
    const amount = parseFloat(document.getElementById('spending-amount').value);
    const category = document.getElementById('spending-category').value;
    const note = document.getElementById('spending-note').value;
    
    if (!date || !amount || amount <= 0 || !category) {
        showNotification('Please fill in all required fields with valid values', 'error');
        return;
    }
    
    try {
        // Create month key for archiving
        const spendingDate = new Date(date);
        const monthKey = spendingDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        
        console.log('Adding spending:', { date, amount, category, note, monthKey });
        
        await db.collection('users').doc(currentUser.uid).collection('spendings').add({
            date,
            amount,
            category,
            note: note || '',
            monthKey,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        // Clear form
        document.getElementById('spending-amount').value = '';
        document.getElementById('spending-note').value = '';
        document.getElementById('spending-date').value = new Date().toISOString().split('T')[0];
        
        // Refresh data
        await loadDashboardData();
        if (currentScreen === 'spending') {
            await loadRecentSpendings();
        }
        
        showNotification('Spending added successfully!', 'success');
        
    } catch (error) {
        console.error('Error adding spending:', error);
        if (error.code === 'permission-denied') {
            showNotification('Permission denied. Please check your account access.', 'error');
        } else {
            showNotification('Error adding spending. Please try again.', 'error');
        }
    }
}

async function loadRecentSpendings() {
    if (!currentUser) return;
    
    try {
        const spendingsRef = db.collection('users').doc(currentUser.uid).collection('spendings');
        const snapshot = await spendingsRef.orderBy('timestamp', 'desc').limit(10).get();
        
        const recentList = document.getElementById('recent-list');
        if (!recentList) return;
        
        if (snapshot.empty) {
            recentList.innerHTML = '<p class="text-muted text-center">No recent spendings. Add your first expense!</p>';
            return;
        }
        
        recentList.innerHTML = '';
        
        snapshot.forEach(doc => {
            const data = doc.data();
            const item = document.createElement('div');
            item.className = 'spending-item';
            item.innerHTML = `
                <div class="spending-info">
                    <div class="spending-category">${data.category}</div>
                    <div class="spending-date">${data.date}</div>
                    ${data.note ? `<div class="spending-note">${data.note}</div>` : ''}
                </div>
                <div class="spending-amount">₹${parseFloat(data.amount).toFixed(2)}</div>
            `;
            recentList.appendChild(item);
        });
        
    } catch (error) {
        console.error('Error loading recent spendings:', error);
        const recentList = document.getElementById('recent-list');
        if (recentList) {
            recentList.innerHTML = '<p class="text-danger text-center">Error loading recent spendings</p>';
        }
    }
}

// Chart Functions
function updateCategoryChart(categoryData) {
    const ctx = document.getElementById('category-chart');
    if (!ctx) return;
    
    if (charts.category) {
        charts.category.destroy();
    }
    
    const labels = Object.keys(categoryData);
    const data = Object.values(categoryData);
    
    if (labels.length === 0) {
        // Show empty state message
        const container = ctx.parentElement;
        const emptyMsg = container.querySelector('.empty-chart-message');
        if (!emptyMsg) {
            const msg = document.createElement('p');
            msg.className = 'empty-chart-message text-muted text-center';
            msg.textContent = 'No spending data yet. Add some expenses to see the breakdown!';
            msg.style.marginTop = '20px';
            container.appendChild(msg);
        }
        return;
    }
    
    // Remove empty message if it exists
    const container = ctx.parentElement;
    const emptyMsg = container.querySelector('.empty-chart-message');
    if (emptyMsg) emptyMsg.remove();
    
    const colors = ['#6c5ce7', '#a29bfe', '#fd79a8', '#fdcb6e', '#00b894', '#e17055', '#74b9ff'];
    
    try {
        charts.category = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors.slice(0, labels.length),
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 15,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((context.parsed / total) * 100).toFixed(1);
                                return `${context.label}: ₹${context.parsed.toFixed(2)} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error creating category chart:', error);
    }
}

function updateTrendChart(trendData) {
    const ctx = document.getElementById('trend-chart');
    if (!ctx) return;
    
    if (charts.trend) {
        charts.trend.destroy();
    }
    
    const labels = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        labels.push(date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }));
    }
    
    try {
        charts.trend = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Daily Spending (₹)',
                    data: trendData,
                    borderColor: '#6c5ce7',
                    backgroundColor: 'rgba(108, 92, 231, 0.1)',
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#6c5ce7',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '₹' + value;
                            }
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.dataset.label}: ₹${context.parsed.y.toFixed(2)}`;
                            }
                        }
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error creating trend chart:', error);
    }
}

// Theme Functions
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
    const themeIcon = document.getElementById('theme-icon');
    if (themeIcon) {
        themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
}

// Utility Functions
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // Style the notification
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '12px 20px',
        borderRadius: '8px',
        color: 'white',
        fontWeight: '500',
        zIndex: '10000',
        transform: 'translateX(100%)',
        transition: 'transform 0.3s ease'
    });
    
    // Set background color based on type
    const colors = {
        success: '#00b894',
        error: '#e17055',
        info: '#6c5ce7'
    };
    notification.style.backgroundColor = colors[type] || colors.info;
    
    // Add to DOM and animate
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Settings Functions
function showSettings() {
    document.getElementById('settings-modal').classList.remove('hidden');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.add('hidden');
}

function saveSettings() {
    // Implementation for saving settings
    showNotification('Settings saved!', 'success');
    closeModal('settings-modal');
}

// Monthly Report Functions
async function sendMonthlyReport() {
    if (!currentUser) return;
    
    try {
        showNotification('Generating monthly report...', 'info');
        
        // Get current month's data
        const now = new Date();
        const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        
        const spendingsRef = db.collection('users').doc(currentUser.uid).collection('spendings');
        const snapshot = await spendingsRef.where('monthKey', '==', monthKey).get();
        
        if (snapshot.empty) {
            showNotification('No spending data for current month to report', 'info');
            return;
        }
        
        let totalAmount = 0;
        const categories = {};
        const transactions = [];
        
        snapshot.forEach(doc => {
            const data = doc.data();
            totalAmount += parseFloat(data.amount);
            categories[data.category] = (categories[data.category] || 0) + parseFloat(data.amount);
            transactions.push(data);
        });
        
        const reportContent = generateReportContent(monthKey, totalAmount, categories, transactions);
        
        const templateParams = {
            to_email: currentUser.email,
            user_name: currentUser.email.split('@')[0],
            month_year: monthKey,
            total_amount: totalAmount.toFixed(2),
            transaction_count: transactions.length,
            report_content: reportContent,
            from_name: 'Our Shared Wallet'
        };
        
        await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams, EMAILJS_USER_ID);
        
        showNotification(`Monthly report sent successfully to ${currentUser.email}!`, 'success');
        
    } catch (error) {
        console.error('Error sending monthly report:', error);
        showNotification('Failed to send report. Please try again.', 'error');
    }
}

function generateReportContent(monthKey, totalAmount, categories, transactions) {
    let content = `Monthly Spending Report - ${monthKey}\n\n`;
    content += `Total Spent: ₹${totalAmount.toFixed(2)}\n`;
    content += `Number of Transactions: ${transactions.length}\n\n`;
    
    content += `Category Breakdown:\n`;
    Object.entries(categories).forEach(([category, amount]) => {
        content += `${category}: ₹${amount.toFixed(2)}\n`;
    });
    
    content += `\nRecent Transactions:\n`;
    transactions.slice(0, 10).forEach(transaction => {
        content += `${transaction.date} - ${transaction.category}: ₹${transaction.amount} ${transaction.note ? '(' + transaction.note + ')' : ''}\n`;
    });
    
    return content;
}

// Reports Screen Functionality
async function loadReportsData() {
    if (!currentUser) return;
    
    try {
        const reportsList = document.getElementById('reports-list');
        if (!reportsList) return;
        
        reportsList.innerHTML = '';
        
        const spendingsRef = db.collection('users').doc(currentUser.uid).collection('spendings');
        const snapshot = await spendingsRef.get();
        
        if (snapshot.empty) {
            reportsList.innerHTML = '<p class="text-muted text-center">No spendings yet. Add some expenses to see the reports!</p>';
            return;
        }
        
        const months = {};
        snapshot.forEach(doc => {
            const data = doc.data();
            const monthKey = data.monthKey;
            if (!months[monthKey]) {
                months[monthKey] = [];
            }
            months[monthKey].push(data);
        });
        
        Object.entries(months).forEach(([monthKey, transactions]) => {
            const reportItem = document.createElement('div');
            reportItem.className = 'report-item';
            
            reportItem.innerHTML = `
                <h4>${monthKey}</h4>
                <p>Total Spent: ₹${transactions.reduce((a, b) => a + parseFloat(b.amount), 0).toFixed(2)}</p>
                <p>Number of Transactions: ${transactions.length}</p>
                <button class="btn btn-primary" onclick="showReportDetails('${monthKey}')">View Details</button>
            `;
            
            reportsList.appendChild(reportItem);
        });
        
    } catch (error) {
        console.error('Error loading reports data:', error);
        showNotification('Error loading reports data', 'error');
    }
}

async function showReportDetails(monthKey) {
    const reportDetailsModal = document.getElementById('report-details-modal');
    if (!reportDetailsModal) return;
    
    reportDetailsModal.classList.remove('hidden');
    
    const reportDetailsList = document.getElementById('report-details-list');
    if (!reportDetailsList) return;
    
    reportDetailsList.innerHTML = '';
    
    const spendingsRef = db.collection('users').doc(currentUser.uid).collection('spendings');
    const snapshot = await spendingsRef.where('monthKey', '==', monthKey).get();
    
    if (snapshot.empty) {
        reportDetailsList.innerHTML = '<p class="text-muted text-center">No transactions for this month.</p>';
        return;
    }
    
    snapshot.forEach(doc => {
        const data = doc.data();
        const transactionItem = document.createElement('div');
        transactionItem.className = 'transaction-item';
        
        transactionItem.innerHTML = `
            <p>${data.date} - ${data.category}: ₹${data.amount} ${data.note ? '(' + data.note + ')' : ''}</p>
        `;
        
        reportDetailsList.appendChild(transactionItem);
    });
}

// Placeholder functions for additional features
function loadTodos() {
    if (!currentUser) return;
    showNotification('Todo feature available after authentication', 'info');
}

function addTodo() {
    if (!currentUser) {
        showNotification('Please log in to add todos', 'error');
        return;
    }
    showNotification('Todo feature coming soon!', 'info');
}

function loadNotes() {
    if (!currentUser) return;
    showNotification('Notes feature available after authentication', 'info');
}

function addNote() {
    if (!currentUser) {
        showNotification('Please log in to add notes', 'error');
        return;
    }
    showNotification('Notes feature coming soon!', 'info');
}

function loadGoals() {
    if (!currentUser) return;
    showNotification('Goals feature available after authentication', 'info');
}

function addGoal() {
    if (!currentUser) {
        showNotification('Please log in to add goals', 'error');
        return;
    }
    showNotification('Goals feature coming soon!', 'info');
}

function loadMood() {
    if (!currentUser) return;
    loadMoodData();
}

function setMood(emoji) {
    if (!currentUser) {
        showNotification('Please log in to track mood', 'error');
        return;
    }
    showNotification(`Mood set to ${emoji}`, 'success');
}

function loadMemories() {
    if (!currentUser) return;
    showNotification('Memories feature available after authentication', 'info');
}

function addMemory() {
    if (!currentUser) {
        showNotification('Please log in to add memories', 'error');
        return;
    }
    showNotification('Memories feature coming soon!', 'info');
}

function startGame() {
    // Check if features.js has the game functions available
    if (typeof window.featuresStartGame === 'function') {
        window.featuresStartGame();
    } else {
        showNotification('Game feature coming soon!', 'info');
    }
}

function initGame() {
    const gameContainer = document.getElementById('game-container');
    if (!gameContainer) return;
    
    // Create the game-area element that features.js expects
    gameContainer.innerHTML = '<div id="game-area"></div>';
    
    // Call features.js initGame if available
    if (typeof window.featuresInitGame === 'function') {
        window.featuresInitGame();
    } else {
        // Fallback basic game setup
        const gameArea = document.getElementById('game-area');
        if (gameArea) {
            gameArea.innerHTML = `
                <div class="game-header">
                    <div class="game-stats">
                        <div>Score: <span id="game-score">0</span></div>
                        <div>Time: <span id="game-time">30</span>s</div>
                        <div>Level: <span id="game-level">1</span></div>
                    </div>
                </div>
                <div class="game-canvas" id="game-canvas">
                    <div class="player" id="player">🚀</div>
                </div>
                <div class="game-controls">
                    <button class="btn btn-primary" onclick="startGame()" id="start-btn">Start Game</button>
                </div>
                <div class="game-instructions">
                    <p>🎮 Game will be available soon!</p>
                </div>
            `;
        }
    }
}

// Screen Management
function showAuthScreen() {
    document.getElementById('auth-screen').classList.remove('hidden');
    document.getElementById('main-app').classList.add('hidden');
}

function showMainApp() {
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('main-app').classList.remove('hidden');
    updateGreeting();
}

function hideLoadingScreen() {
    document.getElementById('loading-screen').style.display = 'none';
}

function updateGreeting() {
    const hour = new Date().getHours();
    let greeting = "Good morning! 🌅";
    
    if (hour >= 12 && hour < 17) {
        greeting = "Good afternoon! ☀️";
    } else if (hour >= 17) {
        greeting = "Good evening! 🌙";
    }
    
    const greetingElement = document.getElementById('greeting');
    if (greetingElement) {
        greetingElement.textContent = greeting;
    }
}

async function sendManualReport() {
    if (!currentUser) {
        showNotification('Please log in to send reports', 'error');
        return;
    }
    
    try {
        showNotification('Generating and sending report...', 'info');
        
        const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM format
        const monthKey = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        
        const spendingsRef = db.collection('users').doc(currentUser.uid).collection('spendings');
        const snapshot = await spendingsRef.where('monthKey', '==', monthKey).get();
        
        if (snapshot.empty) {
            showNotification('No spending data for current month to report', 'info');
            return;
        }
        
        let totalAmount = 0;
        const categories = {};
        const transactions = [];
        
        snapshot.forEach(doc => {
            const data = doc.data();
            totalAmount += parseFloat(data.amount);
            categories[data.category] = (categories[data.category] || 0) + parseFloat(data.amount);
            transactions.push(data);
        });
        
        const reportContent = generateReportContent(monthKey, totalAmount, categories, transactions);
        
        const templateParams = {
            to_email: currentUser.email,   // must match EmailJS "To Email"
            to_name: currentUser.email.split('@')[0],
            user_name: currentUser.email.split('@')[0],
            month_year: monthKey,
            total_amount: totalAmount.toFixed(2),
            transaction_count: transactions.length,
            report_content: reportContent,
            from_name: 'Our Shared Wallet',
            message: reportContent
        };
        
        await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams, EMAILJS_USER_ID);
        
        showNotification(`Monthly report sent successfully to ${currentUser.email}!`, 'success');
        
    } catch (error) {
        console.error('Error sending manual report:', error);
        showNotification('Failed to send report. Please try again.', 'error');
    }
}

// Auth tab switching
function switchTab(tabType) {
    const tabs = document.querySelectorAll('.tab-btn');
    const confirmPasswordGroup = document.getElementById('confirm-password-group');
    const submitBtn = document.querySelector('.auth-form button[type="submit"]');
    
    tabs.forEach(tab => tab.classList.remove('active'));
    
    if (tabType === 'login') {
        document.querySelector('.tab-btn:first-child').classList.add('active');
        confirmPasswordGroup.style.display = 'none';
        submitBtn.textContent = 'Login';
    } else {
        document.querySelector('.tab-btn:last-child').classList.add('active');
        confirmPasswordGroup.style.display = 'block';
        submitBtn.textContent = 'Register';
    }
}
