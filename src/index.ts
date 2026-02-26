import { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder } from "discord.js";
import type { Interaction } from "discord.js";  // <-- тип импортируется отдельно
require('dotenv').config();
const axios = require('axios');


// Discord token is required.
if (!process.env.DISCORD_TOKEN) {
    throw new Error("DISCORD_TOKEN environment variable missing.");
}

// создаём клиент
const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
});

// события
const onReady = () => {
    console.log("Connected");
    if (client.user) {
        console.log(`Logged in as ${client.user.tag}.`);
    }
};

const fortunes = [
    "🎁 Мама просит помочь по дому… снова. Похоже, ты сегодня раб домашнего фронта.",
    "🌟 Сегодня друг случайно скажет что-то умное. Удивительно, правда?",
    "💡 Вдохновение придёт, когда кто-то наконец перестанет говорить чушь.",
    "🛤 Сегодня день решений: либо действуй, либо снова будешь ныть в чате.",
    "🍀 Удача с тобой… пока твой сосед не решит устроить апокалипсис шумом.",
    "🔥 Твоя идея странная, но кто-то обязательно притворится, что это круто.",
    "💣 Судьба подкинет момент для эпичной шутки… над тобой, конечно.",
    "🌈 Даже если день идёт плохо, кто-то обязательно умудрится сделать хуже.",
    "🍕 Родня зовёт на ужин, а ты решаешь: съесть или страдать от голода и обиды одновременно.",
    "💡 Сегодня кто-то случайно сделает что-то полезное… и ты удивишься.",
    "🎮 Мечты о спокойном вечере с друзьями сбудутся… если интернет решит не подвести.",
    "🛡 Помощь придёт от того, кого ты меньше всего ожидал… и будет в два раза хуже.",
    "⚡ Сегодня шанс на смешной фейл выше, чем на что-то полезное.",
    "🌟 Друг скажет что-то странное, и это станет твоей новой болью в жизни.",
    "🎁 Судьба подарит радость… или просто очередной повод злиться на мир.",
    "💀 Кто-то устроит забавное недоразумение… за твой счёт, конечно.",
    "🕹 Мама попросит объяснить что-то простое, а ты только запутаешь её ещё сильнее.",
    "🍀 Удача рядом, пока кто-то не решит всё испортить своим вмешательством.",
    "💡 Вдохновение придёт, но только если ты переживёшь ещё одну неделю идиотизма вокруг.",
    "🛤 Сегодня день для смелых шагов… если осмелишься вынести мусор первым.",
    "🔥 Кто-то устроит комедийный фейл… и ты будешь смеяться, хотя это больно.",
    "🎮 Друг придёт с идеями, которые ты ненавидишь, но притворишься, что круто.",
    "⚡ Сегодня твой юмор спасёт день… или похоронит его окончательно.",
    "🌈 Судьба подкинет возможность повеселиться с близкими… и пожалеть об этом через 5 минут.",
    "🎁 Родня предложит помощь… и испортит всё на ровном месте.",
    "💀 Кто-то случайно создаст идеальный повод для сарказма в твою сторону.",
    "🕹 Даже если планы рушатся, найдётся способ, как сделать всё ещё хуже.",
    "🍀 Удача в мелочах: кофе есть, но кто-то пролил его на твой ноутбук.",
    "💡 Вдохновение придёт… но только если переживёшь всех идиотов вокруг.",
    "🛤 Сегодня день для маленьких подвигов: выжить без конфликта с родственниками.",
    "🔥 Смешная ситуация станет твоим секретным оружием… против собственного настроения.",
    "🎮 Друг случайно сделает что-то странное… и ты запомнишь это навсегда.",
    "⚡ Даже обычный день может превратиться в кошмар… но весёлый кошмар.",
    "🌈 Родня удивится твоей изобретательности… и сразу предложит 100 глупых идей.",
    "🎁 Судьба шепчет: «Улыбнись, даже если мир хочет сломать твой день».",
    "💣 Сегодня момент для неожиданных поворотов… которые испортят твою стратегию.",
    "💡 Вдохновение придёт… но только если ты переживёшь ещё один поток тупых вопросов.",
    "🕹 Маленькая победа в буднях подарит большое раздражение тем, кто рядом.",
    "🍀 Удача рядом, пока кто-то случайно не решит испортить тебе настроение.",
    "🛤 Сегодня день для экспериментов: попробуй не сгореть от идиотизма вокруг.",
    "🔥 Смешной случай поможет разрядить напряжение… или добавит его вдвойне.",
];

// 1️⃣ Регистрация глобальной slash-команды /fortune
const commands = [
    new SlashCommandBuilder()
        .setName("fortune")
        .setDescription("Узнай свой прогноз на день")
].map(cmd => cmd.toJSON());

const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);

(async () => {
    try {
        console.log("Registering global slash commands...");
        await rest.put(
            Routes.applicationCommands(process.env.CLIENT_ID!),
            { body: commands }
        );
        console.log("Global commands registered successfully!");
    } catch (err) {
        console.error(err);
    }
})();

async function getFreeGames() {
    const options = {
        method: 'GET',
        url: 'https://game-deals-freebies-api.p.rapidapi.com/epic',
        headers: {
            'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
            'X-RapidAPI-Host': 'game-deals-freebies-api.p.rapidapi.com'
        }
    };

    try {
        const response = await axios.request(options);
        return response.data.active;
    } catch (error) {
        console.error('API Error:', error);
        return [];
    }
}


// 2️⃣ Обработка интеракций (Slash-команд)
client.on("interactionCreate", async (interaction: Interaction) => {
    if (!interaction.isChatInputCommand()) return;

    if (interaction.commandName === "fortune") {
        const fortune = fortunes[Math.floor(Math.random() * fortunes.length)];
        await interaction.reply(fortune!);
    }
});

// 3️⃣ Обработка текстовых сообщений
client.on("messageCreate", (message) => {
    if (message.author.bot) return;

    if (message.content.toLowerCase() === "сосал?") {
        message.reply("Да, было.");
        return;
    }

    // текстовая версия /fortune
    if (message.content.trim() === "/fortune") {
        const fortune = fortunes[Math.floor(Math.random() * fortunes.length)];
        message.reply(fortune!);
    }

    console.log(`Received message: ${message.content}`);
});

// 4️⃣ Готовность бота
client.on("ready", () => {
    console.log(`Connected as ${client.user?.tag}`);
});

client.login(process.env.DISCORD_TOKEN);