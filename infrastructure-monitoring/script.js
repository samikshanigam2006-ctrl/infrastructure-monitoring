

/* =========================
   1. DASHBOARD PROGRESS
========================= */

let progress = 75;

function changeProgress(value) {

    progress = Math.max(0, Math.min(100, progress + value));

    const fill = document.getElementById("progressFill");

    if (!fill) {
        console.error("Progress bar not found");
        return;
    }

    fill.style.width = progress + "%";
    fill.textContent = progress + "%";
}

/* =========================
   2. LIVE SENSOR MONITORING
========================= */

async function getLiveSensorData() {

    try {

        const response = await fetch(
            "http://localhost:5000/api/sensors"
        );

        if (!response.ok) {
            throw new Error("Sensor API error");
        }

        const data = await response.json();

        document.getElementById("temperature").textContent =
            data.temperature + " °C";

        document.getElementById("waterLevel").textContent =
            data.waterLevel + " %";

        document.getElementById("vibration").textContent =
            data.vibration + " mm/s";

        document.getElementById("roadCondition").textContent =
            data.roadCondition;

        document.getElementById("sensorStatus").textContent =
            "Sensor data updated: " +
            new Date().toLocaleTimeString();

    } catch (error) {

        console.error(error);

        document.getElementById("sensorStatus").textContent =
            "Unable to connect to sensor server.";

    }
}

getLiveSensorData();
setInterval(getLiveSensorData, 3000);


/* =========================
   3. PROJECT SEARCH
========================= */
/* =========================
   3. PROJECT SEARCH
========================= */

document.addEventListener("DOMContentLoaded", function () {

    const searchInput = document.getElementById("projectSearch");
    const statusFilter = document.getElementById("statusFilter");

    if (!searchInput || !statusFilter) {
        console.error("Project search elements not found");
        return;
    }

    function filterProjects() {

        const search = searchInput.value.toLowerCase();
        const status = statusFilter.value;

        const rows = document.querySelectorAll(
            "#projectTable tbody tr"
        );

        rows.forEach(row => {

            const text = row.textContent.toLowerCase();

            const searchMatch = text.includes(search);

            const statusMatch =
                status === "all" ||
                row.cells[4].textContent.trim() === status;

            row.style.display =
                searchMatch && statusMatch ? "" : "none";
        });
    }

    searchInput.addEventListener("input", filterProjects);
    statusFilter.addEventListener("change", filterProjects);

});

/* =========================
   4. ANOMALY DETECTION
========================= */

function checkAnomaly() {

    const cost = Number(
        document.getElementById("projectCost").value
    );

    const expected = Number(
        document.getElementById("expectedCost").value
    );

    const result = document.getElementById("anomalyResult");

    if (!Number.isFinite(cost) || !Number.isFinite(expected)
        || cost <= 0 || expected <= 0) {

        result.textContent = "Please enter valid costs greater than zero.";
        return;
    }

    const difference = ((cost - expected) / expected) * 100;

    let message;
    let type;

    if (difference > 20) {

        message = "High Cost Anomaly Detected! " +
            difference.toFixed(2) + "% above expected cost.";

        type = "alert-item";

    } else if (difference > 0) {

        message = "Moderate Cost Variation: " +
            difference.toFixed(2) + "% above expected cost.";

        type = "alert-item medium";

    } else {

        message = "Normal: No over-budget anomaly detected.";

        type = "alert-item normal";
    }

    result.textContent = message;

    const alert = document.createElement("div");
    alert.className = type;

    const time = document.createElement("small");
    time.textContent = new Date().toLocaleString();

    const content = document.createElement("p");
    content.textContent = message;

    alert.append(time, content);

    const alertList = document.getElementById("alertList");

    if (alertList.textContent.includes("No alerts generated yet")) {
        alertList.innerHTML = "";
    }

    alertList.prepend(alert);
}


/* =========================
   5. DOWNLOAD CSV REPORT
========================= */

function downloadReport() {

    const rows = document.querySelectorAll(
        "#projectTable tbody tr"
    );

    let csv = "Project Name,Location,Budget,Progress,Status\n";

    rows.forEach(row => {

        if (row.style.display === "none") return;

        const cells = row.querySelectorAll("td");

        const data = [...cells].map(cell =>
            '"' + cell.textContent.trim().replace(/"/g, '""') + '"'
        );

        csv += data.join(",") + "\n";
    });

    const blob = new Blob(
        ["\uFEFF" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const link = document.createElement("a");

    const url = URL.createObjectURL(blob);

    link.href = url;
    link.download = "InfraWatch_Report.csv";

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);
}


/* =========================
   6. INTERACTIVE PROJECT MAP
========================= */

document.addEventListener("DOMContentLoaded", function () {

    const mapElement = document.getElementById("projectMap");

    if (!mapElement || typeof L === "undefined") {
        console.error("Leaflet map library not available");
        return;
    }

    const map = L.map("projectMap").setView(
        [23.4733, 77.9470], 7
    );

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution: "&copy; OpenStreetMap contributors"
        }
    ).addTo(map);

    const projects = [

        {
            name: "Bhopal Road Development",
            city: "Bhopal",
            location: [23.2599, 77.4126],
            status: "Ongoing",
            budget: "₹50 Lakh",
            progress: "75%"
        },

        {
            name: "Bridge Construction",
            city: "Indore",
            location: [22.7196, 75.8577],
            status: "Delayed",
            budget: "₹80 Lakh",
            progress: "45%"
        },

        {
            name: "Water Supply Project",
            city: "Jabalpur",
            location: [23.1815, 79.9864],
            status: "Completed",
            budget: "₹35 Lakh",
            progress: "100%"
        },

        {
            name: "Public Building Project",
            city: "Ujjain",
            location: [23.1765, 75.7885],
            status: "Ongoing",
            budget: "₹60 Lakh",
            progress: "60%"
        }

    ];

    const colors = {
        Completed: "green",
        Ongoing: "orange",
        Delayed: "red"
    };

    projects.forEach(project => {

        const marker = L.circleMarker(
            project.location,
            {
                radius: 9,
                color: colors[project.status],
                fillOpacity: 0.8
            }
        ).addTo(map);

        marker.bindPopup(project.name);

        marker.on("click", function () {

            document.getElementById(
                "mapProjectDetails"
            ).innerHTML = `
                <h3>${project.name}</h3>
                <p>Location: ${project.city}</p>
                <p>Budget: ${project.budget}</p>
                <p>Progress: ${project.progress}</p>
                <p>Status: ${project.status}</p>
            `;

        });

    });

    setTimeout(() => map.invalidateSize(), 300);

});


