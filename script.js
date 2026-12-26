const setupScreen = document.getElementById("setupScreen");
const calcScreen = document.getElementById("calcScreen");
const vaultScreen = document.getElementById("vaultScreen");
const mainDisplay = document.getElementById("mainDisplay");
const historyDisplay = document.getElementById("historyDisplay");
const pinInput = document.getElementById("pinInput");
const galleryGrid = document.getElementById("galleryGrid");
const photoCount = document.getElementById("photoCount");
const vaultNotes = document.getElementById("vaultNotes");

// ऐप शुरू होने पर जांचना
window.onload = function () {
    const savedPin = localStorage.getItem("pro_vault_pin");
    if (!savedPin) {
        setupScreen.style.display = "block";
    } else {
        calcScreen.style.display = "block";
    }
};

// पासवर्ड सेव करना
function savePin() {
    const val = pinInput.value.trim();
    if (val.length < 4 || val.length > 6 || isNaN(val)) {
        alert("कृपया 4 से 6 अंकों का ही नंबर डालें!");
        return;
    }
    localStorage.setItem("pro_vault_pin", val);
    pinInput.value = "";
    setupScreen.style.display = "none";
    calcScreen.style.display = "block";
}

function resetPinMode() {
    vaultScreen.style.display = "none";
    setupScreen.style.display = "block";
}

// कैलकुलेटर फ़ंक्शन
function appendVal(val) {
    if (mainDisplay.value === "Error") mainDisplay.value = "";
    mainDisplay.value += val;
}

function clearAll() {
    mainDisplay.value = "";
    historyDisplay.innerText = "";
}

function backspace() {
    mainDisplay.value = mainDisplay.value.slice(0, -1);
}

function solveOrUnlock() {
    const currentInput = mainDisplay.value;
    const savedPin = localStorage.getItem("pro_vault_pin");

    // अगर गुप्त पिन मैच हो जाए
    if (currentInput === savedPin) {
        clearAll();
        calcScreen.style.display = "none";
        vaultScreen.style.display = "block";
        loadVaultData();
        return;
    }

    // सामान्य गणित हल करना
    if (!currentInput) return;
    try {
        historyDisplay.innerText = currentInput + " =";
        const result = Function('"use strict";return (' + currentInput + ')')();
        mainDisplay.value = Number.isInteger(result) ? result : result.toFixed(4);
    } catch (err) {
        mainDisplay.value = "Error";
    }
}

function lockNow() {
    vaultScreen.style.display = "none";
    calcScreen.style.display = "block";
}

// टैब बदलना (फ़ोटो / नोट्स)
function switchTab(tabName) {
    document.getElementById("tabPhotos").classList.remove("active");
    document.getElementById("tabNotes").classList.remove("active");
    document.getElementById("photoSection").style.display = "none";
    document.getElementById("notesSection").style.display = "none";

    if (tabName === "photos") {
        document.getElementById("tabPhotos").classList.add("active");
        document.getElementById("photoSection").style.display = "block";
    } else {
        document.getElementById("tabNotes").classList.add("active");
        document.getElementById("notesSection").style.display = "block";
    }
}

// फ़ोटो छिपाना
function addSecretPhoto(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        const photos = JSON.parse(localStorage.getItem("pro_vault_photos") || "[]");
        photos.push(e.target.result);
        localStorage.setItem("pro_vault_photos", JSON.stringify(photos));
        renderGallery();
    };
    reader.readAsDataURL(file);
}

function renderGallery() {
    const photos = JSON.parse(localStorage.getItem("pro_vault_photos") || "[]");
    photoCount.innerText = photos.length;
    galleryGrid.innerHTML = "";

    photos.forEach((src, index) => {
        const div = document.createElement("div");
        div.className = "photo-item";
        div.innerHTML = `
            <img src="${src}" onclick="viewFull('${src}')">
            <button class="del-photo" onclick="deletePhoto(${index})">✕</button>
        `;
        galleryGrid.appendChild(div);
    });
}

function deletePhoto(index) {
    const photos = JSON.parse(localStorage.getItem("pro_vault_photos") || "[]");
    photos.splice(index, 1);
    localStorage.setItem("pro_vault_photos", JSON.stringify(photos));
    renderGallery();
}

// फ़ोटो बड़ा करके देखना
function viewFull(src) {
    document.getElementById("modalImg").src = src;
    document.getElementById("photoModal").style.display = "flex";
}

function closeModal() {
    document.getElementById("photoModal").style.display = "none";
}

// नोट्स सेव करना
function autoSaveNotes() {
    localStorage.setItem("pro_vault_notes", vaultNotes.value);
}

function loadVaultData() {
    renderGallery();
    vaultNotes.value = localStorage.getItem("pro_vault_notes") || "";
}
