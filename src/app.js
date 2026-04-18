const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const { notFound } = require('./middleware/notFound');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

const corsOrigin = process.env.CORS_ORIGIN;
const corsCredentials = process.env.CORS_CREDENTIALS === 'true';
const corsOptions =
  corsOrigin != null && corsOrigin !== ''
    ? { origin: corsOrigin, credentials: corsCredentials }
    : { origin: true };

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
