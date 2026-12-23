let points,
    level,
    gameMode,
    timer = NaN,
    dropTimer = NaN,
    countInterval = NaN,
    time,
    board,
    curPiece,
    nextPieces,
    nextPieceBoard,
    clearedLines,
    highScore,
    running = false, // true quando o jogo está a decorrer (não em contagem, pausa ou fim)
    gameOver = false;

const height = 16,
    width = 10,
    previewHeight = 6,
    previewWidth = 5,
    theme = document.getElementById("theme");

theme.loop = true;

function start() {
    stopTimers();
    running = false;
    gameOver = false;
    board = buildBoard(height, width);
    nextPieces = newPiece();
    curPiece = nextPiece();
    nextPieceBoard = buildBoard(previewHeight, previewWidth);
    gameMode = getGameMode();
    highScore = getHighScore(gameMode);
    points = clearedLines = time = 0;
    level = 1;
    theme.currentTime = 0;

    resetPauseMenu();
    updateStats();
    document.getElementById("time").innerText = "0:00";
    printBoard();
    printNextPiece();
    countdown();

    // retira o foco do botão
    document.activeElement.blur();
}

function stopTimers() {
    clearInterval(timer);
    clearInterval(dropTimer);
    clearInterval(countInterval);
    document.removeEventListener("keydown", keyboardListener);
}

function keyboardListener(event) {
    // ignora teclas enquanto o modal de definições está aberto
    const settings = document.getElementById("settingsModal");
    if (settings && settings.style.display !== "none") {
        return;
    }
    const keymap = getKeymap();
    switch (event.code) {
        case keymap.moveRight:
            moveRight();
            break;
        case keymap.moveLeft:
            moveLeft();
            break;
        case keymap.moveDown:
            moveDown();
            break;
        case keymap.rotate:
            rotate();
            break;
        case keymap.pause:
            pauseGame();
            break;
        default:
            return;
    }
    // evita que as setas / espaço façam scroll à página
    event.preventDefault();
}

function getHighScoreKey(mode) {
    // o modo de jogo vem do sessionStorage, por isso é uma string
    switch (mode) {
        case '1': //fácil
            return "easyHighScore";
        case '2': //médio
            return "mediumHighScore";
        case '3': //difícil
            return "hardHighScore";
        default:
            return "incrHighScore";
    }
}

function getHighScore(mode) {
    // devolve 0 se ainda não houver recorde guardado
    return parseInt(localStorage.getItem(getHighScoreKey(mode))) || 0;
}

function setHighScore() {
    localStorage.setItem(getHighScoreKey(gameMode), points);
}

function getVolume(musicOrSound) {
    // os sliders vão de 0 a 10 e o volume do áudio vai de 0 a 1
    const value = localStorage.getItem(musicOrSound) ?? 5;
    return Math.min(1, Math.max(0, value / 10));
}

function playSound(id) {
    const sound = document.getElementById(id);
    sound.volume = getVolume("sound");
    sound.currentTime = 0;
    // play() devolve uma promessa que falha se o browser bloquear o som
    sound.play().catch(() => {
    });
}

function countdown() {
    const countdownDiv = document.getElementById("countdown-div");
    const countdownText = document.getElementById("countdown");
    clearInterval(countInterval);
    countdownText.innerText = "3";
    countdownDiv.style.display = "grid";
    let count = 2;
    countInterval = setInterval(function () {
        if (count === 0) {
            clearInterval(countInterval);
            countdownDiv.style.display = "none";
            running = true;
            timer = gameTimer();
            dropTimer = fallTimer();
            document.addEventListener("keydown", keyboardListener);
            theme.volume = getVolume("music");
            theme.play().catch(() => {
            });
            return;
        }
        countdownText.innerText = count + "";
        count--;
    }, 1000);
}

function resetPauseMenu() {
    document.getElementById("pause-title").innerText = "TETRIS";
    document.getElementById("final-score").style.display = "none";
    document.getElementById("resume").style.display = "";
    document.getElementById("pause").style.display = "";
}

