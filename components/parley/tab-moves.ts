// How many times a tab has been tapped or drawn (tab-reveal.ts counts them). Something that measured the page before a commit
// and moves from those places in the commit's effect can tell, by this changing in between, that its screen was put away and
// back meanwhile: React holds a hidden screen's effects back until it shows again, and the old places mean nothing by then.
// Such a move is left out: the new places simply stand, as they would have long since.
let moves = 0;
export const tabMoves = () => moves;
export const tabMoved = () => {
  moves += 1;
};
