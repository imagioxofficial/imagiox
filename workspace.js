/* =========================================================
   IMAGIOX WORKSPACE — FINAL STABLE VERSION
   COMPRESS / RESIZE / CROP / CONVERT
   JPG + PNG + WEBP
   ========================================================= */

"use strict";

/* =========================================================
   ELEMENTS
   ========================================================= */

const workspaceFile = document.getElementById("workspaceFile");
const workspaceComparison = document.getElementById("workspaceComparison");

const comparisonOriginal = document.getElementById("comparisonOriginal");
const comparisonProcessed = document.getElementById("comparisonProcessed");
const comparisonAfter = document.getElementById("comparisonAfter");
const comparisonLine = document.getElementById("comparisonLine");

const workspaceUpload = document.getElementById("workspaceUpload");
const workspaceBrowse = document.getElementById("workspaceBrowse");

const workspacePreview = document.getElementById("workspacePreview");
const workspaceImage = document.getElementById("workspaceImage");
const workspaceFileName = document.getElementById("workspaceFileName");

const workspaceReset = document.getElementById("workspaceReset");
const workspaceProcess = document.getElementById("workspaceProcess");
const processText = document.getElementById("processText");

const qualitySlider = document.getElementById("qualitySlider");
const qualityValue = document.getElementById("qualityValue");
const qualityHint = document.getElementById("qualityHint");

const resizeWidth = document.getElementById("resizeWidth");
const resizeHeight = document.getElementById("resizeHeight");

const cropWidth = document.getElementById("cropWidth");
const cropHeight = document.getElementById("cropHeight");

const keepRatio = document.getElementById("keepRatio");

const workspaceResult = document.getElementById("workspaceResult");
const originalSize = document.getElementById("originalSize");
const processedSize = document.getElementById("processedSize");
const savedPercent = document.getElementById("savedPercent");

const workspaceDownload = document.getElementById("workspaceDownload");

/* =========================================================
   VARIABLES
   ========================================================= */

let originalImage = null;
let originalFile = null;

let originalWidth = 0;
let originalHeight = 0;

let currentTool = "compress";
let selectedFormat = "image/jpeg";

let comparisonDragging = false;
let currentObjectURL = null;

/* =========================================================
   BASIC HELPERS
   ========================================================= */

function createCanvas(width, height) {

    const canvas = document.createElement("canvas");

    canvas.width = Math.max(1, Math.round(width));
    canvas.height = Math.max(1, Math.round(height));

    return canvas;
}


function canvasToBlob(canvas, type, quality) {

    return new Promise(function(resolve, reject) {

        try {

            canvas.toBlob(
                function(blob) {

                    if (blob && blob.size > 0) {

                        resolve(blob);

                    } else {

                        reject(
                            new Error(
                                "Browser could not create image output."
                            )
                        );

                    }

                },
                type,
                quality
            );

        } catch(error) {

            reject(error);

        }

    });

}


function getQuality() {

    const q =
        qualitySlider
            ? parseInt(qualitySlider.value, 10)
            : 80;

    return Math.max(
        1,
        Math.min(
            100,
            q || 80
        )
    );

}


function getFileName(originalName, extension) {

    const dot =
        originalName.lastIndexOf(".");

    const base =
        dot > 0
            ? originalName.substring(0, dot)
            : originalName;

    return (
        base +
        "-imagiox." +
        extension
    );

}


function extensionFromMime(mime) {

    if (mime === "image/png") {
        return "png";
    }

    if (mime === "image/webp") {
        return "webp";
    }

    return "jpg";

}


function getSafeFormat(mime) {

    if (mime === "image/png") {
        return "image/png";
    }

    if (mime === "image/webp") {
        return "image/webp";
    }

    return "image/jpeg";

}


function formatFileSize(bytes) {

    if (bytes < 1024) {

        return bytes + " B";

    }

    if (bytes < 1024 * 1024) {

        return (
            (bytes / 1024).toFixed(1) +
            " KB"
        );

    }

    return (
        (bytes / (1024 * 1024)).toFixed(2) +
        " MB"
    );

}