function resumeGame() {
    if (gameOver) {
        return;
    }
    document.getElementById("pause-menu").style.display = "none";
    countdown();
    document.activeElement.blur();
}

function pauseGame() {
    // não faz nada se o jogo já acabou
    if (gameOver) {
        return;
    }
    running = false;
    stopTimers();
    // esconde a contagem caso se pause durante a mesma
    document.getElementById("countdown-div").style.display = "none";
    theme.pause();
    document.activeElement.blur();
    document.getElementById("pause-menu").style.display = "flex";
}

async function endGame() {
    running = false;
    gameOver = true;
    stopTimers();
    theme.pause();
    playSound("game-over");
    document.getElementById("pause").style.display = "none";
    // animação que enche o tabuleiro com bits da última peça
    for (let i = board.length - 1; i >= 0; i--) {
        for (let j = board[i].length - 1; j >= 0; j--) {
            board[i][j] = curPiece.pieceType;
        }
        printBoard();
        // pausa a função
        await new Promise(resolve => setTimeout(resolve, 100));
        // o jogador recomeçou o jogo durante a animação
        if (!gameOver) {
            return;
        }
    }
    // retira a peça do tabuleiro
    curPiece.shape = [['.']];
    // despeja o tabuleiro
    for (let i = height; i > 0; i--) {
        // remove as linhas do fundo
        board.splice(-1, 1);
        // adiciona uma linha vazia no topo do tabuleiro
        board.unshift(new Array(width).fill('.'));
        printBoard();
        await new Promise(resolve => setTimeout(resolve, 100));
        if (!gameOver) {
            return;
        }
    }

    let message = "Pontuação final: " + points;
    if (points > highScore) {
        // pontuação maior que o recorde anterior
        message = "Novo recorde! " + points + " pontos";
        highScore = points;
        setHighScore();
        updateStats();
    }

    // mostra o menu de fim de jogo (reaproveita o menu de pausa)
    document.getElementById("pause-title").innerText = "FIM DE JOGO";
    const finalScore = document.getElementById("final-score");
    finalScore.innerText = message;
    finalScore.style.display = "block";
    document.getElementById("resume").style.display = "none";
    document.getElementById("pause-menu").style.display = "flex";
}

function getGameMode() {
    // se a página for aberta diretamente, usa o modo incremental
    return sessionStorage.getItem("gameMode") ?? '0';
}

function getDropDelay() {
    switch (gameMode) {
        case '1': // fácil
            return 650;
        case '2': // médio
            return 500;
        case '3': // difícil
            return 175;
        default: // incremental
            return Math.max(175, 750 - level * 50);
    }
}

function fallTimer() {
    return setInterval(moveDown, getDropDelay());
}

function gameTimer() {
    return setInterval(function () {
        time++;
        const mins = Math.floor(time / 60), secs = Math.floor(time % 60);
        const text = secs < 10 ? ":0" : ":";
        document.getElementById("time").innerText = mins + text + secs;
    }, 1000);
}

function updateStats() {
    document.getElementById("points").innerText = "Pontuação: " + points;
    document.getElementById("highScore").innerText = "Recorde: " + Math.max(highScore, points);
    document.getElementById("level").innerText = "Nível: " + level;
    document.getElementById("lines").innerText = "Linhas: " + clearedLines;
}

function printNextPiece() {
    // centra a próxima peça no tabuleiro pequeno
    const piece = clonePiece(nextPieces[0]);
    piece.pos = [
        Math.floor((previewHeight - piece.shape.length) / 2),
        Math.floor((previewWidth - piece.shape[0].length) / 2)
    ];
    printBoard(nextPieceBoard, piece, "nextBob", "nextPieceBoard");
}

