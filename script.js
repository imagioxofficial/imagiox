// =====================================
// IMAGIOX HERO
// =====================================
let animationRunning = true;
console.log("Imagiox Loaded");


// Hero Images
const heroImages = [

    {
        src: "images/before.jpg",
        label: "Before"
    },

    {
        src: "images/after.png",
        label: "After"
    }

];

let heroIndex = 0;

// Change Preview Image

function changeHeroImage() {

    heroImage.style.opacity = "0";

    setTimeout(() => {

        heroIndex++;

        if (heroIndex >= heroImages.length) {

            heroIndex = 0;

        }

        heroImage.src = heroImages[heroIndex].src;

        imageLabel.textContent = heroImages[heroIndex].label;

        heroImage.style.opacity = "1";

    }, 250);

}

// Auto Animation

setInterval(()=>{

    if(animationRunning){

        changeHeroImage();

    }

},3000);

// Manual Click

heroImage.addEventListener("click",changeHeroImage);
// =========================================
// FAQ ACCORDION
// =========================================

const faqQuestions = document.querySelectorAll(".faq-question");

faqQuestions.forEach(question => {

    question.addEventListener("click", () => {

        const currentItem = question.parentElement;

        // Close all other FAQs
        document.querySelectorAll(".faq-item").forEach(item => {

            if (item !== currentItem) {

                item.classList.remove("active");

            }

        });

        // Toggle current FAQ
        currentItem.classList.toggle("active");

    });

});
lucide.createIcons();