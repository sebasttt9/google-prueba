// Video Modal functionality
document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('videoModal');
  const videoPlayer = document.getElementById('videoPlayer');
  const closeBtn = document.querySelector('.video-modal-close');
  const videoWrappers = document.querySelectorAll('.video-wrapper');

  // Open modal when clicking on video wrapper
  videoWrappers.forEach((wrapper) => {
    wrapper.addEventListener('click', (e) => {
      e.preventDefault();
      const videoId = wrapper.getAttribute('data-video-id');
      if (videoId) {
        // Set video source with autoplay
        videoPlayer.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
        modal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent scrolling
      }
    });
  });

  // Close modal
  const closeModal = () => {
    modal.classList.remove('active');
    videoPlayer.src = ''; // Stop video
    document.body.style.overflow = ''; // Restore scrolling
  };

  closeBtn.addEventListener('click', closeModal);

  // Close modal when clicking outside
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  // Close modal with Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });
});