function releaseCurrentURL() {

    if (currentObjectURL) {

        URL.revokeObjectURL(
            currentObjectURL
        );

        currentObjectURL = null;

    }

}


/* =========================================================
   QUALITY SLIDER
   ========================================================= */

if (qualitySlider) {

    qualitySlider.addEventListener(
        "input",
        function() {

            const quality =
                getQuality();

            if (qualityValue) {

                qualityValue.textContent =
                    quality + "%";

            }

            if (!qualityHint) {
                return;
            }

            if (quality >= 90) {

                qualityHint.textContent =
                    "Maximum quality • Larger file";

            }

            else if (quality >= 75) {

                qualityHint.textContent =
                    "High quality • Good balance";

            }

            else if (quality >= 50) {

                qualityHint.textContent =
                    "Balanced quality • Smaller file";

            }

            else if (quality >= 30) {

                qualityHint.textContent =
                    "Strong compression • Smaller file";

            }

            else {

                qualityHint.textContent =
                    "Maximum compression • Lower quality";

            }

        }
    );

}


/* =========================================================
   FILE BROWSE
   ========================================================= */

if (
    workspaceBrowse &&
    workspaceFile
) {

    workspaceBrowse.addEventListener(
        "click",
        function(event) {

            event.preventDefault();
            event.stopPropagation();

            workspaceFile.click();

        }
    );

}


if (
    workspaceUpload &&
    workspaceFile
) {

    workspaceUpload.addEventListener(
        "click",
        function(event) {

            if (
                workspaceBrowse &&
                event.target === workspaceBrowse
            ) {

                return;

            }

            workspaceFile.click();

        }
    );

}


/* =========================================================
   FILE SELECTED
   ========================================================= */

if (workspaceFile) {

    workspaceFile.addEventListener(
        "change",
        function() {

            const file =
                this.files &&
                this.files[0];

            if (file) {

                loadWorkspaceImage(file);

            }

        }
    );

}


/* =========================================================
   LOAD IMAGE
   ========================================================= */

function loadWorkspaceImage(file) {

    if (
        !file.type ||
        !file.type.startsWith("image/")
    ) {

        alert(
            "Please select a valid JPG, PNG or WEBP image."
        );

        return;

    }


    if (
        file.size >
        20 * 1024 * 1024
    ) {

        alert(
            "Please choose an image smaller than 20MB."
        );

        return;

    }


    originalFile = file;


    const reader =
        new FileReader();


    reader.onload =
        function(event) {

            const img =
                new Image();


            img.onload =
                function() {

                    originalImage =
                        img;

                    originalWidth =
                        img.naturalWidth;

                    originalHeight =
                        img.naturalHeight;


                    if (workspaceImage) {

                        workspaceImage.src =
                            event.target.result;

                    }


                    if (comparisonOriginal) {

                        comparisonOriginal.src =
                            event.target.result;

                    }


                    if (workspaceFileName) {

                        workspaceFileName.textContent =
                            file.name;

                    }


                    if (resizeWidth) {

                        resizeWidth.value =
                            originalWidth;

                    }


                    if (resizeHeight) {

                        resizeHeight.value =
                            originalHeight;

                    }


                    if (cropWidth) {

                        cropWidth.value =
                            originalWidth;

                    }


                    if (cropHeight) {

                        cropHeight.value =
                            originalHeight;

                    }


                    selectedFormat =
                        getSafeFormat(
                            file.type
                        );


                    if (workspaceResult) {

                        workspaceResult.hidden =
                            true;

                    }


                    if (workspaceComparison) {

                        workspaceComparison.hidden =
                            true;

                    }


                    if (workspaceUpload) {

                        workspaceUpload.hidden =
                            true;

                    }


                    if (workspacePreview) {

                        workspacePreview.hidden =
                            false;

                    }


                    releaseCurrentURL();

                    resetComparisonSlider();

                };


            img.onerror =
                function() {

                    alert(
                        "Unable to load this image."
                    );

                };


            img.src =
                event.target.result;

        };


    reader.onerror =
        function() {

            alert(
                "Unable to read this image."
            );

        };


    reader.readAsDataURL(file);

}


