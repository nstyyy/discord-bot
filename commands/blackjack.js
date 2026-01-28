const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('blackjack')
        .setDescription('Jouer une partie de Blackjack contre le bot'),

    async execute(interaction) {
        if (interaction.channelId !== process.env.BLACKJACK_CHANNEL_ID) {
            return interaction.reply({ content: `Veuillez jouer dans le salon <#${process.env.BLACKJACK_CHANNEL_ID}>`, ephemeral: true });
        }

        const deck = createDeck();
        const playerHand = [drawCard(deck), drawCard(deck)];
        const dealerHand = [drawCard(deck), drawCard(deck)];

        const embed = createBlackjackEmbed(interaction.user, playerHand, dealerHand, false);
        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('bj_hit').setLabel('Tirer (Hit)').setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId('bj_stand').setLabel('Rester (Stand)').setStyle(ButtonStyle.Secondary)
        );

        await interaction.reply({ embeds: [embed], components: [row] });
    },
};

// Fonctions utilitaires pour les cartes
function createDeck() {
    const suits = ['♠️', '♥️', '♦️', '♣️'];
    const values = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
    let deck = [];
    for (let suit of suits) {
        for (let value of values) deck.push({ value, suit });
    }
    return deck.sort(() => Math.random() - 0.5);
}

function drawCard(deck) { return deck.pop(); }

function calculateScore(hand) {
    let score = 0;
    let aces = 0;
    for (let card of hand) {
        if (['J', 'Q', 'K'].includes(card.value)) score += 10;
        else if (card.value === 'A') { score += 11; aces++; }
        else score += parseInt(card.value);
    }
    while (score > 21 && aces > 0) { score -= 10; aces--; }
    return score;
}

function createBlackjackEmbed(user, playerHand, dealerHand, showAllDealer) {
    const pScore = calculateScore(playerHand);
    const dScore = showAllDealer ? calculateScore(dealerHand) : '??';
    
    const dDisplay = showAllDealer 
        ? dealerHand.map(c => `${c.value}${c.suit}`).join(' ') 
        : `${dealerHand[0].value}${dealerHand[0].suit} 🎴`;

    return new EmbedBuilder()
        .setTitle('🃏 Blackjack')
        .setColor(showAllDealer ? (pScore > 21 || (dScore <= 21 && dScore > pScore) ? 0xFF0000 : 0x00FF00) : 0x0099FF)
        .addFields(
            { name: `Tes mains (${pScore})`, value: playerHand.map(c => `${c.value}${c.suit}`).join(' '), inline: true },
            { name: `Main du Bot (${dScore})`, value: dDisplay, inline: true }
        )
        .setFooter({ text: `Joueur : ${user.username}` });
}

// On exporte aussi les fonctions pour les utiliser dans index.js
module.exports.utils = { createDeck, drawCard, calculateScore, createBlackjackEmbed };