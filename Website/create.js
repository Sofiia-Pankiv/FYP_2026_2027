// CREATIVE MODE - POSTER EDITOR

const canvas = document.getElementById("posterCanvas");
const placeholder = document.getElementById("canvasPlaceholder");

let selectedElement = null;
let dragging = false;
let offsetX = 0;
let offsetY = 0;



// Canvas Background

const canvasBackground = document.getElementById("canvasBackground");
const resetCanvasBackground = document.getElementById("resetCanvasBackground");

// Change canvas background colour
canvasBackground.addEventListener("input", function () {
    canvas.style.backgroundColor = canvasBackground.value;
});

// Reset canvas background
resetCanvasBackground.addEventListener("click", function () {
    canvas.style.backgroundColor = "#eaeaea";
    canvasBackground.value = "#eaeaea";
});



// Select Element

function selectElement(element) {

    if (selectedElement) {
        selectedElement.classList.remove("selected");
    }

    selectedElement = element;

    if (selectedElement) {
        selectedElement.classList.add("selected");
        placeholder.style.display = "none";

        updateControls();
    }
}

// Update Controls

function updateControls() {

    if (!selectedElement) return;

    if (selectedElement.classList.contains("poster-text")) {

        document.getElementById("fontFamily").value =
            selectedElement.dataset.font || "Ubuntu";

        document.getElementById("fontWeight").value =
            selectedElement.style.fontWeight || "400";

        document.getElementById("fontSize").value =
            parseInt(selectedElement.style.fontSize) || 48;

        document.getElementById("textColour").value =
            selectedElement.dataset.colour || "#ffffff";
    }

    document.getElementById("elementSize").value =
        selectedElement.offsetWidth;

    document.getElementById("rotation").value =
        selectedElement.dataset.rotation || 0;

    document.getElementById("opacity").value =
        Math.round(parseFloat(selectedElement.style.opacity || 1) * 100);

    document.getElementById("opacityValue").textContent =
        document.getElementById("opacity").value + "%";

        // Restore selected shape colour
    if (selectedElement.classList.contains("poster-shape")) {

    document.getElementById("textColour").value =
        selectedElement.dataset.colour || "#d71930";

    document.getElementById("hexValue").textContent =
        (selectedElement.dataset.colour || "#d71930")
        .replace("#", "").toUpperCase();

    }
}

// Add Text Tool


document.getElementById("addText").addEventListener("click", function() {

    const text = document.createElement("div");

    text.className = "poster-element poster-text";

    text.textContent = "Your Text";

    text.style.left = "40px";
    text.style.top = "50px";
    text.style.width = "250px";

    text.style.fontFamily = "Ubuntu";
    text.style.fontSize = "48px";
    text.style.fontWeight = "400";
    text.style.color = "#ffffff";
    text.style.textAlign = "left";

    text.dataset.font = "Ubuntu";
    text.dataset.colour = "#ffffff";
    text.dataset.rotation = "0";

    canvas.appendChild(text);

    selectElement(text);

    text.contentEditable = true;
    text.focus();

    text.addEventListener("blur", function() {
        text.contentEditable = false;
    });

});


// Double click to edit existing text

canvas.addEventListener("dblclick", function(event) {

    const text = event.target.closest(".poster-text");

    if (!text) return;

    selectElement(text);

    text.contentEditable = true;
    text.focus();

});

// Add Assets

document.querySelectorAll(".assets-grid .asset").forEach(function(asset) {

    asset.addEventListener("click", function() {

        addImage(asset.src);

    });

});


// Create png Elements

function addImage(src, x = 40, y = 50) {

    const wrapper = document.createElement("div");

    wrapper.className = "poster-element";

    wrapper.style.left = x + "px";
    wrapper.style.top = y + "px";

    wrapper.style.width = "150px";
    wrapper.style.height = "150px";

    wrapper.dataset.rotation = "0";

    const image = document.createElement("img");

    image.src = src;
    image.alt = "Poster graphic";

    wrapper.appendChild(image);

    canvas.appendChild(wrapper);

    selectElement(wrapper);

}

// Add Shapes

