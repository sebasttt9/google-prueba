let lastScrollTop = 0;
const header = document.querySelector('.top-nav');
let scrollThreshold = 10; // Minimum scroll distance to trigger hide/show

window.addEventListener('scroll', () => {
  const currentScroll = window.pageYOffset || document.documentElement.scrollTop;
  
  // Scrolling down
  if (currentScroll > lastScrollTop && currentScroll > scrollThreshold) {
    header.classList.add('hidden');
  } 
  // Scrolling up
  else if (currentScroll < lastScrollTop) {
    header.classList.remove('hidden');
  }
  
  lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
});
