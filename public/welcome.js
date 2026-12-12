basEditorial.initializeLanguage();

const animation = document.getElementById("welcome-animation");
const motionButton = document.querySelector(".welcome-motion");
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const conferenceNotice = document.getElementById("welcome-conference");
const characterCue = { start: 10.5, end: 16.5 };

function syncMotionLabel() {
    if (animation.paused) {
        basEditorial.localized(motionButton, "Play animation", "شغّلوا الحركة", "Lancer l’animation");
    } else {
        basEditorial.localized(motionButton, "Pause animation", "أوقفوا الحركة", "Mettre l’animation en pause");
    }
}

function syncConferenceNotice() {
    const { currentTime, paused, error } = animation;
    const characterVisible = currentTime >= characterCue.start && currentTime < characterCue.end;
    conferenceNotice.hidden = !characterVisible && !paused && !error && !motionPreference.matches
        && document.activeElement !== conferenceNotice;
}

function playAnimation() {
    animation.play().catch(() => {
        syncMotionLabel();
        syncConferenceNotice();
    });
    syncConferenceNotice();
}

animation.addEventListener("play", syncMotionLabel);
animation.addEventListener("pause", syncMotionLabel);
for (const event of ["play", "pause", "timeupdate", "seeked", "error"]) {
    animation.addEventListener(event, syncConferenceNotice);
}
animation.querySelector("source").addEventListener("error", () => { conferenceNotice.hidden = false; });
motionButton.addEventListener("click", () => {
    if (animation.paused) {
        playAnimation();
    } else {
        animation.pause();
    }
});
motionPreference.addEventListener("change", event => {
    if (event.matches) animation.pause();
});
motionButton.hidden = false;
if (!motionPreference.matches) playAnimation();
