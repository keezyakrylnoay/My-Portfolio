// This script keeps the navigation polished and the page behavior simple.

const header = document.querySelector('.site-header');
const nav = document.querySelector('.nav');
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('main section[id], main .hero[id]');
const revealItems = document.querySelectorAll('.reveal');

navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.forEach((item) => item.classList.remove('active'));
    link.classList.add('active');
    if (nav) {
      nav.classList.remove('nav-open');
    }
    if (navToggle) {
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });
});

if (navToggle) {
  navToggle.addEventListener('click', () => {
    const isOpen = nav?.classList.toggle('nav-open');
    navToggle.setAttribute('aria-expanded', String(Boolean(isOpen)));
  });
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealItems.forEach((item) => observer.observe(item));
}

window.addEventListener('scroll', () => {
  if (header) {
    header.classList.toggle('scrolled', window.scrollY > 20);
  }
});

// --- MODAL (POPUP) SYSTEM FOR WORK SAMPLES ---
function openModal(title, description) {
    const modalHTML = `
        <div class="modal-overlay active" id="workModal" onclick="closeModal(event)">
            <div class="modal-content" onclick="event.stopPropagation()">
                <button class="modal-close" onclick="closeModal()">&times;</button>
                <h3>${title}</h3>
                <p>${description}</p>
                <div style="background: #f6f8fb; padding: 2rem; border-radius: 1rem; text-align: center; color: #5e6875;">
                    <p>🔍 Sample preview coming soon</p>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    document.body.style.overflow = 'hidden'; // 🔥 LOCK
}

function closeModal(event) {
    const modal = document.getElementById('workModal');
    if (modal) {
        modal.remove(); 
        document.body.style.overflow = ''; // 🔥 FORCE UNLOCK SCROLL
    }
}

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeModal();
    }
});

// --- IMAGE GALLERY MODAL ---
function openImageGallery(images, title) {
    let current = 0;

    const modalHTML = `
        <div class="modal-overlay active" id="galleryModal" onclick="closeGallery(event)">
            <div class="modal-content gallery-modal" onclick="event.stopPropagation()">
                <button class="modal-close" onclick="closeGallery()">&times;</button>
                <h3>${title}</h3>
                <div class="gallery-wrapper">
                    <button class="gallery-nav gallery-prev" onclick="galleryMove(-1)">&#10094;</button>
                    <img id="galleryImage" src="${images[0]}" alt="${title}">
                    <button class="gallery-nav gallery-next" onclick="galleryMove(1)">&#10095;</button>
                </div>
                <div class="gallery-dots" id="galleryDots"></div>
                <p class="gallery-counter" id="galleryCounter">1 / ${images.length}</p>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    document.body.style.overflow = 'hidden'; // 🔥 LOCK

    window.__galleryImages = images;
    window.__galleryCurrent = 0;

    const dotsContainer = document.getElementById('galleryDots');
    images.forEach((_, i) => {
        const dot = document.createElement('span');
        dot.className = 'gallery-dot' + (i === 0 ? ' active' : '');
        dot.onclick = () => {
            window.__galleryCurrent = i;
            document.getElementById('galleryImage').src = images[i];
            document.getElementById('galleryCounter').textContent = `${i + 1} / ${images.length}`;
            updateGalleryDots();
        };
        dotsContainer.appendChild(dot);
    });

    const img = document.getElementById('galleryImage');
    let touchStartX = 0;
    img.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; });
    img.addEventListener('touchend', (e) => {
        const diff = touchStartX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 50) {
            galleryMove(diff > 0 ? 1 : -1);
        }
    });
}

function galleryMove(direction) {
    const images = window.__galleryImages;
    let current = window.__galleryCurrent + direction;
    if (current < 0) current = images.length - 1;
    if (current >= images.length) current = 0;
    window.__galleryCurrent = current;

    document.getElementById('galleryImage').src = images[current];
    document.getElementById('galleryCounter').textContent = `${current + 1} / ${images.length}`;
    updateGalleryDots();
}

