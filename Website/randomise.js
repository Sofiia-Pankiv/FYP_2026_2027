
// RANDOMISE MODE - POSTER GENERATOR

const canvas = document.getElementById("posterCanvas");
const placeholder = document.getElementById("canvasPlaceholder");

let selectedElement = null;
let dragging = false;
let offsetX = 0;
let offsetY = 0;



// Randomise setting

const minSize = document.getElementById("minSize");
const maxSize = document.getElementById("maxSize");

const minSizeValue = document.getElementById("minSizeValue");
const maxSizeValue = document.getElementById("maxSizeValue");

function updateSizeValues() {

    if (Number(minSize.value) > Number(maxSize.value)) {
        maxSize.value = minSize.value;
    }

    if (Number(maxSize.value) < Number(minSize.value)) {
        minSize.value = maxSize.value;
    }

    minSizeValue.textContent = minSize.value + " px";
    maxSizeValue.textContent = maxSize.value + " px";

}

minSize.addEventListener("input", updateSizeValues);
maxSize.addEventListener("input", updateSizeValues);

// Show initial values
updateSizeValues();



// Update Minimum Size

minSize.addEventListener("input", function() {

    // Minimum cannot be bigger than maximum
    if (Number(minSize.value) > Number(maxSize.value)) {
        maxSize.value = minSize.value;
    }

    minSizeValue.textContent = minSize.value + " px";
    maxSizeValue.textContent = maxSize.value + " px";

});


// Update Maximum Size

maxSize.addEventListener("input", function() {

    // Maximum cannot be smaller than minimum
    if (Number(maxSize.value) < Number(minSize.value)) {
        minSize.value = maxSize.value;
    }

    minSizeValue.textContent = minSize.value + " px";
    maxSizeValue.textContent = maxSize.value + " px";

});


// Canvas Background

const canvasBackground = document.getElementById("canvasBackground");
const resetCanvasBackground = document.getElementById("resetCanvasBackground");

// Change canvas background colour
canvasBackground.addEventListener("input", function() {

    canvas.style.backgroundColor = canvasBackground.value;

});

// Reset canvas background
resetCanvasBackground.addEventListener("click", function() {

    canvas.style.backgroundColor = "#eaeaea";
    canvasBackground.value = "#eaeaea";

});


// Random Values

function randomNumber(min, max) {

    return Math.floor(Math.random() * (max - min + 1)) + min;

}


// Random Colour

function randomColour() {

    const colours = [
        "#d71930",
        "#a51c27",
        "#681616",
        "#111111",
        "#ffffff",
        "#eaeaea",
        "#f2a65a",
        "#537d8d",
        "#6c63ff",
        "#6b8e23"
    ];

    return colours[randomNumber(0, colours.length - 1)];

}


// Random Background

function randomBackground() {

    const backgrounds = [
        "#ffffff",
        "#eaeaea",
        "#111111",
        "#d71930",
        "#a51c27",
        "#681616",
        "#f2a65a",
        "#537d8d",
        "#6c63ff",
        "#6b8e23"
    ];

    const background = backgrounds[
        randomNumber(0, backgrounds.length - 1)
    ];

    canvas.style.backgroundColor = background;
    canvasBackground.value = background;

}


// Colour picker

const colourArea = document.getElementById("colourArea");
const colourCursor = document.getElementById("colourCursor");
const textColour = document.getElementById("textColour");
const hueSlider = document.getElementById("hueSlider");
const opacity = document.getElementById("opacity");
const hexValue = document.getElementById("hexValue");
const colourPreview = document.getElementById("colourPreview");
const opacityValue = document.getElementById("opacityValue");

let currentHue = 0;
let currentSaturation = 1;
let currentBrightness = 1;


// HEX to RGB

function hexToRgb(hex) {
    const value = hex.replace("#", "");

    return {
        r: parseInt(value.substring(0, 2), 16),
        g: parseInt(value.substring(2, 4), 16),
        b: parseInt(value.substring(4, 6), 16)
    };
}


// RGB to HSV

