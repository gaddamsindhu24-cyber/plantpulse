
const checkButton = document.getElementById("check-health");

checkButton.addEventListener("click", function () {
    const symptom = document.getElementById("symptom").value;
    const result = document.getElementById("health-result");

    const suggestions = {
        yellow: "Yellow leaves may be caused by overwatering, underwatering or insufficient light. Check the soil before watering.",
        
        brown: "Brown leaf tips may be caused by dry air, irregular watering or mineral buildup. Check your watering routine.",
        
        wilting: "Wilting may happen because of too much or too little water. Check the soil moisture and drainage.",
        
        spots: "Leaf spots may be related to fungal or bacterial problems, pests or sun damage. Keep affected leaves separate from healthy plants while investigating.",
        
        growth: "Slow growth may be caused by insufficient light, unsuitable soil or lack of nutrients. Check the plant's growing conditions."
    };

    if (symptom === "") {
        result.textContent = "Please select a plant symptom first.";
    } else {
        result.textContent = suggestions[symptom];
    }
});


// PLANT INFORMATION GUIDE

const plantInfoButton = document.getElementById("plant-info-button");

plantInfoButton.addEventListener("click", function () {
    const plant = document.getElementById("plant-select").value;
    const result = document.getElementById("plant-info-result");

    const plantDetails = {
        rose: {
            water: "Water when the top layer of soil feels dry.",
            sunlight: "Needs around 6 hours of sunlight daily.",
            soil: "Well-draining, nutrient-rich soil.",
            care: "Remove dead flowers and check regularly for pests."
        },
        money: {
            water: "Water when the top soil becomes dry.",
            sunlight: "Prefers bright, indirect sunlight.",
            soil: "Well-draining potting mix.",
            care: "Avoid overwatering and provide support for climbing stems."
        },
        tulsi: {
            water: "Water when the top soil starts drying.",
            sunlight: "Prefers several hours of sunlight.",
            soil: "Well-draining, fertile soil.",
            care: "Prune gently and remove dry leaves."
        },
        aloe: {
            water: "Water only when the soil has dried out.",
            sunlight: "Needs bright light and can tolerate some direct sun.",
            soil: "Sandy, well-draining cactus or succulent mix.",
            care: "Use a pot with drainage holes and avoid excess water."
        },
        snake: {
            water: "Water when the soil has dried out completely.",
            sunlight: "Grows in indirect light and tolerates low light.",
            soil: "Well-draining potting mix.",
            care: "Avoid overwatering and keep the leaves clean."
        }
    };

    if (plant === "") {
        result.textContent = "Please select a plant first.";
        return;
    }

    const info = plantDetails[plant];

    result.innerHTML = `
        <h3>🌱 Plant Care Details</h3>
        <p><strong>💧 Watering:</strong> ${info.water}</p>
        <p><strong>☀️ Sunlight:</strong> ${info.sunlight}</p>
        <p><strong>🌾 Soil:</strong> ${info.soil}</p>
        <p><strong>🪴 Care Tips:</strong> ${info.care}</p>
    `;
});


// PLANT WATERING REMINDER

const wateringButton = document.getElementById("save-watering");

wateringButton.addEventListener("click", function () {
    const plant = document.getElementById("watering-plant").value;
    const date = document.getElementById("watering-date").value;
    const result = document.getElementById("watering-result");

    if (!plant || !date) {
        result.textContent = "Please select a plant and watering date.";
        return;
    }

    const selectedDate = new Date(date + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
        result.textContent = "Please choose today or a future date.";
        return;
    }

    const reminder = {
        plant: plant,
        date: date
    };

    let reminders = JSON.parse(
        localStorage.getItem("plantPulseReminders") || "[]"
    );

    reminders = reminders.filter(item => item.plant !== plant);
    reminders.push(reminder);

    localStorage.setItem(
        "plantPulseReminders",
        JSON.stringify(reminders)
    );

    showWateringReminders();
});

function showWateringReminders() {
    const result = document.getElementById("watering-result");

    const reminders = JSON.parse(
        localStorage.getItem("plantPulseReminders") || "[]"
    );

    if (reminders.length === 0) {
        result.textContent = "No watering reminders saved yet.";
        return;
    }

    result.innerHTML = "<h3>🌱 Your Saved Reminders</h3>";

    reminders.forEach((item, index) => {
        const date = new Date(item.date + "T00:00:00");
        const formattedDate = date.toLocaleDateString();

        const message = document.createElement("p");
        message.textContent = item.plant + " - Watering date: " + formattedDate;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", function () {
            deleteWateringReminder(index);
        });

        result.appendChild(message);
        result.appendChild(deleteButton);
    });
}