function updateGalleryDots() {
    document.querySelectorAll('.gallery-dot').forEach((dot, i) => {
        dot.classList.toggle('active', i === window.__galleryCurrent);
    });
}

function closeGallery() {
    document.getElementById('galleryModal')?.remove();
    document.body.style.overflow = ''; // 🔥 FORCE UNLOCK SCROLL

}

// --- VIDEO CATEGORY GALLERY ---
// --- CLEANED VIDEO DATA (Only Video Editing) ---
const videoData = [
    { id: 'V7hw62jBYhA', title: 'Facing Giants', desc: 'Documentary-style kinetic typography', type: '16-9' },
    { id: 'YEcuYZU6I8c', title: 'Drone Showcase 1', desc: 'Speed-ramped aerial view', type: '16-9' },
    { id: 'OfZtgRnYhSI', title: 'Drone Showcase 2', desc: 'Smooth drone presentation', type: '16-9' },
    { id: 'evBot6B2Bt0', title: 'Faith & Community', desc: 'Reflective short film', type: '16-9' },
    { id: 'iUWOZD4MbIo', title: 'Demon Slayer AU', desc: 'Humorous Discord story', type: '9-16' } 
];

function openVideoGallery() {
    let gridHTML = '';
    videoData.forEach((video, index) => {
        gridHTML += `
            <div class="cd-case" onclick="openBigVideo(${index})">
                <div class="cd-cover">
                    <img src="https://img.youtube.com/vi/${video.id}/hqdefault.jpg" alt="${video.title}">
                </div>
                <div class="cd-info">
                    <h4>${video.title}</h4>
                    <p>${video.desc}</p>
                </div>
            </div>
        `;
    });

    const modalHTML = `
        <div class="modal-overlay active" id="videoModal" onclick="closeVideoGallery(event)">
            <div class="modal-content wide-video-modal" onclick="event.stopPropagation()" style="background: #00152b; border-radius: 1.5rem; max-width: 1300px; width: 95%;">
                <button class="modal-close" onclick="closeVideoGallery()" style="color: white;">&times;</button>
                <h3 style="color: white; font-family: var(--font-heading); font-size: 2.5rem; font-style: italic; text-align: center; margin-top: 1rem;">Video Collections</h3>
                <p style="color: #A5C4E4; text-transform: uppercase; letter-spacing: 0.1em; font-size: 0.8rem; text-align: center;">Select a track to play</p>
                
                <div class="cd-grid" style="margin-top: 3rem;">
                    ${gridHTML}
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    document.body.style.overflow = 'hidden'; // 🔥 LOCK
}

function closeVideoGallery() {
    document.getElementById('videoModal')?.remove();
    document.body.style.overflow = ''; // 🔥 FORCE UNLOCK SCROLL
}

// --- CLEAN VIDEO PLAYER ---
function openBigVideo(index) {
    const video = videoData[index];
    // Removes YouTube branding, titles, and related videos as much as possible
    const videoUrl = `https://www.youtube.com/embed/${video.id}?autoplay=1&modestbranding=1&rel=0&showinfo=0&controls=1&iv_load_policy=3`;
    
    // Determine aspect ratio class
    const aspectClass = video.type === '9-16' ? 'video-vertical' : 'video-horizontal';

    const modalHTML = `
        <div class="modal-overlay active" id="bigVideoModal" onclick="closeBigVideo(event)" style="backdrop-filter: blur(15px); background: rgba(0,0,0,0.8);">
            <div class="modal-content big-video-modal" onclick="event.stopPropagation()" style="background: transparent; box-shadow: none; padding: 0;">
                
                <!-- The X Button -->
                <div style="display: flex; justify-content: flex-end; padding-bottom: 1rem;">
                    <button class="modal-close-btn" onclick="closeBigVideo()" style="color: white; font-size: 2.5rem;">&times;</button>
                </div>
                
                <!-- The Video Container -->
                <div class="clean-video-wrapper ${aspectClass}">
                    <iframe src="${videoUrl}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                </div>

            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    document.body.style.overflow = 'hidden'; // 🔥 LOCK
}

function closeBigVideo() {
    document.getElementById('bigVideoModal')?.remove();
    document.body.style.overflow = ''; // 🔥 UNLOCK
}

// --- CLEAN VIDEO PLAYER (Old Function for backwards compatibility) ---
function openVideoPlayer(startIndex, title) {
    openBigVideo(startIndex);
}

function closeVideoPlayer() {
    closeBigVideo();
}

// --- YOUTUBE GALLERY MODAL (Old Function) ---
function openYouTubeGallery(embedUrls, title) {
    const modalHTML = `
        <div class="modal-overlay active" id="videoModal" onclick="closeYouTubeGallery(event)">
            <div class="modal-content video-modal" onclick="event.stopPropagation()">
                <button class="modal-close" onclick="closeYouTubeGallery()">&times;</button>
                <h3>${title}</h3>
                <div class="video-wrapper">
                    <iframe src="${embedUrls[0]}?modestbranding=1&rel=0&showinfo=0&controls=1" frameborder="0" allowfullscreen></iframe>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}
