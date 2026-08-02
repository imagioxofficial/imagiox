// =========================================
// IMAGIOX WORKSPACE 5.0
// PART 1
// =========================================

console.log("Workspace Loaded");

// ============================
// ELEMENTS
// ============================

const uploadInput = document.getElementById("uploadImage");
const beforeImage = document.getElementById("beforeImage");
const afterImage = document.getElementById("afterImage");

const slider = document.getElementById("compareSlider");
const compareAfter = document.getElementById("compareAfter");

const tabs = document.querySelectorAll(".tab");

const removeBgBtn = document.getElementById("removeBgBtn");
const downloadBtn = document.getElementById("downloadBtn");
const clearBtn = document.getElementById("clearBtn");

const previewStatus = document.getElementById("previewStatus");
const aiStatus = document.getElementById("aiStatus");

// ============================
// VARIABLES
// ============================

let uploadedFile = null;

// ============================
// INITIAL STATE
// ============================

removeBgBtn.disabled = true;
downloadBtn.style.display = "none";

// ============================
// BEFORE / AFTER SLIDER
// ============================

slider.addEventListener("input", () => {

    compareAfter.style.width = slider.value + "%";

});

// ============================
// SAMPLE GALLERY
// ============================

tabs.forEach(tab => {

    tab.addEventListener("click", () => {

        tabs.forEach(btn => btn.classList.remove("active"));

        tab.classList.add("active");

        beforeImage.src = tab.dataset.before;

        afterImage.src = tab.dataset.after;

        previewStatus.textContent = "Sample Loaded";

        aiStatus.textContent = "Ready";

        aiStatus.style.color = "#16a34a";

        uploadedFile = null;

        removeBgBtn.disabled = true;

        downloadBtn.style.display = "none";

    });

});
// ============================
// UPLOAD IMAGE
// ============================

uploadInput.addEventListener("change", function () {

    uploadedFile = this.files[0];

    // No file selected
    if (!uploadedFile) return;

    // Allowed image types
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    // Check file type
    if (!allowedTypes.includes(uploadedFile.type)) {

        alert("❌ Only JPG, PNG and WEBP images are allowed.");

        uploadInput.value = "";
        uploadedFile = null;

        previewStatus.textContent = "Invalid file selected";
        aiStatus.textContent = "Ready";
        aiStatus.style.color = "#16a34a";

        return;
    }

    // Maximum file size (10 MB)
    const maxSize = 10 * 1024 * 1024;

    if (uploadedFile.size > maxSize) {

        alert("❌ Maximum file size is 10 MB.");

        uploadInput.value = "";
        uploadedFile = null;

        previewStatus.textContent = "File is too large";
        aiStatus.textContent = "Ready";
        aiStatus.style.color = "#16a34a";

        return;
    }

    // Create Preview URL
    const imageURL = URL.createObjectURL(uploadedFile);

    // Show uploaded image
    beforeImage.src = imageURL;
    afterImage.src = imageURL;

    // Reset slider
    slider.value = 50;
    compareAfter.style.width = "50%";

    // Status
    previewStatus.textContent = uploadedFile.name;

    aiStatus.textContent = "Image Uploaded";
    aiStatus.style.color = "#2563eb";

    // Enable button
    removeBgBtn.disabled = false;

    // Hide download button
    downloadBtn.style.display = "none";

});
// =========================================
// REMOVE BACKGROUND
// =========================================

removeBgBtn.addEventListener("click", async () => {

    if (!uploadedFile) {

        alert("Please upload an image first.");

        return;

    }

    aiStatus.textContent = "Removing Background...";
    aiStatus.style.color = "#f59e0b";

    removeBgBtn.disabled = true;

    const formData = new FormData();

    formData.append("file", uploadedFile);

    try {

        const response = await fetch("http://127.0.0.1:8000/remove", {

            method: "POST",

            body: formData

        });

        if (!response.ok) {

            throw new Error("Server Error");

        }

        const blob = await response.blob();

        const imageURL = URL.createObjectURL(blob);
console.log("Blob:", blob);
console.log("Image URL:", imageURL);
console.log("afterImage:", afterImage);
console.log("downloadBtn:", downloadBtn);
        // Show result in AFTER panel
        afterImage.src = imageURL;

        // Download Button
        downloadBtn.href = imageURL;
        downloadBtn.style.display = "inline-block";

        aiStatus.textContent = "Background Removed ✔";
        aiStatus.style.color = "#16a34a";

        previewStatus.textContent = "Done";

    }

    catch (error) {

console.error("Error:", error);
alert(error.message);
        aiStatus.textContent = "Failed";
        aiStatus.style.color = "#dc2626";

        alert("Background removal failed.");

    }

    removeBgBtn.disabled = false;

});

// =========================================
// CLEAR BUTTON
// =========================================

clearBtn.addEventListener("click", function () {

    uploadedFile = null;

    uploadInput.value = "";

    // Default Sample Images
    beforeImage.src = "images/shoes-before.png";
    afterImage.src = "images/shoes-after.jpg";

    // Reset Slider
    slider.value = 50;
    compareAfter.style.width = "50%";

    // Status
    previewStatus.textContent = "No image selected";

    aiStatus.textContent = "Ready";
    aiStatus.style.color = "#16a34a";

    // Buttons
    removeBgBtn.disabled = true;
    downloadBtn.style.display = "none";

});
