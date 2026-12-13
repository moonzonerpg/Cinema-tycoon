export const genres = [
  "RPG",
  "Ação",
  "Estratégia",
  "Simulação",
  "Terror",
  "Corrida",
  "Aventura",
  "Plataforma",
  "Puzzle",
  "Esporte",
];
export const themes = [
  "Fantasia",
  "Cyberpunk",
  "Guerra",
  "Espaço",
  "Cidade",
  "Sobrenatural",
  "Automobilismo",
  "Piratas",
  "Natureza",
  "Futebol",
];
export const faces = [
  "women-3",
  "men-2",
  "women-4",
  "men-5",
  "women-6",
  "men-7",
  "women-44",
  "men-52",
  "men-22",
  "women-25",
  "men-34",
  "women-48",
  "men-12",
  "women-32",
  "men-45",
  "women-49",
  "men-64",
  "women-68",
  "men-75",
  "women-65",
  "men-51",
  "women-54",
  "men-46",
  "women-71",
  "men-38",
  "women-79",
  "women-17",
  "men-18",
  "women-19",
  "men-20",
  "women-21",
  "men-23",
];
export const names = [
  "Lia",
  "Davi",
  "Luna",
  "Leo",
  "Hana",
  "Caio",
  "Mia",
  "Ivo",
  "Nico",
  "Bia",
  "Tom",
  "Zoe",
  "Max",
  "Ana",
  "Ben",
  "Liz",
  "Hugo",
  "Nina",
  "Otto",
  "Jade",
  "Téo",
  "Isa",
  "Sam",
  "Eva",
  "Gui",
  "Camila",
  "Lu",
  "Toni",
  "Yara",
  "Dan",
  "Manu",
  "Ravi",
];

export const rooms = [
  ["Desenvolvimento", "#f8ca84", 450, "Cria jogos, engines e contratos"],
  ["Pesquisa", "#84d7dd", 520, "Desbloqueia novas tecnologias"],
  ["Convivência", "#aad98e", 260, "Recupera energia com sofás"],
  ["Banheiro", "#91b8e0", 300, "Evita queda de humor com sanitários"],
  ["Testes", "#d0b0f5", 550, "Remove bugs e produz relatórios"],
  ["Arte", "#f7a8a2", 660, "Aprimora o visual"],
  ["Som", "#87c8ff", 660, "Melhora a trilha sonora"],
  ["Marketing", "#ffb580", 600, "Gera expectativa e melhora campanhas"],
  ["Fábrica", "#97afbf", 1100, "Produz cópias para venda direta"],
  ["Hardware", "#88ceae", 1200, "Desenvolve consoles próprios"],
];
export const items = [
  ["Estação", 2300],
  ["Sofá", 850],
  ["Sanitário", 600],
  ["Planta", 150],
  ["Cafeteira", 380],
  ["Estante", 300],
  ["Impressora", 7500],
  ["Estação Pro", 6500],
];
export const jobs = [
  "Design",
  "Programação",
  "Pesquisa",
  "Testes",
  "Ilustração",
  "Áudio",
  "Publicidade",
  "Engenharia",
];
export const traits = [
  "Mentoria · equipe aprende mais",
  "Foco · produção +20%",
  "Negociação · custos fixos −15%",
  "Carisma · fãs +30%",
];
export const platforms = [
  "Computador",
  "Arcade",
  "Console",
  "Portátil",
  "Celular",
  "Console próprio",
];
export const audience = [
  "Infantil",
  "Adolescente",
  "Adulto",
  "Todas as idades",
];
export const sliders = [
  "Enredo",
  "Exploração",
  "Complexidade",
  "Dificuldade",
  "Ação",
  "Realismo",
];
export const tech = [
  ["Modo local", 1985, 6000],
  ["Som estéreo", 1985, 7500],
  ["Gráficos 3D", 1990, 14000],
  ["Rede online", 1995, 18000],
  ["Mundo aberto", 1995, 25000],
  ["Motor físico", 2000, 24000],
  ["Hardware próprio", 1985, 40000],
  ["Assinaturas", 2005, 32000],
  ["Acessibilidade", 1985, 6500],
  ["Realidade virtual", 2015, 48000],
];
export const publishers = [
  ["Farol", 0.38, 1.4],
  ["Vento", 0.55, 1],
  ["Distribuição própria", 0.92, 0.86],
];
export const years = Array.from({ length: 42 }, (_, i) => 1985 + i);
export function contains(r, x, y) {
  return x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
}
export function roomAt(p, x, y) {
  return p.rooms.find((r) => contains(r, x, y));
}
export function desk(p, id) {
  return p.furniture.find((f) => f.staff === id);
}
export function workplace(p, id) {
  const f = desk(p, id);
  return f && roomAt(p, f.x, f.y);
}
export function fits(type, item) {
  if (item === 1) return type === 2;
  if (item === 2) return type === 3;
  if (item === 6) return type === 8;
  if (item === 0 || item === 7) return ![2, 3, 8].includes(type);
  return true;
}
export function clock(w) {
  return w.year + Math.floor(w.week / 52) + " · Semana " + ((w.week % 52) + 1);
}
export function expenses(p) {
  return Math.round(
    (800 +
      350 * p.level +
      p.staff.reduce((n, a) => n + a.salary, 0) +
      p.rooms.length * 100) *
      (p.staff[0].trait === 2 ? 0.85 : 1) +
      p.debt * 0.004,
  );
}
export function budget(d) {
  return (
    [12000, 42000, 128000][d.size] +
    d.features.length * 4000 +
    Math.max(0, d.targets.length - 1) * 6500 +
    (d.engine === 1 ? 12000 : 0)
  );
}
export function unlocked(w) {
  return w.year + Math.floor(w.week / 52);
}
export function platformStats(w, p) {
  const year = unlocked(w);
  return [
    [year < 1995 ? 0.8 : 1.1, 32, [0, 2, 3, 4]],
    [year < 1995 ? 1.3 : year < 2005 ? 0.8 : 0.36, 18, [1, 5, 7]],
    [year < 1995 ? 0.82 : 1.18, 45, [1, 6, 9]],
    [year < 1995 ? 0.55 : 0.9, 24, [0, 7, 8]],
    [year < 2005 ? 0 : year < 2015 ? 0.72 : 1.6, 10, [3, 8, 9]],
    [Math.min(1.8, (p.hardware?.sold || 0) / 16000), 40, []],
  ];
}
export function platformDemand(w, p, g) {
  const stats = platformStats(w, p);
  return (
    g.targets.reduce((sum, i) => {
      const [reach, price, genres] = stats[i];
      return (
        sum +
        reach *
          (genres.includes(g.genre) ? 1.25 : 1) *
          Math.min(
            2.4,
            ((price * (g.model === 1 ? 1.25 : 1)) / g.price) ** 1.45,
          )
      );
    }, 0) /
    (1 + 0.36 * (g.targets.length - 1))
  );
}
