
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
/* ===================================
   Mouse Follow Glow
=================================== */

const hero = document.querySelector(".hero");
const mouseGlow = document.querySelector(".mouse-glow");

if (hero && mouseGlow && window.innerWidth > 768) {

    let currentX = 0;
    let currentY = 0;

    let targetX = 0;
    let targetY = 0;

    hero.addEventListener("mousemove", (e) => {

        const rect = hero.getBoundingClientRect();

        targetX = e.clientX - rect.left;
        targetY = e.clientY - rect.top;

        mouseGlow.style.opacity = "1";

    });

    hero.addEventListener("mouseleave", () => {

        mouseGlow.style.opacity = "0";

    });

    function animateGlow(){

        currentX += (targetX - currentX) * 0.08;
        currentY += (targetY - currentY) * 0.08;

        mouseGlow.style.left = currentX + "px";
        mouseGlow.style.top = currentY + "px";

        requestAnimationFrame(animateGlow);

    }

    animateGlow();

}
