function getHeight() {
    return parseInt(document.getElementById("height").value);
}

function getWidth() {
    return parseInt(document.getElementById("width").value);
}

//pos é a posição para começar a peça no meio do tabuleiro

const PieceT = {
    pieceType: 'T',
    shape: [
        ['T', 'T', 'T'],
        ['.', 'T', '.']
    ],
    pos: [0, Math.round(getWidth() / 2) - 1]
};

const PieceL = {
    pieceType: 'L',
    shape: [
        ['L', '.'],
        ['L', '.'],
        ['L', 'L']
    ],
    pos: [0, Math.round(getWidth() / 2)]
};

const PieceJ = {
    pieceType: 'J',
    shape: [
        ['.', 'J'],
        ['.', 'J'],
        ['J', 'J']
    ],
    pos: [0, Math.round(getWidth() / 2) - 1]
};

const PieceI = {
    pieceType: 'I',
    shape: [
        ['I'],
        ['I'],
        ['I'],
        ['I']
    ],
    pos: [0, Math.round(getWidth() / 2)]
};

const PieceO = {
    pieceType: 'O',
    shape: [
        ['O', 'O'],
        ['O', 'O']
    ],
    pos: [0, Math.round(getWidth() / 2)]
};

const PieceS = {
    pieceType: 'S',
    shape: [
        ['S', 'S', '.'],
        ['.', 'S', 'S']
    ],
    pos: [0, Math.round(getWidth() / 2) - 1]
};

const PieceZ = {
    pieceType: 'Z',
    shape: [
        ['.', 'Z', 'Z'],
        ['Z', 'Z', '.']
    ],
    pos: [0, Math.round(getWidth() / 2) - 1]
}