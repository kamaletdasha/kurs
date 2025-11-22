// Typing trainer application
class TypingTrainer {
    constructor() {
        this.currentLevel = null;
        this.startTime = null;
        this.charsTyped = 0;
        this.correctChars = 0;
        this.timerInterval = null;
        this.timeElapsed = 0;
        
        // Text samples for different levels
        this.textSamples = {
            beginner: [
                "The cat sat on the mat.",
                "I like to read books.",
                "My name is John.",
                "She has a red ball.",
                "The sun is bright today.",
                "I eat an apple.",
                "Dogs like to run.",
                "The sky is blue.",
                "I play with toys.",
                "Mom makes cookies."
            ],
            intermediate: [
                "Programming is the process of creating a set of instructions that tell a computer how to perform a task.",
                "JavaScript is a versatile programming language used for web development.",
                "Practice makes perfect when learning to type quickly and accurately.",
                "The quick brown fox jumps over the lazy dog.",
                "Consistent practice is key to improving your typing speed.",
                "Modern web applications require efficient user interfaces.",
                "Learning to type without looking at the keyboard is important.",
                "Touch typing involves using all ten fingers to type efficiently.",
                "Regular practice sessions help build muscle memory for typing.",
                "Typing speed is measured in words per minute or WPM."
            ],
            advanced: [
                "Asynchronous programming in JavaScript allows for non-blocking operations.",
                "The Document Object Model provides a structured representation of web documents.",
                "Functional programming emphasizes the use of pure functions and immutable data.",
                "Object-oriented programming uses classes and objects to structure code.",
                "Version control systems like Git help manage changes to source code.",
                "Responsive design ensures websites work well on different screen sizes.",
                "Web accessibility makes websites usable by people with disabilities.",
                "Performance optimization is crucial for creating fast web applications.",
                "Security best practices protect web applications from vulnerabilities.",
                "Test-driven development involves writing tests before implementing features."
            ]
        };
        
        this.currentText = '';
        this.currentIndex = 0;
        
        // Game variables
        this.gameActive = false;
        this.gameCanvas = null;
        this.gameCtx = null;
        this.player = { x: 50, y: 300, width: 40, height: 40, speed: 5 };
        this.obstacles = [];
        this.gameScore = 0;
        this.gameSpeed = 2;
        this.keysPressed = new Set();
        
        this.init();
    }
    
