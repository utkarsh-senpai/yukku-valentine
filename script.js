/* ============================================================
   VALENTINE PROPOSAL — SCRIPT.JS
   Handles the "No" button movement, "Yes" success trigger,
   confetti explosion, and boarding pass reveal.
   ============================================================ */

(function () {
  'use strict';

  // ─── DOM References ──────────────────────────────────────
  const mainContainer = document.getElementById('main-container');
  const btnYes = document.getElementById('btn-yes');
  const btnNo = document.getElementById('btn-no');

  // ─── State ───────────────────────────────────────────────
  let noMoveInterval = null;   // setInterval ID for the "No" button teleporting
  let isAngry = false;         // Whether the button is in its angry/frozen state
  let isGameOver = false;      // True once "Yes" is clicked

  // ─── Constants ───────────────────────────────────────────
  const MOVE_INTERVAL_MS = 700;   // How often the No button teleports
  const ANGRY_DURATION_MS = 1000; // How long the angry state lasts
  const BTN_WIDTH = 120;          // Approximate button width in px
  const BTN_HEIGHT = 55;          // Approximate button height in px

  // ============================================================
  //  FEATURE: "No" Button — Random Teleportation
  // ============================================================

  /**
   * Move the "No" button to a random position within the viewport.
   * Accounts for button dimensions so it never overflows or
   * creates scrollbars.
   */
  function moveNoButton() {
    if (isAngry || isGameOver) return;

    const maxX = window.innerWidth - BTN_WIDTH;
    const maxY = window.innerHeight - BTN_HEIGHT;

    // Random position (with a small margin so it doesn't hug edges)
    const margin = 10;
    const randomX = margin + Math.random() * (maxX - margin * 2);
    const randomY = margin + Math.random() * (maxY - margin * 2);

    // Apply position — using left/top since button is position: absolute
    btnNo.style.left = randomX + 'px';
    btnNo.style.top = randomY + 'px';
    // Reset transform since we are setting exact coordinates now
    btnNo.style.transform = 'none';
  }

  /** Start the teleporting interval. */
  function startMoving() {
    if (noMoveInterval) clearInterval(noMoveInterval);
    moveNoButton(); // Move immediately once
    noMoveInterval = setInterval(moveNoButton, MOVE_INTERVAL_MS);
  }

  /** Stop the teleporting interval. */
  function stopMoving() {
    if (noMoveInterval) {
      clearInterval(noMoveInterval);
      noMoveInterval = null;
    }
  }

  // ============================================================
  //  FEATURE: "No" Button — Angry Mode (Caught!)
  // ============================================================

  /**
   * If the user manages to click the "No" button:
   * 1. Freeze it in place.
   * 2. Turn it red with an angry face.
   * 3. After 1 second, revert and resume movement.
   */
  function handleNoCaught() {
    if (isAngry || isGameOver) return;

    isAngry = true;
    stopMoving();

    // Apply angry styling — show angry.png centered on screen
    // Clear inline position styles so the CSS fixed centering takes over
    btnNo.style.left = '';
    btnNo.style.top = '';
    btnNo.style.transform = '';
    btnNo.classList.add('angry');
    btnNo.innerHTML = '<img src="./angry.png" alt="Angry face" class="angry-img" />';

    // Flash the screen red
    var flash = document.createElement('div');
    flash.className = 'red-flash-overlay';
    document.body.appendChild(flash);

    // After the angry duration, revert and resume
    setTimeout(function () {
      btnNo.classList.remove('angry');
      btnNo.textContent = 'No';
      isAngry = false;

      // Remove the red flash overlay
      if (flash.parentNode) flash.parentNode.removeChild(flash);

      if (!isGameOver) {
        startMoving();
      }
    }, ANGRY_DURATION_MS);
  }

  // ============================================================
  //  FEATURE: "Yes" Button — Success + Confetti + Boarding Pass
  // ============================================================

  // ============================================================
  //  FEATURE: Balloons — Rising from bottom on "Yes" click
  // ============================================================

  /** Spawn colorful balloon emojis that float from bottom to top. */
  function launchBalloons() {
    // Create a container for balloons
    var container = document.createElement('div');
    container.className = 'balloons-container';
    document.body.appendChild(container);

    var balloonEmojis = ['🎈', '🩷', '🎀', '💗', '🫧', '🎈', '❤️', '🎈'];
    var totalBalloons = 18;

    for (var i = 0; i < totalBalloons; i++) {
      (function (index) {
        setTimeout(function () {
          var balloon = document.createElement('span');
          balloon.className = 'balloon';
          balloon.textContent = balloonEmojis[index % balloonEmojis.length];
          // Random horizontal position
          balloon.style.left = (5 + Math.random() * 90) + '%';
          // Random size variation
          var size = 2.2 + Math.random() * 2.5;
          balloon.style.fontSize = size + 'rem';
          // Random duration so they don't all move at same speed
          var duration = 4 + Math.random() * 4;
          balloon.style.animationDuration = duration + 's';
          // Random slight delay within each batch
          balloon.style.animationDelay = (Math.random() * 0.5) + 's';

          container.appendChild(balloon);

          // Remove balloon after animation completes
          setTimeout(function () {
            if (balloon.parentNode) balloon.parentNode.removeChild(balloon);
          }, (duration + 1) * 1000);
        }, index * 200); // Stagger each balloon by 200ms
      })(i);
    }

    // Clean up container after all balloons are done
    setTimeout(function () {
      if (container.parentNode) container.parentNode.removeChild(container);
    }, 15000);
  }

  /** Fire a multi-burst confetti celebration. */
  function fireConfetti() {
    // Check that the confetti library loaded
    if (typeof confetti !== 'function') return;

    const duration = 3000;
    const end = Date.now() + duration;

    // Continuous burst loop
    (function frame() {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 60,
        origin: { x: 0, y: 0.6 },
        colors: ['#ff85a2', '#ffb6c1', '#e84a7a', '#ffd700', '#ff69b4'],
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 60,
        origin: { x: 1, y: 0.6 },
        colors: ['#ff85a2', '#ffb6c1', '#e84a7a', '#ffd700', '#ff69b4'],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    })();

    // Big center burst
    confetti({
      particleCount: 150,
      spread: 100,
      origin: { y: 0.55 },
      colors: ['#ff85a2', '#ffb6c1', '#e84a7a', '#ffd700', '#ff69b4', '#fff'],
    });
  }

  /**
   * Build and inject the Boarding Pass HTML into the main container.
   * -----------------------------------------------------------------
   * EDIT HERE to change any text, dates, or boarding pass details.
   * -----------------------------------------------------------------
   */
  function showBoardingPass() {
    mainContainer.classList.remove('landing-state');
    mainContainer.classList.add('success-state');

    mainContainer.innerHTML = `
      <div class="boarding-pass">

        <!-- Header Strip -->
        <div class="bp-header">
          <span class="bp-header-logo">Love Airlines ♥</span>
          <span class="bp-header-class">First Class</span>
        </div>

        <!-- Body -->
        <div class="bp-body">
          <!-- Photo -->
          <div class="bp-photo-wrapper">
            <!-- PLACEHOLDER: Replace src with your couple photo -->
            <img
              src="./yukkuttu.jpeg"
              alt="Our photo"
              class="bp-photo"
            />
          </div>

          <!-- Details -->
          <div class="bp-details">
            <!-- Route -->
            <div class="bp-route">
              <div class="bp-route-from">
                <div class="bp-route-code">FRD</div>
                <div class="bp-route-label">Friends</div>
              </div>
              <span class="bp-route-arrow">✈ ───</span>
              <div class="bp-route-to">
                <div class="bp-route-code">4EVR</div>
                <div class="bp-route-label">Forever</div>
              </div>
            </div>

            <!-- Info Grid -->
            <div class="bp-info-grid">
              <div class="bp-info-item">
                <div class="bp-info-label">Passenger</div>
                <div class="bp-info-value">Yukku 💕</div>
              </div>
              <div class="bp-info-item">
                <div class="bp-info-label">Date</div>
                <div class="bp-info-value">14 FEB 2026</div>
              </div>
              <div class="bp-info-item">
                <div class="bp-info-label">Flight</div>
                <div class="bp-info-value">LV-0521</div>
              </div>
              <div class="bp-info-item">
                <div class="bp-info-label">Seat</div>
                <div class="bp-info-value">♥ 1A</div>
              </div>
              <div class="bp-info-item">
                <div class="bp-info-label">Gate</div>
                <div class="bp-info-value">HEART</div>
              </div>
              <div class="bp-info-item">
                <div class="bp-info-label">Years</div>
                <div class="bp-info-value">5 & ∞</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tear line -->
        <hr class="bp-tear-line" />

        <!-- Footer -->
        <div class="bp-footer">
          <div class="bp-message">
            You're my favourite journey.<br/>Here's to forever! 💖
          </div>
          <a
            id="download-bp"
            href="./boardingPass.png"
            download="BoardingPass_LoveAirlines.png"
            class="btn btn-download"
          >
            Download Your Boarding Pass 🎫
          </a>
          <div class="bp-confirmation">
            CONFIRMED — STATUS: SOULMATES
          </div>
        </div>

      </div>
    `;
  }

  /** Handle "Yes" button click. */
  function handleYesClick() {
    isGameOver = true;
    stopMoving();

    // Hide the No button
    btnNo.classList.add('hidden');

    // Fire confetti + balloons!
    fireConfetti();
    launchBalloons();

    // Short delay before showing boarding pass (let confetti land)
    setTimeout(showBoardingPass, 600);
  }

  // ============================================================
  //  EVENT LISTENERS
  // ============================================================

  btnYes.addEventListener('click', handleYesClick);
  btnNo.addEventListener('click', handleNoCaught);

  // ============================================================
  //  INITIALIZATION
  // ============================================================

  // Start the No button teleportation as soon as the page loads
  startMoving();

  // Re-adapt on window resize: move the button within new bounds
  window.addEventListener('resize', function () {
    if (!isAngry && !isGameOver) {
      moveNoButton();
    }
  });
})();
