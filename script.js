const PhotoGallery = {
    data() {
        return {
            selected: null,
            returnFocus: null,
            savedBodyOverflow: "",
            savedBodyPaddingRight: "",
            scrollLocked: false,
            photos: [
                { src: "img/pic1.jpg", caption: "Lakad pa Rockwell" },
                { src: "img/pic2.jpg", caption: "Tulog sa Klase" },
                { src: "img/pic3.jpg", caption: "Cheerdance Qualifiers" },
                { src: "img/pic4.jpg", caption: "Cheerdance Finalists" },
                { src: "img/pic5.jpg", caption: "Pic daw sa logo eh" },
                { src: "img/pic6.jpg", caption: "WOW" },
                { src: "img/pic7.jpg", caption: "1st pic (walang pang photobooth)" },
                { src: "img/pic8.jpg", caption: "Mga walang magawa" },
                { src: "img/pic9.jpg", caption: "Tamang Kape sa Vito Cruz" },
                { src: "img/pic10.jpg", caption: "Photobooth" },
                { src: "img/pic11.jpg", caption: "Mga Timang" },
                { src: "img/pic12.jpg", caption: "Panggap Lang" }
            ]
        };
    },

    computed: {
        currentPhoto() {
            if (this.selected === null) {
                return null;
            }
            return this.photos[this.selected];
        }
    },

    mounted() {
        window.addEventListener("keydown", this.handleKey);
        document.addEventListener("focusin", this.keepFocusInside);
        this.$nextTick(() => {
            setupCardEffects();
            setupScrollReveal();
        });
    },

    beforeUnmount() {
        window.removeEventListener("keydown", this.handleKey);
        document.removeEventListener("focusin", this.keepFocusInside);
        this.closePhoto();
    },

    methods: {
        openPhoto(index, event) {
            if (!Number.isInteger(index) || index < 0 || index >= this.photos.length) {
                return;
            }
            if (this.selected === null) {
                this.returnFocus = event ? event.currentTarget : document.activeElement;
                this.lockScroll();
            }
            this.selected = index;
            this.$nextTick(() => {
                if (this.selected !== null && this.$refs.closeButton) {
                    this.$refs.closeButton.focus({ preventScroll: true });
                }
            });
        },

        closePhoto() {
            if (this.selected === null && !this.scrollLocked) {
                return;
            }
            const previousFocus = this.returnFocus;
            this.returnFocus = null;
            this.selected = null;
            this.unlockScroll();
            this.$nextTick(() => {
                if (previousFocus && previousFocus.isConnected) {
                    previousFocus.focus({ preventScroll: true });
                }
            });
        },

        showPhoto(step) {
            if (this.selected === null) {
                return;
            }
            const total = this.photos.length;
            this.selected = (this.selected + step + total) % total;
        },

        photoNumber(index) {
            return String(index + 1).padStart(2, "0");
        },

        lockScroll() {
            if (this.scrollLocked) {
                return;
            }
            this.savedBodyOverflow = document.body.style.overflow;
            this.savedBodyPaddingRight = document.body.style.paddingRight;
            const scrollbarWidth = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
            if (scrollbarWidth > 0) {
                const padding = parseFloat(window.getComputedStyle(document.body).paddingRight) || 0;
                document.body.style.paddingRight = padding + scrollbarWidth + "px";
            }
            document.body.style.overflow = "hidden";
            this.scrollLocked = true;
        },

        unlockScroll() {
            if (!this.scrollLocked) {
                return;
            }
            document.body.style.overflow = this.savedBodyOverflow;
            document.body.style.paddingRight = this.savedBodyPaddingRight;
            this.scrollLocked = false;
        },

        keepFocusInside(event) {
            const viewer = this.$refs.viewer;
            if (this.selected !== null && viewer && !viewer.contains(event.target)) {
                this.$refs.closeButton.focus({ preventScroll: true });
            }
        },

        handleKey(event) {
            if (this.selected === null) {
                return;
            }
            if (event.key === "Escape") {
                event.preventDefault();
                this.closePhoto();
            } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                this.showPhoto(-1);
            } else if (event.key === "ArrowRight") {
                event.preventDefault();
                this.showPhoto(1);
            } else if (event.key === "Tab" && this.$refs.viewer) {
                const viewer = this.$refs.viewer;
                const controls = viewer.querySelectorAll("button:not([disabled])");
                const first = controls[0];
                const last = controls[controls.length - 1];
                if (!first) {
                    event.preventDefault();
                    viewer.focus();
                } else if (event.shiftKey && (document.activeElement === first || !viewer.contains(document.activeElement))) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && (document.activeElement === last || !viewer.contains(document.activeElement))) {
                    event.preventDefault();
                    first.focus();
                }
            }
        }
    },

    template: `
        <div>
            <div class="gallery-grid">
                <button type="button" class="photo gallery-tile effect-card"
                        v-for="(photo, index) in photos" :key="photo.src"
                        :aria-label="'Open photo ' + (index + 1) + ' of ' + photos.length + ': ' + photo.caption"
                        @click="openPhoto(index, $event)">
                    <img :src="photo.src" :alt="photo.caption" loading="lazy">
                    <span class="photo-caption">
                        <span class="photo-number">{{ photoNumber(index) }}</span>
                        <span class="photo-label">{{ photo.caption }}</span>
                    </span>
                    <span class="photo-open" aria-hidden="true"><i class="bi bi-arrow-up-right"></i></span>
                </button>
            </div>

            <teleport to="body">
                <div v-if="currentPhoto" ref="viewer" class="viewer" role="dialog" aria-modal="true"
                     aria-label="Photo viewer" aria-describedby="viewer-caption" tabindex="-1"
                     @click.self="closePhoto">
                    <div class="viewer-box">
                        <div class="viewer-top">
                            <span class="viewer-count">Photo {{ selected + 1 }} of {{ photos.length }}</span>
                            <button ref="closeButton" type="button" class="viewer-close" aria-label="Close photo viewer"
                                    @click="closePhoto"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
                        </div>
                        <img class="viewer-img" :src="currentPhoto.src" :alt="currentPhoto.caption">
                        <p id="viewer-caption" class="viewer-caption" aria-live="polite">{{ currentPhoto.caption }}</p>
                        <div class="viewer-buttons">
                            <button type="button" class="btn btn-outline-brand" @click="showPhoto(-1)">Previous</button>
                            <button type="button" class="btn btn-outline-brand" @click="closePhoto">Close</button>
                            <button type="button" class="btn btn-brand" @click="showPhoto(1)">Next</button>
                        </div>
                    </div>
                </div>
            </teleport>
        </div>
    `
};

