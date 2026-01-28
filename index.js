const fs = require('node:fs');
const { 
    Client, 
    Collection, 
    GatewayIntentBits, 
    EmbedBuilder, 
    ActionRowBuilder, 
    ButtonBuilder, 
    ButtonStyle, 
    StringSelectMenuBuilder, 
    StringSelectMenuOptionBuilder, 
    ChannelType, 
    PermissionFlagsBits 
} = require('discord.js');
require('dotenv').config();

// Connexion Mongo DB
const mongoose = require('mongoose');
const User = require('./models/User');

// Connexion MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('🍃 Connecté à MongoDB'))
    .catch(err => console.error('Erreur MongoDB:', err));

// Initialisation du Client avec les Intents nécessaires
const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds, 
        GatewayIntentBits.GuildMessages, 
        GatewayIntentBits.MessageContent 
    ] 
});

// --- CHARGEMENT DES COMMANDES ---
client.commands = new Collection();
const commandFiles = fs.readdirSync('./commands').filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
    const filePath = `./commands/${file}`;
    const command = require(filePath);
    if ('data' in command && 'execute' in command) {
        client.commands.set(command.data.name, command);
    } else {
        console.log(`⚠️ La commande à ${filePath} manque de "data" ou "execute".`);
    }
}

client.once('ready', () => {
    console.log(`🤖 Bot en ligne sous le nom de ${client.user.tag}!`);
});