function closeYouTubeGallery() {
    document.getElementById('videoModal')?.remove();
}

// --- WIDE CLICK MODAL FOR EXPERIENCE ---
function openExpModal(title, description) {
    if (document.getElementById('expModal')) return;

    const modalHTML = `
        <div class="modal-overlay active" id="expModal" onclick="closeExpModal()">
            <div class="modal-content wide-exp-modal" onclick="event.stopPropagation()">
                <button class="modal-close" onclick="closeExpModal()">&times;</button>
                <h3>${title}</h3>
                <p>${description}</p>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    document.body.style.overflow = 'hidden'; // 🔥 LOCK
}

function closeExpModal() {
    document.getElementById('expModal')?.remove();
    document.body.style.overflow = ''; // 🔥 FORCE UNLOCK SCROLL
}

function openLocalVideoModal(title, videoUrl) {
    const modalHTML = `
        <div class="modal-overlay active" id="localVideoModal" onclick="closeLocalVideoModal(event)">
            <div class="modal-content big-video-modal" onclick="event.stopPropagation()">
                <div class="video-modal-header">
                    <button class="modal-close-btn" onclick="closeLocalVideoModal()">&times;</button>
                </div>
                <div class="big-video-wrapper" style="background: #000;">
                    <video controls autoplay style="width:100%; height:100%; object-fit: contain;">
                        <source src="${videoUrl}" type="video/mp4">
                        Your browser does not support the video tag.
                    </video>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}
function closeLocalVideoModal() {
    document.getElementById('localVideoModal')?.remove();
}

// --- CUSTOM LUME GOOGLE DRIVE GALLERY ---
const lumeData = {
    'Brand Identity': [
        'assets/portfolio/graphics/LUME_Logo.png',
        'assets/portfolio/graphics/LUME_Monogram.png',
        'assets/portfolio/graphics/LUME_Monogram_White.png'
    ],
    'Instagram Posts': [
        'assets/portfolio/graphics/LUME_Post_01_Elegant_Dining.png',
        'assets/portfolio/graphics/LUME_Post_02_Signature_Dish.png',
        'assets/portfolio/graphics/LUME_Post_03_Quote.png',
        'assets/portfolio/graphics/LUME_Post_04_Chefs_Tasting_Menu.png',
        'assets/portfolio/graphics/LUME_Post_05_Our_Story.png'
    ],
    'Instagram Stories': [
        'assets/portfolio/graphics/LUME_Story_01_Promotion.png',
        'assets/portfolio/graphics/LUME_Story_02_Poll.png',
        'assets/portfolio/graphics/LUME_Story_03_Behind_The_Scenes.png'
    ],
    'Carousel': [
        'assets/portfolio/graphics/LUME_Carousel_01_Cover.png',
        'assets/portfolio/graphics/LUME_Carousel_02_Tip_Impeccable_Service.png',
        'assets/portfolio/graphics/LUME_Carousel_03_Tip_Curated_Wine.png',
        'assets/portfolio/graphics/LUME_Carousel_04_Tip_Seasonal_Ingredients.png',
        'assets/portfolio/graphics/LUME_Carousel_05_Tip_Attention_To_Detail.png',
        'assets/portfolio/graphics/LUME_Carousel_06_Tip_Immersive_Ambience.png',
        'assets/portfolio/graphics/LUME_Carousel_07_CTA_Reserve_Table.png'
    ]
};

