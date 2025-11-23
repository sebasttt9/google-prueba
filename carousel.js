// Video carousel navigation with scroll
const carouselTrack = document.querySelector('.carousel-track');
const videoCards = document.querySelectorAll('.video-card');
const carouselWrapper = document.querySelector('.carousel-sticky-wrapper');
const infoSlides = document.querySelectorAll('.video-info-slide');
const allPrevBtns = document.querySelectorAll('.carousel-nav.prev');
const allNextBtns = document.querySelectorAll('.carousel-nav.next');

let currentIndex = 0;
let typingIntervals = [];
let previousIndex = -1;
let isScrolling = false;

// Typing animation function
function typeText(element, text, speed = 50) {
  // Clear any existing typing interval for this element
  if (element.typingInterval) {
    clearInterval(element.typingInterval);
  }

  element.textContent = '';
  let i = 0;

  element.typingInterval = setInterval(() => {
    if (i < text.length) {
      element.textContent += text.charAt(i);
      i++;
    } else {
      clearInterval(element.typingInterval);
      // Add cursor after typing is complete
      const cursor = document.createElement('span');
      cursor.className = 'typing-cursor';
      cursor.textContent = '|';
      element.appendChild(cursor);
    }
  }, speed);

  typingIntervals.push(element.typingInterval);
}

// Erase text animation
function eraseText(element, speed = 30) {
  return new Promise((resolve) => {
    if (element.typingInterval) {
      clearInterval(element.typingInterval);
    }

    // Remove cursor if exists
    const cursor = element.querySelector('.typing-cursor');
    if (cursor) cursor.remove();

    const text = element.textContent;
    let i = text.length;

    const eraseInterval = setInterval(() => {
      if (i > 0) {
        element.textContent = text.substring(0, i - 1);
        i--;
      } else {
        clearInterval(eraseInterval);
        resolve();
      }
    }, speed);
  });
}

function updateCarousel(animated = true) {
  const cardWidth = videoCards[0].offsetWidth;
  const gap = 16;
  const offset = -(currentIndex * (cardWidth + gap));
  carouselTrack.style.transform = `translateX(${offset}px)`;

  // Update info slides
  infoSlides.forEach((slide, index) => {
    if (index === currentIndex) {
      slide.classList.add('active');
    } else {
      slide.classList.remove('active');
    }
  });

  if (animated && previousIndex !== currentIndex) {
    // Erase previous title if exists
    if (previousIndex >= 0 && previousIndex < videoCards.length) {
      const prevCard = videoCards[previousIndex];
      const prevTitleElement = prevCard.querySelector('.video-overlay-title');
      eraseText(prevTitleElement);
    }

    // Type new title
    const currentCard = videoCards[currentIndex];
    const titleElement = currentCard.querySelector('.video-overlay-title');
    const titleText = infoSlides[currentIndex].querySelector('.video-title').textContent;
    
    // Small delay before typing new text
    setTimeout(() => {
      typeText(titleElement, titleText);
    }, 300);

    previousIndex = currentIndex;
  }
}

// Handle scroll to change carousel
function handleScroll() {
  if (!carouselWrapper || isScrolling) return;

  const rect = carouselWrapper.getBoundingClientRect();
  const scrollProgress = -rect.top / (carouselWrapper.offsetHeight - window.innerHeight);
  
  // Calculate which slide should be active based on scroll
  let newIndex = Math.floor(scrollProgress * videoCards.length);
  newIndex = Math.max(0, Math.min(videoCards.length - 1, newIndex));

  if (newIndex !== currentIndex) {
    currentIndex = newIndex;
    updateCarousel(true);
  }
}

// Initialize - clear all titles and type first one
window.addEventListener('DOMContentLoaded', () => {
  videoCards.forEach((card, index) => {
    const titleElement = card.querySelector('.video-overlay-title');
    titleElement.textContent = '';
    
    // Type first title after a brief delay
    if (index === 0) {
      setTimeout(() => {
        const titleText = infoSlides[0].querySelector('.video-title').textContent;
        typeText(titleElement, titleText);
        previousIndex = 0;
      }, 500);
    }
  });
});

// Add scroll listener
window.addEventListener('scroll', handleScroll);

// Button navigation
allPrevBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    if (currentIndex > 0) {
      isScrolling = true;
      currentIndex--;
      updateCarousel(true);
      setTimeout(() => isScrolling = false, 600);
    }
  });
});

allNextBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const maxIndex = videoCards.length - 1;
    if (currentIndex < maxIndex) {
      isScrolling = true;
      currentIndex++;
      updateCarousel(true);
      setTimeout(() => isScrolling = false, 600);
    }
  });
});

// Update on window resize
window.addEventListener('resize', () => updateCarousel(false));