/* =========================================================
   DRAG & DROP
   ========================================================= */

if (workspaceUpload) {

    workspaceUpload.addEventListener(
        "dragover",
        function(event) {

            event.preventDefault();

            workspaceUpload.classList.add(
                "dragover"
            );

        }
    );


    workspaceUpload.addEventListener(
        "dragleave",
        function() {

            workspaceUpload.classList.remove(
                "dragover"
            );

        }
    );


    workspaceUpload.addEventListener(
        "drop",
        function(event) {

            event.preventDefault();

            workspaceUpload.classList.remove(
                "dragover"
            );


            const file =
                event.dataTransfer.files &&
                event.dataTransfer.files[0];


            if (file) {

                loadWorkspaceImage(file);

            }

        }
    );

}


/* =========================================================
   TOOL SWITCHING
   ========================================================= */

document
    .querySelectorAll(".workspace-tool")
    .forEach(
        function(button) {

            button.addEventListener(
                "click",
                function() {

                    currentTool =
                        button.dataset.tool ||
                        "compress";


                    document
                        .querySelectorAll(
                            ".workspace-tool"
                        )
                        .forEach(
                            function(item) {

                                item.classList.remove(
                                    "active"
                                );

                            }
                        );


                    button.classList.add(
                        "active"
                    );


                    document
                        .querySelectorAll(
                            ".tool-options-panel"
                        )
                        .forEach(
                            function(panel) {

                                panel.classList.remove(
                                    "active"
                                );

                            }
                        );


                    const panel =
                        document.querySelector(
                            '[data-panel="' +
                            currentTool +
                            '"]'
                        );


                    if (panel) {

                        panel.classList.add(
                            "active"
                        );

                    }


                    const names = {

                        compress:
                            "Compress Image",

                        resize:
                            "Resize Image",

                        crop:
                            "Crop Image",

                        convert:
                            "Convert Image"

                    };


                    if (processText) {

                        processText.textContent =
                            names[currentTool] ||
                            "Process Image";

                    }

                }
            );

        }
    );


/* =========================================================
   KEEP RATIO
   ========================================================= */

if (resizeWidth) {

    resizeWidth.addEventListener(
        "input",
        function() {

            if (
                !keepRatio ||
                !keepRatio.checked
            ) {

                return;

            }


            if (
                !originalWidth ||
                !originalHeight
            ) {

                return;

            }


            const width =
                parseInt(
                    resizeWidth.value,
                    10
                );


            if (!width) {

                return;

            }


            const ratio =
                originalHeight /
                originalWidth;


            if (resizeHeight) {

                resizeHeight.value =
                    Math.round(
                        width * ratio
                    );

            }

        }
    );

}


if (resizeHeight) {

    resizeHeight.addEventListener(
        "input",
        function() {

            if (
                !keepRatio ||
                !keepRatio.checked
            ) {

                return;

            }


            if (
                !originalWidth ||
                !originalHeight
            ) {

                return;

            }


            const height =
                parseInt(
                    resizeHeight.value,
                    10
                );


            if (!height) {

                return;

            }


            const ratio =
                originalWidth /
                originalHeight;


            if (resizeWidth) {

                resizeWidth.value =
                    Math.round(
                        height * ratio
                    );

            }

        }
    );

}


/* =========================================================
   FORMAT BUTTONS
   ========================================================= */

document
    .querySelectorAll(".format-option")
    .forEach(
        function(button) {

            button.addEventListener(
                "click",
                function() {

                    document
                        .querySelectorAll(
                            ".format-option"
                        )
                        .forEach(
                            function(item) {

                                item.classList.remove(
                                    "active"
                                );

                            }
                        );


                    button.classList.add(
                        "active"
                    );


                    selectedFormat =
                        button.dataset.format ||
                        "image/jpeg";

                }
            );

        }
    );


/* =========================================================
   PROCESS BUTTON
   ========================================================= */