function deleteWateringReminder(index) {
    let reminders = JSON.parse(
        localStorage.getItem("plantPulseReminders") || "[]"
    );

    reminders.splice(index, 1);

    localStorage.setItem(
        "plantPulseReminders",
        JSON.stringify(reminders)
    );

    showWateringReminders();
}

document.addEventListener("DOMContentLoaded", showWateringReminders);

// AI PLANT PHOTO DETECTION

const plantImageInput = document.getElementById("plant-image");
const imagePreview = document.getElementById("image-preview");
const scanButton = document.getElementById("scan-plant");
const scanStatus = document.getElementById("scan-status");
const scanResult = document.getElementById("scan-result");

// Image preview
plantImageInput.addEventListener("change", function () {
    const file = plantImageInput.files[0];

    scanResult.textContent = "";
    scanStatus.textContent = "";

    if (!file) {
        imagePreview.style.display = "none";
        return;
    }

    if (!file.type.startsWith("image/")) {
        scanStatus.textContent = "Please select a valid image.";
        plantImageInput.value = "";
        imagePreview.style.display = "none";
        return;
    }

    imagePreview.src = URL.createObjectURL(file);
    imagePreview.style.display = "block";
});

        
// Format AI analysis

function addFormattedText(container, text) {
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);

    parts.forEach(part => {
        if (part.startsWith("**") && part.endsWith("**")) {
            const strong = document.createElement("strong");
            strong.textContent = part.slice(2, -2);
            container.appendChild(strong);
        } else if (part.startsWith("*") && part.endsWith("*")) {
            const italic = document.createElement("em");
            italic.textContent = part.slice(1, -1);
            container.appendChild(italic);
        } else {
            container.appendChild(document.createTextNode(part));
        }
    });
}

function formatAnalysis(text, container) {
    const lines = text.split("\n");
    let currentList = null;

    lines.forEach(rawLine => {
        const line = rawLine.trim();

        if (!line) return;

        if (line === "---") {
            currentList = null;
            container.appendChild(document.createElement("hr"));
            return;
        }

        const headingMatch = line.match(/^#{1,3}\s+(.*)$/);

        if (headingMatch) {
            currentList = null;
            const heading = document.createElement("h3");
            addFormattedText(heading, headingMatch[1]);
            container.appendChild(heading);
            return;
        }

        const numbered = line.match(/^\d+\.\s+(.*)$/);
        const bullet = line.match(/^[-*]\s+(.*)$/);
        const match = numbered || bullet;

        if (match) {
            const type = numbered ? "ol" : "ul";

            if (!currentList || currentList.tagName.toLowerCase() !== type) {
                currentList = document.createElement(type);
                container.appendChild(currentList);
            }

            const item = document.createElement("li");
            addFormattedText(item, match[1]);
            currentList.appendChild(item);
            return;
        }

        currentList = null;

        const paragraph = document.createElement("p");
        addFormattedText(paragraph, line);
        container.appendChild(paragraph);
    });
}
// Scan plant
scanButton.addEventListener("click", async function () {
    const file = plantImageInput.files[0];

    if (!file) {
        scanStatus.textContent = "Please upload a plant photo first.";
        return;
    }

    const formData = new FormData();
    formData.append("plantImage", file);

    scanButton.disabled = true;
    scanStatus.textContent = "🌱 Analysing your plant photo...";
    scanResult.textContent = "";

    try {
        const response = await fetch(
            "https://plantpulse-tr81.onrender.com/api/detect-plant",
            {
                method: "POST",
                body: formData
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                typeof data.error === "string"
                    ? data.error
                    : JSON.stringify(data.error)
            );
        }

        scanStatus.textContent = "Analysis completed!";

        const heading = document.createElement("h3");
        heading.textContent = "🌿 Plant Analysis Result";

        const analysis = document.createElement("div");
        analysis.className = "analysis-content";

        formatAnalysis(data.analysis, analysis);

        scanResult.appendChild(heading);
        scanResult.appendChild(analysis);

    } catch (error) {
        scanStatus.textContent = "Error: " + error.message;
    } finally {
        scanButton.disabled = false;
    }
});