// --- GESTION DES INTERACTIONS ---
client.on('interactionCreate', async interaction => {
    
    // 1. COMMANDES SLASH (/)
    if (interaction.isChatInputCommand()) {
        const command = client.commands.get(interaction.commandName);
        if (!command) return;

        try {
            await command.execute(interaction);
        } catch (error) {
            console.error(error);
            await interaction.reply({ content: 'Une erreur est survenue lors de l\'exécution.', ephemeral: true });
        }
    }

    // 2. CLIC SUR LE BOUTON "OUVRIR UN TICKET"
    if (interaction.isButton() && interaction.customId === 'open_ticket') {
        // Vérification d'un ticket déjà existant
        const existingChannel = interaction.guild.channels.cache.find(c => 
            c.name === `ticket-${interaction.user.username.toLowerCase()}`
        );

        if (existingChannel) {
            return interaction.reply({ content: '❌ Vous avez déjà un ticket ouvert !', ephemeral: true });
        }

        // Menu de sélection pour la raison
        const select = new StringSelectMenuBuilder()
            .setCustomId('ticket_reason')
            .setPlaceholder('Choisissez la raison de votre ticket')
            .addOptions(
                new StringSelectMenuOptionBuilder().setLabel('Demandes').setValue('Demandes').setEmoji('📝'),
                new StringSelectMenuOptionBuilder().setLabel('Problèmes rencontrés').setValue('Problèmes rencontrés').setEmoji('⚠️'),
                new StringSelectMenuOptionBuilder().setLabel('Support').setValue('Support').setEmoji('🛠️'),
                new StringSelectMenuOptionBuilder().setLabel('Autres').setValue('Autres').setEmoji('📁'),
            );

        const row = new ActionRowBuilder().addComponents(select);
        await interaction.reply({ content: 'Veuillez choisir une catégorie pour votre ticket :', components: [row], ephemeral: true });
    }

    // 3. SELECTION DE LA RAISON (TICKET)
    if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_reason') {
        const reason = interaction.values[0];
        const staffRoles = process.env.STAFF_ROLE_IDS ? process.env.STAFF_ROLE_IDS.split(',') : [];

        // Configuration des permissions (Tout le monde non, l'auteur oui, le staff oui)
        const permissions = [
            { id: interaction.guild.roles.everyone, deny: [PermissionFlagsBits.ViewChannel] },
            { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
        ];

        staffRoles.forEach(roleId => {
            permissions.push({
                id: roleId.trim(),
                allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory]
            });
        });

        // Création du canal dans la catégorie configurée
        try {
            const channel = await interaction.guild.channels.create({
                name: `ticket-${interaction.user.username}`,
                type: ChannelType.GuildText,
                parent: process.env.TICKET_CATEGORY_ID,
                permissionOverwrites: permissions,
            });

            const ticketEmbed = new EmbedBuilder()
                .setTitle(`🎫 Ticket | ${reason}`)
                .setDescription(`Bonjour <@${interaction.user.id}>,\n\nMerci d'avoir contacté le support. Un membre du staff va s'occuper de vous concernant votre demande : **${reason}**.`)
                .setColor(0x0099FF)
                .setThumbnail(interaction.guild.iconURL())
                .setTimestamp();

            const closeRow = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId('close_ticket')
                    .setLabel('Fermer le ticket')
                    .setEmoji('🔒')
                    .setStyle(ButtonStyle.Danger)
            );

            const staffMentions = staffRoles.map(id => `<@&${id.trim()}>`).join(' ');
            
            await channel.send({ 
                content: `${staffMentions} | <@${interaction.user.id}>`, 
                embeds: [ticketEmbed], 
                components: [closeRow] 
            });

            await interaction.update({ content: `✅ Votre ticket a été créé : ${channel}`, components: [], ephemeral: true });

        } catch (error) {
            console.error(error);
            await interaction.reply({ content: 'Erreur lors de la création du ticket. Vérifiez les permissions du bot et les IDs dans le .env.', ephemeral: true });
        }
    }

    // 4. FERMETURE DU TICKET (Avec Logs/Transcript)
    if (interaction.isButton() && interaction.customId === 'close_ticket') {
        await interaction.reply('🔒 Archivage et fermeture du ticket en cours...');

        const logChannel = interaction.guild.channels.cache.get(process.env.TICKET_LOG_CHANNEL_ID);
        
        // 1. Récupérer tous les messages du salon (limite à 100 messages ici pour l'exemple)
        const messages = await interaction.channel.messages.fetch({ limit: 100 });
        
        // 2. Formater le contenu du texte (du plus vieux au plus récent)
        let transcript = `Transcript du ticket : ${interaction.channel.name}\n`;
        transcript += `Fermé par : ${interaction.user.tag}\n`;
        transcript += `Date : ${new Date().toLocaleString()}\n`;
        transcript += `--------------------------------------------------\n\n`;

        const reversedMessages = messages.reverse();
        reversedMessages.forEach(msg => {
            transcript += `[${msg.createdAt.toLocaleString()}] ${msg.author.tag}: ${msg.content}\n`;
            if (msg.attachments.size > 0) {
                msg.attachments.forEach(attachment => transcript += `[IMAGE/FICHIER] : ${attachment.url}\n`);
            }
        });

        // 3. Créer le nom du fichier
        const fileName = `transcript-${interaction.channel.name}.txt`;
        const filePath = `./${fileName}`;

        // 4. Écrire le fichier et l'envoyer
        fs.writeFileSync(filePath, transcript);

        if (logChannel) {
            const logEmbed = new EmbedBuilder()
                .setTitle('📁 Ticket Archivé')
                .setDescription(`Le ticket **${interaction.channel.name}** a été fermé par <@${interaction.user.id}>.`)
                .setColor(0x2F3136)
                .setTimestamp();

            await logChannel.send({ 
                embeds: [logEmbed], 
                files: [filePath] 
            });
        }

        // 5. Supprimer le fichier temporaire du PC et le salon après 5 secondes
        setTimeout(() => {
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
            interaction.channel.delete().catch(e => console.log("Erreur suppression canal :", e));
        }, 5000);
    }

    // --- GESTION DU BLACKJACK ---
    if (interaction.isButton() && interaction.customId.startsWith('bj_')) {
        // Seul celui qui a lancé la partie peut cliquer
        if (!interaction.message.embeds[0].footer.text.includes(interaction.user.username)) {
            return interaction.reply({ content: "Ce n'est pas ta partie !", ephemeral: true });
        }

        const bj = require('./commands/blackjack.js').utils;
        const embed = interaction.message.embeds[0];
        
        // On extrait les cartes actuelles de l'Embed
        const parseHand = (str) => str.split(' ').filter(c => c !== '🎴').map(c => ({ value: c.slice(0, -2), suit: c.slice(-2) }));
        let playerHand = parseHand(embed.fields[0].value);
        let dealerHand = parseHand(embed.fields[1].value);
        let deck = bj.createDeck(); // On simule un nouveau deck pour simplifier ici

        if (interaction.customId === 'bj_hit') {
            playerHand.push(bj.drawCard(deck));
            const score = bj.calculateScore(playerHand);

            if (score > 21) {
                const finalEmbed = bj.createBlackjackEmbed(interaction.user, playerHand, dealerHand, true);
                finalEmbed.setDescription('💥 **Bust ! Tu as dépassé 21. Le bot gagne.**');
                return interaction.update({ embeds: [finalEmbed], components: [] });
            }

            const newEmbed = bj.createBlackjackEmbed(interaction.user, playerHand, dealerHand, false);
            await interaction.update({ embeds: [newEmbed] });

        } else if (interaction.customId === 'bj_stand') {
            let dScore = bj.calculateScore(dealerHand);
            let pScore = bj.calculateScore(playerHand);

            // Le bot tire jusqu'à avoir au moins 17
            while (dScore < 17) {
                dealerHand.push(bj.drawCard(deck));
                dScore = bj.calculateScore(dealerHand);
            }

            const finalEmbed = bj.createBlackjackEmbed(interaction.user, playerHand, dealerHand, true);
            
            if (dScore > 21 || pScore > dScore) {
                finalEmbed.setDescription('🏆 **Félicitations, tu as gagné !**');
            } else if (dScore === pScore) {
                finalEmbed.setDescription('🤝 **Égalité (Push) !**');
            } else {
                finalEmbed.setDescription('🤖 **Le bot gagne la main.**');
            }

            await interaction.update({ embeds: [finalEmbed], components: [] });
        }
    }
});

client.on('messageCreate', async (message) => {
    if (message.author.bot || !message.guild) return;

    const xpToGive = Math.floor(Math.random() * 11) + 15; // Entre 15 et 25 XP
    
    // On cherche l'utilisateur en DB, sinon on le crée
    let userData = await User.findOne({ guildId: message.guild.id, userId: message.author.id });

    if (!userData) {
        userData = new User({ guildId: message.guild.id, userId: message.author.id, xp: xpToGive });
        await userData.save();
    } else {
        // Cooldown de 1 minute pour éviter le spam
        if (Date.now() - userData.lastMessage < 60000) return;

        userData.xp += xpToGive;
        userData.lastMessage = Date.now();

        // Calcul du niveau (Exemple simple : palier de 1000 XP)
        const nextLevelXP = userData.level * 1000;
        if (userData.xp >= nextLevelXP) {
            userData.level += 1;
            message.reply(`Félicitations ${message.author} ! Tu passes au **niveau ${userData.level}** ! 🎉`);
        }

        await userData.save();
    }
});

client.login(process.env.TOKEN);