if (workspaceProcess) {

    workspaceProcess.addEventListener(
        "click",
        processImage
    );

}


/* =========================================================
   MAIN PROCESS
   ========================================================= */

async function processImage() {

    if (
        !originalFile ||
        !originalImage
    ) {

        alert(
            "Please upload an image first."
        );

        return;

    }


    try {

        if (
            currentTool ===
            "compress"
        ) {

            await compressImage();

        }

        else if (
            currentTool ===
            "resize"
        ) {

            await resizeImage();

        }

        else if (
            currentTool ===
            "crop"
        ) {

            await cropImage();

        }

        else if (
            currentTool ===
            "convert"
        ) {

            await convertImage();

        }

    }

    catch(error) {

        console.error(
            "Imagiox processing error:",
            error
        );

        alert(
            "Unable to process this image. Please try again."
        );

    }

}


/* =========================================================
   COMPRESS IMAGE
   ========================================================= */

async function compressImage() {

    const quality =
        getQuality();


    async function compressPNG(quality) {

    if (!originalFile || !originalImage) {
        throw new Error("No image selected.");
    }

    if (typeof UPNG === "undefined") {
        throw new Error("UPNG library not loaded.");
    }

    if (typeof pako === "undefined") {
        throw new Error("Pako library not loaded.");
    }

    const canvas = document.createElement("canvas");

    canvas.width = originalWidth;
    canvas.height = originalHeight;

    const ctx = canvas.getContext("2d", {
        alpha: true,
        willReadFrequently: true
    });

    if (!ctx) {
        throw new Error("Canvas unavailable.");
    }

    ctx.clearRect(
        0,
        0,
        originalWidth,
        originalHeight
    );

    ctx.drawImage(
        originalImage,
        0,
        0,
        originalWidth,
        originalHeight
    );

    const imageData = ctx.getImageData(
        0,
        0,
        originalWidth,
        originalHeight
    );

    const pixels = new Uint8Array(
        imageData.data
    );

    /*
     * Quality -> PNG colors
     *
     * 100 = best quality
     * lower quality = smaller PNG
     */

    let colors;

    if (quality >= 95) {
        colors = 0;
    }
    else if (quality >= 90) {
        colors = 256;
    }
    else if (quality >= 80) {
        colors = 192;
    }
    else if (quality >= 70) {
        colors = 128;
    }
    else if (quality >= 60) {
        colors = 96;
    }
    else if (quality >= 50) {
        colors = 64;
    }
    else if (quality >= 40) {
        colors = 48;
    }
    else {
        colors = 32;
    }

    let encoded;

    try {

        encoded = UPNG.encode(
            [pixels.buffer],
            originalWidth,
            originalHeight,
            colors
        );

    }
    catch (error) {

        console.error(
            "UPNG encode error:",
            error
        );

        throw new Error(
            "PNG encoder failed."
        );
    }

    if (!encoded) {
        throw new Error(
            "PNG encoder returned empty file."
        );
    }

    const blob = new Blob(
        [encoded],
        {
            type: "image/png"
        }
    );

    if (!blob.size) {
        throw new Error(
            "PNG output is empty."
        );
    }

    /*
     * If compression is successful,
     * use the compressed PNG.
     */

    if (blob.size < originalFile.size) {

        showProcessedResult(
            blob,
            getFileName(
                originalFile.name,
                "png"
            )
        );

        return;
    }

    /*
     * Try stronger compression automatically
     * if first result is not smaller.
     */

    const strongerLevels = [
        128,
        96,
        64,
        48,
        32,
        16
    ];

    let smallest = blob;

    for (const level of strongerLevels) {

        try {

            const result =
                UPNG.encode(
                    [pixels.buffer],
                    originalWidth,
                    originalHeight,
                    level
                );

            if (!result) {
                continue;
            }

            const testBlob =
                new Blob(
                    [result],
                    {
                        type: "image/png"
                    }
                );

            if (
                testBlob.size <
                smallest.size
            ) {

                smallest = testBlob;
            }

        }
        catch (error) {

            console.warn(
                "PNG level failed:",
                level,
                error
            );

        }
    }

    /*
     * Use compressed result if it is smaller.
     */

    if (
        smallest.size <
        originalFile.size
    ) {

        showProcessedResult(
            smallest,
            getFileName(
                originalFile.name,
                "png"
            )
        );

    }
    else {

        /*
         * Original is already smaller.
         */

        showOriginalResult();

    }
}

    /* =====================================================
       WEBP
       ===================================================== */

    if (
        originalFile.type ===
        "image/webp"
    ) {

        const canvas =
            createCanvas(
                originalWidth,
                originalHeight
            );


        const ctx =
            canvas.getContext(
                "2d"
            );


        ctx.drawImage(
            originalImage,
            0,
            0,
            originalWidth,
            originalHeight
        );


        const webpBlob =
            await canvasToBlob(
                canvas,
                "image/webp",
                quality / 100
            );


        if (!webpBlob) {

            throw new Error(
                "WEBP compression failed."
            );

        }


        if (
            webpBlob.size >=
            originalFile.size
        ) {

            showOriginalResult();

            return;

        }


        showProcessedResult(
            webpBlob,
            getFileName(
                originalFile.name,
                "webp"
            )
        );


        return;

    }


    /* =====================================================
       JPG
       ===================================================== */

    const canvas =
        createCanvas(
            originalWidth,
            originalHeight
        );


    const ctx =
        canvas.getContext(
            "2d"
        );


    ctx.fillStyle =
        "#ffffff";


    ctx.fillRect(
        0,
        0,
        originalWidth,
        originalHeight
    );


    ctx.drawImage(
        originalImage,
        0,
        0,
        originalWidth,
        originalHeight
    );


    const jpgBlob =
        await canvasToBlob(
            canvas,
            "image/jpeg",
            quality / 100
        );


    if (!jpgBlob) {

        throw new Error(
            "JPEG compression failed."
        );

    }


    if (
        jpgBlob.size >=
        originalFile.size
    ) {

        showOriginalResult();

        return;

    }


    showProcessedResult(
        jpgBlob,
        getFileName(
            originalFile.name,
            "jpg"
        )
    );

}


