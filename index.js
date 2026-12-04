import { fen_values } from './values.js'

let board
let selectedCell
let turns = 0

function createBoard() {
    const grid = document.createElement('table')
    board = new Array(64).fill(0)
    // board = Array.from({ length: 8 }, () =>
    //     Array.from({ length: 8 }, () => Array(2).fill(0))
    // );
    for (let r = 1; r <= 8; r++) {
        const row = document.createElement('tr')
        for (let c = 1; c <= 8; c++) {
            const cell = document.createElement('td')
            if ((r + c) % 2 !== 0) {
                cell.classList.add('black')
            }
            cell.id = locateCellNumber(r, c)
            row.appendChild(cell)
        }
        grid.appendChild(row)
    }
    document.body.appendChild(grid)
    addPieces('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR')

    grid.addEventListener('click', (e) => {
        const cell = e.target.closest('td')
        const cellNumber = Number(cell.id)
        if (cell.classList.contains('possible')) {
            movePiece(selectedCell, cellNumber)
            selectedCell = null
            removeClassFromAll('possible')
        } else if (selectedCell == cellNumber) {
            selectedCell = null
            removeClassFromAll('possible')
        } else if (board[selectedCell - 1] != 0) {
            selectedCell = cellNumber
            removeClassFromAll('possible')
            possibleMoves(cellNumber, board[cellNumber - 1])
        }
    })
}

function locateCell(cellNumber) {
    const r = Math.ceil(cellNumber / 8)
    const c = ((cellNumber - 1) % 8) + 1

    return [r, c]
}

function locateCellNumber(r, c) {
    return (r - 1) * 8 + c
}

function isWhite(piece) {
    return piece.toUpperCase() === piece && piece.toLowerCase() !== piece
}

function removeClassFromAll(target) {
    const elements = document.querySelectorAll(`.${target}`)
    elements.forEach(e => {
        e.classList.remove(target)
    })
}

