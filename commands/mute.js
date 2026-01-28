const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('mute')
        .setDescription('Mute un membre')
        .addUserOption(opt => opt.setName('cible').setDescription('Le membre à mute').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        const member = interaction.options.getMember('cible');
        const roleId = process.env.MUTE_ROLE_ID;
        
        if (!roleId) return interaction.reply({ content: "Erreur : ID de rôle Mute non configuré.", ephemeral: true });

        await member.roles.add(roleId);
        await interaction.reply({ content: `🔇 **${member.user.tag}** est maintenant mute.` });
    },
};