/* =========================================================
   PNG COMPRESSOR
   ========================================================= */

async function compressPNG(
    quality
) {

    /*
       PNG compression requires UPNG.js.
    */

    if (
        typeof UPNG ===
        "undefined"
    ) {

        throw new Error(
            "UPNG.js is not loaded. Put UPNG.js before workspace.js."
        );

    }


    if (
        typeof UPNG.encode !==
        "function"
    ) {

        throw new Error(
            "UPNG encoder is unavailable."
        );

    }


    /*
       IMPORTANT:
       Create canvas correctly first.
    */

    const canvas =
        createCanvas(
            originalWidth,
            originalHeight
        );


    const ctx =
        canvas.getContext(
            "2d",
            {
                alpha: true,
                willReadFrequently: true
            }
        );


    if (!ctx) {

        throw new Error(
            "Canvas is not supported."
        );

    }


    /*
       Preserve PNG transparency.
    */

    ctx.clearRect(
        0,
        0,
        originalWidth,
        originalHeight
    );


    ctx.drawImage(
        originalImage,
        0,
        0,
        originalWidth,
        originalHeight
    );


    const imageData =
        ctx.getImageData(
            0,
            0,
            originalWidth,
            originalHeight
        );


    /*
       UPNG accepts RGBA Uint8Array buffer.
    */

    const pixelBuffer =
        new Uint8Array(
            imageData.data
        ).buffer;


    /*
       Try several color levels.
       Smaller color count = stronger PNG compression.
    */

    let attempts = [];


    if (quality >= 90) {

        attempts = [
            0,
            256,
            192
        ];

    }

    else if (quality >= 75) {

        attempts = [
            256,
            192,
            128,
            96
        ];

    }

    else if (quality >= 60) {

        attempts = [
            192,
            128,
            96,
            64
        ];

    }

    else if (quality >= 45) {

        attempts = [
            128,
            96,
            64,
            48,
            32
        ];

    }

    else {

        attempts = [
            96,
            64,
            48,
            32,
            16
        ];

    }


    let smallestBlob =
        null;


    /*
       Remove duplicate numbers.
    */

    attempts =
        [...new Set(attempts)];


    /*
       Try every UPNG compression level.
    */

    for (
        const colors of attempts
    ) {

        try {

            const encoded =
                UPNG.encode(
                    [pixelBuffer],
                    originalWidth,
                    originalHeight,
                    colors
                );


            if (!encoded) {

                continue;

            }


            const blob =
                new Blob(
                    [encoded],
                    {
                        type:
                            "image/png"
                    }
                );


            if (
                !blob.size
            ) {

                continue;

            }


            if (
                !smallestBlob ||
                blob.size <
                smallestBlob.size
            ) {

                smallestBlob =
                    blob;

            }

        }

        catch(error) {

            console.warn(
                "UPNG attempt failed:",
                colors,
                error
            );

        }

    }


    if (!smallestBlob) {

        throw new Error(
            "PNG compression failed."
        );

    }


    /*
       If PNG cannot be reduced,
       show original instead of making
       a larger file.
    */

    if (
        smallestBlob.size >=
        originalFile.size
    ) {

        showOriginalResult();

        return;

    }


    showProcessedResult(
        smallestBlob,
        getFileName(
            originalFile.name,
            "png"
        )
    );

}


