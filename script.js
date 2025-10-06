/* =========================
   Gerenciamento de telas
   ========================= */
const btnSnake = document.getElementById('btn-snake');
const btnConnect = document.getElementById('btn-connect');
const secSnake = document.getElementById('jogo-snake');
const secConnect = document.getElementById('jogo-connect');

btnSnake.addEventListener('click', () => mostrarJogo('snake'));
btnConnect.addEventListener('click', () => mostrarJogo('connect'));

function mostrarJogo(chave){
  // esconder ambos
  secSnake.classList.add('oculto');
  secConnect.classList.add('oculto');

  // parar/limpar jogos antes de alternar
  stopSnake();
  // mostrar escolhido
  if(chave === 'snake'){
    secSnake.classList.remove('oculto');
    startSnake();
  } else {
    secConnect.classList.remove('oculto');
    startConnect();
  }
}

/* =========================
   JOGO DA COBRINHA (Snake)
   ========================= */
const canvas = document.getElementById('snake-canvas');
const ctx = canvas.getContext('2d');
const box = 20;
let snake = [];
let direction = null;
let food = null;
let snakeInterval = null;
let scoreEl = document.getElementById('snake-score');
const snakeRestartBtn = document.getElementById('snake-restart');

snakeRestartBtn.addEventListener('click', () => {
  stopSnake();
  startSnake();
});

// key handler (global, uma vez)
document.addEventListener('keydown', (e) => {
  const key = e.key;
  if (key === "ArrowLeft" && direction !== "RIGHT") direction = "LEFT";
  if (key === "ArrowUp" && direction !== "DOWN") direction = "UP";
  if (key === "ArrowRight" && direction !== "LEFT") direction = "RIGHT";
  if (key === "ArrowDown" && direction !== "UP") direction = "DOWN";
});

function startSnake(){
  // reset
  snake = [{ x: 9 * box, y: 10 * box }];
  direction = null;
  food = randomFood();
  scoreEl.textContent = '0';
  // inicie o loop apenas se ainda não houver
  if (!snakeInterval) snakeInterval = setInterval(drawSnake, 120);
}

function stopSnake(){
  if (snakeInterval) {
    clearInterval(snakeInterval);
    snakeInterval = null;
  }
}

function randomFood(){
  const max = (canvas.width / box) - 1;
  return {
    x: Math.floor(Math.random() * (max + 1)) * box,
    y: Math.floor(Math.random() * (max + 1)) * box
  };
}

function drawSnake(){
  // limpar
  ctx.fillStyle = "#000";
  ctx.fillRect(0,0,canvas.width,canvas.height);

  // desenhar comida
  ctx.fillStyle = "#e74c3c";
  ctx.fillRect(food.x, food.y, box, box);

  // desenhar cobra
  for(let i=0;i<snake.length;i++){
    ctx.fillStyle = (i===0) ? "#2ecc71" : "#27ae60";
    ctx.fillRect(snake[i].x, snake[i].y, box, box);
  }

  // calcular nova cabeça
  let headX = snake[0].x;
  let headY = snake[0].y;
  if (direction === "LEFT") headX -= box;
  if (direction === "RIGHT") headX += box;
  if (direction === "UP") headY -= box;
  if (direction === "DOWN") headY += box;

  // colisão com comida?
  if (headX === food.x && headY === food.y){
    // come -> score aumenta e gera nova comida (não remove o tail)
    const currentScore = parseInt(scoreEl.textContent,10) || 0;
    scoreEl.textContent = String(currentScore + 1);
    food = randomFood();
  } else {
    snake.pop();
  }

  const newHead = { x: headX, y: headY };

  // colisão com parede ou com o próprio corpo
  const hitWall = headX < 0 || headX >= canvas.width || headY < 0 || headY >= canvas.height;
  const hitSelf = snake.some(seg => seg.x === newHead.x && seg.y === newHead.y);

  if (hitWall || hitSelf || direction === null){
    // se direção é null (jogo parado por falta de input) permitimos que siga até dar input;
    // Considerar Game Over apenas quando bateu.
    if (hitWall || hitSelf) {
      stopSnake();
      setTimeout(()=> alert('Game Over!'), 10);
      return;
    }
  }

  snake.unshift(newHead);
}