document.querySelectorAll(".shape-button").forEach(function(button) {

    button.addEventListener("click", function() {

        const shapeType = this.dataset.shape;

        addShape(shapeType);

    });

});


function addShape(type) {

    const shape = document.createElement("div");

    shape.className = "poster-element poster-shape";

    shape.dataset.shape = type;
    shape.dataset.rotation = "0";
    shape.dataset.colour = "#d71930";

    // Default position
    shape.style.left = "50px";
    shape.style.top = "50px";

    // Default size
    shape.style.width = "120px";
    shape.style.height = "120px";

    shape.style.backgroundColor = "#d71930";

    // Different shape styles
    if (type === "rectangle") {

        shape.style.width = "150px";
        shape.style.height = "100px";

    }

    else if (type === "circle") {

        shape.style.borderRadius = "50%";

    }

    else if (type === "triangle") {

        shape.style.clipPath = "polygon(50% 0%, 0% 100%, 100% 100%)";

    }

    else if (type === "line") {

        shape.style.width = "180px";
        shape.style.height = "5px";

    }

    canvas.appendChild(shape);

    selectElement(shape);

}

// Drag Assets into Canva

document.querySelectorAll(".assets-grid .asset").forEach(function(asset) {

    asset.draggable = true;

    asset.addEventListener("dragstart", function(event) {

        event.dataTransfer.setData("asset", asset.src);

    });

});

canvas.addEventListener("dragover", function(event) {

    event.preventDefault();

});

canvas.addEventListener("drop", function(event) {

    event.preventDefault();

    const src = event.dataTransfer.getData("asset");

    if (!src) return;

    const rect = canvas.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    addImage(src, x, y);

});


// Select and Move element


canvas.addEventListener("pointerdown", function(event) {

    const element = event.target.closest(".poster-element");

    // Click on empty canvas
    if (!element) {

        if (selectedElement) {
            selectedElement.classList.remove("selected");
        }

        selectedElement = null;

        placeholder.style.display =
            canvas.querySelector(".poster-element") ? "none" : "block";

        return;
    }

    selectElement(element);

    // Allow text editing without dragging
    if (element.isContentEditable) return;

    dragging = true;

    const canvasRect = canvas.getBoundingClientRect();
    const elementRect = element.getBoundingClientRect();

    offsetX = event.clientX - elementRect.left;
    offsetY = event.clientY - elementRect.top;

    event.preventDefault();

});


// Move Elements Outside Canvas

document.addEventListener("pointermove", function(event) {

    if (!dragging || !selectedElement) return;

    const canvasRect = canvas.getBoundingClientRect();

    // Calculate new position
    const x = event.clientX - canvasRect.left - offsetX;
    const y = event.clientY - canvasRect.top - offsetY;

    // Allow elements to move outside canvas
    selectedElement.style.left = x + "px";
    selectedElement.style.top = y + "px";

    // Get element position after movement
    const elementRect = selectedElement.getBoundingClientRect();

    // Check if the element is completely outside the canvas
    const completelyOutside =
        elementRect.right <= canvasRect.left ||
        elementRect.left >= canvasRect.right ||
        elementRect.bottom <= canvasRect.top ||
        elementRect.top >= canvasRect.bottom;

    // Automatically delete when completely outside
    if (completelyOutside) {

        selectedElement.remove();

        selectedElement = null;
        dragging = false;

        // Show placeholder if canvas is empty
        if (!canvas.querySelector(".poster-element")) {
            placeholder.style.display = "block";
        }

    }

});


// Stop Dragging 

document.addEventListener("pointerup", function() {

    dragging = false;

});

document.addEventListener("pointercancel", function() {

    dragging = false;

});


// Font Families

document.getElementById("fontFamily").addEventListener("change", function() {

    if (!selectedElement?.classList.contains("poster-text")) return;

    selectedElement.style.fontFamily = this.value;

    selectedElement.dataset.font = this.value;

});


// Font Weight

document.getElementById("fontWeight").addEventListener("change", function() {

    if (!selectedElement?.classList.contains("poster-text")) return;

    selectedElement.style.fontWeight = this.value;

});


// Font Size

document.getElementById("fontSize").addEventListener("change", function() {

    if (!selectedElement?.classList.contains("poster-text")) return;

    selectedElement.style.fontSize = this.value + "px";

});


