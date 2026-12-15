let points,
    level,
    gameMode,
    timer = NaN,
    dropTimer = NaN,
    time,
    board,
    curPiece,
    clearedLines;
const height = 16,
    width = 10;

function start(mode) {
    board = buildBoard(height, width);
    curPiece = newPiece();
    gameMode = mode;
    points = clearedLines = time = 0;
    level = 1;
    if (!isNaN(timer)) { //jogo recomeçado
        clearInterval(timer);
        clearInterval(dropTimer);
        document.getElementById("points").innerText = "Pontuação: 0";
    }
    timer = gameTimer();
    dropTimer = fallTimer();

    printBoard();

    // deteta quando se carrega no teclado
    document.addEventListener("keydown", keyboardListener);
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

function resumeGame() {
    timer = gameTimer();
    dropTimer = fallTimer();
    document.getElementById("pause").value = "Pausar";
    document.getElementById("pause").onclick = pauseGame;
    document.activeElement.blur();
}

function pauseGame() {
    clearInterval(timer);
    clearInterval(dropTimer);
    document.removeEventListener("keydown", keyboardListener);
    document.getElementById("pause").value = "Resumir";
    document.getElementById("pause").onclick = resumeGame;
    document.activeElement.blur();
}

async function endGame() {
    clearInterval(timer);
    clearInterval(dropTimer);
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
    if (confirm("Queres salvar a tua pontuação?")) {
        let name, nameExists, override;
        do {
            name = prompt("Qual é o teu nome?");
            nameExists = localStorage.getItem(name) === null;
            if (nameExists) {
                const otherPoints = JSON.parse(localStorage.getItem(name)).pontuacao;
                override = confirm(`Já existe um jogador com esse nome com ${otherPoints}. Queres sobrescreve-lo?`);
            }
        } while (!nameExists || override); // sai do loop quando o nome não existir ou quando se sobrescrever os dados desse nome
        localStorage.setItem(name, JSON.stringify({pontuacao: points, tempo: time}));
    }
}

function getMode() {
    return document.getElementById("mode").value;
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
            delay = 250;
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

function printBoard() {
    document.getElementById("bob").remove();
    const table = document.createElement("table");
    table.setAttribute("id", "bob");
    // cria um tabuleiro igual ao atual
    let auxBoard = getMatrixClone(board);
    // congela a peça no tabuleiro auxiliar
    auxBoard = freezePiece(auxBoard);

    auxBoard.forEach(line => {
        const row = document.createElement("tr");
        line.forEach(bit => {
            const cell = document.createElement("td");
            cell.setAttribute("class", "square")
            switch (bit) {
                case 'T':
                    cell.className += " t";
                    break;
                case 'L':
                    cell.className += " l";
                    break;
                case 'J':
                    cell.className += " j";
                    break;
                case 'I':
                    cell.className += " i";
                    break;
                case 'Z':
                    cell.className += " z";
                    break;
                case 'S':
                    cell.className += " s";
                    break;
                case 'O':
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
    document.body.appendChild(table);
}

function freezePiece(bod) {
    // itera pelas linhas e colunas da peça atual
    for (let i = 0; i < curPiece.shape.length; i++) {
        for (let j = 0; j < curPiece.shape[i].length; j++) {
            // verifica se a posição está vazia
            if (curPiece.shape[i][j] !== '.') {
                // se não estiver, vai à localização de cada bocado da peça e adiciona-o ao tabuleiro
                bod[curPiece.pos[0] + i][curPiece.pos[1] + j] = curPiece.shape[i][j];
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
            // remover linha
            board.splice(i, 1);
            deletedLines++;
            // criar uma linha vazia no topo
            const line = [];
            for (let j = 0; j < fullBits; j++) {
                // alert("hello!");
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

    // evita não aumentar o nível quando se elimina 2 ou + linhas
    for (let i = 0; i < deletedLines; i++) {
        clearedLines++;
        if (gameMode === '0' && clearedLines % 7 === 0) {
            console.log("hello");
            level++;
            clearInterval(dropTimer);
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
    // TODO: array com 7 elementos escolher aleatoriamente um deles e eliminá-lo e depois um segundo e por aí em diante para escolher as 7
    // pô-las todas num array, quando esse chegar ao fim criar outro
    // gera um número aleatório de 0 a 6 para escolher uma peça
    let piece;
    switch (Math.floor(Math.random() * 7)) {
        case 0:
            piece = clonePiece(PieceT);
            piece.pos = [0, Math.round(width / 2) - 2];
            break;
        case 1:
            piece = clonePiece(PieceL);
            piece.pos = [0, Math.round(width / 2) - 1];
            break;
        case 2:
            piece = clonePiece(PieceJ);
            piece.pos = [0, Math.round(width / 2) - 2];
            break;
        case 3:
            piece = clonePiece(PieceI);
            piece.pos = [0, Math.round(width / 2) - 1];
            break;
        case 4:
            piece = clonePiece(PieceS);
            piece.pos = [0, Math.round(width / 2) - 2];
            break;
        case 5:
            piece = clonePiece(PieceZ);
            piece.pos = [0, Math.round(width / 2) - 2];
            break;
        default:
            piece = clonePiece(PieceO);
            piece.pos = [0, Math.round(width / 2) - 1];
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
            curPiece = newPiece();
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
