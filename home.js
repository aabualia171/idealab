document.addEventListener('DOMContentLoaded', function () {
    const CART_COUNT_KEY = 'ideaLabBagCount';
    const bagCount = document.querySelector('.bag-count');

    if (bagCount) {
        bagCount.textContent = Number(localStorage.getItem(CART_COUNT_KEY)) || 0;
    }

    const track = document.querySelector('.slider-track');
    const slider = document.querySelector('.photo-slider');
    const prevButton = document.querySelector('.slider-btn.prev');
    const nextButton = document.querySelector('.slider-btn.next');

    let slides = Array.from(track.querySelectorAll('.slide-image'));
    if (slides.length === 0) return;

    // Clone first and last slides to create a seamless circular loop
    const firstClone = slides[0].cloneNode(true);
    const lastClone = slides[slides.length - 1].cloneNode(true);
    firstClone.classList.add('clone');
    lastClone.classList.add('clone');
    track.appendChild(firstClone);
    track.insertBefore(lastClone, track.firstChild);

    // Refresh slides list after cloning
    slides = Array.from(track.querySelectorAll('.slide-image'));

    let currentIndex = 1; // start at the real first slide (because of the prepended clone)
    const transitionDuration = 500; // ms
    let autoPlayInterval;
    const autoPlayDelay = 2000; // ms between slides

    function setTransition(enabled) {
        track.style.transition = enabled ? `transform ${transitionDuration}ms ease` : 'none';
    }

    function updateSlide(animate = true) {
        setTransition(animate);
        track.style.transform = `translateX(-${currentIndex * 100}%)`;
    }

    function nextSlide() {
        currentIndex++;
        updateSlide();
    }

    function prevSlide() {
        currentIndex--;
        updateSlide();
    }

    nextButton.addEventListener('click', function () {
        nextSlide();
        resetAutoPlay();
    });

    prevButton.addEventListener('click', function () {
        prevSlide();
        resetAutoPlay();
    });

    // When transition ends, if we are on a cloned slide, jump to the corresponding real slide without animation
    track.addEventListener('transitionend', function () {
        if (slides[currentIndex].classList.contains('clone')) {
            if (currentIndex === slides.length - 1) {
                // moved to the cloned first slide at the end -> jump to real first
                currentIndex = 1;
                updateSlide(false);
            } else if (currentIndex === 0) {
                // moved to the cloned last slide at the start -> jump to real last
                currentIndex = slides.length - 2;
                updateSlide(false);
            }
        }
    });

    function startAutoPlay() {
        stopAutoPlay();
        autoPlayInterval = setInterval(nextSlide, autoPlayDelay);
    }

    function stopAutoPlay() {
        clearInterval(autoPlayInterval);
    }

    function resetAutoPlay() {
        stopAutoPlay();
        startAutoPlay();
    }

    // Pause autoplay on hover and resume when mouse leaves (applies to the whole slider)
    slider.addEventListener('mouseenter', stopAutoPlay);
    slider.addEventListener('mouseleave', startAutoPlay);

    // Initialize position (no animation)
    updateSlide(false);
    startAutoPlay();

    // --- Sub-sliders generated for each nav button ---
    const navLinks = document.querySelectorAll('.nav-buttons a');
    const subContainer = document.getElementById('sub-sliders-container');
    if (navLinks.length && subContainer) {
        navLinks.forEach((link, idx) => {
            // only keep slider for index 1 (second nav button)
            if (idx !== 1) return;

            link.dataset.sliderIndex = idx;
            let slider = subContainer.querySelector(`.sub-slider[data-index='${idx}']`);
            let track;

            if (!slider) {
                slider = document.createElement('div');
                slider.className = 'sub-slider';
                slider.dataset.index = idx;
                if (idx === 0) slider.classList.add('show');

                track = document.createElement('div');
                track.className = 'sub-track';

                // generate image set for this nav link (many photos)
                const imgCount = 12;
                const seed = (link.textContent || 'cat').trim().replace(/\s+/g, '-') || ('s' + idx);
                for (let i = 1; i <= imgCount; i++) {
                    const img = document.createElement('img');
                    img.className = 'sub-slide';
                    img.src = `https://picsum.photos/seed/${seed}-${i}/200/300`;
                    img.alt = `${link.textContent.trim()} ${i}`;
                    
                    // If this is the second sub-slider, make each photo act as a button/link
                    if (idx === 1) {
                        const itemUrl = `details.html?item=${encodeURIComponent(seed + '-' + i)}`;
                        img.style.cursor = 'pointer';
                        img.setAttribute('role', 'button');
                        img.setAttribute('tabindex', '0');
                        img.dataset.targetUrl = itemUrl;
                        img.addEventListener('click', () => {
                            console.log('Second slider photo detected:', itemUrl);
                            window.location.href = itemUrl;
                        });
                        img.addEventListener('keydown', (ev) => {
                            if (ev.key === 'Enter' || ev.key === ' ') {
                                ev.preventDefault();
                                console.log('Second slider photo detected via keyboard:', itemUrl);
                                window.location.href = itemUrl;
                            }
                        });
                    }
                    track.appendChild(img);
                }

                slider.appendChild(track);
            } else {
                track = slider.querySelector('.sub-track');
                if (!slider.classList.contains('centered') && idx === 1) {
                    slider.classList.add('centered');
                }
            }

            // clone first and last for seamless loop
            // only if clones don't already exist
            if (track.querySelector('.clone') === null) {
                const images = Array.from(track.querySelectorAll('.sub-slide'));
                if (images.length > 0) {
                    const firstImg = images[0];
                    const lastImg = images[images.length - 1];
                    
                    const firstClone = firstImg.parentNode.cloneNode(true);
                    const lastClone = lastImg.parentNode.cloneNode(true);
                    
                    const firstCloneImg = firstClone.querySelector('.sub-slide');
                    const lastCloneImg = lastClone.querySelector('.sub-slide');
                    
                    if (firstCloneImg) firstCloneImg.classList.add('clone');
                    if (lastCloneImg) lastCloneImg.classList.add('clone');
                    
                    track.appendChild(firstClone);
                    track.insertBefore(lastClone, track.firstChild);
                }
            }

            // If this is the second sub-slider (index 1), add prev/next buttons and center it
            let btnPrev = slider.querySelector('.sub-nav-btn.prev');
            let btnNext = slider.querySelector('.sub-nav-btn.next');
            let btnCenter = slider.querySelector('.sub-center-btn');
            if (idx === 1 && !btnPrev && !btnNext && !btnCenter) {
                slider.classList.add('centered');
                btnPrev = document.createElement('button');
                btnPrev.className = 'sub-nav-btn prev';
                btnPrev.innerHTML = '&#10094;';
                btnNext = document.createElement('button');
                btnNext.className = 'sub-nav-btn next';
                btnNext.innerHTML = '&#10095;';
                btnCenter = document.createElement('button');
                btnCenter.className = 'sub-center-btn';
                btnCenter.textContent = 'Pause';
                btnPrev.setAttribute('aria-label', 'Previous items');
                btnNext.setAttribute('aria-label', 'Next items');
                btnPrev.title = 'Previous';
                btnNext.title = 'Next';
                slider.appendChild(btnPrev);
                slider.appendChild(btnNext);
                slider.appendChild(btnCenter);
            }

            if (!subContainer.contains(slider)) {
                subContainer.appendChild(slider);
            }

            // Get button references for existing HTML slider
            if (idx === 1) {
                btnPrev = slider.querySelector('.sub-nav-btn.prev');
                btnNext = slider.querySelector('.sub-nav-btn.next');
                btnCenter = slider.querySelector('.sub-center-btn');
            }

            // setup slider state
            // Recalculate after clones are added
            let sSlides = Array.from(track.querySelectorAll('.sub-slide'));
            let sIndex = 1; // because of prepended clone
            const sWidth = 200 + 12; // image width + margin-right
            
            // Initialize track position and transition
            if (!track.style.transform) {
                track.style.transform = `translateX(-${sIndex * sWidth}px)`;
            }
            if (!track.style.transition) {
                track.style.transition = `transform 450ms linear`;
            }

            function sNext() {
                sIndex++;
                track.style.transition = `transform 450ms linear`;
                track.style.transform = `translateX(-${sIndex * sWidth}px)`;
            }

            function sPrev() {
                sIndex--;
                track.style.transition = `transform 450ms linear`;
                track.style.transform = `translateX(-${sIndex * sWidth}px)`;
            }

            track.addEventListener('transitionend', () => {
                sSlides = Array.from(track.querySelectorAll('.sub-slide'));
                if (sSlides[sIndex] && sSlides[sIndex].classList.contains('clone')) {
                    if (sIndex === sSlides.length - 1) {
                        sIndex = 1;
                        track.style.transition = 'none';
                        track.style.transform = `translateX(-${sIndex * sWidth}px)`;
                        // allow browser to apply the non-transitioned jump
                        requestAnimationFrame(() => requestAnimationFrame(() => {
                            track.style.transition = `transform 450ms linear`;
                        }));
                    } else if (sIndex === 0) {
                        sIndex = sSlides.length - 2;
                        track.style.transition = 'none';
                        track.style.transform = `translateX(-${sIndex * sWidth}px)`;
                        requestAnimationFrame(() => requestAnimationFrame(() => {
                            track.style.transition = `transform 450ms linear`;
                        }));
                    }
                }
            });

            // autoplay for this sub-slider
            let sInterval;
            const sDelay = idx === 1 ? 3000 : 1800; // 3 seconds for second slider, 1.8 for others
            
            // Start autoplay immediately
            function startAutoPlay() {
                sInterval = setInterval(sNext, sDelay);
            }
            
            startAutoPlay();
            slider.addEventListener('mouseenter', () => clearInterval(sInterval));
            slider.addEventListener('mouseleave', () => startAutoPlay());

            // wire up prev/next buttons for second sub-slider
            if (idx === 1) {
                const finalBtnPrev = slider.querySelector('.sub-nav-btn.prev');
                const finalBtnNext = slider.querySelector('.sub-nav-btn.next');
                const finalBtnCenter = slider.querySelector('.sub-center-btn');
                
                if (finalBtnPrev && finalBtnNext) {
                    finalBtnPrev.addEventListener('click', () => {
                        clearInterval(sInterval);
                        sPrev();
                        startAutoPlay();
                    });
                    finalBtnNext.addEventListener('click', () => {
                        clearInterval(sInterval);
                        sNext();
                        startAutoPlay();
                    });
                }

                // wire up centered play/pause button for second sub-slider
                if (finalBtnCenter) {
                    let paused = false;
                    finalBtnCenter.addEventListener('click', () => {
                        if (!paused) {
                            clearInterval(sInterval);
                            finalBtnCenter.textContent = 'Play';
                            paused = true;
                        } else {
                            startAutoPlay();
                            finalBtnCenter.textContent = 'Pause';
                            paused = false;
                        }
                    });
                }
            }
        });
    }
});
