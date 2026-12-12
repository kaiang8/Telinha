// Kits de prêmio dos eventos (bolões). Cada kit tem 3 peças do mesmo tema: moldura de avatar,
// borda do miniperfil e título. A arte fica em public/premios/ e a animação no app.js e no style.css
// (procure por "KITS"). O admin escolhe o kit ao criar o evento; o 1º lugar ganha para sempre.
// O id não pode mudar: ele fica guardado nos eventos.
// cores (opcional): o campeão pode trocar as cores principais do kit; os valores são as cores da arte.
'use strict';

module.exports = [
  { id: 'tga', nome: 'Gamer (TGA 2026)' },
  { id: 'cinema', nome: 'Cinema' },
  { id: 'medieval', nome: 'Fantasia medieval' },
  { id: 'samurai', nome: 'Anime e samurai' },
  { id: 'halloween', nome: 'Halloween' },
  { id: 'musica', nome: 'Música' },
  { id: 'cyber', nome: 'Cyberpunk' },
  { id: 'futebol', nome: 'Futebol', cores: ['#16a816', '#ffffff'] }, // a cor principal (verde) e a segunda (o branco das fitas)
];
