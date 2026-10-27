// ==========================================
// 1. CRYPTO MODULE (Password Hashing & Tokens)
// ==========================================
const crypto = require('crypto');
const hashPassword = (password) => crypto.createHash('sha256').update(password).digest('hex');
const generateToken = () => crypto.randomBytes(32).toString('hex');

// ==========================================
// 2. FILE SYSTEM MODULE (Database & Logging)
// ==========================================
const fs = require('fs');
// Appending API logs to a text file
fs.appendFile('server_log.txt', `[${new Date().toISOString()}] API Request\n`, (err) => {});
// Reading our JSON database
const readData = () => JSON.parse(fs.readFileSync('data.json', 'utf8'));

// ==========================================
// 3. EVENTS MODULE (Asynchronous Event Emitter)
// ==========================================
const EventEmitter = require('events');
const emitter = new EventEmitter();
// Triggering the event on booking
emitter.emit('bookingCreated', '12345');
// Listening and logging the event
emitter.on('bookingCreated', (id) => console.log(`New booking: ${id}`));

// ==========================================
// 4. READLINE MODULE (Interactive Admin CLI)
// ==========================================
const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.on('line', (input) => {
    if (input === 'status') console.log(`📊 STATUS: System is running`);
});