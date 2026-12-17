// ===== LERMAIS - Banco de Textos Motivacionais Relacionais =====
// Programa de Leitura Motivacional para Reabilitacao
// Temas: relacoes familiares, amizades, ansiedade social, limites, convivencia
//
// ESTRUTURA DE ESCOLHA DO TEXTO:
// - Dificuldade 0 (Sem indicacao): usa a IDADE para escolher a faixa.
//     Faixa 1: 6-12 anos (crianca)  |  Faixa 2: 13+ anos (adolescente/adulto)
// - Dificuldade 1, 2 ou 3: IGNORA a idade. Sorteia entre os textos encurtados
//     do nivel indicado (uso clinico: pessoa que ainda nao le os textos normais,
//     ex.: crianca em alfabetizacao, adulto pos-AVC, etc.).
//     Nivel 1 = mais dificil (2 paragrafos) | Nivel 2 = 1 paragrafo | Nivel 3 = mais facil (3 linhas)
// Todos os textos tem numero EXATO de palavras (sem padronizacao forcada);
// a evolucao e medida por PPM e precisao, que independem do tamanho do texto.
// 16/12/2026: textos, titulos e temas ACENTUADOS (antes estavam sem nenhum acento). Acentos como \uXXXX (regra do site).
// So os acentos mudaram: mesmo numero de palavras, mesma ordem e mesmas letras (conferido por 6-acentuar-textos.js).

// ===== CATEGORIAS DE TEMA (17/12/2026) =====
// O PROFISSIONAL escolhe o texto pelo tema do caso (nao ha mais sorteio). Cada texto tem 'categorias' (1 ou mais).
// Para um texto NOVO aparecer no menu do painel basta colocar 'categorias' com os ids abaixo (e gerar a regua da Vitoria).
var CATEGORIAS_LERMAIS = [
  { id: 'amizade', nome: 'Amizade e habilidades sociais' },
  { id: 'ansiedade', nome: 'Ansiedade e medo' },
  { id: 'familia', nome: 'Fam\u00edlia e relacionamento familiar' },
  { id: 'limites', nome: 'Limites e estilo dos pais' },
  { id: 'emocoes', nome: 'Emo\u00e7\u00f5es e comportamento' },
  { id: 'escola', nome: 'Escola e aprendizagem' },
  { id: 'autoestima', nome: 'Autoestima e press\u00e3o do grupo' },
  { id: 'saude', nome: 'Sa\u00fade mental e diagn\u00f3stico' },
  { id: 'protecao', nome: 'Prote\u00e7\u00e3o e seguran\u00e7a' }
];

