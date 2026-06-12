const express = require('express');
const cors = require('cors');
const songsRouter = require('./routes/song.route');
const app = express();

app.use(cors());
app.use(express.json());

app.use('/', songsRouter);

module.exports = app;