const GuestbookForm = {
    data() {
        return {
            name: "",
            message: "",
            rating: 5,
            entries: [],
            feedback: "",
            pendingRemove: null,
            ratingLabels: ["Needs work", "Could be better", "It's okay", "Liked it", "Loved it!"]
        };
    },

    computed: {
        ratingLabel() {
            return this.ratingLabels[this.rating - 1];
        },
        remainingCharacters() {
            return 300 - this.message.length;
        }
    },

    mounted() {
        this.loadEntries();
    },

    methods: {
        loadEntries() {
            try {
                const saved = JSON.parse(localStorage.getItem("ethan-guestbook") || "[]");
                if (!Array.isArray(saved)) {
                    return;
                }
                this.entries = saved.filter(entry => entry && typeof entry === "object")
                    .map((entry, index) => ({
                        id: typeof entry.id === "string" ? entry.id : "old-message-" + index,
                        name: String(entry.name || "").trim().slice(0, 40),
                        rating: Math.max(1, Math.min(5, Math.round(Number(entry.rating) || 5))),
                        message: String(entry.message || "").trim().slice(0, 300),
                        createdAt: String(entry.createdAt || entry.date || "")
                    }))
                    .filter(entry => entry.name && entry.message)
                    .slice(0, 80);
            } catch (error) {
                this.entries = [];
                this.feedback = "Saved messages could not be loaded in this browser.";
            }
        },
        saveEntries(nextEntries) {
            try {
                localStorage.setItem("ethan-guestbook", JSON.stringify(nextEntries));
                return true;
            } catch (error) {
                this.feedback = "Saving is unavailable. Please check your browser's storage settings.";
                return false;
            }
        },
        addEntry() {
            const name = this.name.trim();
            const message = this.message.trim();
            if (name.length < 2 || message.length < 2) {
                this.feedback = "Please enter a name and message of at least 2 characters.";
                return;
            }
            const entry = {
                id: "message-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10),
                name: name.slice(0, 40),
                rating: this.rating,
                message: message.slice(0, 300),
                createdAt: new Date().toISOString()
            };
            const updated = [entry, ...this.entries].slice(0, 80);
            if (!this.saveEntries(updated)) {
                return;
            }
            this.entries = updated;
            this.name = "";
            this.message = "";
            this.rating = 5;
            this.pendingRemove = null;
            this.feedback = "Thanks for leaving a message! It was saved in this browser.";
        },
        removeEntry(id) {
            if (this.pendingRemove !== id) {
                this.pendingRemove = id;
                return;
            }
            const updated = this.entries.filter(entry => entry.id !== id);
            if (this.saveEntries(updated)) {
                this.entries = updated;
                this.pendingRemove = null;
                this.feedback = "Message removed from this browser.";
            }
        },
        dateLabel(value) {
            if (!value) {
                return "Date unavailable";
            }
            const date = new Date(value);
            if (Number.isNaN(date.getTime())) {
                return value.slice(0, 24);
            }
            return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
        }
    },

    template: `
        <div class="guestbook-layout">
            <section class="guestbook-form-card" aria-labelledby="guestbook-form-title">
                <h3 id="guestbook-form-title">Leave a message</h3>
                <p class="guestbook-panel-description">I'd love to hear from you!</p>
                <form class="guestbook-form" @submit.prevent="addEntry">
                    <div class="guestbook-field">
                        <label for="guestbook-name">Your name</label>
                        <input id="guestbook-name" class="guestbook-input" type="text" v-model="name"
                               maxlength="40" minlength="2" autocomplete="name" placeholder="Enter your name" required>
                    </div>
                    <div class="guestbook-field">
                        <label for="guestbook-message">Your message</label>
                        <textarea id="guestbook-message" class="guestbook-input guestbook-textarea" v-model="message"
                                  rows="4" maxlength="300" minlength="2" placeholder="Write something here..." required></textarea>
                        <span class="guestbook-character-count">{{ remainingCharacters }} characters remaining</span>
                    </div>
                    <div class="guestbook-field">
                        <span class="guestbook-field-label" id="guestbook-rating-label">Rate my website</span>
                        <div class="guestbook-rating" role="group" aria-labelledby="guestbook-rating-label">
                            <button v-for="score in 5" :key="score" type="button" class="guestbook-star"
                                    :class="{ 'is-filled': score <= rating }" :aria-pressed="rating === score"
                                    :aria-label="'Rate ' + score + ' out of 5 stars'" @click="rating = score">
                                <i class="bi bi-star-fill" aria-hidden="true"></i>
                            </button>
                            <span class="guestbook-rating-text">{{ ratingLabel }}</span>
                        </div>
                    </div>
                    <button type="submit" class="guestbook-submit">Post message <i class="bi bi-arrow-right" aria-hidden="true"></i></button>
                    <p v-if="feedback" class="guestbook-feedback" role="status">{{ feedback }}</p>
                    <p class="guestbook-privacy"><i class="bi bi-info-circle" aria-hidden="true"></i>
                        Messages are saved on this device only, not publicly shared with other visitors.
                    </p>
                </form>
            </section>
            <section class="guestbook-wall-card" aria-labelledby="guestbook-wall-title">
                <div class="guestbook-wall-heading">
                    <h3 id="guestbook-wall-title">Messages</h3>
                    <span class="guestbook-count">{{ entries.length }}</span>
                </div>
                <div v-if="entries.length === 0" class="guestbook-empty">
                    <i class="bi bi-chat-left-text" aria-hidden="true"></i>
                    <p>No messages yet. Be the first to leave one!</p>
                </div>
                <div v-else class="guestbook-messages" aria-live="polite">
                    <article class="guestbook-note" v-for="entry in entries" :key="entry.id">
                        <div class="guestbook-note-top">
                            <strong>{{ entry.name }}</strong>
                            <time>{{ dateLabel(entry.createdAt) }}</time>
                        </div>
                        <p class="guestbook-note-message">{{ entry.message }}</p>
                        <div class="guestbook-note-footer">
                            <span class="guestbook-note-stars" :aria-label="entry.rating + ' out of 5 stars'">
                                <i v-for="star in entry.rating" :key="star" class="bi bi-star-fill" aria-hidden="true"></i>
                            </span>
                            <div class="guestbook-note-actions">
                                <button type="button" class="guestbook-remove" @click="removeEntry(entry.id)">
                                    {{ pendingRemove === entry.id ? 'Confirm delete' : 'Delete' }}
                                </button>
                                <button type="button" class="guestbook-cancel" v-if="pendingRemove === entry.id"
                                        @click="pendingRemove = null">Cancel</button>
                            </div>
                        </div>
                    </article>
                </div>
            </section>
        </div>
    `
};

