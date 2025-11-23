let lastScrollTop = 0;
const header = document.querySelector('.top-nav');
let scrollThreshold = 10; 

window.addEventListener('scroll', () => {
  const currentScroll = window.pageYOffset || document.documentElement.scrollTop;
  
  if (currentScroll > lastScrollTop && currentScroll > scrollThreshold) {
    header.classList.add('hidden');
  } 

  else if (currentScroll < lastScrollTop) {
    header.classList.remove('hidden');
  }
  
  lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
});
