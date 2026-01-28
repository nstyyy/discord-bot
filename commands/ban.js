const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Bannir un membre')
        .addUserOption(opt => opt.setName('cible').setDescription('Le membre à bannir').setRequired(true))
        .addStringOption(opt => opt.setName('raison').setDescription('Raison du ban'))
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

    async execute(interaction) {
        const member = interaction.options.getMember('cible');
        const reason = interaction.options.getString('raison') || 'Aucune raison fournie';

        if (!member.bannable) return interaction.reply({ content: "Je ne peux pas bannir cet utilisateur.", ephemeral: true });

        await member.ban({ reason });
        await interaction.reply({ content: `🔨 **${member.user.tag}** a été banni.\nRaison : ${reason}` });
    },
};