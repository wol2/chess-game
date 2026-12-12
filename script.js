const board = document.getElementById("board");
for (let i = 0; i < 64; i++) {
    const square = document.createElement("div");
    square.className = "square";
    const row = Math.floor(i / 8);
    const col = i % 8;
    square.classList.add((row + col) % 2 === 0 ? "white" : "black");
    board.appendChild(square);
}
