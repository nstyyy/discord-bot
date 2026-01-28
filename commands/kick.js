const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Exclure un membre')
        .addUserOption(opt => opt.setName('cible').setDescription('Le membre à kick').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),

    async execute(interaction) {
        const member = interaction.options.getMember('cible');
        if (!member.kickable) return interaction.reply({ content: "Impossible de kick cet utilisateur.", ephemeral: true });

        await member.kick();
        await interaction.reply({ content: `✅ **${member.user.tag}** a été expulsé.` });
    },
};