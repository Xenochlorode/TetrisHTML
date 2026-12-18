let points,
    level,
    gameMode,
    timer = NaN,
    dropTimer = NaN,
    time,
    board,
    curPiece,
    nextPieces,
    nextPieceBoard,
    clearedLines,
    highScore;

const height = 16,
    width = 10,
    nextBoardWidth = 5,
    nextBoardHeight = 6,
    theme = document.getElementById("theme");

theme.loop = true;

function start() {
    countdown();
    board = buildBoard(height, width);
    nextPieces = newPiece();
    curPiece = nextPiece();
    nextPieceBoard = buildBoard(6, 5);
    // curPiece = newPiece();
    gameMode = getGameMode();
    highScore = getHighScore(gameMode);
    points = clearedLines = time = 0;
    level = 1;

    printBoard();
    printBoard(nextPieceBoard, nextPieces[0], "nextBob", "nextPieceBoard");

    // retira o foco do botão
    document.activeElement.blur();
}

function keyboardListener(event) {
    switch (event.key) {
        case "ArrowRight":
            moveRight();
            break;
        case "ArrowLeft":
            moveLeft();
            break;
        case "ArrowDown":
            moveDown();
            break;
        case " ":
        case "ArrowUp":
            rotate();
            break;
        default:
            break;
    }
}

function getHighScore(mode) {
    switch (mode) {
        case 1: //fácil
            return parseInt(localStorage.getItem("easyHighScore"));
        case  2: //médio
            return parseInt(localStorage.getItem("mediumHighScore"));
        case 3: //difícil
            return parseInt(localStorage.getItem("hardHighScore"));
        default:
            return parseInt(localStorage.getItem("incrHighScore"));
    }
}

function setHighScore() {
    switch (gameMode) {
        case 1: //fácil
            return localStorage.setItem("easyHighScore", points);
        case  2: //médio
            return localStorage.setItem("mediumHighScore", points);
        case 3: //difícil
            return localStorage.setItem("hardHighScore", points);
        default:
            return localStorage.setItem("incrHighScore", points);
    }
}

function getVolume(musicOrSound) {
    return localStorage.getItem(musicOrSound) / 100;
}

function countdown() {
    const countdownDiv = document.getElementById("countdown-div");
    const countdownText = document.getElementById("countdown");
    countdownDiv.style.display = "grid";
    let count = 2;
    const countInterval = setInterval(function () {
        if (count === 0) {
            countdownText.innerText = 3;
            count = 3;
            clearInterval(countInterval);
            countdownDiv.style.display = "none";
            if (!isNaN(timer)) { //jogo recomeçado
                clearInterval(timer);
                clearInterval(dropTimer);
                document.getElementById("points").innerText = "Pontuação: 0";
                theme.currentTime = 0;
            }
            timer = gameTimer();
            dropTimer = fallTimer();
            document.addEventListener("keydown", keyboardListener);
            theme.volume = getVolume("music");
            theme.play();
        }
        countdownText.innerText = count + "";
        count--;
    }, 1000);
}

function resumeGame() {
    document.getElementById("pause-menu").style.display = "none";
    countdown();
    document.getElementById("pause").value = "Pausar";
    document.getElementById("pause").onclick = pauseGame;
    document.activeElement.blur();
}

function pauseGame() {
    clearInterval(timer);
    clearInterval(dropTimer);
    document.removeEventListener("keydown", keyboardListener);
    // document.getElementById("pause").value = "Resumir";
    // document.getElementById("pause").onclick = resumeGame;
    theme.pause();
    // document.activeElement.blur();
    document.getElementById("pause-menu").style.display = "flex";
}

