
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// InfraWatch Sensor API
app.get("/api/sensors", (req, res) => {

    const sensorData = {
        temperature: (28 + Math.random() * 5).toFixed(1),

        waterLevel: Math.floor(
            50 + Math.random() * 30
        ),

        vibration: (1 + Math.random() * 3).toFixed(2),

        roadCondition: "Good"
    };

    res.json(sensorData);

});

// Start backend server
app.listen(5000, () => {
    console.log("InfraWatch server running on port 5000");
});
