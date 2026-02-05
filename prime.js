const { Telegraf, Markup } = require('telegraf');
const axios = require('axios');
const moment = require('moment-timezone');
const config = require('./config');

const bot = new Telegraf(config.botToken);
const startTime = new Date();

// Fungsi hitung Runtime
function getRuntime() {
    const now = new Date();
    const diff = now - startTime;
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return `${hours}j ${minutes}m ${seconds}s`;
}

// Handler Start dengan Foto + Caption
bot.start((ctx) => {
    const caption = `
┏━━━ [ BOT INFORMASI ]
┃ DEV : ${config.ownerTag}
┃ LANGUAGE : Javascript
┃ RUN TIME : ${getRuntime()}
┃ MODE BOT : ${config.mode}
┃ NAME BOT : ${config.botName}
┗━━━ 

╭───「 ALL FITUR 」
├ /iqc - SS WA iPhone (Coming Soon)
├ /sticker - Image to Sticker
├ /img - Sticker to Image
├ /code - Text to Barcode
╰──── [ THANK YOU ]
    `;

    ctx.replyWithPhoto(config.thumbUrl, {
        caption: caption,
        ...Markup.inlineKeyboard([
            [Markup.button.url('Owner', `https://t.me/${config.ownerTag.replace('@','')}`)]
        ])
    });
});

// --- [ FITUR /STICKER ] ---
bot.command('sticker', async (ctx) => {
    const msg = ctx.message.reply_to_message;
    if (!msg || !msg.photo) return ctx.reply('Balas foto dengan perintah /sticker');
    
    ctx.reply('⏳ Mohon tunggu, sedang memproses sticker...');
    const fileId = msg.photo[msg.photo.length - 1].file_id;
    const fileUrl = await ctx.telegram.getFileLink(fileId);
    
    await ctx.replyWithSticker(fileUrl.href);
});

// --- [ FITUR /IMG ] ---
bot.command('img', async (ctx) => {
    const msg = ctx.message.reply_to_message;
    if (!msg || !msg.sticker) return ctx.reply('Balas sticker dengan perintah /img');
    
    ctx.reply('⏳ Mohon tunggu, mengubah sticker ke foto...');
    const fileId = msg.sticker.file_id;
    const fileUrl = await ctx.telegram.getFileLink(fileId);
    
    await ctx.replyWithPhoto(fileUrl.href);
});

// --- [ FITUR /CODE ] ---
bot.command('code', async (ctx) => {
    const text = ctx.message.text.split(' ').slice(1).join(' ');
    if (!text) return ctx.reply('Contoh: /code Nama Saya Prime');
    
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(text)}`;
    await ctx.replyWithPhoto(qrUrl, { caption: `✅ Barcode Berhasil Dibuat!\nIsi: ${text}` });
});

// --- [ FITUR /IQC ] ---
bot.command('iqc', (ctx) => {
    ctx.reply('🛠 Fitur SS WA iPhone memerlukan integrasi API khusus. Sedang dalam pengembangan!');
});

// Launching
bot.launch().then(() => {
    console.log(`
========================================
   ${config.botName} IS ONLINE
   Runtime: ${getRuntime()}
========================================
    `);
});

// Graceful stop
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
