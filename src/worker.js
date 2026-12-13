import { run, submit } from "../public/pulso/abismo.js";
import { DurableObject } from "cloudflare:workers";
import { start, validate, resolve, kit } from "../public/pulso/game.js";
import { init, command, view, configureStudio } from "./simulation.js";

import * as games from "./games.js";
import * as campus from "./campus.js";
const VERSION = "3.0.0";
function initialize(state) {
  if (state.campus) campus.init(state);
  else if (state.games) games.init(state);
  else init(state);
}
const MAX_BODY = 16_384;
const ACTIONS = new Set(["join", "state", "ready", "leave", "studio", "play"]);
const DIFFICULTIES = new Set(["relaxed", "standard", "challenging"]);
const ORIGINS = new Set(["independent", "commercial", "auteur"]);
const token = () => crypto.randomUUID();
const json = (value, status = 200) =>
  Response.json(value, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Cinema-Version": VERSION,
    },
  });
const label = (value, length) =>
  typeof value === "string" ? value.trim().slice(0, length) : "";

async function readBody(request) {
  if (Number(request.headers.get("Content-Length")) > MAX_BODY)
    throw Error("O pedido excedeu o tamanho permitido.");
  const text = await request.text();
  if (text.length > MAX_BODY)
    throw Error("O pedido excedeu o tamanho permitido.");
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw Error("Não foi possível ler os dados enviados.");
  }
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw Error("Dados inválidos.");
  return data;
}

function responseState(state, member) {
  return {
    version: VERSION,
    revision: state.revision || 0,
    secret: member.secret,
    id: member.id,
    started: !!state.started,
    mode: state.mode || "multi",
    players: state.players.map(({ id, name, ready, studio }) => ({
      id,
      name,
      ready,
      studio,
    })),
    host: state.players[0]?.id,
    sim: state.started
      ? state.games
        ? state.campus
          ? campus.view(state, member)
          : games.view(state, member)
        : view(state, member)
      : null,
    campaign: state.campaign,
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (
      url.pathname === "/api/version" &&
      ["GET", "HEAD"].includes(request.method)
    ) {
      return json({
        version: VERSION,
        title: "Estúdio Horizonte",
        saveCompatible: true,
      });
    }
    if (!url.pathname.startsWith("/api/")) {
      if (!["GET", "HEAD"].includes(request.method))
        return json({ error: "Método inválido." }, 405);
      const asset = await env.ASSETS.fetch(request);
      const response = new Response(asset.body, asset);
      response.headers.set("X-Content-Type-Options", "nosniff");
      response.headers.set(
        "Referrer-Policy",
        "strict-origin-when-cross-origin",
      );
      response.headers.set("X-Cinema-Version", VERSION);
      response.headers.set("Cache-Control", "no-cache");
      response.headers.set(
        "Content-Security-Policy",
        "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' https: data:; connect-src 'self'; media-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
      );
      return response;
    }
    if (request.method !== "POST")
      return json({ error: "Método inválido." }, 405);
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin)
      return json({ error: "Origem inválida." }, 403);
    if (Number(request.headers.get("Content-Length")) > MAX_BODY)
      return json({ error: "Pedido muito grande." }, 413);
    if (url.pathname === "/api/pulso") {
      try {
        const d = await readBody(request);
        const code =
          d.op === "create"
            ? token().replaceAll("-", "").slice(0, 10).toUpperCase()
            : String(d.code);
        if (!/^[0-9A-F]{10}$/.test(code)) throw Error("Código inválido.");
        return env.ROOMS.get(env.ROOMS.idFromName("pulso-" + code)).fetch(
          new Request("https://room/pulso", {
            method: "POST",
            body: JSON.stringify({ ...d, code }),
          }),
        );
      } catch (e) {
        return json({ error: e.message }, 400);
      }
    }
    if (url.pathname === "/api/create") {
      const code = token().replaceAll("-", "").slice(0, 12).toUpperCase();
      const room = env.ROOMS.get(env.ROOMS.idFromName(code));
      const result = await room.fetch(
        new Request("https://room/create", request),
      );
      return json({ ...(await result.json()), code }, result.status);
    }
    const match = url.pathname.match(/^\/api\/room\/([A-F0-9]{12})\/([a-z]+)$/);
    if (!match || !ACTIONS.has(match[2]))
      return json({ error: "Sala ou ação inexistente." }, 404);
    return env.ROOMS.get(env.ROOMS.idFromName(match[1])).fetch(
      new Request("https://room/" + match[2], request),
    );
  },
};

