const {
    Client,
    GatewayIntentBits,
    REST,
    Routes,
    SlashCommandBuilder
} = require('discord.js');

const TOKEN = "YOUR_BOT_TOKEN";
const CLIENT_ID = "YOUR_CLIENT_ID";

const GUILD_ID = "1479320102745800838";
const ROLE_ID = "1486549522803982396";
const OWNER_ID = "991342063423586384";

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

// register command
const rest = new REST({ version: '10' }).setToken(TOKEN);

(async () => {
    try {
        await rest.put(
            Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
            {
                body: [
                    new SlashCommandBuilder()
                        .setName('setroleperms')
                        .setDescription('apply perms to all channels')
                        .toJSON()
                ]
            }
        );

        console.log("slash command ready");
    } catch (e) {
        console.error("command register failed:", e);
    }
})();

client.once('ready', () => {
    console.log(`logged in as ${client.user.tag}`);
});

client.on('interactionCreate', async (interaction) => {
    if (!interaction.isChatInputCommand()) return;
    if (interaction.commandName !== 'setroleperms') return;

    if (interaction.user.id !== OWNER_ID) {
        return interaction.reply({ content: "nope", ephemeral: true });
    }

    if (interaction.guildId !== GUILD_ID) {
        return interaction.reply({ content: "wrong server", ephemeral: true });
    }

    await interaction.reply({ content: "working...", ephemeral: true });

    const role = interaction.guild.roles.cache.get(ROLE_ID);
    if (!role) {
        return interaction.editReply("role missing");
    }

    let done = 0;
    let failed = 0;

    const start = Date.now();
    const channels = interaction.guild.channels.cache;

    for (const [, ch] of channels) {
        try {
            await ch.permissionOverwrites.edit(role, {
                ViewChannel: true,
                SendMessages: true,
                ManageMessages: true,
                Connect: true,
                Speak: true
            });

            done++;

            // small occasional log
            if (done % 15 === 0) {
                console.log(`progress: ${done}/${channels.size}`);
            }

        } catch (err) {
            failed++;
            console.log(`fail: ${ch.name} (${ch.id}) -> ${err.message}`);
        }
    }

    const time = Date.now() - start;

    console.log(`finished | ok: ${done} | fail: ${failed} | ${time}ms`);

    await interaction.editReply(
        `done\nok: ${done}\nfail: ${failed}\ntime: ${time}ms`
    );
});

client.login(TOKEN);
