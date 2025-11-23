// Typing animation that triggers on scroll
const typingSection = document.querySelector('.typing-section');
const typingText = document.querySelector('.typing-text');
const typingDescription = document.querySelector('.typing-description');
let hasTyped = false;

const observerOptions = {
  threshold: 0.5,
  rootMargin: '0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !hasTyped) {
      hasTyped = true;
      startTypingAnimation();
    }
  });
}, observerOptions);

observer.observe(typingSection);

function startTypingAnimation() {
  const lines = [
    'Google Antigravity is our agentic',
    'development platform, evolving the',
    'IDE into the agent-first era.'
  ];
  let lineIndex = 0;
  let charIndex = 0;
  
  // Show description element
  typingDescription.style.display = 'block';
  typingDescription.innerHTML = '';
  
  // Create cursor span
  const cursor = document.createElement('span');
  cursor.className = 'typing-cursor';
  cursor.textContent = '|';
  
  // Create first line span
  let currentLineSpan = document.createElement('span');
  currentLineSpan.style.display = 'block';
  typingDescription.appendChild(currentLineSpan);
  currentLineSpan.appendChild(cursor);
  
  function typeChar() {
    if (lineIndex < lines.length) {
      const currentLine = lines[lineIndex];
      
      if (charIndex < currentLine.length) {
        // Add character to current line span (before cursor)
        const textNode = document.createTextNode(currentLine[charIndex]);
        currentLineSpan.insertBefore(textNode, cursor);
        charIndex++;
        
        // Random typing speed between 30-80ms
        const speed = Math.random() * 50 + 30;
        setTimeout(typeChar, speed);
      } else {
        // Move to next line
        lineIndex++;
        charIndex = 0;
        
        if (lineIndex < lines.length) {
          // Create new line span and move cursor to it
          currentLineSpan = document.createElement('span');
          currentLineSpan.style.display = 'block';
          typingDescription.appendChild(currentLineSpan);
          currentLineSpan.appendChild(cursor);
          
          setTimeout(typeChar, 100);
        }
      }
    }
  }
  
  // Start typing after a short delay
  setTimeout(typeChar, 500);
}