const navLinks = document.querySelectorAll("#main-nav a[href^='#']");
const progressBar = document.getElementById("progress-bar");
const typedText = document.getElementById("typed-text");
const words = ["Computer Science student", "coder", "gamer", "future cybersecurity pro"];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const initializedCards = new WeakSet();
const cardResets = new Set();
const initializedReveals = new WeakSet();
const pendingReveals = new Map();
let cardEventsBound = false;
let revealObserver = null;

let wordNumber = 0;
let isDeleting = false;

function updateActiveLink() {
    if (!navLinks.length) {
        return;
    }
    const header = document.querySelector(".site-header");
    if (!header) {
        return;
    }
    const lineY = header.offsetHeight + 60;
    let currentId = navLinks[0].hash.slice(1);

    navLinks.forEach(link => {
        const section = document.getElementById(link.hash.slice(1));
        if (section && section.getBoundingClientRect().top <= lineY) {
            currentId = section.id;
        }
    });

    const reachedBottom = window.scrollY > 0 &&
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 5;

    if (reachedBottom) {
        currentId = navLinks[navLinks.length - 1].hash.slice(1);
    }

    navLinks.forEach(link => {
        const isActive = link.hash === "#" + currentId;
        link.classList.toggle("active", isActive);

        if (isActive) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

function updateProgressBar() {
    if (!progressBar) {
        return;
    }
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    let percent = 0;

    if (maxScroll > 0) {
        percent = Math.min(100, (window.scrollY / maxScroll) * 100);
    }

    progressBar.style.width = percent + "%";
}

function typeNextLetter() {
    const word = words[wordNumber];

    if (isDeleting === false) {
        typedText.textContent = word.slice(0, typedText.textContent.length + 1);

        if (typedText.textContent === word) {
            isDeleting = true;
            setTimeout(typeNextLetter, 1600);
            return;
        }
    } else {
        typedText.textContent = word.slice(0, typedText.textContent.length - 1);

        if (typedText.textContent === "") {
            isDeleting = false;
            wordNumber = (wordNumber + 1) % words.length;
        }
    }

    const speed = isDeleting ? 40 : 80;
    setTimeout(typeNextLetter, speed);
}

function finishReveal(item) {
    clearTimeout(pendingReveals.get(item));
    pendingReveals.delete(item);
    if (revealObserver) {
        revealObserver.unobserve(item);
    }
    item.classList.remove("reveal", "in");
    item.style.transitionDelay = "";
}

function setupScrollReveal() {
    if (motionPreference.matches || typeof window.IntersectionObserver !== "function") {
        return;
    }

    const selector = ".section-heading, .about-card, .education-grid > div, .skill-card, " +
        ".hobby-card, .track-card, .gallery-tile, .contact-card, .credits-card";

    if (!revealObserver) {
        revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                const item = entry.target;
                if (!pendingReveals.has(item)) {
                    return;
                }
                if (motionPreference.matches) {
                    finishReveal(item);
                } else if (entry.isIntersecting) {
                    revealObserver.unobserve(item);
                    item.classList.add("in");
                    pendingReveals.set(item, setTimeout(() => finishReveal(item), 1100));
                }
            });
        }, { threshold: 0.12 });
    }

    document.querySelectorAll(selector).forEach(item => {
        if (initializedReveals.has(item) || item.parentElement.closest(selector)) {
            return;
        }
        initializedReveals.add(item);
        const position = Array.from(item.parentElement.children).indexOf(item);
        item.style.transitionDelay = Math.min(position, 4) * 80 + "ms";
        item.classList.add("reveal");
        pendingReveals.set(item, 0);
        revealObserver.observe(item);
    });
}

