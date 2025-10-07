const express = require('express');
const dotenv = require('dotenv');
const searchRoute = require('./routes/search/router');

dotenv.config();

const app = express();

app.use(express.json());

// registra rotas
app.use('/search', searchRoute);

module.exports = app;
