// Presentation scroll handler
const presentationContainer = document.querySelector('.presentation-container');
const slides = document.querySelectorAll('.presentation-slide');

let lastSlideIndex = 0;

if (presentationContainer && slides.length > 0) {
  // Set first slide as active
  slides[0].classList.add('active');
  
  window.addEventListener('scroll', () => {
    const containerRect = presentationContainer.getBoundingClientRect();
    const containerTop = containerRect.top;
    const containerHeight = presentationContainer.offsetHeight;
    const windowHeight = window.innerHeight;
    
    // Calculate scroll progress within the container
    if (containerTop <= 0 && containerTop > -(containerHeight - windowHeight)) {
      // Calculate how far we've scrolled into the container
      const scrolled = -containerTop;
      const scrollableHeight = containerHeight - windowHeight;
      const scrollProgress = scrolled / scrollableHeight;
      
      // Calculate which slide should be active
      const slideIndex = Math.min(
        Math.floor(scrollProgress * slides.length),
        slides.length - 1
      );
      
      // Only update if slide changed
      if (slideIndex !== lastSlideIndex) {
        const scrollingUp = slideIndex < lastSlideIndex;
        
        console.log('Changing slide:', { from: lastSlideIndex, to: slideIndex, direction: scrollingUp ? 'up' : 'down' });
        
        // Remove active from all slides
        slides.forEach((slide) => {
          slide.classList.remove('active', 'slide-from-top');
        });
        
        // Set up the new slide with direction
        const newSlide = slides[slideIndex];
        
        // If scrolling up, add slide-from-top class (overrides default bottom position)
        if (scrollingUp) {
          newSlide.classList.add('slide-from-top');
        }
        // Default is already translateY(80px) from CSS
        
        // Force reflow
        void newSlide.offsetWidth;
        
        // Activate with animation after small delay
        setTimeout(() => {
          newSlide.classList.add('active');
          console.log('Activated slide', slideIndex, 'from', scrollingUp ? 'TOP' : 'BOTTOM');
        }, 20);
        
        lastSlideIndex = slideIndex;
      }
    }
  });
}
