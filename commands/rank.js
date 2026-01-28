const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const User = require('../models/User');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('rank')
        .setDescription('Affiche ton niveau et ton XP'),

    async execute(interaction) {
        const userData = await User.findOne({ 
            guildId: interaction.guild.id, 
            userId: interaction.user.id 
        });

        if (!userData) return interaction.reply("Tu n'as pas encore d'XP. Envoie quelques messages !");

        const nextLevelXP = userData.level * 1000;

        const embed = new EmbedBuilder()
            .setTitle(`Profil de ${interaction.user.username}`)
            .setColor(0x00FF00)
            .addFields(
                { name: 'Niveau', value: `${userData.level}`, inline: true },
                { name: 'XP Totale', value: `${userData.xp}`, inline: true },
                { name: 'Prochain niveau', value: `${userData.xp}/${nextLevelXP} XP`, inline: false }
            )
            .setThumbnail(interaction.user.displayAvatarURL());

        await interaction.reply({ embeds: [embed] });
    },
};