function rgbToHsv(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const difference = max - min;

    let h = 0;
    let s = max === 0 ? 0 : difference / max;
    let v = max;

    if (difference !== 0) {
        if (max === r) {
            h = 60 * (((g - b) / difference) % 6);
        } else if (max === g) {
            h = 60 * ((b - r) / difference + 2);
        } else {
            h = 60 * ((r - g) / difference + 4);
        }
    }

    if (h < 0) h += 360;

    return { h, s, v };
}


// HSV to HEX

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


// Apply colour to selected element

function applySelectedColour(colour) {
    if (!selectedElement) return;

    if (selectedElement.classList.contains("poster-text")) {
        selectedElement.style.color = colour;
    }

    if (selectedElement.classList.contains("poster-shape")) {
        selectedElement.style.backgroundColor = colour;
    }

    selectedElement.dataset.colour = colour;
}


// Update picker

function updateColourPicker(applyToElement = true) {
    const colour = hsvToHex(
        currentHue,
        currentSaturation,
        currentBrightness
    );

    textColour.value = colour;
    hexValue.value = colour.toUpperCase();

    colourArea.style.background = `
        linear-gradient(to top, black, transparent),
        linear-gradient(to right, white, transparent),
        hsl(${currentHue}, 100%, 50%)
    `;

    colourCursor.style.left = (currentSaturation * 100) + "%";
    colourCursor.style.top = ((1 - currentBrightness) * 100) + "%";

    // Accessibility values
    colourArea.setAttribute(
        "aria-valuenow",
        Math.round(currentSaturation * 100)
    );

    colourArea.setAttribute(
        "aria-valuetext",
        `${Math.round(currentSaturation * 100)}% saturation, ${Math.round(currentBrightness * 100)}% brightness`
    );

    colourPreview.style.backgroundColor = colour;

    if (applyToElement) {
        applySelectedColour(colour);
    }
}


// Set picker from HEX

function setPickerFromHex(hex) {
    const rgb = hexToRgb(hex);
    const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);

    currentHue = hsv.h;
    currentSaturation = hsv.s;
    currentBrightness = hsv.v;

    hueSlider.value = currentHue;

    updateColourPicker(false);
}


// Choose colour

function pickColour(event) {
    const rect = colourArea.getBoundingClientRect();

    currentSaturation = Math.max(0, Math.min(
        1,
        (event.clientX - rect.left) / rect.width
    ));

    currentBrightness = 1 - Math.max(0, Math.min(
        1,
        (event.clientY - rect.top) / rect.height
    ));

    updateColourPicker();
}


// Mouse and touch controls

let pickingColour = false;

colourArea.addEventListener("pointerdown", function(event) {
    pickingColour = true;
    colourArea.setPointerCapture(event.pointerId);
    pickColour(event);
});

colourArea.addEventListener("pointermove", function(event) {
    if (pickingColour) pickColour(event);
});

colourArea.addEventListener("pointerup", function() {
    pickingColour = false;
});

colourArea.addEventListener("pointercancel", function() {
    pickingColour = false;
});


// Hue

hueSlider.addEventListener("input", function() {
    currentHue = Number(this.value);
    updateColourPicker();
});


// Opacity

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
        this.value = textColour.value.toUpperCase();
        return;
    }

    setPickerFromHex(colour);
    applySelectedColour(colour);
});


// Initial colour

setPickerFromHex("#ffffff");


// Select element

function selectElement(element) {

    if (selectedElement) {
        selectedElement.classList.remove("selected");
    }

    selectedElement = element;

    if (selectedElement) {
        selectedElement.classList.add("selected");
        placeholder.style.display = "none";

        if (
            selectedElement.classList.contains("poster-text") ||
            selectedElement.classList.contains("poster-shape")
        ) {
            const colour = selectedElement.dataset.colour || "#ffffff";
            setPickerFromHex(colour);
        }

        const currentOpacity = Math.round(
            parseFloat(selectedElement.style.opacity || 1) * 100
        );

        opacity.value = currentOpacity;
        opacityValue.textContent = currentOpacity + "%";
        colourPreview.style.opacity = currentOpacity / 100;
    }
}