/* =========================================================
   RESIZE
   ========================================================= */

async function resizeImage() {

    const width =
        parseInt(
            resizeWidth.value,
            10
        );


    const height =
        parseInt(
            resizeHeight.value,
            10
        );


    if (
        !width ||
        !height ||
        width < 1 ||
        height < 1
    ) {

        alert(
            "Enter valid dimensions."
        );

        return;

    }


    const format =
        getSafeFormat(
            originalFile.type
        );


    const canvas =
        createCanvas(
            width,
            height
        );


    const ctx =
        canvas.getContext(
            "2d"
        );


    if (
        format ===
        "image/jpeg"
    ) {

        ctx.fillStyle =
            "#ffffff";


        ctx.fillRect(
            0,
            0,
            width,
            height
        );

    }


    ctx.drawImage(
        originalImage,
        0,
        0,
        width,
        height
    );


    const blob =
        await canvasToBlob(
            canvas,
            format,
            0.92
        );


    if (!blob) {

        throw new Error(
            "Resize failed."
        );

    }


    showProcessedResult(
        blob,
        getFileName(
            originalFile.name,
            extensionFromMime(
                format
            )
        )
    );

}


/* =========================================================
   CROP
   ========================================================= */

async function cropImage() {

    let width =
        parseInt(
            cropWidth.value,
            10
        );


    let height =
        parseInt(
            cropHeight.value,
            10
        );


    width =
        Math.min(
            width,
            originalWidth
        );


    height =
        Math.min(
            height,
            originalHeight
        );


    if (
        !width ||
        !height ||
        width < 1 ||
        height < 1
    ) {

        alert(
            "Enter valid crop dimensions."
        );

        return;

    }


    const x =
        (
            originalWidth -
            width
        ) / 2;


    const y =
        (
            originalHeight -
            height
        ) / 2;


    const format =
        getSafeFormat(
            originalFile.type
        );


    const canvas =
        createCanvas(
            width,
            height
        );


    const ctx =
        canvas.getContext(
            "2d"
        );


    if (
        format ===
        "image/jpeg"
    ) {

        ctx.fillStyle =
            "#ffffff";


        ctx.fillRect(
            0,
            0,
            width,
            height
        );

    }


    ctx.drawImage(
        originalImage,
        x,
        y,
        width,
        height,
        0,
        0,
        width,
        height
    );


    const blob =
        await canvasToBlob(
            canvas,
            format,
            0.92
        );


    if (!blob) {

        throw new Error(
            "Crop failed."
        );

    }


    showProcessedResult(
        blob,
        getFileName(
            originalFile.name,
            extensionFromMime(
                format
            )
        )
    );

}