/* =========================
   CONNECT 4
   ========================= */
const ROWS = 6;
const COLS = 7;
let boardEl = document.getElementById('connect-board');
let msgEl = document.getElementById('connect-msg');
let turnEl = document.getElementById('connect-turn');
const resetBtn = document.getElementById('connect-reset');

let board = []; // matriz ROWS x COLS (0 = vazio, 1 = player1, 2 = player2)
let currentPlayer = 1;
let gameOver = false;

resetBtn.addEventListener('click', resetConnect);

function startConnect(){
  // Se já estiver iniciado, não recria tudo
  if (board.length === ROWS && !gameOver) {
    // board já pronto e jogo rodando
    return;
  }
  initBoard();
  renderBoard();
  updateTurnText();
  msgEl.textContent = '';
}

function initBoard(){
  board = Array.from({length: ROWS}, () => Array.from({length: COLS}, () => 0));
  currentPlayer = 1;
  gameOver = false;
}

function renderBoard(){
  // limpa
  boardEl.innerHTML = '';
  // grid: do topo (row 0) ao bottom (row 5)
  for (let r = 0; r < ROWS; r++){
    for (let c = 0; c < COLS; c++){
      const cell = document.createElement('div');
      cell.classList.add('cell');
      cell.dataset.row = r;
      cell.dataset.col = c;
      // peça dentro
      const piece = document.createElement('div');
      piece.classList.add('piece');
      if (board[r][c] === 1) piece.classList.add('p1');
      if (board[r][c] === 2) piece.classList.add('p2');
      cell.appendChild(piece);

      // ao clicar em qualquer célula da coluna, tentamos jogar nessa coluna
      cell.addEventListener('click', () => handleColumnClick(c));

      boardEl.appendChild(cell);
    }
  }
}

function handleColumnClick(col){
  if (gameOver) return;
  // encontra a linha mais baixa vazia (linha maior)
  for (let r = ROWS - 1; r >= 0; r--){
    if (board[r][col] === 0){
      board[r][col] = currentPlayer;
      renderBoard();
      if (checkWin(r, col, currentPlayer)) {
        gameOver = true;
        msgEl.textContent = `🎉 Jogador ${currentPlayer} venceu!`;
        turnEl.textContent = `Vencedor: Jogador ${currentPlayer} ${currentPlayer===1? '🔴' : '🟡'}`;
      } else if (board.flat().every(cell => cell !== 0)) {
        gameOver = true;
        msgEl.textContent = `🤝 Empate!`;
        turnEl.textContent = `Empate`;
      } else {
        // troca jogador
        currentPlayer = currentPlayer === 1 ? 2 : 1;
        updateTurnText();
      }
      return;
    }
  }
  // coluna cheia -> mensagem curta
  flashMessage('Coluna cheia!');
}

function updateTurnText(){
  turnEl.textContent = `Vez: Jogador ${currentPlayer} (${currentPlayer===1? '🔴' : '🟡'})`;
}

function flashMessage(text){
  msgEl.textContent = text;
  setTimeout(()=> {
    if (!gameOver) msgEl.textContent = '';
  }, 900);
}

function resetConnect(){
  initBoard();
  renderBoard();
  updateTurnText();
  msgEl.textContent = '';
  gameOver = false;
}

/* =========================
   Verificação de vitória
   ========================= */
function checkWin(row, col, player){
  // checar 4 em linha nas 4 direções principais
  return checkDirection(row, col, player, 0, 1) || // horizontal
         checkDirection(row, col, player, 1, 0) || // vertical
         checkDirection(row, col, player, 1, 1) || // diag down-right
         checkDirection(row, col, player, 1, -1);  // diag down-left
}

function checkDirection(row, col, player, deltaR, deltaC){
  let count = 1;
  // checar na direção positiva
  let r = row + deltaR;
  let c = col + deltaC;
  while (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) {
    count++;
    r += deltaR;
    c += deltaC;
  }
  // checar na direção negativa
  r = row - deltaR;
  c = col - deltaC;
  while (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) {
    count++;
    r -= deltaR;
    c -= deltaC;
  }
  return count >= 4;
}

/* =========================
   Inicialização padrão
   ========================= */
// iniciar com snake visível por padrão
mostrarJogo('snake');
