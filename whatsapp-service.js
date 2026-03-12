const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const cron = require('node-cron');
const express = require('express');

const app = express();
app.use(express.json());

const client = new Client({
    authStrategy: new LocalAuth()
});

client.on('qr', (qr) => {
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log("WhatsApp automation service ready");
});

client.on('message', async message => {
    if(message.body.toLowerCase() === "ping"){
        await message.reply("pong 🏓");
    }
});

client.initialize();

/* ---------- API ---------- */

app.post('/send', async (req, res) => {

    const { number, message } = req.body;

    try {

        const chatId = number.replace("+","") + "@c.us";

        console.log("Sending message to:", chatId);

        await client.sendMessage(chatId, message);

        res.json({status:"sent"});

    } catch (err) {

        console.error("Send error:", err);

        res.json({status:"error", error: err.message});
    }

});



app.post('/schedule', (req, res) => {

    const { number, message, cronTime } = req.body;

    cron.schedule(cronTime, async () => {

        const chatId = number + "@c.us";
        await client.sendMessage(chatId, message);

        console.log("Scheduled message sent");

    });

    res.json({status: "scheduled"});

});

app.listen(3000, () => {

    console.log("WhatsApp API running on port 3000");

});