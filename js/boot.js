// runs first (moved out of inline scripts so the CSP can drop 'unsafe-inline'): the rough-drawing flag
window.ROUGH=1;
// javascript is on: the plain text copy of the page (#txt, for readers and crawlers without javascript) stays off screen until main.js removes it
document.documentElement.classList.add('js');
