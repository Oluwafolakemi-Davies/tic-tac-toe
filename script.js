const Gameboard = (function() {
    let board = ["", "", "", "", "", "", "", "", ""];
    const getBoard = () => board;

    const placeMarker = (index, marker) => {
        if (board[index] === "") {
            board[index] = marker;
            return true;
        }
        return false;
    };

    const resetBoard = () => {
        board = ["", "", "", "", "", "", "", "", ""];
    };

    return { getBoard, placeMarker, resetBoard };
})();

const Player = (name, marker) => {
    return { name, marker };
};

// Game Flow Controller
const gameController = (function() {
    const playerOne = Player("Player 1", "X");
    const playerTwo = Player("Player 2", "O");
    
    let activePlayer = playerOne;
    let gameOver = false;

    const switchPlayerTurn = () => {
        activePlayer = activePlayer === playerOne ? playerTwo : playerOne;
    };

    const getActivePlayer = () => activePlayer;

    const checkResult = () => {
        const board = Gameboard.getBoard();
        const winConditions = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
            [0, 4, 8], [2, 4, 6]             // Diagonals (The one in your image is 0, 4, 8)
        ];

        for (let condition of winConditions) {
            if (board[condition[0]] !== "" &&
                board[condition[0]] === board[condition[1]] &&
                board[condition[0]] === board[condition[2]]) {
                // Return the winning condition indices too for drawing the line
                return { result: board[condition[0]], condition };
            }
        }
        
        if (!board.includes("")) return { result: "draw" };
        return null;
    };

    const playRound = (index) => {
        if (gameOver) return;

        if (Gameboard.placeMarker(index, activePlayer.marker)) {
            const gameData = checkResult();
            if (gameData) {
                gameOver = true;
                return gameData; // returns { result, condition } or { result: "draw" }
            }
            switchPlayerTurn();
        }
    };

    const resetGame = () => {
        Gameboard.resetBoard();
        activePlayer = playerOne;
        gameOver = false;
    }

    return { playRound, getActivePlayer, resetGame, getBoard: Gameboard.getBoard };
})();

// Display Controller (Handles Image Rendering)
const displayController = (function() {
    const boardDiv = document.querySelector(".board");
    const statusText = document.querySelector(".status");
    const restartBtn = document.querySelector("#restart-btn");

    const renderBoard = () => {
        boardDiv.innerHTML = "";
        const board = Gameboard.getBoard();

        board.forEach((cell, index) => {
            const cellButton = document.createElement("button");
            cellButton.classList.add("cell");
            
            // Add image element
            const img = document.createElement("img");
            if (cell === "X") {
                img.src = "x-marker.png";
                img.classList.add("occupied");
            } else if (cell === "O") {
                img.src = "o-marker.png";
                img.classList.add("occupied");
            }
            
            cellButton.appendChild(img);
            cellButton.addEventListener("click", () => handleCellClick(index));
            boardDiv.appendChild(cellButton);
        });
    };

    const handleCellClick = (index) => {
        const gameData = gameController.playRound(index);
        renderBoard();

        if (gameData) {
            if (gameData.result === "draw") {
                statusText.textContent = "It's a tie sketch!";
            } else {
                statusText.textContent = `${gameController.getActivePlayer().name} wins the sketch!`;
                
                // Add the specific winning strike for that diagonal (0, 4, 8)
                if (gameData.condition[0] === 0 && gameData.condition[2] === 8) {
                    const winStrike = document.createElement("div");
                    winStrike.id = "win-strike";
                    winStrike.classList.add("diag-win");
                    boardDiv.appendChild(winStrike);
                }
            }
        } else {
            statusText.textContent = `${gameController.getActivePlayer().name}'s turn...`;
        }
    };

    restartBtn.addEventListener("click", () => {
        gameController.resetGame();
        renderBoard();
        statusText.textContent = `${gameController.getActivePlayer().name}'s turn...`;
    });

    // Initialize display
    renderBoard();
    statusText.textContent = `${gameController.getActivePlayer().name}'s turn...`;

    return { renderBoard };
})();