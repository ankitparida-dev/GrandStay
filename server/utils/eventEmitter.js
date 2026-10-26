const EventEmitter = require('events');
const logActivity = require('./logger');

const emitter = new EventEmitter();

emitter.on('userRegistered', (email) => logActivity(`New user registered: ${email}`));
emitter.on('bookingCreated', (id) => logActivity(`New booking confirmed: ID ${id}`));

module.exports = emitter;