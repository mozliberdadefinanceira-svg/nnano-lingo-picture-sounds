import type { ClassSpec, ItemSpec, LessonSpec } from './spec';
import { pronunciationGuide } from '../pronunciation';
type Pair = [string, string];
const verbExamples: Record<string, Pair> = {
  go: ['I go to school', 'Eu vou à escola'], eat: ['I eat rice', 'Eu como arroz'], drink: ['I drink water', 'Eu bebo água'], work: ['I work every day', 'Eu trabalho todos os dias'], study: ['I study English', 'Eu estudo inglês'], read: ['I read books', 'Eu leio livros'], write: ['I write in my notebook', 'Eu escrevo no meu caderno'], sleep: ['I sleep at home', 'Eu durmo em casa'], 'wake up': ['I wake up at seven', 'Eu acordo às sete'], speak: ['I speak English', 'Eu falo inglês'], cook: ['I cook at home', 'Eu cozinho em casa'], 'take a shower': ['I take a shower in the morning', 'Eu tomo banho de manhã'], play: ['I play with my friends', 'Eu brinco com os meus amigos'], watch: ['I watch television', 'Eu vejo televisão'], buy: ['I buy food', 'Eu compro comida'], pay: ['I pay at the store', 'Eu pago na loja'], come: ['I come home at seven', 'Eu venho para casa às sete'], listen: ['I listen to music', 'Eu ouço música'],
};
const connectorExamples: Record<string, Pair> = {
  to: ['I go to school', 'Eu vou à escola'], for: ['This book is for you', 'Este livro é para ti'], of: ['A cup of water', 'Uma chávena de água'], about: ['We talk about family', 'Nós falamos sobre família'], from: ['I am from Mozambique', 'Eu sou de Moçambique'], with: ['I drink tea with milk', 'Eu bebo chá com leite'], without: ['I drink coffee without sugar', 'Eu bebo café sem açúcar'], inside: ['I am inside the house', 'Eu estou dentro da casa'], outside: ['The children are outside', 'As crianças estão lá fora'], out: ['I go out', 'Eu saio'], between: ['The bank is between the school and the store', 'O banco fica entre a escola e a loja'], 'next to': ['The bank is next to the school', 'O banco fica ao lado da escola'], above: ['The picture is above the table', 'O quadro fica acima da mesa'], below: ['The bag is below the table', 'A bolsa fica abaixo da mesa'], and: ['I work and study', 'Eu trabalho e estudo'], or: ['Tea or coffee?', 'Chá ou café?'], also: ['I also speak English', 'Eu também falo inglês'], but: ['I am tired, but I study', 'Estou cansado, mas estudo'], although: ['Although I am tired, I study', 'Embora esteja cansado, eu estudo'], because: ['I study because I like English', 'Eu estudo porque gosto de inglês'], so: ['I am tired, so I go home', 'Estou cansado, por isso vou para casa'], if: ['If you need help, call me', 'Se precisas de ajuda, liga-me'], both: ['Both children are here', 'As duas crianças estão aqui'], most: ['Most people work', 'A maioria das pessoas trabalha'], more: ['I need more water', 'Eu preciso de mais água'], less: ['I need less sugar', 'Eu preciso de menos açúcar'], only: ['I have only one book', 'Eu tenho só um livro'], still: ['I am still here', 'Eu ainda estou aqui'], already: ['She is already here', 'Ela já está aqui'], well: ['I speak English well', 'Eu falo inglês bem'], back: ['I am back', 'Eu estou de volta'], again: ['Say it again, please', 'Diz outra vez, por favor'],
};
const ordinalDays: Record<string, number> = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10, eleventh: 11, twelfth: 12, thirteenth: 13, fourteenth: 14, fifteenth: 15, sixteenth: 16, seventeenth: 17, eighteenth: 18, nineteenth: 19, twentieth: 20, 'twenty-first': 21, thirtieth: 30, 'thirty-first': 31 };
const primaryMeaning = (item: ItemSpec) => item.pt.split(',')[0]?.toLowerCase() ?? item.pt.toLowerCase();
const countable = new Set(['egg', 'potato', 'tomato', 'onion', 'banana', 'mango', 'coconut', 'cashew', 'lemon', 'avocado', 'guava', 'papaya', 'pineapple', 'watermelon']);
/** Hand-written examples for items the generic "This is a…" pattern cannot express (verb forms, adverbs, times, commands, pronouns). */
const correctedExamples: Record<string, Pair> = {
  '4.5:she watches': ['She watches television', 'Ela assiste televisão'], '4.5:he goes': ['He goes to school', 'Ele vai à escola'], '4.5:she has': ['She has a car', 'Ela tem um carro'], '4.5:he does': ['He does the work', 'Ele faz o trabalho'],
  '4.7:usually': ['I usually study at home', 'Eu normalmente estudo em casa'], '4.7:often': ['I often read books', 'Eu leio livros muitas vezes'], '4.7:sometimes': ['I sometimes cook at home', 'Eu às vezes cozinho em casa'],
  '4.8:before': ['I study before work', 'Eu estudo antes do trabalho'],
  '5.2:three fifteen': ['It is three fifteen', 'São três e quinze'], '5.2:three forty-five': ['It is three forty-five', 'São três e quarenta e cinco'], '5.3:seven p.m.': ['I cook at seven p.m.', 'Eu cozinho às sete da noite'],
  '5.7:studying': ['I am studying English', 'Eu estou a estudar inglês'], '5.7:running': ['He is running', 'Ele está a correr'], '5.7:taking': ['She is taking a shower', 'Ela está a tomar banho'],
  '6.6:straight ahead': ['The bank is straight ahead', 'O banco fica em frente'],
  '6.7:stop': ['Stop here, please', 'Para aqui, por favor'], '6.7:come here': ['Come here, please', 'Vem aqui, por favor'], "6.7:don't go": ["Don't go now", 'Não vás agora'], "6.7:let's go": ["Let's go home", 'Vamos para casa'],
  '6.15:me': ['Help me, please', 'Ajuda-me, por favor'], '6.15:her': ['I see her', 'Eu vejo-a'], '6.15:them': ['I see them', 'Eu vejo-os'],
  '6.17:he was': ['He was at home', 'Ele estava em casa'], '6.17:she was': ['She was tired', 'Ela estava cansada'], '6.17:we were': ['We were at school', 'Nós estávamos na escola'], '6.17:you were': ['You were here', 'Tu estavas aqui'],
  '7.5:twenty twenty-six': ['The year is twenty twenty-six', 'O ano é dois mil e vinte e seis'], '7.6:in march': ['My birthday is in March', 'O meu aniversário é em março'], '7.6:on monday': ['I work on Monday', 'Eu trabalho na segunda-feira'],
  '7.10:sun': ['The sun is hot', 'O sol é quente'], '7.10:moon': ['The moon is white', 'A lua é branca'], '7.22:internet': ['I need the internet', 'Eu preciso da internet'],
  '7.33:couple': ['They are a couple', 'Eles são um casal'], '7.35:continent': ['Africa is a continent', 'África é um continente'],
  '4.10:day': ['I work every day', 'Eu trabalho todos os dias'], '4.10:week': ['I work every week', 'Eu trabalho todas as semanas'], '4.10:month': ['I work every month', 'Eu trabalho todos os meses'], '4.10:weekend': ['I cook on the weekend', 'Eu cozinho no fim de semana'],
  '4.15:two point five': ['The number is two point five', 'O número é dois vírgula cinco'],
  '5.12:man': ['This is a man', 'Este é um homem'], '5.12:woman': ['This is a woman', 'Esta é uma mulher'], '5.12:person': ['This is a person', 'Esta é uma pessoa'], '5.12:baby': ['This is a baby', 'Este é um bebé'],
  '6.23:back': ['This is my back', 'Estas são as minhas costas'],
  '7.7:second': ['Wait one second, please', 'Espera um segundo, por favor'], '7.7:year': ['A year has twelve months', 'Um ano tem doze meses'],
  '7.11:ground': ['This is the ground', 'Isto é o chão'], '7.29:book': ['I read books', 'Eu leio livros'],
};
/** Portuguese nouns that take uma / a / minha; every other generated noun is masculine. */
const feminine = new Set(['cabeça', 'orelha', 'boca', 'mão', 'perna', 'escola', 'igreja', 'farmácia', 'loja', 'padaria', 'rua', 'estrada', 'praia', 'esquadra', 'camisa', 'camiseta', 'saia', 'mochila', 'batata', 'cebola', 'manga', 'goiaba', 'papaia', 'banana', 'melancia', 'esquina', 'estrela', 'montanha', 'colina', 'cheia', 'seca', 'folha', 'semente', 'sala de estar', 'sala de jantar', 'varanda', 'chávena', 'caneca', 'colher', 'frigideira', 'chaleira', 'concha', 'bacia', 'televisão', 'bateria', 'câmara', 'borracha', 'província', 'cidade', 'aldeia', 'tia', 'sobrinha', 'namorada', 'cunhada', 'mulheres']);
const a = (pt: string) => feminine.has(pt) ? 'uma' : 'um';
/** "She is a…" needs the feminine name of the job. */
const herJob: Record<string, string> = { teacher: 'professora', doctor: 'médica', nurse: 'enfermeira', cook: 'cozinheira', farmer: 'agricultora', vendor: 'vendedora de rua', salesperson: 'vendedora de loja', mechanic: 'mecânica', engineer: 'engenheira', employer: 'empregadora', employee: 'empregada', politician: 'política' };
const fromCountry: Record<string, string> = { Brasil: 'do Brasil', Canadá: 'do Canadá' };
function exampleFor(lesson: LessonSpec, item: ItemSpec): Pair {
  const en = item.en.toLowerCase(), pt = primaryMeaning(item);
  const corrected = correctedExamples[`${lesson.id}:${en}`];
  if (corrected) return corrected;
  const existing = lesson.combos.find(([text]) => text.toLowerCase().includes(en));
  if (en === 'read' && lesson.id === '4.1') return ['I read books', 'Eu leio livros'];
  if (verbExamples[en] && /^4\.[123]$/.test(lesson.id)) return verbExamples[en];
  if (lesson.id.startsWith('6.') && connectorExamples[en]) return connectorExamples[en];
  if (/^7\.[34]$/.test(lesson.id) && ordinalDays[en]) return [`My birthday is on December ${en}`, `O meu aniversário é no dia ${ordinalDays[en]} de dezembro`];
  if (/^7\.[12]$/.test(lesson.id)) return [`My birthday is in ${item.en}`, `O meu aniversário é em ${pt}`];
  if (/^4\.(9|10)$/.test(lesson.id) && /day$/.test(en)) return [`I work on ${item.en}`, `Eu trabalho ${en === 'saturday' || en === 'sunday' ? 'no' : 'na'} ${pt}`];
  if (/^4\.(11|12|13|14|15|16)$/.test(lesson.id)) return [`I have ${en} books`, `Eu tenho ${pt}${lesson.id === '4.16' ? ' de' : ''} livros`];
  if (/^4\.(17|18|19)$/.test(lesson.id) || /^7\.(15|16)$/.test(lesson.id)) return [`I want ${countable.has(en) ? /^[aeiou]/.test(en) ? 'an ' : 'a ' : ''}${en}`, `Eu quero ${countable.has(en) ? `${a(pt)} ` : ''}${pt}`];
  if (/^5\.[45]$/.test(lesson.id)) return [`My car is ${en}`, `O meu carro é ${pt}`];
  if (/^5\.(14|15|16)$/.test(lesson.id)) return [`I have ${/s$/.test(en) && en !== 'dress' ? '' : 'a '}${en}`, `Eu tenho ${/s$/.test(pt) ? '' : `${a(pt)} `}${pt}`];
  if (/^5\.(17|18)$/.test(lesson.id)) return [`I go to work by ${en}`, `Eu vou para o trabalho de ${pt}`];
  if (/^6\.(24|25)$/.test(lesson.id)) return [`I am ${en} today`, `Hoje estou ${pt}`];
  if (/^6\.(21|22|23)$/.test(lesson.id)) return [`This is my ${en}`, `${feminine.has(pt) ? 'Esta é a minha' : 'Este é o meu'} ${pt}`];
  if (/^7\.[89]$/.test(lesson.id)) return [`There is ${/^[aeiou]/.test(en) ? 'an' : 'a'} ${en} in the yard`, `Há ${/^(cow|goat|sheep)$/.test(en) ? 'uma' : 'um'} ${pt} no quintal`];
  if (/^7\.(26|27|28)$/.test(lesson.id)) return [`She is ${/^[aeiou]/.test(en) ? 'an' : 'a'} ${en}`, `Ela é ${herJob[en] ?? pt}`];
  if (/^7\.(23|24|25)$/.test(lesson.id)) return [`The ${en} is near my house`, `${feminine.has(pt) ? 'A' : 'O'} ${pt} fica perto da minha casa`];
  if (/^7\.(12)$/.test(lesson.id)) return [`It is ${en} today`, `Hoje o tempo está ${pt}`];
  if (existing) return [existing[0], existing[1]];
  if (item.en.trim().split(/\s+/).length > 2) return [item.en, item.pt];
  if (lesson.id === '7.35') return [`This is ${item.en}`, `Isto é a ${item.pt}`];
  if (/^7\.(37)$/.test(lesson.id)) return [`I am from ${item.en === 'United States' ? 'the ' : ''}${item.en}`, `Eu sou ${fromCountry[item.pt] ?? `de ${item.pt}`}`];
  if (lesson.id === '7.38') return [['english','portuguese'].includes(en) ? `I speak ${item.en}` : `I am ${item.en}`, ['english','portuguese'].includes(en) ? `Eu falo ${pt}` : `Eu sou ${pt}`];
  if (lesson.id === '7.33' && ['single','married'].includes(en)) return [`I am ${en}`, `Eu sou ${pt}`];
  if (lesson.id === '7.32' && en === 'wife') return ['This is my wife', 'Esta é a minha esposa'];
  if (/^7\.(31|32|33|34)$/.test(lesson.id)) return [`This is my ${en}`, `${feminine.has(pt) ? 'Esta é a minha' : 'Este é o meu'} ${pt}`];
  if ((/s$/.test(en) || /^(men|women|children|people|teeth|feet|scissors)$/.test(en)) && !/^(glass|grass|boss)$/.test(en)) return [`These are ${en}`, `${feminine.has(pt) ? 'Estas' : 'Estes'} são ${pt}`];
  const mass = /^(grass|rain|sand|ground|hair|internet|lightning|thunder|glue|paper|music)$/.test(en);
  return [`This is ${mass || /s$/.test(en) ? '' : /^[aeiou]/.test(en) ? 'an ' : 'a '}${en}`, `Isto é ${/^(grass|rain|sand|glue)$/.test(en) || /s$/.test(en) ? '' : `${a(pt)} `}${pt}`];
}
function usageFor(lesson: LessonSpec, item: ItemSpec, example: Pair) {
  const en = item.en.toLowerCase();
  if (!/quer dizer/.test(item.use)) return `${item.use} Experimenta esta expressão numa resposta completa, não só numa palavra.`;
  if (ordinalDays[en] && /^7\.[34]$/.test(lesson.id)) return `${item.en} indica a posição ${ordinalDays[en]} numa sequência, não a quantidade. Nas datas americanas, põe o mês antes do ordinal: December ${en}. Usa on quando dizes o dia completo.`;
  if (verbExamples[en] && /^4\.[123]$/.test(lesson.id)) return `Usa ${en} para falar da ação de ${primaryMeaning(item)}. Com I, you, we e they, mantém esta forma. ${en === 'listen' ? 'Antes do que ouves, usa to: listen to music.' : en === 'play' ? 'O complemento distingue brincar, jogar ou tocar: play with friends, play football, play music.' : `No exemplo, I indica quem faz a ação: ${example[0]}.`}`;
  if (lesson.id.startsWith('6.') && connectorExamples[en]) return `${lesson.intro} Nesta frase, ${en} liga ou posiciona as ideias: ${example[0]}. Repara no que vem antes e depois; não traduzas isoladamente.`;
  if (/^7\.[12]$/.test(lesson.id)) return `Usa ${item.en} para identificar o mês. Escreve com maiúscula e usa in antes do mês, mas on antes de uma data completa.`;
  if (/^5\.[45]$/.test(lesson.id)) return `${item.en} descreve a cor de uma coisa. Vem antes do nome (a ${en} car) ou depois de is (the car is ${en}); não ganha plural.`;
  if (/^5\.(17|18)$/.test(lesson.id)) return `${item.en} nomeia um meio de transporte. Para dizer como vais, usa by ${en}, sem a: ${example[0]}.`;
  if (/^6\.(24|25)$/.test(lesson.id)) return `Usa ${en} para descrever como te sentes. Em inglês, usa am/is/are, não have: ${example[0]}.`;
  return `Usa ${item.en} quando falas de ${primaryMeaning(item)} no tema ${lesson.title.toLowerCase()}. Insere a palavra numa frase: ${example[0]}. Repara na ordem das palavras e no artigo ou preposição do exemplo.`;
}
// Keep the period of a.m./p.m.; only the sentence's own final mark is removed.
const clean = (text: string) => /\b[ap]\.m\.$/.test(text) ? text : text.replace(/[.!]$/, '');
/** Question forms address the listener: I → you, my → your. */
const toYouEn = (text: string) => text.replace(/\bI am\b/g, 'you are').replace(/\bI\b/g, 'you').replace(/\bmy\b/g, 'your');
const youVerbs: Record<string, string> = { vou: 'vais', como: 'comes', escrevo: 'escreves', durmo: 'dormes', brinco: 'brincas', vejo: 'vês', trabalho: 'trabalhas', bebo: 'bebes', tenho: 'tens', quero: 'queres', estou: 'estás', sou: 'és', falo: 'falas', moro: 'moras', preciso: 'precisas', sei: 'sabes', estava: 'estavas', estudo: 'estudas', gosto: 'gostas', leio: 'lês', acordo: 'acordas', cozinho: 'cozinhas', tomo: 'tomas', compro: 'compras', pago: 'pagas', venho: 'vens', ouço: 'ouves' };
const beforeNoun = new Set(['o', 'a', 'os', 'as', 'do', 'da', 'no', 'na', 'ao', 'um', 'uma', 'meu', 'teu']);
/** Portuguese question to the listener: first-person verbs and possessives become second person (tu). */
function toYouPt(pt: string) {
  const words = pt.replace(/^Eu /i, '').replace(/\bvejo-([oa])(s?)\b/i, 'vê-l$1$2').split(' ');
  const turned = words.map((word, index) => {
    const lower = word.toLowerCase(), verb = youVerbs[lower], previous = words[index - 1]?.toLowerCase();
    if (verb && !(previous && beforeNoun.has(previous))) return verb;
    return lower === 'meu' ? 'teu' : lower === 'meus' ? 'teus' : lower === 'minha' ? 'tua' : lower === 'minhas' ? 'tuas' : word;
  }).join(' ');
  return turned.charAt(0).toUpperCase() + turned.slice(1);
}
const baseVerb = (verb: string) => verb === 'has' ? 'have' : verb === 'does' ? 'do' : /ies$/.test(verb) ? verb.slice(0, -3) + 'y' : /(ches|shes|xes|oes)$/.test(verb) ? verb.slice(0, -2) : verb.replace(/s$/, '');
/** Question and answer are connected; no two exercise sentences masquerading as a conversation. */
function exchange(pair: Pair): Pair[] {
  const [raw, pt] = pair; const en = clean(raw).replace(/^I'm /i, "I am ").replace(/^It's /i, "It is ").replace(/^I'd like /i, "I would like ");
  let question = '', questionPt = '';
  // A question asks about the first idea only; the answer keeps the whole sentence.
  const clause = en.split(/, (?:but|so) | and I /)[0] ?? en;
  const ptClause = clause === en ? pt : pt.split(/, (?:mas|por isso) | e /)[0] ?? pt;
  const personal = clause.match(/^I (am|was|can|will|would) (.+)$/i);
  const there = en.match(/^There (is|are|was|were) (.+)$/i);
  const subject = en.match(/^(He|She|It|This|That|We|They|The .+?|My .+?) (is|are|was|were) (.+)$/i);
  if (personal) { question = `${personal[1]?.toLowerCase() === 'am' ? 'Are' : personal[1]?.toLowerCase() === 'was' ? 'Were' : personal[1]} you ${toYouEn(personal[2] ?? '')}?`; questionPt = `E tu? ${toYouPt(ptClause)}?`; }
  else if (there) { question = `${there[1]} there ${there[2]}?`; questionPt = `${pt}?`; }
  else if (subject) { const mine = /^my /i.test(subject[1] ?? ''); question = `${subject[2]} ${subject[1]?.toLowerCase().replace(/^my /, "your ")} ${subject[3]}?`; questionPt = `${mine ? pt.replace(/\bmeu(s?)\b/, 'teu$1').replace(/\bminha(s?)\b/, 'tua$1') : pt}?`; }
  else if (/^I (?!don't|can't|wasn't|have only)/.test(en) && !en.includes(',')) { question = `Do you ${toYouEn(en.slice(2))}?`; questionPt = `E tu? ${toYouPt(pt)}?`; }
  const positivePt = () => toYouPt(pt.replace(/^Eu /i, '').replace(/^não /i, ''));
  if (/^I don't /i.test(en)) { question = `Do you ${toYouEn(en.slice(8))}?`; questionPt = `E tu? ${positivePt()}?`; }
  if (/^I can't /i.test(en)) { question = `Can you ${toYouEn(en.slice(8))}?`; questionPt = `E tu? ${positivePt()}?`; }
  if (/^I wasn't /i.test(en)) { question = `Were you ${toYouEn(en.slice(9))}?`; questionPt = `E tu? ${positivePt()}?`; }
  if (/^(We|They) (?!are|were)/i.test(en)) { const verb = en.replace(/^(We|They) /i, ''); question = `Do ${en.startsWith('We') ? 'you' : 'they'} ${verb}?`; questionPt = `${en.startsWith('We') ? pt.replace(/^Nós (\S+?)amos\b/, 'Vocês $1am') : pt}?`; }
  if (/^(He|She) (?!is|was)/i.test(en)) {
    const subject = en.slice(0, en.indexOf(' ')).toLowerCase(); const rest = en.slice(en.indexOf(' ') + 1); const [verb = '', ...tail] = rest.split(' ');
    if (verb === "doesn't") { question = `Does ${subject} ${tail.join(' ')}?`; questionPt = `${pt.replace(/ não /, ' ')}?`; }
    else if (/^(will|can|would|should|must)$/.test(verb)) { question = `${verb} ${subject} ${tail.join(' ')}?`; questionPt = `${pt}?`; }
    else { question = `Does ${subject} ${[baseVerb(verb), ...tail.map((word, index) => tail[index - 1] === 'and' ? baseVerb(word) : word)].join(' ')}?`; questionPt = `${pt}?`; }
  }
  if (question) { const negative = /\bnot\b|n't/.test(en); return [[question.charAt(0).toUpperCase() + question.slice(1), questionPt], [`${negative ? 'No' : 'Yes'}. ${en}${en.endsWith('.') ? '' : '.'}`, `${negative ? 'Não' : 'Sim'}. ${pt}.`]]; }
  if (en.endsWith('?')) {
    if (/How much/i.test(en)) return [[en, pt], ['It is one hundred meticais', 'Custa cem meticais']];
    if (/What time/i.test(en)) return [[en, pt], ["It is seven o'clock", 'São sete horas']];
    if (/What are you doing/i.test(en)) return [[en, pt], ['I am studying English', 'Eu estou a estudar inglês']];
    if (/When is your birthday/i.test(en)) return [[en, pt], ['My birthday is in March', 'O meu aniversário é em março']];
    if (/Can you|Can I/i.test(en)) return [[en, pt], ['Yes, I can help you', 'Sim, posso ajudar-te']];
    if (/Do you/i.test(en)) return [[en, pt], ['Yes, I do', 'Sim']];
    if (/Does/i.test(en)) return [[en, pt], ['Yes, she does', 'Sim']];
    if (/Where/i.test(en)) return [[en, pt], ['It is near my house', 'Fica perto da minha casa']];
    if (/How was/i.test(en)) return [[en, pt], ['It was good. I studied English', 'Foi bom. Estudei inglês']];
    const choice = en.match(/^(.+) or .+\?$/), choicePt = pt.match(/^(.+) ou .+\?$/);
    if (choice && choicePt) return [[en, pt], [`${choice[1]}, please`, `${choicePt[1]}, por favor`]];
  }
  if (/^(Go|Turn|Wait|Don't|Stop)/i.test(en)) return [['Can you help me, please?', 'Podes ajudar-me, por favor?'], [en, pt]];
  if (/^(A |An |Tea |Coffee )/i.test(en)) return [['What do you want?', 'O que queres?'], [`I want ${en.charAt(0).toLowerCase()}${en.slice(1)}`, `Eu quero ${pt.charAt(0).toLowerCase()}${pt.slice(1)}`]];
  if (/^(It's|It is|Half past|Quarter|Three|Seven)/i.test(en)) return [['What time is it?', 'Que horas são?'], [en, pt]];
  return [['Can you help me, please?', 'Podes ajudar-me, por favor?'], [en, pt]];
}
export function polishTeaching(spec: ClassSpec): ClassSpec {
  if (spec.n < 4 || spec.n > 7) return spec;
  return { ...spec, lessons: spec.lessons.map(lesson => {
    const items = lesson.items.map(item => {
      const ex = item.ex ?? exampleFor(lesson, item);
      const reading = item.say?.[1] ?? pronunciationGuide(item.en);
      const note = item.say?.[0] ?? (/th/i.test(item.en) ? 'No th, põe a ponta da língua ligeiramente entre os dentes e deixa o ar passar. Não troques por t ou f.' : /^(knife|knee|write)/i.test(item.en) ? 'A primeira consoante escrita é muda. Começa pelo som que ouves no modelo, sem uma vogal extra no fim.' : 'Ouve a sílaba mais forte e liga os sons como no modelo americano. Não acrescentes uma vogal às consoantes finais.');
      return { ...item, use: usageFor(lesson, item, ex), ex, say: [note, reading] as Pair };
    });
    const first = items[0]?.ex ?? [lesson.combos[0]?.[0] ?? '', lesson.combos[0]?.[1] ?? ''] as Pair;
    const second = items[1]?.ex ?? [lesson.combos[1]?.[0] ?? '', lesson.combos[1]?.[1] ?? ''] as Pair;
    const talk = [...exchange(first), ...exchange(second)];
    return { ...lesson, items, talk, ...(spec.n >= 6 ? { intro: `${lesson.intro} Aprende em blocos de até três itens. Entre os blocos podes fazer uma pausa; o tema e a provinha continuam completos.` } : {}) };
  }) };
}
