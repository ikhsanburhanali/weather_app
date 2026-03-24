const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const API_KEY = process.env.WEATHERSTACK_KEY;
const BASE_URL = 'http://api.weatherstack.com';

const mongoose = require('mongoose');

// Connect to Local MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/weather_db')
  .then(() => console.log("Connected to MongoDB Locally"))
  .catch(err => console.error("MongoDB connection error:", err));

// Define the Schema (Structure of your data)
const WeatherSchema = new mongoose.Schema({
    city: { type: String, required: true, unique: true },
    data: Object,
    fetchedAt: { type: Date, default: Date.now } // The timestamp you requested
});

const Weather = mongoose.model('Weather', WeatherSchema);

app.get('/api/weather', async (req, res) => {
    const { city } = req.query;

    try {
        // 1. Try to find the city in MongoDB first
        const cachedData = await Weather.findOne({ city: city.toLowerCase() });

        if (cachedData) {
            console.log(`Serving ${city} from Database`);
            return res.json(cachedData.data);
        }

        // 2. If not in DB, fetch from Weatherstack API
        console.log(`Fetching ${city} from API...`);
        const response = await axios.get(`${BASE_URL}/current`, {
            params: {
                access_key: process.env.WEATHERSTACK_KEY,
                query: city
            }
        });

        // 3. Save the new data to MongoDB for next time
        const newWeather = new Weather({
            city: city.toLowerCase(),
            data: response.data,
            fetchedAt: new Date() // Records exactly when it was saved
        });
        await newWeather.save();

        res.json(response.data);
    } catch (error) {
        res.status(500).json({ message: "Error processing weather request" });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));