/* =========================================================
   CONVERT
   ========================================================= */

async function convertImage() {

    let format =
        selectedFormat;


    if (
        format !== "image/jpeg" &&
        format !== "image/png" &&
        format !== "image/webp"
    ) {

        format =
            "image/jpeg";

    }


    const canvas =
        createCanvas(
            originalWidth,
            originalHeight
        );


    const ctx =
        canvas.getContext(
            "2d"
        );


    /*
       JPEG cannot have transparency.
    */

    if (
        format ===
        "image/jpeg"
    ) {

        ctx.fillStyle =
            "#ffffff";


        ctx.fillRect(
            0,
            0,
            originalWidth,
            originalHeight
        );

    }


    ctx.drawImage(
        originalImage,
        0,
        0,
        originalWidth,
        originalHeight
    );


    const blob =
        await canvasToBlob(
            canvas,
            format,
            0.92
        );


    if (!blob) {

        throw new Error(
            "Conversion failed."
        );

    }


    showProcessedResult(
        blob,
        getFileName(
            originalFile.name,
            extensionFromMime(
                format
            )
        )
    );

}


/* =========================================================
   SHOW PROCESSED RESULT
   ========================================================= */

function showProcessedResult(
    blob,
    filename
) {

    releaseCurrentURL();


    currentObjectURL =
        URL.createObjectURL(
            blob
        );


    if (comparisonProcessed) {

        comparisonProcessed.src =
            currentObjectURL;

    }


    if (workspaceComparison) {

        workspaceComparison.hidden =
            false;

    }


    if (workspaceDownload) {

        workspaceDownload.href =
            currentObjectURL;

        workspaceDownload.download =
            filename;

        workspaceDownload.dataset.filename =
            filename;

        workspaceDownload.dataset.ready =
            "true";

    }


    if (workspaceResult) {

        workspaceResult.hidden =
            false;

    }


    updateResultStats(
        blob.size
    );


    resetComparisonSlider();

    refreshIcons();

}


/* =========================================================
   SHOW ORIGINAL RESULT
   ========================================================= */

function showOriginalResult() {

    if (!originalFile) {

        return;

    }


    releaseCurrentURL();


    currentObjectURL =
        URL.createObjectURL(
            originalFile
        );


    if (comparisonProcessed) {

        comparisonProcessed.src =
            currentObjectURL;

    }


    if (workspaceComparison) {

        workspaceComparison.hidden =
            false;

    }


    if (workspaceDownload) {

        workspaceDownload.href =
            currentObjectURL;

        workspaceDownload.download =
            originalFile.name;

        workspaceDownload.dataset.filename =
            originalFile.name;

        workspaceDownload.dataset.ready =
            "true";

    }


    if (workspaceResult) {

        workspaceResult.hidden =
            false;

    }


    updateResultStats(
        originalFile.size
    );


    resetComparisonSlider();

    refreshIcons();

}


/* =========================================================
   DOWNLOAD
   ========================================================= */

if (workspaceDownload) {

    workspaceDownload.addEventListener(
        "click",
        function(event) {

            event.preventDefault();
            event.stopPropagation();


            if (!this.href) {

                alert(
                    "Please process the image first."
                );

                return;

            }


            const link =
                document.createElement(
                    "a"
                );


            link.href =
                this.href;


            link.download =
                this.dataset.filename ||
                this.download ||
                "imagiox-image";


            link.style.display =
                "none";


            document.body.appendChild(
                link
            );


            link.click();


            link.remove();

        }
    );

}


/* =========================================================
   RESULT STATISTICS
   ========================================================= */

function updateResultStats(
    processedBytes
) {

    if (!originalFile) {

        return;

    }


    if (originalSize) {

        originalSize.textContent =
            formatFileSize(
                originalFile.size
            );

    }


    if (processedSize) {

        processedSize.textContent =
            formatFileSize(
                processedBytes
            );

    }


    if (savedPercent) {

        if (
            processedBytes <
            originalFile.size
        ) {

            const saved =
                (
                    (
                        originalFile.size -
                        processedBytes
                    ) /
                    originalFile.size
                ) *
                100;


            savedPercent.textContent =
                Math.round(
                    saved
                ) + "%";

        }

        else {

            savedPercent.textContent =
                "0%";

        }

    }

}