    init() {
        // Menu buttons
        document.querySelectorAll('.level-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.startLevel(e.target.dataset.level);
            });
        });
        
        // Back buttons
        document.getElementById('back-btn').addEventListener('click', () => {
            this.showMenu();
        });
        
        document.getElementById('back-game-btn').addEventListener('click', () => {
            this.showMenu();
            if (this.gameActive) {
                this.stopGame();
            }
        });
        
        // Restart button
        document.getElementById('restart-btn').addEventListener('click', () => {
            this.restartLevel();
        });
        
        // Start game button
        document.getElementById('start-game-btn').addEventListener('click', () => {
            this.startGame();
        });
        
        // Input field for typing
        document.getElementById('user-input').addEventListener('input', (e) => {
            if (this.currentLevel !== 'game') {
                this.handleTyping(e.target.value);
            }
        });
        
        // Keyboard events for game
        document.addEventListener('keydown', (e) => {
            if (this.currentLevel === 'game' && this.gameActive) {
                this.keysPressed.add(e.key.toLowerCase());
            }
        });
        
        document.addEventListener('keyup', (e) => {
            if (this.currentLevel === 'game' && this.gameActive) {
                this.keysPressed.delete(e.key.toLowerCase());
            }
        });
        
        // Initialize canvas
        this.gameCanvas = document.getElementById('game-canvas');
        this.gameCtx = this.gameCanvas.getContext('2d');
    }
    
    startLevel(level) {
        this.currentLevel = level;
        
        if (level === 'game') {
            this.showGameArea();
        } else {
            this.showTypingArea();
            this.resetTypingTest();
            this.loadNewText();
        }
    }
    
    showMenu() {
        document.getElementById('main-menu').classList.remove('hidden');
        document.getElementById('typing-area').classList.add('hidden');
        document.getElementById('game-area').classList.add('hidden');
        this.currentLevel = null;
        
        // Stop any active timers
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        
        // Stop game if active
        if (this.gameActive) {
            this.stopGame();
        }
    }
    
    showTypingArea() {
        document.getElementById('main-menu').classList.add('hidden');
        document.getElementById('typing-area').classList.remove('hidden');
        document.getElementById('game-area').classList.add('hidden');
    }
    
    showGameArea() {
        document.getElementById('main-menu').classList.add('hidden');
        document.getElementById('typing-area').classList.add('hidden');
        document.getElementById('game-area').classList.remove('hidden');
    }
    
    resetTypingTest() {
        this.currentIndex = 0;
        this.charsTyped = 0;
        this.correctChars = 0;
        this.timeElapsed = 0;
        this.startTime = null;
        
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        
        document.getElementById('user-input').value = '';
        document.getElementById('user-input').focus();
        document.getElementById('wpm').textContent = '0';
        document.getElementById('accuracy').textContent = '100%';
        document.getElementById('timer').textContent = '0s';
        document.getElementById('feedback').textContent = '';
        document.getElementById('feedback').className = '';
        document.getElementById('restart-btn').classList.add('hidden');
    }
    
    loadNewText() {
        const texts = this.textSamples[this.currentLevel];
        this.currentText = texts[Math.floor(Math.random() * texts.length)];
        
        const targetTextElement = document.getElementById('target-text');
        targetTextElement.innerHTML = '';
        
        // Create spans for each character with proper classes
        for (let i = 0; i < this.currentText.length; i++) {
            const charSpan = document.createElement('span');
            charSpan.textContent = this.currentText[i];
            charSpan.id = `char-${i}`;
            if (i === 0) {
                charSpan.className = 'current';
            }
            targetTextElement.appendChild(charSpan);
        }
    }
    
    handleTyping(input) {
        if (!this.startTime) {
            this.startTime = new Date();
            this.startTimer();
        }
        
        const currentChar = this.currentText[this.currentIndex];
        const userInput = input[input.length - 1]; // Get the last character entered
        
        if (userInput === currentChar) {
            // Correct character
            document.getElementById(`char-${this.currentIndex}`).className = 'correct';
            this.correctChars++;
            this.charsTyped++;
            
            if (this.currentIndex < this.currentText.length - 1) {
                // Move to next character
                document.getElementById(`char-${this.currentIndex}`).classList.remove('current');
                this.currentIndex++;
                document.getElementById(`char-${this.currentIndex}`).className = 'current';
                
                // Update input field to show correct character was entered
                document.getElementById('user-input').value = input.slice(0, -1) + currentChar;
            } else {
                // Completed the text
                this.endTypingTest();
            }
        } else {
            // Incorrect character
            document.getElementById(`char-${this.currentIndex}`).className = 'incorrect';
            this.charsTyped++;
            
            // Show feedback
            document.getElementById('feedback').textContent = 'Try again!';
            document.getElementById('feedback').className = 'error pulse';
            setTimeout(() => {
                document.getElementById('feedback').className = 'error';
            }, 300);
        }
        
        this.updateStats();
    }
    
    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timeElapsed++;
            document.getElementById('timer').textContent = `${this.timeElapsed}s`;
            
            // Update WPM every second
            this.updateStats();
        }, 1000);
    }
    
    updateStats() {
        if (this.startTime) {
            const timeInMinutes = this.timeElapsed / 60;
            const wordsTyped = this.correctChars / 5; // Standard: 5 characters = 1 word
            const wpm = timeInMinutes > 0 ? Math.round(wordsTyped / timeInMinutes) : 0;
            
            document.getElementById('wpm').textContent = wpm;
            
            const accuracy = this.charsTyped > 0 ? Math.round((this.correctChars / this.charsTyped) * 100) : 100;
            document.getElementById('accuracy').textContent = `${accuracy}%`;
        }
    }
    
    endTypingTest() {
        clearInterval(this.timerInterval);
        document.getElementById('feedback').textContent = 'Great job! Text completed.';
        document.getElementById('feedback').className = 'success pulse';
        document.getElementById('restart-btn').classList.remove('hidden');
        
        // Disable input
        document.getElementById('user-input').disabled = true;
    }
    
    restartLevel() {
        document.getElementById('user-input').disabled = false;
        this.resetTypingTest();
        this.loadNewText();
    }
    
    // Game methods
    startGame() {
        this.gameActive = true;
        this.gameScore = 0;
        this.gameSpeed = 2;
        this.obstacles = [];
        this.player = { x: 50, y: 300, width: 40, height: 40, speed: 5 };
        
        document.getElementById('start-game-btn').textContent = 'Restart Game';
        document.getElementById('game-instructions').textContent = 'Press arrow keys to move and avoid obstacles!';
        
        this.gameLoop();
    }
    
    stopGame() {
        this.gameActive = false;
    }
    
    gameLoop() {
        if (!this.gameActive) return;
        
        this.updateGame();
        this.drawGame();
        
        requestAnimationFrame(() => this.gameLoop());
    }
    
    updateGame() {
        // Move player based on keys pressed
        if (this.keysPressed.has('arrowup') && this.player.y > 0) {
            this.player.y -= this.player.speed;
        }
        if (this.keysPressed.has('arrowdown') && this.player.y < this.gameCanvas.height - this.player.height) {
            this.player.y += this.player.speed;
        }
        if (this.keysPressed.has('arrowleft') && this.player.x > 0) {
            this.player.x -= this.player.speed;
        }
        if (this.keysPressed.has('arrowright') && this.player.x < this.gameCanvas.width - this.player.width) {
            this.player.x += this.player.speed;
        }
        
        // Add new obstacles randomly
        if (Math.random() < 0.02) {
            this.obstacles.push({
                x: this.gameCanvas.width,
                y: Math.floor(Math.random() * (this.gameCanvas.height - 30)),
                width: 30,
                height: 30,
                speed: this.gameSpeed
            });
        }
        
        // Move obstacles
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            this.obstacles[i].x -= this.obstacles[i].speed;
            
            // Remove obstacles that go off screen
            if (this.obstacles[i].x + this.obstacles[i].width < 0) {
                this.obstacles.splice(i, 1);
                this.gameScore += 10;
            }
        }
        
        // Increase difficulty over time
        this.gameScore++;
        if (this.gameScore % 500 === 0) {
            this.gameSpeed += 0.2;
            this.obstacles.forEach(obs => obs.speed = this.gameSpeed);
        }
        
        // Check collisions
        for (const obstacle of this.obstacles) {
            if (
                this.player.x < obstacle.x + obstacle.width &&
                this.player.x + this.player.width > obstacle.x &&
                this.player.y < obstacle.y + obstacle.height &&
                this.player.y + this.player.height > obstacle.y
            ) {
                this.gameOver();
                return;
            }
        }
    }
    
    drawGame() {
        // Clear canvas
        this.gameCtx.fillStyle = '#2c3e50';
        this.gameCtx.fillRect(0, 0, this.gameCanvas.width, this.gameCanvas.height);
        
        // Draw player (a colorful character)
        this.gameCtx.fillStyle = '#3498db';
        this.gameCtx.fillRect(this.player.x, this.player.y, this.player.width, this.player.height);
        
        // Draw player details (a simple face)
        this.gameCtx.fillStyle = '#fff';
        this.gameCtx.fillRect(this.player.x + 10, this.player.y + 10, 6, 6); // Left eye
        this.gameCtx.fillRect(this.player.x + 24, this.player.y + 10, 6, 6); // Right eye
        this.gameCtx.fillRect(this.player.x + 15, this.player.y + 25, 10, 3); // Smile
        
        // Draw obstacles
        this.gameCtx.fillStyle = '#e74c3c';
        for (const obstacle of this.obstacles) {
            this.gameCtx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
            
            // Add details to obstacles
            this.gameCtx.fillStyle = '#c0392b';
            this.gameCtx.fillRect(obstacle.x + 5, obstacle.y + 5, obstacle.width - 10, obstacle.height - 10);
            this.gameCtx.fillStyle = '#e74c3c';
        }
        
        // Draw score
        this.gameCtx.fillStyle = '#fff';
        this.gameCtx.font = '20px Arial';
        this.gameCtx.fillText(`Score: ${this.gameScore}`, 10, 30);
        this.gameCtx.fillText(`Speed: ${this.gameSpeed.toFixed(1)}`, 10, 60);
    }
    
    gameOver() {
        this.gameActive = false;
        
        // Draw game over text
        this.gameCtx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.gameCtx.fillRect(0, 0, this.gameCanvas.width, this.gameCanvas.height);
        
        this.gameCtx.fillStyle = '#fff';
        this.gameCtx.font = '40px Arial';
        this.gameCtx.textAlign = 'center';
        this.gameCtx.fillText('GAME OVER', this.gameCanvas.width / 2, this.gameCanvas.height / 2 - 20);
        this.gameCtx.font = '24px Arial';
        this.gameCtx.fillText(`Final Score: ${this.gameScore}`, this.gameCanvas.width / 2, this.gameCanvas.height / 2 + 20);
        this.gameCtx.textAlign = 'left';
        
        document.getElementById('game-instructions').textContent = `Game Over! Final Score: ${this.gameScore}. Press Restart Game to play again.`;
    }
}

// Initialize the application when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new TypingTrainer();
});