function printBoard(bod = board, piece = curPiece, tabId = "bob", location = "board") {
    document.getElementById(tabId).remove();
    const table = document.createElement("table");
    table.setAttribute("id", tabId);
    // cria um tabuleiro igual ao atual
    let auxBoard = getMatrixClone(bod);
    // congela a peça no tabuleiro auxiliar
    auxBoard = freezePiece(auxBoard, piece);

    auxBoard.forEach((line) => {
        const row = document.createElement("tr");
        line.forEach((bit) => {
            const cell = document.createElement("td");
            cell.setAttribute("class", "square");
            switch (bit) {
                case "T":
                    cell.className += " t";
                    break;
                case "L":
                    cell.className += " l";
                    break;
                case "J":
                    cell.className += " j";
                    break;
                case "I":
                    cell.className += " i";
                    break;
                case "Z":
                    cell.className += " z";
                    break;
                case "S":
                    cell.className += " s";
                    break;
                case "O":
                    cell.className += " o";
                    break;
                default:
                    cell.className += " dot";
                    break;
            }

            row.appendChild(cell);
        });
        table.appendChild(row);
    });
    document.getElementById(location).appendChild(table);
}

function freezePiece(bod, piece = curPiece) {
    // itera pelas linhas e colunas da peça atual
    for (let i = 0; i < piece.shape.length; i++) {
        for (let j = 0; j < piece.shape[i].length; j++) {
            // verifica se a posição na peça está vazia
            if (piece.shape[i][j] !== ".") {
                // y e x: coordenadas de cada bocado da peça no tabuleiro
                const y = piece.pos[0] + i, x = piece.pos[1] + j;
                // ignora bocados que fiquem fora do tabuleiro
                if (y >= 0 && y < bod.length && x >= 0 && x < bod[y].length) {
                    // vai à localização de cada bocado da peça e adiciona-o ao tabuleiro
                    bod[y][x] = piece.shape[i][j];
                }
            }
        }
    }
    return bod;
}

function rotatePiece(piece) {
    const auxPiece = new Array(piece.shape[0].length);
    for (let i = 0; i < auxPiece.length; i++) {
        auxPiece[i] = new Array(piece.shape.length);
    }
    for (let i = 0; i < piece.shape.length; i++) {
        for (let j = 0; j < piece.shape[i].length; j++) {
            auxPiece[j][piece.shape.length - i - 1] = piece.shape[i][j];
        }
    }
    piece.shape = auxPiece;
    return piece;
}

function deleteFullLines() {
    let soundPlayed = false;
    // itera pelas linhas do tabuleiro
    let deletedLines = 0;
    for (let i = 0; i < board.length; i++) {
        let fullBits = 0;
        // itera pelas partes do tabuleiro
        for (let j = 0; j < board[i].length; j++) {
            if (board[i][j] !== '.') {
                fullBits++;
            }
        }
        if (fullBits === width) {
            if (!soundPlayed) {
                playSound("line-clear");
                // assegura que só toca uma vez quando várias linhas são eliminadas
                soundPlayed = true;
            }
            // remover linha
            board.splice(i, 1);
            deletedLines++;
            // criar uma linha vazia no topo
            board.unshift(new Array(width).fill('.'));
        }
    }
    if (deletedLines > 0) {
        awardPoints(deletedLines);
    }
}

function awardPoints(deletedLines) {
    switch (deletedLines) {
        case 1:
            points += 100 * level;
            break;
        case 2:
            points += 300 * level;
            break;
        case 3:
            points += 500 * level;
            break;
        case 4:
            points += 800 * level;
            break;
        default:
            break;
    }

    // evita não aumentar o nível quando se elimina 2 ou + linhas
    for (let i = 0; i < deletedLines; i++) {
        clearedLines++;
        if (gameMode === '0' && clearedLines % 7 === 0) {
            playSound("level-up");
            level++;
            // recomeça o temporizador de queda com a nova velocidade
            clearInterval(dropTimer);
            dropTimer = fallTimer();
        }
    }
    updateStats();
}

function canMove(move, piece = curPiece) {
    // itera por todos os bocados da peça
    for (let i = 0; i < piece.shape.length; i++) {
        for (let j = 0; j < piece.shape[i].length; j++) {
            // verifica se posição da peça está vazia
            if (piece.shape[i][j] !== '.') {
                // newX é a coordenada x da peça + j (coordenada x do bocado na peça) + o movimento a fazer
                const newX = piece.pos[1] + j + move[1];
                const newY = piece.pos[0] + i + move[0];
                // verifica se newX está dentro das fronteiras do tabuleiro e se newY está para baixo do tabuleiro
                if (newX >= width || newX < 0 || newY >= height || newY < 0) {
                    return false;
                }
                // verifica se a posição do tabuleiro não está vazia
                if (board[newY][newX] !== '.') {
                    return false;
                }
            }
        }
    }
    return true;
}

