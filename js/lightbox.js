//-------------- 6. Universal Image Lightbox Viewer across all pages ------------------------------

document.addEventListener('DOMContentLoaded', function () {
    // 1. Automatically create and inject the modal container if it doesn't exist
    if (!document.getElementById('image-lightbox')) {
        const lightboxModal = document.createElement('div');
        lightboxModal.id = 'image-lightbox';
        lightboxModal.className = 'lightbox-modal';
        lightboxModal.innerHTML = `
            <span class="lightbox-close">&times;</span>
            <img id="lightbox-img" src="" alt="Zoomed view">
            <video id="lightbox-video" muted loop playsinline controls style="display:none;"></video>
        `;
        document.body.appendChild(lightboxModal);
    }

    const lightbox = document.getElementById('image-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxVideo = document.getElementById('lightbox-video');

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = ''; // Restore background scrolling
        if (lightboxVideo) {
            lightboxVideo.pause();
            lightboxVideo.removeAttribute('src');
            lightboxVideo.load();
        }
    }

    // 2. Event listener: Open lightbox on clicking any workbook image/video or image card
    document.addEventListener('click', function (e) {
        const target = e.target.closest('.image-card img, .image-card video, .thumb-container.image-thumb img, .thumb-container.image-thumb video, .workbook-item img, .js-lightbox');
        if (target && lightbox && lightboxImg) {
            e.preventDefault();
            if (target.tagName === 'VIDEO' && lightboxVideo) {
                // Videos open in the lightbox as a looping player
                lightboxImg.style.display = 'none';
                lightboxVideo.style.display = 'block';
                lightboxVideo.src = target.currentSrc || target.src;
                const p = lightboxVideo.play();
                if (p && p.catch) p.catch(() => {});
            } else {
                if (lightboxVideo) {
                    lightboxVideo.pause();
                    lightboxVideo.style.display = 'none';
                }
                lightboxImg.style.display = '';
                lightboxImg.src = target.src;
            }
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden'; // Lock background scrolling
        }
    });

    // 3. Event listener: Close lightbox when clicking close button, background, or pressing Escape key
    document.addEventListener('click', function (e) {
        if (lightbox && (e.target.id === 'image-lightbox' || e.target.classList.contains('lightbox-close'))) {
            closeLightbox();
        }
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && lightbox && lightbox.classList.contains('active')) {
            closeLightbox();
        }
    });
});