var TEXTOS_LERMAIS = {

  // ===== FAIXA 1: CRIANCAS (6 a 12 anos) - usada quando dificuldade = 0 =====
  crianca: [
    {
      id: 'c1',
      titulo: 'O Amigo Novo',
      tema: 'fazer amigos',
      categorias: ['amizade'],
      texto: 'Lucas chegou na escola nova com medo. Ele n\u00e3o conhecia ningu\u00e9m e sentia o cora\u00e7\u00e3o apertado. Na hora do recreio, ficou sozinho perto da \u00e1rvore grande. Um menino chamado Pedro veio at\u00e9 ele e perguntou se queria jogar bola. Lucas disse que sim, mesmo com vergonha. No come\u00e7o, ele errou alguns chutes e ficou com o rosto vermelho. Mas Pedro sorriu e disse que todo mundo erra no come\u00e7o. Aos poucos, Lucas foi se soltando. Ele descobriu que Pedro tamb\u00e9m tinha mudado de escola no ano passado e sabia como era dif\u00edcil. Naquele dia, Lucas aprendeu algo importante. Fazer amigos n\u00e3o exige ser perfeito. Basta ter coragem de dizer sim quando algu\u00e9m estende a m\u00e3o. Nem sempre vai dar certo na primeira vez, e tudo bem. O importante \u00e9 tentar. Quando voltou para casa, Lucas contou para a m\u00e3e sobre o dia. Ela ficou feliz e disse que ele tinha sido muito corajoso. Lucas dormiu naquela noite pensando que talvez a escola nova n\u00e3o fosse t\u00e3o ruim assim. Amanh\u00e3 ele ia procurar Pedro de novo para brincar.'
    },
    {
      id: 'c2',
      titulo: 'A Regra do Jogo',
      tema: 'limites e obedi\u00eancia',
      categorias: ['limites'],
      texto: 'Marina adorava brincar no parque depois da escola. Sua m\u00e3e sempre dizia que ela podia ficar at\u00e9 as cinco horas, mas precisava voltar na hora certa. Um dia, Marina estava brincando t\u00e3o feliz que esqueceu de olhar o rel\u00f3gio. Quando percebeu, j\u00e1 passava das cinco e meia. Ela correu para casa e encontrou a m\u00e3e preocupada na porta. Marina pediu desculpa e explicou que tinha perdido a hora. A m\u00e3e ouviu com calma e disse que as regras existem para proteger, n\u00e3o para castigar. Combinaram que Marina ia usar o alarme do rel\u00f3gio da m\u00e3e no pulso. No dia seguinte, o alarme tocou e Marina se despediu dos amigos na hora certa. Chegou em casa e a m\u00e3e estava sorrindo. Marina entendeu que seguir as regras n\u00e3o tira a divers\u00e3o. Na verdade, quando a m\u00e3e confia nela, deixa ela fazer ainda mais coisas legais. As regras s\u00e3o como as linhas do campo de futebol. Sem elas, o jogo vira bagun\u00e7a e ningu\u00e9m se diverte de verdade. Com elas, todo mundo sabe como jogar junto e se sentir seguro.'
    },
    {
      id: 'c3',
      titulo: 'O Dia em que Pedi Ajuda',
      tema: 'ansiedade social',
      categorias: ['ansiedade'],
      texto: 'Beatriz era boa aluna, mas tinha muito medo de falar na frente da classe. Quando a professora pedia para ler em voz alta, seu cora\u00e7\u00e3o disparava e as m\u00e3os ficavam frias. Ela achava que todos iam rir dela se errasse uma palavra. Um dia, a professora pediu que cada um contasse sobre o final de semana. Beatriz sentiu o est\u00f4mago apertar. Ela respirou fundo, como a m\u00e3e tinha ensinado, e levantou a m\u00e3o. Quando come\u00e7ou a falar, a voz saiu baixinha. A professora pediu que repetisse mais alto. Beatriz falou de novo, um pouco mais forte. Ningu\u00e9m riu. Os colegas ouviram e at\u00e9 fizeram perguntas sobre o passeio que ela fez. Quando sentou, Beatriz percebeu que suas m\u00e3os ainda tremiam um pouco, mas ela estava sorrindo. N\u00e3o tinha sido perfeito, e n\u00e3o precisava ser. Ela tinha conseguido. Depois da aula, a professora disse que ficou orgulhosa. Beatriz aprendeu que a coragem n\u00e3o \u00e9 a aus\u00eancia do medo. Coragem \u00e9 fazer as coisas mesmo com medo. E a cada vez que tentamos, o medo fica um pouquinho menor que antes.'
    },
    {
      id: 'c4',
      titulo: 'Irm\u00e3os e Espa\u00e7os',
      tema: 'conviv\u00eancia familiar',
      categorias: ['familia'],
      texto: 'Tiago e sua irm\u00e3 Sofia dividiam o quarto. Ele gostava de sil\u00eancio para montar seus quebra-cabe\u00e7as, mas Sofia adorava cantar e dan\u00e7ar. Todos os dias tinha briga. Tiago gritava que ela fazia barulho demais. Sofia chorava dizendo que ele n\u00e3o deixava ela se divertir. O pai reuniu os dois e trouxe uma folha de papel. Desenhou o quarto ao meio e perguntou o que cada um precisava. Tiago disse que queria pelo menos uma hora de sil\u00eancio \u00e0 tarde. Sofia disse que queria poder cantar sem ser chamada de chata. Juntos, fizeram um combinado. Das tr\u00eas \u00e0s quatro, era hora silenciosa. Das quatro \u00e0s cinco, Sofia podia cantar e Tiago ia para a sala. No come\u00e7o foi estranho seguir o combinado. Mas depois de uma semana, as brigas diminu\u00edram muito. Tiago at\u00e9 come\u00e7ou a gostar de ouvir Sofia cantar de longe. E Sofia aprendeu que respeitar o espa\u00e7o do irm\u00e3o n\u00e3o significa que ele n\u00e3o gosta dela. Conviver \u00e9 aprender que o outro tamb\u00e9m tem necessidades. Quando a gente escuta o que o outro precisa, fica mais f\u00e1cil viver junto e ser feliz.'
    },
    {
      id: 'c5',
      titulo: 'O Grupo do Trabalho',
      tema: 'coopera\u00e7\u00e3o e frustra\u00e7\u00e3o',
      categorias: ['amizade', 'escola'],
      texto: 'A professora dividiu a turma em grupos para um trabalho de ci\u00eancias. Gabriel ficou num grupo com tr\u00eas colegas que ele n\u00e3o conhecia muito bem. Ele queria fazer tudo sozinho porque achava que assim ficaria melhor. Mas a professora explicou que todos precisavam participar. No primeiro dia, cada um deu uma ideia diferente e ningu\u00e9m concordava. Gabriel ficou irritado e cruzou os bra\u00e7os. Uma colega chamada Ana disse que podiam votar. O grupo votou e escolheu uma ideia que n\u00e3o era a de Gabriel. Ele ficou triste, mas decidiu ajudar mesmo assim. Surpreendeu a si mesmo quando descobriu que a ideia dos colegas era boa tamb\u00e9m. No final, o trabalho ficou melhor do que se ele tivesse feito sozinho. Tinha partes que ele nunca teria pensado. A professora elogiou o grupo todo e Gabriel sentiu orgulho. Ele aprendeu que trabalhar junto n\u00e3o significa perder. Significa somar. \u00c0s vezes a melhor ideia n\u00e3o \u00e9 a nossa, e tudo bem. O importante \u00e9 contribuir com o que a gente sabe e deixar espa\u00e7o para os outros tamb\u00e9m brilharem. Juntos, sempre vai ser mais.'
    }
  ],

  // ===== FAIXA 2: ADOLESCENTES (13 a 18 anos) - usada quando dificuldade = 0 =====
  adolescente: [
    {
      id: 'a1',
      titulo: 'A Conversa que Faltava',
      tema: 'comunica\u00e7\u00e3o familiar',
      categorias: ['familia'],
      texto: 'Rafael tinha quinze anos e sentia que seus pais n\u00e3o entendiam nada da vida dele. Cada conversa virava discuss\u00e3o. Ele queria sair com os amigos no s\u00e1bado, mas o pai sempre dizia n\u00e3o sem explicar o motivo. Um dia, em vez de bater a porta do quarto como sempre fazia, Rafael respirou fundo e voltou para a sala. Perguntou ao pai por que n\u00e3o podia ir. O pai pareceu surpreso com a pergunta calma. Explicou que ficava preocupado porque n\u00e3o conhecia os amigos novos. Rafael entendeu que a preocupa\u00e7\u00e3o n\u00e3o era controle, era medo de pai. Prop\u00f4s que seus amigos viessem em casa primeiro para o pai conhecer. O pai concordou. Naquela noite, Rafael percebeu que metade das brigas em casa aconteciam porque ningu\u00e9m parava para ouvir o outro de verdade. Todo mundo falava, mas ningu\u00e9m perguntava. Comunica\u00e7\u00e3o n\u00e3o \u00e9 s\u00f3 dizer o que sente. \u00c9 tamb\u00e9m perguntar o que o outro sente. Parece simples, mas exige maturidade. E maturidade n\u00e3o vem com a idade. Vem com a pr\u00e1tica de escolher o di\u00e1logo antes do confronto. N\u00e3o funciona toda vez, mas funciona muito mais vezes do que o sil\u00eancio ou o grito.'
    },
    {
      id: 'a2',
      titulo: 'O Lugar na Mesa',
      tema: 'pertencimento e ansiedade social',
      categorias: ['amizade', 'ansiedade'],
      texto: 'Camila mudou de cidade no meio do ano letivo. Na escola nova, todos j\u00e1 tinham seus grupos formados. No refeit\u00f3rio, ela segurava a bandeja procurando um lugar para sentar, sentindo que todos a observavam. Na primeira semana, comeu sozinha fingindo mexer no celular. O est\u00f4mago do\u00eda n\u00e3o de fome, mas de ansiedade. Na segunda semana, uma garota chamada Lu\u00edsa sentou ao lado dela e puxou conversa sobre m\u00fasica. Camila quase n\u00e3o conseguiu responder de t\u00e3o nervosa. Mas Lu\u00edsa era paciente e continuou voltando nos dias seguintes. Aos poucos, Camila foi apresentada a outras pessoas. Descobriu que n\u00e3o precisava ser extrovertida para ser aceita. Bastava ser genu\u00edna. Tr\u00eas meses depois, tinha um grupo pequeno mas verdadeiro de amigas. Olhando para tr\u00e1s, Camila percebeu que o mais dif\u00edcil n\u00e3o era encontrar pessoas legais. Era acreditar que merecia estar ali. A ansiedade social mente para a gente. Diz que somos demais ou de menos para qualquer grupo. A verdade \u00e9 que todos se sentem deslocados em algum momento. A diferen\u00e7a est\u00e1 em quem decide ficar mesmo desconfort\u00e1vel, at\u00e9 que o desconforto diminua e o lugar se torne casa.'
    },
    {
      id: 'a3',
      titulo: 'Limites que Libertam',
      tema: 'desobedi\u00eancia e consequ\u00eancias',
      categorias: ['limites', 'emocoes'],
      texto: 'Thiago tinha dezessete anos e odiava regras. Achava que os pais eram antiquados e que ele j\u00e1 sabia cuidar de si mesmo. Come\u00e7ou a chegar tarde sem avisar, mentir sobre onde estava e ignorar pedidos simples como arrumar o quarto. Sentia que estava exercendo liberdade. At\u00e9 o dia em que precisou de ajuda s\u00e9ria. Se meteu numa situa\u00e7\u00e3o complicada numa festa e n\u00e3o tinha para quem ligar. Porque havia mentido tanto, n\u00e3o podia contar a verdade aos pais sem revelar todas as mentiras anteriores. Ficou sozinho com o problema e sentiu medo de verdade. Quando finalmente contou tudo, esperava castigo pesado. Mas o pai disse algo que ficou na cabe\u00e7a dele. Disse que confian\u00e7a \u00e9 como um cofrinho que demora para encher e esvazia r\u00e1pido. E que limites n\u00e3o existem para prender, existem para que exista uma base de seguran\u00e7a. Thiago n\u00e3o virou santo depois disso. Mas come\u00e7ou a entender que desobedecer por impulso n\u00e3o \u00e9 liberdade. Liberdade de verdade vem quando as pessoas confiam em voc\u00ea o suficiente para soltar. E confian\u00e7a se constr\u00f3i cumprindo combinados, mesmo os pequenos. Especialmente os pequenos.'
    },
    {
      id: 'a4',
      titulo: 'O Peso de Ser Popular',
      tema: 'press\u00e3o social e autenticidade',
      categorias: ['autoestima'],
      texto: 'Let\u00edcia era considerada popular na escola. Tinha muitos seguidores nas redes e sempre era convidada para tudo. Mas por dentro se sentia exausta. Precisava sempre estar arrumada, dizer as coisas certas e concordar com o grupo mesmo quando discordava. Se expressasse uma opini\u00e3o diferente, sentia que seria exclu\u00edda. Um dia, o grupo come\u00e7ou a fazer coment\u00e1rios maldosos sobre uma colega nova. Let\u00edcia sabia que era errado, mas ficou em sil\u00eancio. \u00c0 noite, n\u00e3o conseguiu dormir. Sentiu vergonha de si mesma. Na manh\u00e3 seguinte, tomou uma decis\u00e3o. Falou para o grupo que n\u00e3o queria participar daquilo. Algumas amigas a olharam estranho. Duas se afastaram. Mas tr\u00eas concordaram em sil\u00eancio e depois vieram falar com ela em particular. Let\u00edcia descobriu que autenticidade custa caro no come\u00e7o, mas \u00e9 o \u00fanico investimento que se paga no longo prazo. Perder pessoas que s\u00f3 gostam de voc\u00ea quando voc\u00ea concorda com tudo n\u00e3o \u00e9 perda. \u00c9 filtragem. As rela\u00e7\u00f5es que sobrevivem \u00e0 honestidade s\u00e3o as que realmente importam. Popularidade sem liberdade de ser quem voc\u00ea \u00e9 n\u00e3o \u00e9 pertencimento. \u00c9 apenas plateia. E ningu\u00e9m merece viver a pr\u00f3pria vida como ator de um papel que n\u00e3o escolheu.'
    },
    {
      id: 'a5',
      titulo: 'Recome\u00e7ar em Casa',
      tema: 'conflito familiar e reconstru\u00e7\u00e3o',
      categorias: ['familia'],
      texto: 'Depois da separa\u00e7\u00e3o dos pais, Fernanda sentia raiva de tudo. Raiva do pai que saiu, da m\u00e3e que chorava toda noite, do irm\u00e3o que fingia que nada aconteceu. Ela descontava em casa. Respondia mal, batia portas, se isolava. Queria que algu\u00e9m percebesse sua dor sem que ela precisasse dizer. Mas ningu\u00e9m lia sua mente. Um dia, a m\u00e3e sentou ao lado dela no quarto e n\u00e3o disse nada. Ficou ali em sil\u00eancio. Fernanda achou estranho, mas depois de uns minutos come\u00e7ou a chorar. E a m\u00e3e chorou junto. Naquele dia n\u00e3o resolveram nada com palavras. Mas algo mudou. Fernanda percebeu que a m\u00e3e tamb\u00e9m estava sofrendo e que n\u00e3o era sua inimiga. Come\u00e7aram aos poucos a conversar mais. N\u00e3o sobre coisas profundas toda vez, \u00e0s vezes s\u00f3 sobre o jantar ou uma s\u00e9rie. Mas essas conversas pequenas foram reconstruindo a ponte entre elas. Recome\u00e7ar em casa n\u00e3o significa esquecer o que aconteceu. Significa decidir que as pessoas que ficaram merecem o melhor da gente, mesmo que a gente n\u00e3o esteja no melhor momento. Curar relacionamentos \u00e9 um processo lento. N\u00e3o acontece num dia, mas come\u00e7a com uma escolha. A escolha de ficar quando tudo pede para sair.'
    }
  ],

  // ===== NIVEL 3: mais facil (3 linhas) - IGNORA a idade =====
  nivel3: [
    {
      id: 'n3_1',
      titulo: 'Um Novo Amigo',
      tema: 'fazer amizades',
      categorias: ['amizade'],
      texto: 'Jo\u00e3o era novo na escola. No recreio, ficou sozinho num canto. Ent\u00e3o um colega chegou perto e ofereceu metade do lanche. Os dois conversaram e riram juntos. Jo\u00e3o entendeu que fazer um amigo come\u00e7a com um gesto simples.'
    },
    {
      id: 'n3_2',
      titulo: 'A Casa Nova',
      tema: 'mudan\u00e7a de casa',
      categorias: ['familia'],
      texto: 'Hoje foi o \u00faltimo dia na casa antiga. Pedro guardou seus brinquedos em caixas e olhou o quarto vazio. Amanh\u00e3 vai dormir numa cidade diferente, longe dos amigos. Ele n\u00e3o sabe como vai ser a escola nova nem quem vai sentar ao seu lado.'
    },
    {
      id: 'n3_3',
      titulo: 'Os Barulhos',
      tema: 'escutar vozes',
      categorias: ['saude'],
      texto: '\u00c0s vezes Lucas escuta barulhos que os outros n\u00e3o escutam. Isso o deixa assustado e confuso. Ele resolveu contar para a m\u00e3e o que estava sentindo. Ela o abra\u00e7ou e disse que iam procurar ajuda juntos. Falar sobre o que sentimos \u00e9 o primeiro passo.'
    },
    {
      id: 'n3_4',
      titulo: 'Antes da Prova',
      tema: 'ansiedade',
      categorias: ['ansiedade'],
      texto: 'Amanh\u00e3 tem prova e Mariana n\u00e3o consegue dormir. O cora\u00e7\u00e3o bate r\u00e1pido e os pensamentos n\u00e3o param. Ela j\u00e1 estudou, mas sente um medo que n\u00e3o vai embora. Fica olhando o teto, imaginando tudo o que pode dar errado.'
    },
    {
      id: 'n3_5',
      titulo: 'Meu Corpo \u00e9 Meu',
      tema: 'autoprote\u00e7\u00e3o',
      categorias: ['protecao'],
      texto: 'Tem segredos bons, como uma festa surpresa. Mas tem segredos que deixam a gente com medo ou desconfort\u00e1vel. Esses n\u00e3o devem ser guardados. Se algu\u00e9m pede um segredo assim, ou toca voc\u00ea de um jeito que incomoda, conte para um adulto de confian\u00e7a. Dizer n\u00e3o e pedir ajuda sempre \u00e9 o certo.'
    }
  ],

  // ===== NIVEL 2: intermediario (1 paragrafo, ~5 linhas) - IGNORA a idade =====
  nivel2: [
    {
      id: 'n2_1',
      titulo: 'A Mensagem Maldosa',
      tema: 'bullying',
      categorias: ['autoestima', 'protecao'],
      texto: 'Clara recebeu uma mensagem cruel no grupo da turma. Alguns colegas riram, mas ela ficou calada e triste a tarde inteira. No dia seguinte, uma amiga percebeu e sentou ao lado dela. Disse que aquilo era errado e que Clara n\u00e3o estava sozinha. Juntas, procuraram a professora para contar o que tinha acontecido. Clara aprendeu que pedir ajuda n\u00e3o \u00e9 fraqueza, \u00e9 coragem.'
    },
    {
      id: 'n2_2',
      titulo: 'A Regra do Meu Pai',
      tema: 'pais autorit\u00e1rios',
      categorias: ['limites'],
      texto: 'Na casa de Bruno, as ordens do pai n\u00e3o se discutem. Hor\u00e1rio para tudo, resposta sempre na ponta da l\u00edngua, e um porque eu mandei encerrando qualquer conversa. Bruno queria explicar o seu lado sobre a nota baixa, mas nem teve chance de abrir a boca. Engoliu o choro e subiu para o quarto. L\u00e1 dentro, ficou pensando em tudo o que gostaria de ter dito e n\u00e3o p\u00f4de.'
    },
    {
      id: 'n2_3',
      titulo: 'As Letras que Dan\u00e7am',
      tema: 'dificuldade de aprendizado',
      categorias: ['escola'],
      texto: 'Para Tiago, ler era uma luta. As letras pareciam trocar de lugar e ele demorava o dobro do tempo que os colegas. Sentia vergonha quando a professora pedia leitura em voz alta. Um dia, uma nova professora percebeu a dificuldade e passou a ajud\u00e1-lo com um m\u00e9todo diferente. Aos poucos, as letras foram fazendo mais sentido. Tiago entendeu que seu c\u00e9rebro s\u00f3 aprendia de outro jeito, e tudo bem.'
    },
    {
      id: 'n2_4',
      titulo: 'A Explos\u00e3o',
      tema: 'controle emocional',
      categorias: ['emocoes'],
      texto: 'Gabriel perdeu o jogo e sentiu uma raiva subir que ele n\u00e3o conseguiu segurar. Jogou o controle no ch\u00e3o, gritou com o irm\u00e3o e bateu a porta com for\u00e7a. Minutos depois, sozinho no quarto, o peito ainda estava quente e as m\u00e3os tremiam. Ele sabia que tinha exagerado, mas naquele momento parecia imposs\u00edvel frear. A raiva vinha mais r\u00e1pido do que a vontade de parar.'
    },
    {
      id: 'n2_5',
      titulo: 'Sete Vezes',
      tema: 'TOC',
      categorias: ['saude'],
      texto: 'Antes de sair, Helena precisava verificar a porta sete vezes. Se parasse antes, uma ang\u00fastia tomava conta dela, como se algo terr\u00edvel fosse acontecer. Ela sabia que n\u00e3o fazia sentido, mas n\u00e3o conseguia evitar. Cansada, procurou ajuda de uma psic\u00f3loga. Aprendeu que aqueles pensamentos tinham nome e tratamento. Devagar, foi conseguindo sair de casa verificando s\u00f3 uma vez.'
    }
  ],

  // ===== NIVEL 1: mais dificil (2 paragrafos, ~5 linhas cada) - IGNORA a idade =====
  nivel1: [
    {
      id: 'n1_1',
      titulo: 'O Convite que N\u00e3o Veio',
      tema: 'dificuldade de socializar',
      categorias: ['amizade'],
      texto: 'Rafael viu as fotos da festa nas redes sociais e sentiu um aperto no peito. Todos os colegas da turma estavam l\u00e1, menos ele. Ningu\u00e9m o tinha convidado. A primeira rea\u00e7\u00e3o foi pensar que havia algo errado consigo mesmo, que talvez ele fosse chato ou invis\u00edvel demais para merecer um lugar entre os outros. Passou a noite remoendo essa ideia sozinho no quarto. Na manh\u00e3 seguinte, a simples ideia de entrar na sala e encarar os colegas fazia o est\u00f4mago embrulhar. E se perguntassem por que ele n\u00e3o tinha ido? E se percebessem que ningu\u00e9m o chamou? Rafael parou na porta da escola, respirando fundo, com as pernas pesadas. A vontade de dar meia-volta e voltar para casa era grande.'
    },
    {
      id: 'n1_2',
      titulo: 'Duas Casas',
      tema: 'separa\u00e7\u00e3o dos pais',
      categorias: ['familia'],
      texto: 'Quando os pais de Beatriz se separaram, a vida dela virou de cabe\u00e7a para baixo. Agora eram duas casas, duas camas, duas rotinas. Ela sentia raiva de ter que arrumar a mochila toda semana e culpa por n\u00e3o conseguir ficar feliz em nenhum dos dois lugares. \u00c0s vezes achava que, de algum jeito, a separa\u00e7\u00e3o era culpa dela. Com o tempo, e conversando com uma psic\u00f3loga, Beatriz foi entendendo que a separa\u00e7\u00e3o era uma decis\u00e3o dos adultos, e n\u00e3o algo que ela tivesse causado. Percebeu que continuava sendo amada pelos dois, mesmo que de endere\u00e7os diferentes. As duas casas foram, aos poucos, virando dois lugares seguros. Beatriz aprendeu que uma fam\u00edlia pode mudar de forma sem deixar de ser fam\u00edlia.'
    },
    {
      id: 'n1_3',
      titulo: 'Pode Tudo',
      tema: 'pais permissivos',
      categorias: ['limites'],
      texto: 'Na casa de Leo, n\u00e3o existiam regras. Ele dormia na hora que queria, comia o que bem entendia e passava a noite nos jogos sem ningu\u00e9m dizer nada. No come\u00e7o parecia o sonho de qualquer adolescente. Os amigos at\u00e9 invejavam a liberdade total que ele tinha dentro de casa. Mas havia algo estranho naquele sil\u00eancio dos pais. Quando Leo tirava nota baixa, ningu\u00e9m comentava. Quando sumia o dia inteiro, ningu\u00e9m perguntava onde tinha ido. Aos poucos, aquela liberdade come\u00e7ou a parecer outra coisa, como se n\u00e3o houvesse ningu\u00e9m ali prestando aten\u00e7\u00e3o nele de verdade. Leo \u00e0s vezes se perguntava se algu\u00e9m notaria caso ele simplesmente n\u00e3o voltasse para casa.'
    },
    {
      id: 'n1_4',
      titulo: 'R\u00e1pido Demais',
      tema: 'altas habilidades',
      categorias: ['escola'],
      texto: 'Desde pequena, Sofia pensava r\u00e1pido demais. Terminava as tarefas antes de todos, fazia perguntas que a turma achava estranhas e se entediava nas aulas. Em vez de se sentir especial, muitas vezes se sentia deslocada, como se falasse uma l\u00edngua que ningu\u00e9m ao redor entendia. Come\u00e7ou a esconder o que sabia s\u00f3 para n\u00e3o parecer diferente. Um dia, uma professora percebeu o potencial de Sofia e a desafiou com projetos mais complexos. Pela primeira vez, ela sentiu que podia ser ela mesma sem precisar se encolher. Conheceu outros jovens parecidos e descobriu que n\u00e3o estava sozinha. Sofia entendeu que ser diferente n\u00e3o era um defeito a esconder, mas uma parte dela que merecia espa\u00e7o para crescer.'
    },
    {
      id: 'n1_5',
      titulo: 'O Nome do Diagn\u00f3stico',
      tema: 'conviver com um diagn\u00f3stico',
      categorias: ['saude'],
      texto: 'No dia em que recebeu o diagn\u00f3stico, Daniel sentiu um misto de al\u00edvio e medo. Al\u00edvio porque, finalmente, aquilo que ele sentia h\u00e1 anos tinha um nome. Medo porque n\u00e3o sabia o que esse nome significaria dali para frente, nem como as pessoas iriam reagir ao saber. Ficou girando o papel do laudo nas m\u00e3os, calado. No caminho de volta, Daniel pensava se devia contar aos amigos ou guardar s\u00f3 para si. Imaginava os olhares, as perguntas, os poss\u00edveis r\u00f3tulos. Ao mesmo tempo, uma parte dele queria entender melhor o pr\u00f3prio funcionamento, aprender a lidar, buscar apoio. Entre o receio de ser reduzido a um r\u00f3tulo e a vontade de finalmente se compreender, Daniel seguia pensando no que fazer com aquela nova informa\u00e7\u00e3o.'
    }
  ]
};