// Change Element Colour



//COLOUR PICKER

const colourArea = document.getElementById("colourArea");
const colourCursor = document.getElementById("colourCursor");

const textColour = document.getElementById("textColour");
const hueSlider = document.getElementById("hueSlider");
const opacity = document.getElementById("opacity");

const hexValue = document.getElementById("hexValue");
const colourPreview = document.getElementById("colourPreview");
const opacityValue = document.getElementById("opacityValue");

let currentHue = 0;
let currentSaturation = 0;
let currentBrightness = 1;


// Convert HEX to RGB
function hexToRgb(hex) {

    const value = hex.replace("#", "");

    return {
        r: parseInt(value.substring(0, 2), 16),
        g: parseInt(value.substring(2, 4), 16),
        b: parseInt(value.substring(4, 6), 16)
    };

}


// Convert RGB to HSV
function rgbToHsv(r, g, b) {

    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;

    let h = 0;
    let s = max === 0 ? 0 : delta / max;
    let v = max;

    if (delta !== 0) {

        if (max === r) {
            h = 60 * (((g - b) / delta) % 6);
        } else if (max === g) {
            h = 60 * ((b - r) / delta + 2);
        } else {
            h = 60 * ((r - g) / delta + 4);
        }

    }

    if (h < 0) h += 360;

    return { h, s, v };

}


// Convert HSV to HEX
function hsvToHex(h, s, v) {

    const c = v * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = v - c;

    let r = 0;
    let g = 0;
    let b = 0;

    if (h < 60) {
        r = c; g = x;
    } else if (h < 120) {
        r = x; g = c;
    } else if (h < 180) {
        g = c; b = x;
    } else if (h < 240) {
        g = x; b = c;
    } else if (h < 300) {
        r = x; b = c;
    } else {
        r = c; b = x;
    }

    const toHex = value =>
        Math.round((value + m) * 255)
            .toString(16)
            .padStart(2, "0");

    return "#" + toHex(r) + toHex(g) + toHex(b);

}


// Apply selected colour to the poster element
function applySelectedColour(colour) {

    if (!selectedElement) return;

    if (selectedElement.classList.contains("poster-text")) {

        selectedElement.style.color = colour;

    } else if (selectedElement.classList.contains("poster-shape")) {

        selectedElement.style.backgroundColor = colour;

    } else {

        return;

    }

    selectedElement.dataset.colour = colour;

}


// Update picker appearance and selected colour
function updateColourPicker(applyToElement = true) {

    const colour = hsvToHex(
        currentHue,
        currentSaturation,
        currentBrightness
    );

    colourArea.style.background = `
        linear-gradient(to top, black, transparent),
        linear-gradient(to right, white, transparent),
        hsl(${currentHue}, 100%, 50%)
    `;

    textColour.value = colour;

    hexValue.value = colour.toUpperCase();

    colourPreview.style.backgroundColor = colour;

    colourPreview.style.opacity = opacity.value / 100;

    opacityValue.textContent = opacity.value + "%";

    if (applyToElement) {
        applySelectedColour(colour);
    }

}


// Set picker from an existing HEX colour
function setPickerFromHex(hex) {

    if (!/^#[0-9A-Fa-f]{6}$/.test(hex)) return;

    const rgb = hexToRgb(hex);

    const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);

    currentHue = hsv.h;
    currentSaturation = hsv.s;
    currentBrightness = hsv.v;

    hueSlider.value = currentHue;

    colourCursor.style.left =
        (currentSaturation * 100) + "%";

    colourCursor.style.top =
        ((1 - currentBrightness) * 100) + "%";

    updateColourPicker(false);

}


// Choose colour using the gradient
function pickColour(event) {

    const rect = colourArea.getBoundingClientRect();

    const x = Math.max(0, Math.min(1,
        (event.clientX - rect.left) / rect.width
    ));

    const y = Math.max(0, Math.min(1,
        (event.clientY - rect.top) / rect.height
    ));

    currentSaturation = x;
    currentBrightness = 1 - y;

    colourCursor.style.left = (x * 100) + "%";
    colourCursor.style.top = (y * 100) + "%";

    updateColourPicker();

}