function setupCardEffects() {
    document.querySelectorAll(".effect-card").forEach(card => {
        if (initializedCards.has(card)) {
            return;
        }
        initializedCards.add(card);
        const canTilt = !card.classList.contains("track-card");
        let frame = 0;
        let bounds = null;
        let pointerX = 0;
        let pointerY = 0;

        function reset() {
            if (!bounds && !frame) {
                return;
            }
            cancelAnimationFrame(frame);
            frame = 0;
            bounds = null;
            card.classList.remove("is-pointed");
            ["--spot-x", "--spot-y", "--tilt-x", "--tilt-y"].forEach(property => {
                card.style.removeProperty(property);
            });
        }

        function updatePointer(event) {
            if (event.target.closest(".effect-card") !== card) {
                reset();
                return;
            }
            if (!finePointer.matches || motionPreference.matches || event.pointerType === "touch" ||
                card.closest(".reveal")) {
                return;
            }
            bounds = bounds || card.getBoundingClientRect();
            pointerX = event.clientX;
            pointerY = event.clientY;
            card.classList.add("is-pointed");

            if (frame || !bounds.width || !bounds.height) {
                return;
            }

            frame = requestAnimationFrame(() => {
                frame = 0;
                if (!finePointer.matches || motionPreference.matches || !bounds) {
                    reset();
                    return;
                }
                const x = Math.max(0, Math.min(1, (pointerX - bounds.left) / bounds.width));
                const y = Math.max(0, Math.min(1, (pointerY - bounds.top) / bounds.height));
                card.style.setProperty("--spot-x", (x * 100).toFixed(2) + "%");
                card.style.setProperty("--spot-y", (y * 100).toFixed(2) + "%");
                card.style.setProperty("--tilt-x", canTilt ? ((0.5 - y) * 6).toFixed(2) + "deg" : "0deg");
                card.style.setProperty("--tilt-y", canTilt ? ((x - 0.5) * 6).toFixed(2) + "deg" : "0deg");
            });
        }

        card.addEventListener("pointerenter", updatePointer);
        card.addEventListener("pointermove", updatePointer);
        card.addEventListener("pointerleave", reset);
        card.addEventListener("pointercancel", reset);
        cardResets.add(reset);
    });

    if (cardEventsBound) {
        return;
    }
    cardEventsBound = true;
    const resetCards = () => cardResets.forEach(reset => reset());
    finePointer.addEventListener("change", resetCards);
    motionPreference.addEventListener("change", resetCards);
    window.addEventListener("resize", resetCards);
    window.addEventListener("scroll", resetCards, { passive: true });
    window.addEventListener("blur", resetCards);
}

