/**
 * flowers/script.js
 * Simple, reliable intro controller.
 * 1. window.onload ensures page + assets are fully ready
 * 2. Module flag prevents any double-execution
 * 3. Removes .not-loaded → CSS animations start
 * 4. After 6s → fades out → redirects to memo
 */

var introStarted = false;

window.onload = function () {
  if (introStarted) return;
  introStarted = true;

  // Step 1: Release animations (remove the CSS pause class)
  setTimeout(function () {
    document.body.classList.remove('not-loaded');
  }, 300);

  // Step 2: After 6s, fade out the screen
  setTimeout(function () {
    document.body.classList.add('fade-out');

    // Step 3: After fade completes (2s), go to memo
    setTimeout(function () {
      window.location.href = '../memo/index.html';
    }, 2000);

  }, 6000);
};