// Mouse and touch interaction
let selectingColour = false;

colourArea.addEventListener("pointerdown", function(event) {

    selectingColour = true;

    colourArea.setPointerCapture(event.pointerId);

    pickColour(event);

});

colourArea.addEventListener("pointermove", function(event) {

    if (selectingColour) {
        pickColour(event);
    }

});

colourArea.addEventListener("pointerup", function() {

    selectingColour = false;

});

colourArea.addEventListener("pointercancel", function() {

    selectingColour = false;

});


// Hue slider
hueSlider.addEventListener("input", function() {

    currentHue = Number(this.value);

    updateColourPicker();

});


// Opacity slider
opacity.addEventListener("input", function() {

    const value = Number(this.value);

    opacityValue.textContent = value + "%";

    colourPreview.style.opacity = value / 100;

    if (selectedElement) {
        selectedElement.style.opacity = value / 100;
    }

});


// HEX input
hexValue.addEventListener("change", function() {

    let colour = this.value.trim();

    if (!colour.startsWith("#")) {
        colour = "#" + colour;
    }

    if (!/^#[0-9A-Fa-f]{6}$/.test(colour)) {

        alert("Please enter a valid HEX colour, for example #FF0000.");

        this.value = textColour.value.toUpperCase();

        return;

    }

    setPickerFromHex(colour);

    applySelectedColour(colour);

});


// Initial colour
setPickerFromHex("#ffffff");


// Text Alignment

document.querySelectorAll(".text-alignment button").forEach(function(button) {

    button.addEventListener("click", function() {

        if (!selectedElement?.classList.contains("poster-text")) return;

        selectedElement.style.textAlign = this.dataset.align;

    });

});



// Size tool
const elementSize = document.getElementById("elementSize");
const elementSizeValue = document.getElementById("elementSizeValue");

elementSize.addEventListener("input", function () {
    const size = Number(this.value);

    elementSizeValue.textContent = size + " px";

    if (!selectedElement) return;

    if (selectedElement.classList.contains("poster-text")) {
        selectedElement.style.width = size + "px";
    } 
    else if (selectedElement.dataset.shape === "line") {
        selectedElement.style.width = size + "px";
        selectedElement.style.height = "5px";
    } 
    else {
        selectedElement.style.width = size + "px";
        selectedElement.style.height = size + "px";
    }
});


// Rotation tool
const rotation = document.getElementById("rotation");
const rotationValue = document.getElementById("rotationValue");

rotation.addEventListener("input", function () {
    const angle = Number(this.value);

    rotationValue.textContent = angle + "°";

    if (!selectedElement) return;

    selectedElement.dataset.rotation = angle;
    selectedElement.style.transform = `rotate(${angle}deg)`;
});


// Delete element option

document.getElementById("deleteElement").addEventListener("click", function() {

    if (!selectedElement) return;

    selectedElement.remove();

    selectedElement = null;

    if (!canvas.querySelector(".poster-element")) {
        placeholder.style.display = "block";
    }

});


// Clear Option

document.getElementById("clearCanvas").addEventListener("click", function() {

    const confirmClear = confirm(
        "Are you sure you want to clear your poster?"
    );

    if (!confirmClear) return;

    canvas.querySelectorAll(".poster-element").forEach(function(element) {

        element.remove();

    });

    selectedElement = null;

    placeholder.style.display = "block";

});


// Download option

document.getElementById("downloadPoster").addEventListener("click", async function() {

    if (!canvas.querySelector(".poster-element")) {

        alert("Add some elements to your poster first!");

        return;

    }

    const elements = canvas.querySelectorAll(".poster-element");

    elements.forEach(function(element) {

        element.classList.remove("selected");

    });

    try {

        const image = await html2canvas(canvas, {

            backgroundColor: "#eaeaea",

            scale: 2,

            useCORS: true

        });

        const link = document.createElement("a");

        link.download = "my-poster.png";

        link.href = image.toDataURL("image/png");

        link.click();

    } catch (error) {

        console.error("Poster download failed:", error);

        alert("Something went wrong while downloading your poster.");

    } finally {

        if (selectedElement) {

            selectedElement.classList.add("selected");

        }

    }

});