function openLumeFolders() {
    const modalHTML = `
        <div class="modal-overlay active" id="lumeFolderModal" onclick="closeLumeFolders(event)">
            <div class="modal-content wide-video-modal" onclick="event.stopPropagation()" style="background: #002c73; color: white; border-radius: 1.5rem; overflow: hidden; max-height: 90vh; padding: 3rem;">
                <button class="modal-close" onclick="closeLumeFolders()" style="color: white;">&times;</button>
                <h3 style="color: white; font-family: var(--font-heading); font-size: 2.5rem; font-style: italic; text-align: center;">LUMÉ Brand Design</h3>
                <p style="color: #A5C4E4; text-transform: uppercase; letter-spacing: 0.1em; font-size: 0.8rem; text-align: center;">Select a collection</p>
                
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.5rem; margin-top: 3rem; width: 100%;">
                    <div class="lume-folder-btn" onclick="openImageGallery(lumeData['Brand Identity'], 'Brand Identity')">
                        <i class="fas fa-layer-group" style="font-size: 2rem; color: #C9A961; margin-bottom: 1rem;"></i>
                        <h4 style="color: white; font-family: var(--font-body); font-weight: 500;">Brand Identity</h4>
                    </div>
                    <div class="lume-folder-btn" onclick="openImageGallery(lumeData['Instagram Posts'], 'Instagram Posts')">
                        <i class="fas fa-camera" style="font-size: 2rem; color: #C9A961; margin-bottom: 1rem;"></i>
                        <h4 style="color: white; font-family: var(--font-body); font-weight: 500;">Instagram Posts</h4>
                    </div>
                    <div class="lume-folder-btn" onclick="openImageGallery(lumeData['Instagram Stories'], 'Instagram Stories')">
                        <i class="fas fa-mobile-alt" style="font-size: 2rem; color: #C9A961; margin-bottom: 1rem;"></i>
                        <h4 style="color: white; font-family: var(--font-body); font-weight: 500;">Stories</h4>
                    </div>
                    <div class="lume-folder-btn" onclick="openImageGallery(lumeData['Carousel'], 'Carousel Design')">
                        <i class="fas fa-images" style="font-size: 2rem; color: #C9A961; margin-bottom: 1rem;"></i>
                        <h4 style="color: white; font-family: var(--font-body); font-weight: 500;">Carousel</h4>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    document.body.style.overflow = 'hidden'; // 🔥 LOCK
}

function closeLumeFolders() {
    document.getElementById('lumeFolderModal')?.remove();
    document.body.style.overflow = ''; // 🔥 UNLOCK
}


// --- TYPEWRITER SEQUENTIAL REVEAL FOR ABOUT ME LIST ---
document.addEventListener('DOMContentLoaded', () => {
    const list = document.getElementById('typing-list');
    if (!list) return;

    const items = Array.from(list.querySelectorAll('li'));
    
    items.forEach(item => {
        item.style.opacity = '0';
        item.style.transform = 'translateX(-20px)';
        item.style.transition = 'all 0.6s ease';
    });

    const revealItems = () => {
        items.forEach((item, index) => {
            setTimeout(() => {
                item.style.opacity = '1';
                item.style.transform = 'translateX(0)';
            }, index * 300); 
        });
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                revealItems();
                observer.unobserve(list);
            }
        });
    }, { threshold: 0.5 });

    observer.observe(list);
});

// --- FIXED CREATIVE WRITING MODAL (X Button Restored) ---
function openCreativeWritingModal() {
    const modalHTML = `
        <div class="modal-overlay active" id="writingModal" onclick="closeWritingModal(event)" style="backdrop-filter: blur(10px); background: rgba(0,0,0,0.8);">
            <div class="modal-content wide-video-modal" onclick="event.stopPropagation()" style="background: #00152b; max-width: 1300px; width: 95%; padding: 0; overflow: hidden; border-radius: 1.5rem; display: flex; flex-direction: column; max-height: 95vh;">
                
                <!-- Header -->
                <div style="background: #002c73; padding: 1rem 2rem; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0;">
                    <h3 style="color: white; font-family: var(--font-heading); font-size: 1.5rem; font-style: italic; margin: 0;">Creative Writing & Directing</h3>
                    <!-- 🔥 FIXED X BUTTON HERE -->
                    <button onclick="closeWritingModal()" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.3); color: white; width: 40px; height: 40px; border-radius: 50%; font-size: 1.5rem; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.3s ease;">&times;</button>
                </div>

                <!-- Content Grid -->
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; padding: 2rem; overflow: hidden; height: 100%;">
                    
                    <!-- Left Side: The Video -->
                    <div style="display: flex; flex-direction: column; overflow-y: auto;">
                        <h4 style="color: #C9A961; font-family: var(--font-heading); font-size: 2rem; font-style: italic; margin-bottom: 1rem;">"TRAUMA" (2023)</h4>
                        <div style="width: 100%; aspect-ratio: 16/9; border-radius: 0.5rem; overflow: hidden; border: 2px solid rgba(255,255,255,0.1); position: relative; flex-shrink: 0;">
                            <iframe style="position: absolute; top: -10%; left: -10%; width: 120%; height: 120%;" src="https://www.youtube.com/embed/huMdaLP4AQE?autoplay=0&modestbranding=1&rel=0&showinfo=0&iv_load_policy=3" frameborder="0" allowfullscreen></iframe>
                        </div>
                        <p style="color: #A5C4E4; margin-top: 1.5rem; font-size: 1rem; line-height: 1.6; padding-bottom: 2rem;">
                            A cinematic short advocacy film exploring grief, memory, and the reality of living. Written and Directed by Keezya Kryl Bacus.
                        </p>
                    </div>

                    <!-- Right Side: The Story (Vintage Paper) -->
                    <div style="background: #f4ebd8; border-radius: 1rem; padding: 3rem; box-shadow: inset 0 0 50px rgba(0,0,0,0.1); overflow-y: auto; position: relative; border: 1px solid #d4c3a3;">
                        
                        <h4 style="color: #5c3a21; font-family: var(--font-heading); font-size: 2.2rem; font-style: italic; margin-bottom: 1.5rem; text-align: center; border-bottom: 2px solid rgba(139, 105, 74, 0.3); padding-bottom: 1rem;">
                            "To The Moon and Back"
                        </h4>
                        
                        <div style="color: #3e2723; font-family: 'Georgia', serif; line-height: 1.9; font-size: 1.05rem; text-align: justify;">
                            <p style="margin-bottom: 1rem; text-indent: 2rem;">The cold wind blew off salty fragments in my face as I held my face up, eyes staring blankly at the eerie Full Moon...</p>
                            <p style="margin-bottom: 1rem; text-indent: 2rem;">I am standing just a few inches from the sea dike in which mad waves continued to slap...</p>
                            <p style="margin-bottom: 1rem; text-indent: 2rem;">“Enzo...” I whispered through a faint voice to the wind, wishing it would send him the message of my longing...</p>
                            <p style="margin-bottom: 1rem; text-indent: 2rem;">My Enzo's a Space Commander, My Selenophile, My Dreamer...</p>
                            <p style="margin-bottom: 1rem; text-indent: 2rem;">“Welcome Home, Love. You did it. Happy Birthday to me and Happy Anniversary to us. I love you so much, Ga, to the Moon and Back.”</p>
                            <p style="color: #8b5a2b; font-style: italic; text-align: right; margin-top: 2rem;">‘Till Infinity and beyond, Pangga.’</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    document.body.style.overflow = 'hidden'; // 🔥 LOCK
}