function canRotate() {
    // se for quadrado don't bother
    if (curPiece.pieceType === 'O') {
        return false;
    }
    let auxPiece = clonePiece(curPiece);
    auxPiece = rotatePiece(auxPiece);

    // verifica se a peça rodada fica fora do tabuleiro ou em cima de outras peças
    return canMove([0, 0], auxPiece);
}

function buildBoard(height, width) {
    const board = [];
    for (let i = 0; i < height; i++) {
        const line = [];
        for (let j = 0; j < width; j++) {
            line[j] = '.';
        }
        board[i] = line;
    }
    return board;
}

function getMatrixClone(matrix) {
    const auxMatrix = [];
    for (let i = 0; i < matrix.length; i++) {
        auxMatrix[i] = matrix[i].slice();
    }
    return auxMatrix;
}

function clonePiece(piece) {
    return {
        pieceType: piece.pieceType,
        shape: getMatrixClone(piece.shape),
        pos: piece.pos.slice()
    }
}

function createPiece(type) {
    let piece;
    switch (type) {
        case "T":
            piece = clonePiece(PieceT);
            piece.pos = [0, Math.round(width / 2) - 2];
            break;
        case "L":
            piece = clonePiece(PieceL);
            piece.pos = [0, Math.round(width / 2) - 1];
            break;
        case "J":
            piece = clonePiece(PieceJ);
            piece.pos = [0, Math.round(width / 2) - 2];
            break;
        case "I":
            piece = clonePiece(PieceI);
            piece.pos = [0, Math.round(width / 2) - 1];
            break;
        case "S":
            piece = clonePiece(PieceS);
            piece.pos = [0, Math.round(width / 2) - 2];
            break;
        case "Z":
            piece = clonePiece(PieceZ);
            piece.pos = [0, Math.round(width / 2) - 2];
            break;
        default:
            piece = clonePiece(PieceO);
            piece.pos = [0, Math.round(width / 2) - 1];
    }
    return piece;
}

function newPiece() {
    // array com as 7 peças: escolhe aleatoriamente uma delas, elimina-a e depois escolhe outra
    // até ter as 7 num array; quando esse chegar ao fim é criado outro
    const pieces = ["T", "L", "J", "I", "S", "Z", "O"],
        newPieces = [];
    while (pieces.length > 0) {
        const index = Math.floor(Math.random() * pieces.length);
        newPieces.push(createPiece(pieces[index]));
        pieces.splice(index, 1);
    }
    return newPieces;
}

function nextPiece() {
    const piece = nextPieces[0];
    nextPieces.splice(0, 1);
    if (nextPieces.length === 0) {
        nextPieces = newPiece();
    }
    return piece;
}

function moveRight() {
    if (!running) {
        return;
    }
    if (canMove([0, 1])) {
        curPiece.pos[1]++;
    }
    printBoard();
}

function moveLeft() {
    if (!running) {
        return;
    }
    if (canMove([0, -1])) {
        curPiece.pos[1]--;
    }
    printBoard();
}

function moveDown() {
    if (!running) {
        return;
    }
    if (canMove([1, 0])) {
        curPiece.pos[0]++;
    } else {
        board = freezePiece(board, curPiece);
        deleteFullLines();
        // a nova peça já não cabe no tabuleiro: fim de jogo
        const piece = nextPiece();
        if (curPiece.pos[0] === 0 || !canMove([0, 0], piece)) {
            printBoard();
            endGame();
            return;
        }
        curPiece = piece;
        printNextPiece();
    }
    printBoard();
}

function rotate() {
    if (!running) {
        return;
    }
    if (canRotate()) {
        curPiece = rotatePiece(curPiece);
    }
    printBoard();
}
