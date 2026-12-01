document.addEventListener("DOMContentLoaded", () => {
  const containers = document.querySelectorAll(
    ".slideshow-container-one, .slideshow-container-two"
  );

  containers.forEach((container) => {
    const radios = Array.from(container.querySelectorAll('input[type="radio"]'));
    if (!radios.length) return;

    let autoPlayTimer;
    let isHovered = false;
    const intervalTime = 4500;

    // Create live "1 / 20" photo counter
    const counter = document.createElement("div");
    counter.style.cssText = `
      position: absolute; bottom: 12px; right: 14px; z-index: 20;
      background: rgba(0, 0, 0, 0.55); color: #fff;
      padding: 4px 10px; border-radius: 12px;
      font-family: sans-serif; font-size: 13px; pointer-events: none;
    `;
    container.appendChild(counter);

    function getCurrentIndex() {
      const idx = radios.findIndex((r) => r.checked);
      return idx === -1 ? 0 : idx;
    }

    function updateCounter() {
      counter.textContent = `${getCurrentIndex() + 1} / ${radios.length}`;
    }

    function goToSlide(index) {
      const nextIndex = (index + radios.length) % radios.length;
      radios[nextIndex].checked = true;
      updateCounter();
    }

    // Auto-play (pauses on hover)
    function resetTimer() {
      clearInterval(autoPlayTimer);
      if (!isHovered) {
        autoPlayTimer = setInterval(() => {
          goToSlide(getCurrentIndex() + 1);
        }, intervalTime);
      }
    }

    container.addEventListener("mouseenter", () => {
      isHovered = true;
      clearInterval(autoPlayTimer);
    });

    container.addEventListener("mouseleave", () => {
      isHovered = false;
      resetTimer();
    });

    // Sync counter & timer when clicking existing ❮ and ❯ labels
    radios.forEach((radio) => {
      radio.addEventListener("change", () => {
        updateCounter();
        resetTimer();
      });
    });

    // Mobile swipe left/right
    let touchStartX = 0;
    container.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    container.addEventListener("touchend", (e) => {
      const touchEndX = e.changedTouches[0].screenX;
      if (touchStartX - touchEndX > 50) goToSlide(getCurrentIndex() + 1);
      else if (touchEndX - touchStartX > 50) goToSlide(getCurrentIndex() - 1);
      resetTimer();
    }, { passive: true });

    // Left / Right keyboard arrows
    document.addEventListener("keydown", (e) => {
      const rect = container.getBoundingClientRect();
      const inView = rect.top < window.innerHeight && rect.bottom > 0;
      if (!isHovered && !inView) return;

      if (e.key === "ArrowRight") {
        goToSlide(getCurrentIndex() + 1);
        resetTimer();
      } else if (e.key === "ArrowLeft") {
        goToSlide(getCurrentIndex() - 1);
        resetTimer();
      }
    });

    updateCounter();
    resetTimer();
  });
});