// Funcao para sortear texto por faixa etaria e nivel de dificuldade.
// - idade: idade em anos (usada apenas quando dificuldade = 0)
// - dificuldade: 0 (sem indicacao, usa idade) ou 1, 2, 3 (ignora idade, usa o nivel)
// Retorna um objeto de texto aleatorio da categoria correspondente.
function sortearTextoLermais(idade, dificuldade) {
  var categoria;
  var nivel = parseInt(dificuldade, 10);
  if (nivel === 1) {
    categoria = 'nivel1';
  } else if (nivel === 2) {
    categoria = 'nivel2';
  } else if (nivel === 3) {
    categoria = 'nivel3';
  } else {
    // Dificuldade 0 (ou nao informada): usa a idade para escolher a faixa
    categoria = (idade >= 6 && idade <= 12) ? 'crianca' : 'adolescente';
  }
  var textos = TEXTOS_LERMAIS[categoria];
  if (!textos || textos.length === 0) textos = TEXTOS_LERMAIS['adolescente'];
  var indice = Math.floor(Math.random() * textos.length);
  return textos[indice];
}

// ===== ESCOLHA DO TEXTO PELO PROFISSIONAL (17/12/2026) =====
// Grupo do texto -> nivel de dificuldade (0 = faixa por idade; 1, 2, 3 = niveis) e rotulo para o menu.
function nivelDoGrupoLermais(g) { return g === 'nivel1' ? 1 : (g === 'nivel2' ? 2 : (g === 'nivel3' ? 3 : 0)); }
function rotuloGrupoLermais(g) {
  return { crianca: 'crian\u00e7a (6 a 12 anos)', adolescente: 'adolescente/adulto (13+)', nivel3: 'n\u00edvel 3 (mais f\u00e1cil)', nivel2: 'n\u00edvel 2 (intermedi\u00e1rio)', nivel1: 'n\u00edvel 1 (mais dif\u00edcil)' }[g] || g;
}
// Acha um texto pelo codigo (id). Devolve { texto: objeto, grupo: 'crianca'|'adolescente'|'nivel1'|... } ou null.
function textoLermaisPorId(id) {
  var g, i;
  for (g in TEXTOS_LERMAIS) { if (TEXTOS_LERMAIS.hasOwnProperty(g)) { for (i = 0; i < TEXTOS_LERMAIS[g].length; i++) { if (TEXTOS_LERMAIS[g][i].id === id) return { texto: TEXTOS_LERMAIS[g][i], grupo: g }; } } }
  return null;
}
// Textos de uma categoria, na ordem do arquivo: [{ texto, grupo }].
function textosDaCategoriaLermais(cat) {
  var out = [], g, i;
  for (g in TEXTOS_LERMAIS) { if (TEXTOS_LERMAIS.hasOwnProperty(g)) { for (i = 0; i < TEXTOS_LERMAIS[g].length; i++) { var t = TEXTOS_LERMAIS[g][i]; if (t.categorias && t.categorias.indexOf(cat) >= 0) out.push({ texto: t, grupo: g }); } } }
  return out;
}
