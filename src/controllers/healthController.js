const mongoose = require('mongoose');

function getHealth(_req, res) {
  const dbState = mongoose.connection.readyState;
  const dbOk = dbState === 1;

  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    database: dbOk ? 'connected' : 'disconnected',
  });
}

module.exports = { getHealth };