async function endGame() {
    clearInterval(timer);
    clearInterval(dropTimer);
    theme.pause();
    document.getElementById("game-over").play();
    document.removeEventListener("keydown", keyboardListener);
    // animação que enche o tabuleiro com bits da última peça
    for (let i = board.length - 1; i >= 0; i--) {
        for (let j = board[i].length - 1; j >= 0; j--) {
            board[i][j] = curPiece.pieceType;
        }
        printBoard();
        // pausa a função
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    // cria uma linha vazia
    const emptyLine = buildBoard(board[0].length, 1);
    // retira a peça do tabuleiro
    curPiece.shape = '.';
    // despeja o tabuleiro
    for (let i = height; i >= 0; i--) {
        // remove as linhas do fundo
        board.splice(-1, 1);
        // adiciona linhas vazias no topo do tabuleiro
        board.unshift(emptyLine);
        printBoard();
        await new Promise(resolve => setTimeout(resolve, 100));
    }

    if (highScore === null) {
        // não existe high score anterior
        setHighScore();
    } else if (highScore < points) {
        // pontuação maior que high score
        alert()
        setHighScore();
    }
}

function getGameMode() {
    return sessionStorage.getItem("gameMode");
}

function fallTimer() {
    let delay;
    switch (gameMode) {
        case '1': // fácil
            delay = 650;
            break;
        case '2': // médio
            delay = 500;
            break;
        case '3': // difícil
            delay = 175;
            break;
        default: // incremental
            delay = Math.max(175, 750 - level * 50);
    }
    return setInterval(moveDown, delay);
}

function gameTimer() {
    let text = "";
    return setInterval(function () {
        time++;
        let mins = Math.floor(time / 60), secs = Math.floor(time % 60);
        if (secs < 10) {
            text = ":0";
        } else {
            text = ":";
        }
        document.getElementById("time").innerHTML = mins + text + secs + " - " + level + " " + clearedLines;
    }, 1000);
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
            // verifica se a posição está vazia
            if (piece.shape[i][j] !== ".") {
                // se não estiver, vai à localização de cada bocado da peça e adiciona-o ao tabuleiro
                bod[piece.pos[0] + i][piece.pos[1] + j] = piece.shape[i][j];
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
    let soundPlayed = false
    const deleteLineSound = document.getElementById("line-clear");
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
                deleteLineSound.volume = getVolume("sound");
                deleteLineSound.play();
                // assegura que só toca uma vez quando várias linhas são eliminadas
                soundPlayed = true;
            }
            // remover linha
            board.splice(i, 1);
            deletedLines++;
            // criar uma linha vazia no topo
            const line = [];
            for (let j = 0; j < fullBits; j++) {
                line.push('.');
            }
            board.unshift(line);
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

    const levelUpSound = document.getElementById("level-up");
    // evita não aumentar o nível quando se elimina 2 ou + linhas
    for (let i = 0; i < deletedLines; i++) {
        clearedLines++;
        if (gameMode === '0' && clearedLines % 7 === 0) {
            levelUpSound.volume = getVolume("sound");
            levelUpSound.play();
            level++;
            clearInterval(dropTimer)
            console.log(level);
            dropTimer = setInterval(moveDown, Math.max(175, 700 - level * 50));
        }
    }
    document.getElementById("points").innerHTML = "Pontuação: " + points;
}

function canMove(move) {
    // itera por todos os bocados da peça
    for (let i = 0; i < curPiece.shape.length; i++) {
        for (let j = 0; j < curPiece.shape[i].length; j++) {
            // verifica se posição da peça está vazia
            if (curPiece.shape[i][j] !== '.') {
                // newX é a coordenada x da peça + j (coordenada x do bocado na peça) + o movimento a fazer
                const newX = curPiece.pos[1] + j + move[1];
                const newY = curPiece.pos[0] + i + move[0];
                // verifica se newX está dentro das fronteiras do tabuleiro e se newY está para baixo do tabuleiro
                if (newX > board[0].length || newX < 0 || newY >= board.length) {
                    // alert("can't move! outside");
                    return false;
                }
                // verifica se a posição do tabuleiro não está vazia
                if (board[newY][newX] !== '.') {
                    // alert("can't move! is full");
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

    // verifica se fica fora do tabuleiro
    if (curPiece.pos[1] + auxPiece.shape[0].length > width) {
        return false;
    }
    // itera pelos bocados da peça
    for (let i = 0; i < auxPiece.length; i++) {
        for (let j = 0; j < auxPiece[0].length; j++) {
            // verifica se o bocado está vazio
            if (auxPiece[i][j] !== '.') {
                // coordenada do bocado da peça no tabuleiro
                let x = curPiece.pos[1] + j;
                let y = curPiece.pos[0] + i;
                // verifica se as coordenadas do tabuleiro estão ocupadas
                if (board[y][x] !== '.') {
                    return false;
                }
            }
        }
    }
    return true;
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

function newPiece() {
    // array com 7 elementos escolher aleatoriamente um deles e eliminá-lo e depois um segundo e por aí em diante para escolher as 7
    // pô-las todas num array, quando esse chegar ao fim criar outro

    const pieces = ["T", "L", "J", "I", "S", "Z", "O"],
        newPieces = [];
    for (let i = pieces.length; i >= 0; i--) {
        const index = Math.floor(Math.random() * i);
        let piece;
        switch (index) {
            case 0:
                piece = clonePiece(PieceT);
                piece.pos = [1, Math.round(nextBoardWidth / 2) - 2];
                break;
            case 1:
                piece = clonePiece(PieceL);
                piece.pos = [1, Math.round(nextBoardWidth / 2) - 1];
                break;
            case 2:
                piece = clonePiece(PieceJ);
                piece.pos = [1, Math.round(nextBoardWidth / 2) - 2];
                break;
            case 3:
                piece = clonePiece(PieceI);
                piece.pos = [1, Math.round(nextBoardWidth / 2) - 1];
                break;
            case 4:
                piece = clonePiece(PieceS);
                piece.pos = [1, Math.round(nextBoardWidth / 2) - 2];
                break;
            case 5:
                piece = clonePiece(PieceZ);
                piece.pos = [1, Math.round(nextBoardWidth / 2) - 2];
                break;
            default:
                piece = clonePiece(PieceO);
                piece.pos = [1, Math.round(nextBoardWidth / 2) - 1];
        }
        newPieces.push(piece);
        pieces.splice(index, 1);
    }
    return newPieces;
}

function nextPiece() {
    const piece = nextPieces[0];
    switch (piece.pieceType) {
        case 'T':
            piece.pos = [0, Math.round(width / 2) - 2];
            break;
        case 'L':
            piece.pos = [0, Math.round(width / 2) - 1];
            break;
        case 'J':
            piece.pos = [0, Math.round(width / 2) - 2];
            break;
        case 'I':
            piece.pos = [0, Math.round(width / 2) - 1];
            break;
        case 'S':
            piece.pos = [0, Math.round(width / 2) - 2];
            break;
        case 'Z':
            piece.pos = [0, Math.round(width / 2) - 2];
            break;
        default:
            piece.pos = [0, Math.round(width / 2) - 1];
    }
    nextPieces.splice(0, 1);
    if (nextPieces.length === 0) {
        nextPieces = newPiece();
    }
    return piece;
}

function moveRight() {
    if (canMove([0, 1])) {
        curPiece.pos[1]++;
    }
    printBoard();
}

function moveLeft() {
    if (canMove([0, -1])) {
        curPiece.pos[1]--;
    }
    printBoard();
}

function moveDown() {
    if (canMove([1, 0])) {
        curPiece.pos[0]++;
    } else {
        board = freezePiece(board, curPiece);
        deleteFullLines();
        if (curPiece.pos[0] === 0) {
            endGame();
        } else {
            // curPiece = newPiece();
            curPiece = nextPiece();
            printBoard(nextPieceBoard, nextPieces[0], "nextBob", "nextPieceBoard");
        }
    }
    printBoard();
}

function rotate() {
    if (canRotate()) {
        curPiece = rotatePiece(curPiece);
    }
    printBoard();
}