function closeWritingModal() {
    document.getElementById('writingModal').remove();
    document.body.style.overflow = ''; // 🔥 UNLOCK
}


// --- DIRECT VIDEO OPENER (For specific cards) ---
function openCustomVideo(videoId, title, type) {
    const videoUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&modestbranding=1&rel=0&showinfo=0&controls=1&iv_load_policy=3`;
    const aspectClass = type === '9-16' ? 'video-vertical' : 'video-horizontal';

    const modalHTML = `
        <div class="modal-overlay active" id="bigVideoModal" onclick="closeBigVideo(event)" style="backdrop-filter: blur(15px); background: rgba(0,0,0,0.8);">
            <div class="modal-content big-video-modal" onclick="event.stopPropagation()" style="background: transparent; box-shadow: none; padding: 0;">
                
                <div style="display: flex; justify-content: flex-end; padding-bottom: 1rem;">
                    <button class="modal-close-btn" onclick="closeBigVideo()" style="color: white; font-size: 2.5rem;">&times;</button>
                </div>
                
                <div class="clean-video-wrapper ${aspectClass}">
                    <iframe src="${videoUrl}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                </div>

            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

// --- CONTACT FORM MODAL ---
function openContactModal() {
    document.getElementById('contactModal').classList.add('active');
    document.body.style.overflow = 'hidden'; // 🔥 LOCK
}

function closeContactModal() {
    document.getElementById('contactModal').classList.remove('active');
    document.getElementById('contactForm').reset(); // Clears the form
    document.body.style.overflow = ''; // 🔥 UNLOCK
}

function sendEmail(event) {
    event.preventDefault(); // Stops the page from reloading

    // Get form values
    const name = document.getElementById('senderName').value;
    const email = document.getElementById('senderEmail').value;
    const subject = document.getElementById('emailSubject').value;
    const message = document.getElementById('emailMessage').value;

    // Your email address
    const myEmail = "keezyakrylbacus@gmail.com";

    // Format the email body
    const body = `Name: ${name}%0D%0AEmail: ${email}%0D%0A%0D%0AMessage:%0D%0A${message}`;

    // Create the mailto link
    const mailtoLink = `mailto:${myEmail}?subject=${encodeURIComponent(subject)}&body=${body}`;

    // Open the user's email client
    window.location.href = mailtoLink;

    // Close the modal
    closeContactModal();
}

// Allow clicking outside the form to close it
document.getElementById('contactModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeContactModal();
    }
});

// --- SEND EMAIL VIA FORMSPREE ---
async function sendEmail(event) {
    event.preventDefault(); // Stops the page from reloading
    const form = event.target;
    const formData = new FormData(form);
    const submitBtn = document.getElementById('submitBtn');
    
    // Change button text while sending
    submitBtn.textContent = "Sending...";
    submitBtn.disabled = true;

    try {
        const response = await fetch(form.action, {
            method: 'POST',
            body: formData, // Must be native FormData, not a plain object[reference:7]
            headers: { 'Accept': 'application/json' }
        });

        if (response.ok) {
            alert("Message sent successfully! I will get back to you soon.");
            closeContactModal();
            form.reset(); 
        } else {
            alert("Oops! There was a problem. Please try again.");
        }
    } catch (error) {
        alert("Network error. Please check your connection.");
    } finally {
        submitBtn.textContent = "Send Message →";
        submitBtn.disabled = false;
    }
}