// Random Position

function randomPosition(element) {

    const canvasWidth = canvas.clientWidth;
    const canvasHeight = canvas.clientHeight;

    const elementWidth = element.offsetWidth;
    const elementHeight = element.offsetHeight;

    const rotation = Number(element.dataset.rotation || 0);

    // Calculate space needed after rotation
    const radians = rotation * Math.PI / 180;

    const rotatedWidth =
        Math.abs(elementWidth * Math.cos(radians)) +
        Math.abs(elementHeight * Math.sin(radians));

    const rotatedHeight =
        Math.abs(elementWidth * Math.sin(radians)) +
        Math.abs(elementHeight * Math.cos(radians));

    // Keep the element inside the canvas
    const maxX = Math.max(0, canvasWidth - rotatedWidth);
    const maxY = Math.max(0, canvasHeight - rotatedHeight);

    const x = randomNumber(0, Math.floor(maxX));
    const y = randomNumber(0, Math.floor(maxY));

    // Position element around its centre
    element.style.left =
        (x + (rotatedWidth - elementWidth) / 2) + "px";

    element.style.top =
        (y + (rotatedHeight - elementHeight) / 2) + "px";

}


// Random Rotation

function randomRotation(element) {

    const rotation = randomNumber(-180, 180);

    element.dataset.rotation = rotation;

    element.style.transform = `rotate(${rotation}deg)`;

}


// Add Random Image

function addRandomImage(src) {

    const wrapper = document.createElement("div");

    wrapper.className = "poster-element";

    const size = randomNumber(
        Number(minSize.value),
        Number(maxSize.value)
    );

    wrapper.style.width = size + "px";
    wrapper.style.height = size + "px";

    wrapper.dataset.rotation = "0";

    const image = document.createElement("img");

    image.src = src;
    image.alt = "Poster graphic";

    wrapper.appendChild(image);

    canvas.appendChild(wrapper);

    // Wait for image dimensions before positioning
    image.onload = function() {

        randomRotation(wrapper);
        randomPosition(wrapper);

    };

    // Handle already loaded images
    if (image.complete && image.naturalWidth > 0) {

        randomRotation(wrapper);
        randomPosition(wrapper);

    }

}


// Add Random Shape

function addRandomShape(type) {

    const shape = document.createElement("div");

    shape.className = "poster-element poster-shape";

    shape.dataset.shape = type;
    shape.dataset.rotation = "0";

    const size = randomNumber(
        Number(minSize.value),
        Number(maxSize.value)
    );

    const colour = randomColour();

    shape.style.width = size + "px";
    shape.style.height = size + "px";

    shape.style.backgroundColor = colour;
    shape.dataset.colour = colour;

    // Different shape styles
    if (type === "rectangle") {

        shape.style.width = size + "px";
        shape.style.height = Math.round(size * 0.65) + "px";

    }

    else if (type === "circle") {

        shape.style.borderRadius = "50%";

    }

    else if (type === "triangle") {

        shape.style.clipPath =
            "polygon(50% 0%, 0% 100%, 100% 100%)";

    }

    else if (type === "line") {

        shape.style.width = size + "px";
        shape.style.height = "5px";

    }

    canvas.appendChild(shape);

    randomRotation(shape);
    randomPosition(shape);

}


// Add Random Text

function addRandomText() {

    const textOptions = [
        "CREATE",
        "INSPIRE",
        "DREAM",
        "EXPLORE",
        "YOUR IDEA",
        "THINK DIFFERENT",
        "MAKE IT",
        "DESIGN"
    ];

    const fontOptions = [
        "Ubuntu",
        "Open Sans",
        "Arial",
        "Georgia",
        "Impact",
        "Courier New"
    ];

    const text = document.createElement("div");

    text.className = "poster-element poster-text";

    text.textContent =
        textOptions[randomNumber(0, textOptions.length - 1)];

    const size = randomNumber(
        Number(minSize.value),
        Number(maxSize.value)
    );

    const colour = randomColour();

    text.style.width = Math.min(size * 2, canvas.clientWidth - 10) + "px";

    text.style.fontSize = Math.max(16, Math.min(size / 2, 80)) + "px";

    text.style.fontFamily =
        fontOptions[randomNumber(0, fontOptions.length - 1)];

    text.style.fontWeight =
        Math.random() > 0.5 ? "700" : "400";

    text.style.color = colour;

    text.dataset.colour = colour;

    canvas.appendChild(text);

    randomRotation(text);
    randomPosition(text);

}



