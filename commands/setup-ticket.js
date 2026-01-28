const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-ticket')
        .setDescription('Envoie l\'embed de création de ticket')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setTitle('🎫 Support | Ouverture de Ticket')
            .setDescription('Besoin d\'aide ? Cliquez sur le bouton ci-dessous pour ouvrir un ticket.\n\n*Rappel : Un seul ticket par utilisateur.*')
            .setColor(0x0099FF) // Bleu
            .setThumbnail(interaction.guild.iconURL())
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('open_ticket')
                .setLabel('Ouvrir un ticket')
                .setEmoji('📩')
                .setStyle(ButtonStyle.Primary)
        );

        await interaction.reply({ content: 'Système de ticket envoyé !', ephemeral: true });
        await interaction.channel.send({ embeds: [embed], components: [row] });
    },
};