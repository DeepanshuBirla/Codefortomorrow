const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');    
const bodyParser = require('body-parser');
const cors = require('cors');

dotenv.config();
connectDB();     

const app = express();
app.use(cors());
app.use(bodyParser.json()); 

app.get("/", (req, res) => {
  res.send("Auth API is running");
});

app.use('/api/auth', authRoutes);
const PORT = process.env.PORT || 5000;