// Randomise Poster

document.getElementById("randomisePoster").addEventListener("click", function() {

    // Clear previous poster
    canvas.querySelectorAll(".poster-element").forEach(function(element) {

        element.remove();

    });

    selectedElement = null;

    placeholder.style.display = "none";

    // Randomise Background
    randomBackground();

    // Get available assets
    const assets = Array.from(
        document.querySelectorAll(".assets-grid .asset")
    ).map(function(asset) {

        return asset.src;

    });

    // Available shapes
    const shapes = [
        "rectangle",
        "circle",
        "triangle",
        "line"
    ];

    // Combine assets and shapes
    const availableElements = [
        ...assets.map(function(src) {

            return {
                type: "image",
                value: src
            };

        }),

        ...shapes.map(function(shape) {

            return {
                type: "shape",
                value: shape
            };

        })

    ];

    // Shuffle available elements
    availableElements.sort(function() {

        return Math.random() - 0.5;

    });

    // Choose a random number of elements
    const elementCount = randomNumber(0, 3);

    const chosenElements =
        availableElements.slice(0, elementCount);

    // Generate elements
    chosenElements.forEach(function(element) {

        if (element.type === "image") {

            addRandomImage(element.value);

        }

        else if (element.type === "shape") {

            addRandomShape(element.value);

        }

    });

    // Add random text
    addRandomText();

});


// Select and Move Element

canvas.addEventListener("pointerdown", function(event) {

    const element = event.target.closest(".poster-element");

    // Click on empty canvas
    if (!element) {

        if (selectedElement) {
            selectedElement.classList.remove("selected");
        }

        selectedElement = null;

        return;

    }

    selectElement(element);

    dragging = true;

    const elementRect = element.getBoundingClientRect();

    offsetX = event.clientX - elementRect.left;
    offsetY = event.clientY - elementRect.top;

    event.preventDefault();

});


// Move Element inside Canvas

document.addEventListener("pointermove", function(event) {

    if (!dragging || !selectedElement) return;

    const canvasRect = canvas.getBoundingClientRect();

    let x = event.clientX - canvasRect.left - offsetX;
    let y = event.clientY - canvasRect.top - offsetY;

    // Keep element inside canvas
    x = Math.max(0, Math.min(
        x,
        canvas.clientWidth - selectedElement.offsetWidth
    ));

    y = Math.max(0, Math.min(
        y,
        canvas.clientHeight - selectedElement.offsetHeight
    ));

    selectedElement.style.left = x + "px";
    selectedElement.style.top = y + "px";

});


// Stop Dragging

document.addEventListener("pointerup", function() {

    dragging = false;

});

document.addEventListener("pointercancel", function() {

    dragging = false;

});


// Delete Element

document.getElementById("deleteElement").addEventListener("click", function() {

    if (!selectedElement) return;

    selectedElement.remove();

    selectedElement = null;

    if (!canvas.querySelector(".poster-element")) {

        placeholder.style.display = "block";

    }

});


// Clear Canvas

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

        alert("Generate a poster first!");

        return;

    }

    // Remove selection before downloading
    if (selectedElement) {

        selectedElement.classList.remove("selected");

    }

    try {

        const image = await html2canvas(canvas, {

            backgroundColor: canvas.style.backgroundColor || "#eaeaea",

            scale: 2,

            useCORS: true

        });

        const link = document.createElement("a");

        link.download = "randomised-poster.png";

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