export class Room extends DurableObject {
  async fetch(request) {
    if (request.method !== "POST")
      return json({ error: "Método inválido." }, 405);
    let data;
    try {
      data = await readBody(request);
    } catch (error) {
      return json({ error: error.message }, 400);
    }
    const action = new URL(request.url).pathname.slice(1);
    return this.ctx.storage.transaction(async (tx) => {
      if (action === "pulso") return pulso(tx, data);
      let state = await tx.get("room");
      let member;
      let migrated = false;
      const name = label(data.name, 32);
      if (action === "create") {
        if (state) return json({ error: "Sala já existente." }, 409);
        if (!name)
          return json({ error: "Informe seu nome para começar." }, 400);
        if (data.difficulty !== undefined && !DIFFICULTIES.has(data.difficulty))
          return json({ error: "Dificuldade inválida." }, 400);
        member = { id: token(), name, secret: token(), ready: false };
        if (data.campus) member.founder = campus.founder(data);
        state = {
          campus: data.games === true && data.campus === true,
          year:
            Number.isInteger(data.year) &&
            data.year >= 1985 &&
            data.year <= 2026
              ? data.year
              : 1995,
          games: data.games === true,
          players: [member],
          created: Date.now(),
          revision: 0,
          mode: data.solo === true ? "solo" : "multi",
          started: data.solo === true,
          campaign: {
            seed: label(data.seed, 40) || token().slice(0, 8),
            difficulty: data.difficulty || "standard",
          },
        };
      } else {
        if (!state)
          return json({ error: "Sala não encontrada. Confira o código." }, 404);
        if (
          !!state.games !== (data.games === true) ||
          !!state.campus !== (data.campus === true)
        )
          return json(
            { error: "Abra o jogo correspondente a esta sala." },
            409,
          );
        if (action === "join") {
          if (!name) return json({ error: "Informe seu nome." }, 400);
          if (state.started || state.mode === "solo")
            return json(
              {
                error:
                  "Esta partida já começou. Use Continuar para retomar seu estúdio.",
              },
              409,
            );
          if (state.players.length >= 4)
            return json({ error: "Esta sala já tem quatro jogadores." }, 409);
          member = { id: token(), name, secret: token(), ready: false };
          if (data.campus) member.founder = campus.founder(data);
          state.players.forEach((player) => {
            player.ready = false;
          });
          state.players.push(member);
        } else {
          if (typeof data.secret !== "string")
            return json({ error: "Sessão inválida." }, 403);
          member = state.players.find(
            (player) => player.secret === data.secret,
          );
          if (!member)
            return json({ error: "Esta sessão não pertence à sala." }, 403);
          if (state.started) {
            const before = JSON.stringify(state);
            initialize(state);
            migrated = JSON.stringify(state) !== before;
          }
          const requestId =
            typeof data.requestId === "string" &&
            /^[a-zA-Z0-9_-]{8,80}$/.test(data.requestId)
              ? data.requestId
              : null;
          const fingerprint = JSON.stringify(
            Object.fromEntries(
              Object.entries(data)
                .filter(([key]) => !["secret", "requestId"].includes(key))
                .sort(([a], [b]) => a.localeCompare(b)),
            ),
          );
          const oldRequest =
            requestId && member.requests?.find((item) => item.id === requestId);
          if (oldRequest && action !== "state") {
            if (
              oldRequest.action !== action ||
              oldRequest.fingerprint !== fingerprint
            )
              return json(
                { error: "Este pedido já foi usado para outra ação." },
                409,
              );
            return json(responseState(state, member));
          }
          switch (action) {
            case "state":
              break;
            case "ready":
              if (typeof data.ready !== "boolean")
                return json({ error: "Confirmação inválida." }, 400);
              if (!state.started) member.ready = data.ready;
              break;
            case "leave":
              if (state.started)
                return json(
                  {
                    error:
                      "A partida está salva. Volte ao menu para sair sem perder seu estúdio.",
                  },
                  409,
                );
              state.players = state.players.filter(
                (player) => player.id !== member.id,
              );
              state.players.forEach((player) => {
                player.ready = false;
              });
              state.revision = (state.revision || 0) + 1;
              if (state.players.length) await tx.put("room", state);
              else await tx.delete("room");
              return json({ ok: true });
            case "studio": {
              if (state.games || !state.started)
                return json({ error: "A partida ainda não começou." }, 409);
              const studio = label(data.studio, 50);
              if (!studio)
                return json({ error: "Dê um nome ao seu estúdio." }, 400);
              if (member.studio)
                return json({ error: "Seu estúdio já foi fundado." }, 409);
              if (data.origin !== undefined && !ORIGINS.has(data.origin))
                return json({ error: "Origem inválida." }, 400);
              try {
                configureStudio(state, member, {
                  origin: data.origin || "independent",
                });
                member.studio = studio;
              } catch (error) {
                return json({ error: error.message }, 400);
              }
              break;
            }
            case "play":
              try {
                if (state.games) {
                  if (!state.started) throw Error("Aguarde o início.");
                  if (state.campus) campus.command(state, member, data);
                  else games.command(state, member, data);
                } else command(state, member, data);
              } catch (error) {
                return json({ error: error.message }, 400);
              }
              break;
            default:
              return json({ error: "Ação inexistente." }, 404);
          }
          if (requestId && action !== "state") {
            member.requests ||= [];
            member.requests.push({ id: requestId, action, fingerprint });
            member.requests = member.requests.slice(-64);
          }
        }
      }
      if (
        !state.started &&
        state.players.length >= 2 &&
        state.players.every((player) => player.ready)
      )
        state.started = true;
      if (state.started) initialize(state);
      if (action !== "state" || migrated) {
        state.revision = (state.revision || 0) + 1;
        await tx.put("room", state);
      }
      return json(responseState(state, member));
    });
  }
}
async function pulso(tx, d) {
  try {
    let s = await tx.get("pulso");
    const { op, code } = d;
    if (!s && op !== "create") throw Error("Sala não encontrada.");
    if (op === "create") {
      if (s) throw Error("Tente novamente.");
      s = { members: [], code, rev: 0, abyss: d.abyss === true };
    }
    let i = s.members.findIndex((m) => m.key === d.key);
    if (op === "join" || op === "create") {
      if (s.game || s.members.length >= 4)
        throw Error("Sala cheia ou já em jogo.");
      const name = label(d.name, 16);
      if (!name) throw Error("Informe um apelido.");
      let choices = [0, 1, 2, 3, 4, 5, 6, 7].filter(
        (c) => !s.members.some((m) => m.c === c),
      );
      i =
        s.members.push({
          name,
          build: kit(d.build),
          c: choices.includes(d.c) ? d.c : choices[0],
          key: token(),
        }) - 1;
    } else {
      if (i < 0) throw Error("Volte pelo dispositivo em que entrou.");
      if (op === "start" && i === 0 && !s.game && s.members.length >= 2)
        s.game = s.abyss ? run(s.members) : start(s.members);
      else if (op === "plan" && s.game && !s.game.end) {
        if (s.abyss) submit(s.game, i, d);
        else {
          validate(s.game, i, d);
          if (s.game.people.every((p) => p.plan)) resolve(s.game);
        }
      } else if (op === "again" && s.game?.end && i === 0)
        s.game = s.abyss ? run(s.members) : start(s.members);
      else if (
        op === "cancel" &&
        s.game?.turn === d.turn &&
        s.game.people[i].plan
      )
        s.game.people[i].plan = null;
      else if (
        op === "remove" &&
        i === 0 &&
        Number.isInteger(d.id) &&
        d.id > 0 &&
        d.id < s.members.length &&
        !s.game
      )
        s.members.splice(d.id, 1);
      else if (op !== "state") throw Error("Atualize sua sala.");
    }
    if (op !== "state") {
      s.rev++;
      await tx.put("pulso", s);
    }
    const game = structuredClone(s.game);
    if (game)
      game.people.forEach((p, j) => {
        delete p.deck;
        if (i !== j) {
          delete p.pool;
          delete p.offers;
          delete p.pack;
          delete p.bin;
          if (!game.end) delete p.contract;
        }
        if (i !== j) {
          delete p.hand;
          p.plan = !!p.plan;
        }
      });
    return json({
      game,
      abyss: !!s.abyss,
      members: s.members.map(({ name, c }) => ({ name, c })),
      i,
      code,
      key: s.members[i].key,
      rev: s.rev,
    });
  } catch (e) {
    return json({ error: e.message }, 400);
  }
}