/* =========================================================
   RESET
   ========================================================= */

if (workspaceReset) {

    workspaceReset.addEventListener(
        "click",
        resetWorkspace
    );

}


function resetWorkspace() {

    releaseCurrentURL();


    originalImage =
        null;


    originalFile =
        null;


    originalWidth =
        0;


    originalHeight =
        0;


    if (workspaceFile) {

        workspaceFile.value =
            "";

    }


    if (workspaceImage) {

        workspaceImage.src =
            "";

    }


    if (comparisonOriginal) {

        comparisonOriginal.src =
            "";

    }


    if (comparisonProcessed) {

        comparisonProcessed.src =
            "";

    }


    if (workspacePreview) {

        workspacePreview.hidden =
            true;

    }


    if (workspaceUpload) {

        workspaceUpload.hidden =
            false;

    }


    if (workspaceResult) {

        workspaceResult.hidden =
            true;

    }


    if (workspaceComparison) {

        workspaceComparison.hidden =
            true;

    }


    if (workspaceDownload) {

        workspaceDownload.removeAttribute(
            "href"
        );


        workspaceDownload.removeAttribute(
            "download"
        );


        workspaceDownload.dataset.ready =
            "false";

    }


    resetComparisonSlider();

}


/* =========================================================
   BEFORE / AFTER SLIDER
   ========================================================= */

function moveComparison(
    clientX
) {

    if (!workspaceComparison) {

        return;

    }


    const rect =
        workspaceComparison.getBoundingClientRect();


    if (!rect.width) {

        return;

    }


    let position =
        (
            (
                clientX -
                rect.left
            ) /
            rect.width
        ) *
        100;


    position =
        Math.max(
            0,
            Math.min(
                100,
                position
            )
        );


    if (comparisonAfter) {

        comparisonAfter.style.width =
            position + "%";

    }


    if (comparisonLine) {

        comparisonLine.style.left =
            position + "%";

    }

}


function resetComparisonSlider() {

    if (comparisonAfter) {

        comparisonAfter.style.width =
            "50%";

    }


    if (comparisonLine) {

        comparisonLine.style.left =
            "50%";

    }

}


/* =========================================================
   SLIDER POINTER
   ========================================================= */

if (comparisonLine) {

    comparisonLine.addEventListener(
        "pointerdown",
        function(event) {

            comparisonDragging =
                true;


            try {

                comparisonLine.setPointerCapture(
                    event.pointerId
                );

            }

            catch(error) {

                console.warn(
                    error
                );

            }

        }
    );


    comparisonLine.addEventListener(
        "pointermove",
        function(event) {

            if (!comparisonDragging) {

                return;

            }


            moveComparison(
                event.clientX
            );

        }
    );


    comparisonLine.addEventListener(
        "pointerup",
        function() {

            comparisonDragging =
                false;

        }
    );


    comparisonLine.addEventListener(
        "pointercancel",
        function() {

            comparisonDragging =
                false;

        }
    );

}


/* =========================================================
   CLICK COMPARISON
   ========================================================= */

if (workspaceComparison) {

    workspaceComparison.addEventListener(
        "pointerdown",
        function(event) {

            if (
                event.target ===
                comparisonLine
            ) {

                return;

            }


            moveComparison(
                event.clientX
            );

        }
    );

}


/* =========================================================
   LUCIDE
   ========================================================= */

function refreshIcons() {

    if (
        typeof lucide !==
        "undefined" &&
        lucide.createIcons
    ) {

        lucide.createIcons();

    }

}


refreshIcons();


/* =========================================================
   READY
   ========================================================= */

console.log(
    "Imagiox FINAL Workspace loaded successfully."
);

console.log(
    "UPNG loaded:",
    typeof UPNG !== "undefined"
);