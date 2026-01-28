const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unmute')
        .setDescription('Redonner la parole à un membre')
        .addUserOption(opt => opt.setName('cible').setDescription('Le membre à unmute').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        const member = interaction.options.getMember('cible');
        const roleId = process.env.MUTE_ROLE_ID;

        await member.roles.remove(roleId);
        await interaction.reply({ content: `🔊 **${member.user.tag}** peut de nouveau parler.` });
    },
};