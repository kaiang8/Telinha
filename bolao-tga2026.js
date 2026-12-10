// Bolão da The Game Awards 2026: as categorias e os indicados (conferidos no GamesBeat e no
// Game Informer, que publicaram a lista oficial em 17/11/2026). Só texto: sem capas nem logos.
// pts = quanto vale acertar a categoria (o Jogo do Ano vale 5, as outras 1).
// A ordem das categorias e dos indicados NÃO pode mudar depois que alguém votar
// (os votos guardam a posição).
'use strict';

const cats = [
  ['Jogo do Ano', 5, ['007 First Light', 'Control Resonant', 'Grand Theft Auto VI', 'Phantom Blade Zero', 'Resident Evil Requiem', 'The Legend of Zelda: Ocarina of Time']],
  ['Melhor Direção de Jogo', 1, ['Control Resonant', 'Grand Theft Auto VI', 'Phantom Blade Zero', 'Pragmata', 'Resident Evil Requiem']],
  ['Melhor Narrativa', 1, ['007 First Light', 'Control Resonant', 'Grand Theft Auto VI', 'Resident Evil Requiem', 'The Blood of Dawnwalker']],
  ['Melhor Direção de Arte', 1, ['Control Resonant', 'Grand Theft Auto VI', 'Mouse: P.I. For Hire', 'Phantom Blade Zero', 'The Legend of Zelda: Ocarina of Time']],
  ['Melhor Trilha Sonora', 1, ['Ace Combat 8: Wings of Theve', 'Grand Theft Auto VI', 'Mixtape', 'Phantom Blade Zero', 'The Legend of Zelda: Ocarina of Time']],
  ['Melhor Design de Áudio', 1, ['Ace Combat 8: Wings of Theve', 'Control Resonant', 'Grand Theft Auto VI', 'Resident Evil Requiem', 'Star Wars: Galactic Racer']],
  ['Melhor Atuação', 1, ["Angela Sant'Albano (Resident Evil Requiem)", "Liam McIntyre (Marvel's Wolverine)", 'Manni L. Perez (Grand Theft Auto VI)', 'Patrick Gibson (007 First Light)', 'Rahul Kohli (Saros)']],
  ['Games for Impact', 1, ['Big Walk', 'Cairn', 'Forever Ago', 'Life is Strange: Reunion', "Lily's World XD", 'Mixtape']],
  ['Melhor Jogo Contínuo', 1, ['Arc Raiders', 'Final Fantasy XIV', 'Fortnite', "No Man's Sky", 'The Witcher 3: Wild Hunt']],
  ['Melhor Suporte à Comunidade', 1, ['Crimson Desert', 'Helldivers 2', "No Man's Sky", 'The Witcher 3: Wild Hunt', 'Warframe']],
  ['Melhor Jogo Independente', 1, ['Big Walk', 'Cairn', 'Denshattack!', 'Mewgenics', 'Mina the Hollower']],
  ['Melhor Estreia Indie', 1, ['Dressmaker', 'Esoteric Ebb', 'Orbitals', 'Replaced', 'Silver Pines']],
  ['Melhor Jogo Mobile', 1, ['Arknights: Endfield', 'Monster Hunter Outlanders', 'Neverness to Everness', 'Pokémon Champions', 'Where Winds Meet']],
  ['Melhor Jogo VR/AR', 1, ['Forefront', 'Into the Radius 2', 'Little Nightmares VR: Altered Echoes', 'Teenage Mutant Ninja Turtles: Empire City', 'Thief VR: Legacy of Shadow']],
  ['Melhor Jogo de Ação', 1, ['Ace Combat 8: Wings of Theve', 'Gears of War: E-Day', 'Onimusha: Way of the Sword', 'Phantom Blade Zero', 'Saros']],
  ['Melhor Ação/Aventura', 1, ['007 First Light', 'Control Resonant', 'Grand Theft Auto VI', 'Pragmata', 'Resident Evil Requiem', 'The Legend of Zelda: Ocarina of Time']],
  ['Melhor RPG', 1, ['Final Fantasy Resonance', "Fire Emblem: Fortune's Weave", 'Monster Hunter Stories 3: Twisted Reflection', 'The Blood of Dawnwalker', 'Trails in the Sky 2nd Chapter']],
  ['Melhor Jogo de Luta', 1, ['2XKO', 'Avatar Legends: The Fighting Game', 'Invincible VS', 'Marvel Tōkon: Fighting Souls', "My Hero Academia: All's Justice"]],
  ['Melhor Jogo para a Família', 1, ['Big Walk', 'Lego Batman: Legacy of the Dark Knight', 'Nintendo Switch Sports Resort', 'Pokémon Pokopia', 'Yoshi and the Mysterious Book']],
  ['Melhor Simulação/Estratégia', 1, ['Mewgenics', 'Planet Zoo 2', 'Pokémon Pokopia', 'Slay the Spire 2', 'Star Wars Zero Company']],
  ['Melhor Esporte/Corrida', 1, ['EA Sports FC 27', 'Forza Horizon 6', 'Nintendo Switch Sports Resort', 'Screamer', 'Star Wars: Galactic Racer']],
  ['Melhor Multiplayer', 1, ['Big Walk', 'Call of Duty: Modern Warfare 4', 'Gears of War: E-Day', 'Marathon', 'Meccha Chameleon', 'Orbitals']],
  ['Melhor Adaptação', 1, ['Cyberpunk: Edgerunners (2ª temporada)', 'Fallout (2ª temporada)', 'Mortal Kombat II', 'Resident Evil (filme)', 'The Super Mario Galaxy Movie']],
  ['Mais Aguardado', 1, ['Fable', 'Final Fantasy VII Revelation', 'God of War Laufey', 'Resident Evil Veronica', 'The Witcher 4']],
  ['Inovação em Acessibilidade', 1, ["Assassin's Creed Black Flag Resynced", 'Forza Horizon 6', 'Gears of War: E-Day', "Marvel's Wolverine", 'Rhythm Heaven Groove']],
  ['Melhor Criação de Usuário', 1, ['A Dream of Silence: Revamped (Baldur\'s Gate 3)', 'Create Aeronautics (Minecraft)', 'Nopixel V (GTA Online)', 'Star Wars Droid Tycoon (Fortnite)', 'TTK Testing (Roblox)']],
  ['Criador de Conteúdo do Ano', 1, ['CDawg', 'Cellbit', 'IShowSpeed', 'LilSimsie', 'OhnePixel']],
  ['Melhor Jogo de eSports', 1, ['Counter-Strike 2', 'Dota 2', 'League of Legends', 'Mobile Legends: Bang Bang', 'Valorant']],
  ['Melhor Atleta de eSports', 1, ['Chovy (Gen.G)', 'donk (Team Spirit)', 'Erde (LOUD)', 'Yatoro (Team Spirit)', 'ZywOo (Team Vitality)']],
  ['Melhor Time de eSports', 1, ['Gen.G (League of Legends)', 'LOUD (Valorant)', 'Team Falcons (Counter-Strike 2)', 'Team Falcons (Rocket League)', 'Team Spirit (Dota 2)', 'Team Vitality (Counter-Strike 2)']],
].map(([nome, pts, op]) => ({ nome, pts, op }));

module.exports = {
  titulo: 'Bolão The Game Awards 2026',
  canal: 'tga-2026',
  // a votação fecha 5 minutos antes do show (21h30 em Brasília = 16h30 em Los Angeles)
  fecha: Date.parse('2026-12-10T21:25:00-03:00'),
  cats,
};
