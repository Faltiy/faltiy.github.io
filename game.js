// Replays one game on the board in index.html. Each row: the move, the position after it, and
// the squares it went from and to.
const GAME = [
  ["", "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", ""],
  ["e4", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "e2e4"],
  ["e5", "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR", "e7e5"],
  ["Nf3", "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "g1f3"],
  ["Nc6", "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "b8c6"],
  ["Bc4", "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R", "f1c4"],
  ["Nf6", "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R", "g8f6"],
  ["Nc3", "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R", "b1c3"],
  ["Nxe4", "r1bqkb1r/pppp1ppp/2n5/4p3/2B1n3/2N2N2/PPPP1PPP/R1BQK2R", "f6e4"],
  ["Nxe4", "r1bqkb1r/pppp1ppp/2n5/4p3/2B1N3/5N2/PPPP1PPP/R1BQK2R", "c3e4"],
  ["d5", "r1bqkb1r/ppp2ppp/2n5/3pp3/2B1N3/5N2/PPPP1PPP/R1BQK2R", "d7d5"],
  ["Bd3", "r1bqkb1r/ppp2ppp/2n5/3pp3/4N3/3B1N2/PPPP1PPP/R1BQK2R", "c4d3"],
  ["dxe4", "r1bqkb1r/ppp2ppp/2n5/4p3/4p3/3B1N2/PPPP1PPP/R1BQK2R", "d5e4"],
  ["Bxe4", "r1bqkb1r/ppp2ppp/2n5/4p3/4B3/5N2/PPPP1PPP/R1BQK2R", "d3e4"],
  ["Bd6", "r1bqk2r/ppp2ppp/2nb4/4p3/4B3/5N2/PPPP1PPP/R1BQK2R", "f8d6"],
  ["O-O", "r1bqk2r/ppp2ppp/2nb4/4p3/4B3/5N2/PPPP1PPP/R1BQ1RK1", "e1g1"],
  ["O-O", "r1bq1rk1/ppp2ppp/2nb4/4p3/4B3/5N2/PPPP1PPP/R1BQ1RK1", "e8g8"],
  ["d3", "r1bq1rk1/ppp2ppp/2nb4/4p3/4B3/3P1N2/PPP2PPP/R1BQ1RK1", "d2d3"],
  ["Nd4", "r1bq1rk1/ppp2ppp/3b4/4p3/3nB3/3P1N2/PPP2PPP/R1BQ1RK1", "c6d4"],
  ["c3", "r1bq1rk1/ppp2ppp/3b4/4p3/3nB3/2PP1N2/PP3PPP/R1BQ1RK1", "c2c3"],
  ["Nxf3+", "r1bq1rk1/ppp2ppp/3b4/4p3/4B3/2PP1n2/PP3PPP/R1BQ1RK1", "d4f3"],
  ["Qxf3", "r1bq1rk1/ppp2ppp/3b4/4p3/4B3/2PP1Q2/PP3PPP/R1B2RK1", "d1f3"],
  ["c6", "r1bq1rk1/pp3ppp/2pb4/4p3/4B3/2PP1Q2/PP3PPP/R1B2RK1", "c7c6"],
  ["Qe2", "r1bq1rk1/pp3ppp/2pb4/4p3/4B3/2PP4/PP2QPPP/R1B2RK1", "f3e2"],
  ["Be6", "r2q1rk1/pp3ppp/2pbb3/4p3/4B3/2PP4/PP2QPPP/R1B2RK1", "c8e6"],
  ["g3", "r2q1rk1/pp3ppp/2pbb3/4p3/4B3/2PP2P1/PP2QP1P/R1B2RK1", "g2g3"],
  ["f5", "r2q1rk1/pp4pp/2pbb3/4pp2/4B3/2PP2P1/PP2QP1P/R1B2RK1", "f7f5"],
  ["Bg2", "r2q1rk1/pp4pp/2pbb3/4pp2/8/2PP2P1/PP2QPBP/R1B2RK1", "e4g2"],
  ["Re8", "r2qr1k1/pp4pp/2pbb3/4pp2/8/2PP2P1/PP2QPBP/R1B2RK1", "f8e8"],
  ["Bd2", "r2qr1k1/pp4pp/2pbb3/4pp2/8/2PP2P1/PP1BQPBP/R4RK1", "c1d2"],
  ["f4", "r2qr1k1/pp4pp/2pbb3/4p3/5p2/2PP2P1/PP1BQPBP/R4RK1", "f5f4"],
  ["Be4", "r2qr1k1/pp4pp/2pbb3/4p3/4Bp2/2PP2P1/PP1BQP1P/R4RK1", "g2e4"],
  ["Qg5", "r3r1k1/pp4pp/2pbb3/4p1q1/4Bp2/2PP2P1/PP1BQP1P/R4RK1", "d8g5"],
  ["Kg2", "r3r1k1/pp4pp/2pbb3/4p1q1/4Bp2/2PP2P1/PP1BQPKP/R4R2", "g1g2"],
  ["Rad8", "3rr1k1/pp4pp/2pbb3/4p1q1/4Bp2/2PP2P1/PP1BQPKP/R4R2", "a8d8"],
  ["Kh1", "3rr1k1/pp4pp/2pbb3/4p1q1/4Bp2/2PP2P1/PP1BQP1P/R4R1K", "g2h1"],
  ["Bg4", "3rr1k1/pp4pp/2pb4/4p1q1/4Bpb1/2PP2P1/PP1BQP1P/R4R1K", "e6g4"],
  ["Bf3", "3rr1k1/pp4pp/2pb4/4p1q1/5pb1/2PP1BP1/PP1BQP1P/R4R1K", "e4f3"],
  ["Bxf3+", "3rr1k1/pp4pp/2pb4/4p1q1/5p2/2PP1bP1/PP1BQP1P/R4R1K", "g4f3"],
  ["Qxf3", "3rr1k1/pp4pp/2pb4/4p1q1/5p2/2PP1QP1/PP1B1P1P/R4R1K", "e2f3"],
  ["Qf5", "3rr1k1/pp4pp/2pb4/4pq2/5p2/2PP1QP1/PP1B1P1P/R4R1K", "g5f5"],
  ["Rad1", "3rr1k1/pp4pp/2pb4/4pq2/5p2/2PP1QP1/PP1B1P1P/3R1R1K", "a1d1"],
  ["Bc7", "3rr1k1/ppb3pp/2p5/4pq2/5p2/2PP1QP1/PP1B1P1P/3R1R1K", "d6c7"],
  ["Bc1", "3rr1k1/ppb3pp/2p5/4pq2/5p2/2PP1QP1/PP3P1P/2BR1R1K", "d2c1"],
  ["Qe6", "3rr1k1/ppb3pp/2p1q3/4p3/5p2/2PP1QP1/PP3P1P/2BR1R1K", "f5e6"],
  ["a4", "3rr1k1/ppb3pp/2p1q3/4p3/P4p2/2PP1QP1/1P3P1P/2BR1R1K", "a2a4"],
  ["Qh3", "3rr1k1/ppb3pp/2p5/4p3/P4p2/2PP1QPq/1P3P1P/2BR1R1K", "e6h3"],
  ["b4", "3rr1k1/ppb3pp/2p5/4p3/PP3p2/2PP1QPq/5P1P/2BR1R1K", "b2b4"],
  ["Rf8", "3r1rk1/ppb3pp/2p5/4p3/PP3p2/2PP1QPq/5P1P/2BR1R1K", "e8f8"],
  ["Rg1", "3r1rk1/ppb3pp/2p5/4p3/PP3p2/2PP1QPq/5P1P/2BR2RK", "f1g1"],
  ["Rf7", "3r2k1/ppb2rpp/2p5/4p3/PP3p2/2PP1QPq/5P1P/2BR2RK", "f8f7"],
  ["Qg2", "3r2k1/ppb2rpp/2p5/4p3/PP3p2/2PP2Pq/5PQP/2BR2RK", "f3g2"],
  ["Qh5", "3r2k1/ppb2rpp/2p5/4p2q/PP3p2/2PP2P1/5PQP/2BR2RK", "h3h5"],
  ["gxf4", "3r2k1/ppb2rpp/2p5/4p2q/PP3P2/2PP4/5PQP/2BR2RK", "g3f4"],
  ["exf4", "3r2k1/ppb2rpp/2p5/7q/PP3p2/2PP4/5PQP/2BR2RK", "e5f4"],
  ["Qg4", "3r2k1/ppb2rpp/2p5/7q/PP3pQ1/2PP4/5P1P/2BR2RK", "g2g4"],
  ["Qd5+", "3r2k1/ppb2rpp/2p5/3q4/PP3pQ1/2PP4/5P1P/2BR2RK", "h5d5"],
  ["Qg2", "3r2k1/ppb2rpp/2p5/3q4/PP3p2/2PP4/5PQP/2BR2RK", "g4g2"],
  ["Qb3", "3r2k1/ppb2rpp/2p5/8/PP3p2/1qPP4/5PQP/2BR2RK", "d5b3"],
  ["f3", "3r2k1/ppb2rpp/2p5/8/PP3p2/1qPP1P2/6QP/2BR2RK", "f2f3"],
  ["a5", "3r2k1/1pb2rpp/2p5/p7/PP3p2/1qPP1P2/6QP/2BR2RK", "a7a5"],
  ["Qb2", "3r2k1/1pb2rpp/2p5/p7/PP3p2/1qPP1P2/1Q5P/2BR2RK", "g2b2"],
  ["Qxa4", "3r2k1/1pb2rpp/2p5/p7/qP3p2/2PP1P2/1Q5P/2BR2RK", "b3a4"],
  ["Rd2", "3r2k1/1pb2rpp/2p5/p7/qP3p2/2PP1P2/1Q1R3P/2B3RK", "d1d2"],
  ["axb4", "3r2k1/1pb2rpp/2p5/8/qp3p2/2PP1P2/1Q1R3P/2B3RK", "a5b4"],
  ["c4", "3r2k1/1pb2rpp/2p5/8/qpP2p2/3P1P2/1Q1R3P/2B3RK", "c3c4"],
  ["b3", "3r2k1/1pb2rpp/2p5/8/q1P2p2/1p1P1P2/1Q1R3P/2B3RK", "b4b3"],
  ["Rdg2", "3r2k1/1pb2rpp/2p5/8/q1P2p2/1p1P1P2/1Q4RP/2B3RK", "d2g2"],
  ["g6", "3r2k1/1pb2r1p/2p3p1/8/q1P2p2/1p1P1P2/1Q4RP/2B3RK", "g7g6"],
  ["Qc3", "3r2k1/1pb2r1p/2p3p1/8/q1P2p2/1pQP1P2/6RP/2B3RK", "b2c3"],
  ["Bb6", "3r2k1/1p3r1p/1bp3p1/8/q1P2p2/1pQP1P2/6RP/2B3RK", "c7b6"],
  ["Rxg6+", "3r2k1/1p3r1p/1bp3R1/8/q1P2p2/1pQP1P2/7P/2B3RK", "g2g6"],
  ["hxg6", "3r2k1/1p3r2/1bp3p1/8/q1P2p2/1pQP1P2/7P/2B3RK", "h7g6"],
  ["c5", "3r2k1/1p3r2/1bp3p1/2P5/q4p2/1pQP1P2/7P/2B3RK", "c4c5"],
  ["Qa5", "3r2k1/1p3r2/1bp3p1/q1P5/5p2/1pQP1P2/7P/2B3RK", "a4a5"],
  ["Qxb3", "3r2k1/1p3r2/1bp3p1/q1P5/5p2/1Q1P1P2/7P/2B3RK", "c3b3"],
  ["Bxc5", "3r2k1/1p3r2/2p3p1/q1b5/5p2/1Q1P1P2/7P/2B3RK", "b6c5"],
  ["d4", "3r2k1/1p3r2/2p3p1/q1b5/3P1p2/1Q3P2/7P/2B3RK", "d3d4"],
  ["Bxd4", "3r2k1/1p3r2/2p3p1/q7/3b1p2/1Q3P2/7P/2B3RK", "c5d4"],
  ["Rxg6+", "3r2k1/1p3r2/2p3R1/q7/3b1p2/1Q3P2/7P/2B4K", "g1g6"],
  ["Kf8", "3r1k2/1p3r2/2p3R1/q7/3b1p2/1Q3P2/7P/2B4K", "g8f8"],
  ["Qd1", "3r1k2/1p3r2/2p3R1/q7/3b1p2/5P2/7P/2BQ3K", "b3d1"],
  ["Bc5", "3r1k2/1p3r2/2p3R1/q1b5/5p2/5P2/7P/2BQ3K", "d4c5"],
  ["Qe2", "3r1k2/1p3r2/2p3R1/q1b5/5p2/5P2/4Q2P/2B4K", "d1e2"],
  ["Qb5", "3r1k2/1p3r2/2p3R1/1qb5/5p2/5P2/4Q2P/2B4K", "a5b5"],
  ["Qg2", "3r1k2/1p3r2/2p3R1/1qb5/5p2/5P2/6QP/2B4K", "e2g2"],
  ["Rd1+", "5k2/1p3r2/2p3R1/1qb5/5p2/5P2/6QP/2Br3K", "d8d1"],
  ["Qg1", "5k2/1p3r2/2p3R1/1qb5/5p2/5P2/7P/2Br2QK", "g2g1"],
  ["Bxg1", "5k2/1p3r2/2p3R1/1q6/5p2/5P2/7P/2Br2bK", "c5g1"],
  ["Rg8+", "5kR1/1p3r2/2p5/1q6/5p2/5P2/7P/2Br2bK", "g6g8"],
  ["Kxg8", "6k1/1p3r2/2p5/1q6/5p2/5P2/7P/2Br2bK", "f8g8"],
  ["Bd2", "6k1/1p3r2/2p5/1q6/5p2/5P2/3B3P/3r2bK", "c1d2"],
  ["Bd4+", "6k1/1p3r2/2p5/1q6/3b1p2/5P2/3B3P/3r3K", "g1d4"],
  ["Kg2", "6k1/1p3r2/2p5/1q6/3b1p2/5P2/3B2KP/3r4", "h1g2"],
  ["Qf1#", "6k1/1p3r2/2p5/8/3b1p2/5P2/3B2KP/3r1q2", "b5f1"],
];

const PIECES = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };

const board = document.getElementById('board');
const label = document.getElementById('move');
const slider = document.getElementById('slider');
const play = document.getElementById('play');
let at = GAME.length - 1;
let timer = null;

// Black is at the bottom, because bloodchess plays Black.
const squares = {};
for (let rank = 1; rank <= 8; rank++) {
  for (const file of 'hgfedcba') {
    const square = document.createElement('div');
    square.className = ('abcdefgh'.indexOf(file) + rank) % 2 ? 'dark' : 'light';
    board.append(square);
    squares[file + rank] = square;
  }
}

function show(n) {
  at = Math.max(0, Math.min(GAME.length - 1, n));
  const [move, position, path] = GAME[at];
  position.split('/').forEach((row, i) => {
    let file = 0;
    for (const c of row.replace(/\d/g, (d) => ' '.repeat(d))) {
      const square = squares['abcdefgh'[file++] + (8 - i)];
      const piece = PIECES[c.toLowerCase()];
      // The last character asks for plain text, or phones may draw the pawn as an emoji.
      square.textContent = piece ? piece + '\uFE0E' : '';
      square.classList.toggle('white', c >= 'A' && c <= 'Z');
      square.classList.remove('moved');
    }
  });
  if (path) {
    squares[path.slice(0, 2)].classList.add('moved');
    squares[path.slice(2)].classList.add('moved');
  }
  label.textContent = at === 0
    ? 'Start'
    : Math.ceil(at / 2) + (at % 2 ? '. ' : '... ') + move + (at === GAME.length - 1 ? ' Checkmate' : '');
  slider.value = at;
  slider.setAttribute('aria-valuetext', label.textContent);
}

function stop() {
  clearInterval(timer);
  timer = null;
  play.textContent = 'Play';
}

play.addEventListener('click', () => {
  if (timer) return stop();
  if (at === GAME.length - 1) show(0);
  play.textContent = 'Pause';
  timer = setInterval(() => {
    show(at + 1);
    if (at === GAME.length - 1) stop();
  }, 700);
});
document.getElementById('back').addEventListener('click', () => { stop(); show(at - 1); });
document.getElementById('next').addEventListener('click', () => { stop(); show(at + 1); });
slider.max = GAME.length - 1;
slider.addEventListener('input', () => { stop(); show(Number(slider.value)); });
show(at);