function setupMenuClose() {
    const menu = document.getElementById("menu");
    if (!menu) {
        return;
    }

    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            if (menu.classList.contains("show") && window.bootstrap && window.bootstrap.Collapse) {
                window.bootstrap.Collapse.getOrCreateInstance(menu).hide();
            }
        });
    });
}

function updatePage() {
    updateActiveLink();
    updateProgressBar();
    const header = document.querySelector(".site-header");
    if (header) {
        header.classList.toggle("is-scrolled", window.scrollY > 12);
    }
}

if (window.Vue && document.getElementById("gallery-app")) {
    window.Vue.createApp(PhotoGallery).mount("#gallery-app");
}

if (window.Vue && document.getElementById("guestbook-app")) {
    window.Vue.createApp(GuestbookForm).mount("#guestbook-app");
}


if (navLinks.length || progressBar) {
    window.addEventListener("scroll", updatePage, { passive: true });
    window.addEventListener("resize", updatePage);
    window.addEventListener("load", updatePage);
    updatePage();
}

motionPreference.addEventListener("change", () => {
    if (motionPreference.matches) {
        pendingReveals.forEach((timer, item) => finishReveal(item));
        if (revealObserver) {
            revealObserver.disconnect();
            revealObserver = null;
        }
    }
});

setupMenuClose();
setupCardEffects();
setupScrollReveal();

if (typedText) {
    if (reduceMotion) {
        typedText.textContent = words[0];
    } else {
        typeNextLetter();
    }
}