function possibleMoves(cellNumber, pieceType) {
    console.log(cellNumber, pieceType)
    const [r, c] = locateCell(cellNumber)
    let possibleMoves = []
    switch (pieceType) {
        case 'p': // i love you fallthrough
        case 'P':
            const blackDiagRight = locateCellNumber(r + 1, c + 1)
            const blackDiagLeft = locateCellNumber(r + 1, c - 1)
            const whiteDiagRight = locateCellNumber(r - 1, c + 1)
            const whiteDiagLeft = locateCellNumber(r - 1, c - 1)
            if (isWhite(pieceType) && r != 1) {
                if (c != 8) {
                    if (board[whiteDiagRight - 1] != 0 && !isWhite(board[whiteDiagRight - 1])) possibleMoves.push(whiteDiagRight)
                }
                if (c != 1) {
                    if (board[whiteDiagLeft - 1] != 0 && !isWhite(board[whiteDiagLeft - 1])) possibleMoves.push(whiteDiagLeft)
                }
            } else if (!isWhite(pieceType) && r != 8) {
                if (c != 8) {
                    if (board[blackDiagRight - 1] != 0 && isWhite(board[blackDiagRight - 1])) possibleMoves.push(blackDiagRight)
                }
                if (c != 1) {
                    if (board[blackDiagLeft - 1] != 0 && isWhite(board[blackDiagLeft - 1])) possibleMoves.push(blackDiagLeft)
                }
            }

            const blackForwardOne = locateCellNumber(r + 1, c)
            const blackForwardTwo = locateCellNumber(r + 2, c)
            const whiteForwardOne = locateCellNumber(r - 1, c)
            const whiteForwardTwo = locateCellNumber(r - 2, c)

            if (pieceType == 'p' ? board[blackForwardOne - 1] != 0 : board[whiteForwardOne - 1] != 0) break
            pieceType == 'p' ? possibleMoves.push(blackForwardOne) : possibleMoves.push(whiteForwardOne)
            if ((r == 2 && pieceType == 'p') || (r == 7 && pieceType == 'P')) {
                if (pieceType == 'p' ? board[blackForwardTwo - 1] != 0 : board[whiteForwardTwo - 1] != 0) break
                pieceType == 'p' ? possibleMoves.push(blackForwardTwo) : possibleMoves.push(whiteForwardTwo)
            }

            break
        case 'r':
        case 'R':
            function plusMovement(rMod, cMod) {
                for (let i = 1; i < 8; i++) {
                    const newR = r + (rMod * i)
                    const newC = c + (cMod * i)
                    if (newR < 1 || newR > 8 || newC > 8 || newC < 1) break
                    const target = board[locateCellNumber(newR, newC) - 1]
                    if (target == 0) {
                        possibleMoves.push(locateCellNumber(newR, newC))
                    } else {
                        if (isWhite(pieceType) != isWhite(target)) possibleMoves.push(locateCellNumber(newR, newC))
                        break
                    }
                }
            }
            plusMovement(-1, 0)
            plusMovement(1, 0)
            plusMovement(0, 1)
            plusMovement(0, -1)
            break
        case 'n':
        case 'N':
            const knightMoves = [
                [-2, 1], [-2, -1], 
                [-1, 2], [1, 2], 
                [2, 1], [2, -1], 
                [1, -2], [-1, -2]
            ]
            for (const [rMod, cMod] of knightMoves) {
                const newR = r + rMod
                const newC = c + cMod
                if (newR < 1 || newR > 8 || newC > 8 || newC < 1) continue
                const target = board[locateCellNumber(newR, newC) - 1]
                if (target == 0) {
                    possibleMoves.push(locateCellNumber(newR, newC))
                } else {
                    if (isWhite(pieceType) != isWhite(target)) possibleMoves.push(locateCellNumber(newR, newC))
                }
            }
            break
        case 'b':
        case 'B':
            plusMovement(-1, 1)
            plusMovement(-1, -1)
            plusMovement(1, 1)
            plusMovement(1, -1)
        break
        case 'q':
        case 'Q':
            plusMovement(-1, 0)
            plusMovement(1, 0)
            plusMovement(0, 1)
            plusMovement(0, -1)
            plusMovement(-1, 1)
            plusMovement(-1, -1)
            plusMovement(1, 1)
            plusMovement(1, -1)
    }

    if (isWhite(pieceType) != (turns % 2 == 0)) return
    for (let i = 0; i < possibleMoves.length; i++) {
        document.getElementById(possibleMoves[i]).classList.add('possible')
    }
    
    console.log(possibleMoves)
}

function movePiece(piecePosition, targetPosition) {
    console.log(piecePosition, targetPosition)
    console.log(board[piecePosition - 1])
    board[targetPosition - 1] = board[piecePosition - 1]
    board[piecePosition - 1] = 0
    turns++
    redrawBoard()
}

function addPieces(FEN) {
    let cellNumber = 1
    FEN.replaceAll('/', '')
    for (let i = 0; i < FEN.length; i++) {
        if (FEN[i].toLowerCase() in fen_values) {
            board[cellNumber - 1] = FEN[i]
            cellNumber++
        } else if (!isNaN(FEN[i])) cellNumber += Number(FEN[i])
    }
    redrawBoard()
    console.log(board)
}

function redrawBoard() {
    removeClassFromAll('possible')
    removeClassFromAll('selected')

    const grid = document.querySelector('table')
    const images = grid.querySelectorAll("img");
    images.forEach(img => img.remove());

    for (let i = 0; i < board.length; i++) {
        if (board[i] != 0) {
            const chess_piece = document.createElement('img')
            const isWhite = board[i].toUpperCase() === board[i] && board[i].toLowerCase() !== board[i]
            chess_piece.src = fen_values[board[i].toLowerCase()][isWhite ? 1 : 0]
            const cell = document.getElementById(i + 1)
            cell.appendChild(chess_piece)
        }
    }
}

window.onload = createBoard