#!/usr/bin/env node
/**
 * Vérifie les mises à jour du Règlement (UE) 2023/915 via l'API RDF SPARQL de EUR-Lex.
 *
 * Stratégie :
 *   1. Récupérer la dernière version consolidée de 2023/915 (CELEX 02023R0915-AAAAJJJJ).
 *   2. Récupérer les actes qui la composent (base + amendements + corrigeants + consolidés précédents).
 *   3. Comparer avec regulation-state.json.
 *   4. Si de nouveaux actes sont détectés, les ajouter à l'état et écrire update-found.json
 *      (utilisé par le workflow GitHub Actions pour créer une Issue).
 *
 * En cas d'échec des requêtes, l'exit code est non nul et update-status.json est écrit :
 * le workflow crée alors une Issue d'alerte au lieu de conclure à tort qu'aucune
 * mise à jour n'existe.
 *
 * Usage : node scripts/check-regulation-update.js
 */

import { readFileSync, writeFileSync, existsSync, rmSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const STATE_FILE = join(ROOT, 'regulation-state.json');
const OUTPUT_FILE = join(ROOT, 'update-found.json');
const STATUS_FILE = join(ROOT, 'update-status.json');

const BASE_CELEX = '32023R0915';
const CONSOLIDATION_PREFIX = '02023R0915-';
const SPARQL_ENDPOINT = 'https://publications.europa.eu/webapi/rdf/sparql';
const REQUEST_TIMEOUT_MS = 30_000;

const PREFIX_CDM = 'PREFIX cdm: <http://publications.europa.eu/ontology/cdm#>\n';

// ─── Requêtes SPARQL ────────────────────────────────────────────────────────

const CONSOLIDATIONS_QUERY = `${PREFIX_CDM}
SELECT ?consolCelex ?consolDate ?celex ?date ?title WHERE {
  ?consol cdm:resource_legal_id_celex ?consolCelex ;
          cdm:work_date_document ?consolDate ;
          cdm:act_consolidated_consolidates_resource_legal ?part .
  FILTER(CONTAINS(STR(?consolCelex), "${CONSOLIDATION_PREFIX}"))
  ?part cdm:resource_legal_id_celex ?celex ;
        cdm:work_date_document ?date .
  OPTIONAL { ?part cdm:work_title ?title }
}
ORDER BY DESC(?consolDate) ASC(?date)`;

// ─── Helpers ────────────────────────────────────────────────────────────────

async function sparql(query) {
  const body = new URLSearchParams({ query, format: 'application/sparql-results+json' });
  const res = await fetch(SPARQL_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/sparql-results+json',
    },
    body: body.toString(),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!res.ok) {
    throw new Error(`SPARQL HTTP ${res.status} ${res.statusText}`.trim());
  }

  const json = await res.json();
  return (json.results?.bindings ?? []).map((b) => ({
    celex: b.celex?.value ?? '',
    date: b.date?.value?.split('T')[0] ?? '',
    title: b.title?.value ?? '',
    consolCelex: b.consolCelex?.value ?? '',
    consolDate: b.consolDate?.value?.split('T')[0] ?? '',
  }));
}

function loadState() {
  if (!existsSync(STATE_FILE)) {
    throw new Error(`Fichier d'état introuvable : ${STATE_FILE}`);
  }
  return JSON.parse(readFileSync(STATE_FILE, 'utf-8'));
}

function saveState(state) {
  writeFileSync(STATE_FILE, `${JSON.stringify(state, null, 2)}\n`, 'utf-8');
}

function writeStatus(status) {
  writeFileSync(STATUS_FILE, `${JSON.stringify(status, null, 2)}\n`, 'utf-8');
}

function isConsolidation(celex) {
  return new RegExp(`^${CONSOLIDATION_PREFIX}\\d{8}$`).test(celex);
}

function writeUpdates({ amendments, consolidation }) {
  const lines = amendments.map(
    (a) =>
      `| \`${a.celex}\` | ${a.date} | ${a.title || '—'} | [Voir sur EUR-Lex](https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:${encodeURIComponent(a.celex)}) |`
  );

  const consolidationSection = consolidation
    ? `## Version consolidée la plus récente

- CELEX : \`${consolidation.celex}\`
- Date : ${consolidation.date}
- Lien : https://eur-lex.europa.eu/eli/reg/2023/915/${consolidation.date}/eng

`
    : '';

  const title = amendments.length
    ? `🚨 Mise à jour réglementaire — ${amendments.length} nouvel(x) actif(s) au Règlement (UE) 2023/915`
    : '📄 Nouvelle version consolidée du Règlement (UE) 2023/915';

  const bodyLines = [
    '## Actions requises pour l\'administrateur',
    '',
    '1. **Consulter** chaque acte sur EUR-Lex (liens ci-dessus).',
    '2. **Régénérer les données** : `npm run data` puis `npm test` (le test signale toute nouvelle ligne à rattacher dans `src/data/foods.ts`).',
    '3. **Mettre à jour** `regulation-state.json` : les nouveaux CELEX y sont déjà ajoutés par le script ; vérifiez la cohérence avec `latestConsolidationCelex`.',
    '4. **Reconstruire et déployer** l\'application pour que les nouvelles données soient servies.',
    '5. Si un acte est un simple corrigé, vérifier qu\'aucune limite n\'a changé avant de reconstruire.',
    '',
    '> 📋 Version consolidée cible : [`' +
      (consolidation?.celex ?? '—') +
      '`](https://eur-lex.europa.eu/eli/reg/2023/915/' +
      (consolidation?.date ?? 'AAAA-MM-JJ') +
      '/eng)',
    '>',
    '> ⚠️ Ce workflow détecte les actes à partir des versions consolidées EUR-Lex. Un amendement non encore consolidé peut donc ne pas apparaître immédiatement : en cas de doute, consultez directement EUR-Lex.',
    '',
    '---',
    '*Vérification automatique via GitHub Actions — [workflow](.github/workflows/check-regulation-updates.yml)*',
  ];

  const sections = [];

  if (consolidation) {
    sections.push(
      '## Version consolidée la plus récente',
      '',
      `- CELEX : \`${consolidation.celex}\``,
      `- Date : ${consolidation.date}`,
      '- Lien : https://eur-lex.europa.eu/eli/reg/2023/915/' + consolidation.date + '/eng',
      ''
    );
  }

  if (amendments.length) {
    sections.push(
      '## Nouveaux actes détectés',
      '',
      `${amendments.length} nouvel(x) actif(s) intégré(s) à la version consolidée.`,
      '',
      '| CELEX | Date | Titre | Lien |',
      '|-------|------|-------|------|',
      ...lines,
      ''
    );
  }

  const body = [...sections, ...bodyLines].join('\n');

  writeFileSync(
    OUTPUT_FILE,
    JSON.stringify({ title, body, count: amendments.length, consolidation }, null, 2),
    'utf-8'
  );
}

// ─── Principal ──────────────────────────────────────────────────────────────

async function main() {
  console.log('🔍 Vérification des amendements au Règlement (UE) 2023/915...');

  const state = loadState();
  const knownCelex = new Set([
    BASE_CELEX,
    state.latestConsolidationCelex,
    ...(state.knownAmendments ?? []).map((a) => a.celex),
  ]);

  // 1. Toutes les consolidations et les actes qui les composent
  const rows = await sparql(CONSOLIDATIONS_QUERY);
  if (rows.length === 0) {
    throw new Error('Aucune version consolidée trouvée côté EUR-Lex.');
  }

  const consolidations = new Map();
  const constituentsByConsol = new Map();
  const dateByCelex = new Map();
  const titleByCelex = new Map();

  for (const row of rows) {
    if (!row.celex) continue;
    consolidations.set(row.consolCelex, row.consolDate);
    if (!constituentsByConsol.has(row.consolCelex)) {
      constituentsByConsol.set(row.consolCelex, new Set());
    }
    constituentsByConsol.get(row.consolCelex).add(row.celex);
    dateByCelex.set(row.celex, row.date);
    if (row.title && !titleByCelex.has(row.celex)) {
      titleByCelex.set(row.celex, row.title);
    }
  }

  const latestEntry = [...consolidations.entries()].sort((a, b) => b[1].localeCompare(a[1]))[0];
  if (!latestEntry) throw new Error('Aucune version consolidée trouvée côté EUR-Lex.');
  const [latestCelex, latestDate] = latestEntry;
  console.log(`✅ Dernière consolidation : ${latestCelex} (${latestDate})`);

  // 2. Actes composant la consolidation la plus récente
  const constituents = [...(constituentsByConsol.get(latestCelex) ?? [])]
    .map((celex) => ({
      celex,
      date: dateByCelex.get(celex) ?? '',
      title: titleByCelex.get(celex) ?? '',
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
  console.log(`✅ ${constituents.length} acte(s) composant la consolidation.`);

  // 3. Nouveaux actes parmi toutes les consolidations connues
  const allAmendments = [...dateByCelex.entries()]
    .filter(([celex]) => celex && celex !== BASE_CELEX && !isConsolidation(celex))
    .map(([celex, date]) => ({
      celex,
      date,
      title: titleByCelex.get(celex) ?? '',
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  console.log(`✅ ${allAmendments.length} acte(s) d'amendement/correctif identifié(s) dans l'historique.`);

  const newAmendments = allAmendments.filter((a) => !knownCelex.has(a.celex));

  const newConsolidation =
    !state.latestConsolidationCelex ||
    latestDate > (state.latestConsolidationDate ?? '') ||
    latestCelex !== state.latestConsolidationCelex
      ? { celex: latestCelex, date: latestDate }
      : null;

  if (newAmendments.length === 0 && !newConsolidation) {
    console.log('✅ Aucun nouvel amendement ni consolidation — données à jour.');
    rmSync(OUTPUT_FILE, { force: true });
    writeStatus({
      ok: true,
      checkedAt: new Date().toISOString(),
      newAmendments: 0,
      consolidation: { celex: latestCelex, date: latestDate },
    });
    return;
  }

  // 4. Mettre à jour l'état
  state.lastChecked = new Date().toISOString().split('T')[0];
  if (newConsolidation) {
    state.latestConsolidationDate = newConsolidation.date;
    state.latestConsolidationCelex = newConsolidation.celex;
  }

  for (const a of newAmendments) {
    if (knownCelex.has(a.celex)) continue;
    knownCelex.add(a.celex);
    state.knownAmendments.push({
      celex: a.celex,
      date: a.date,
      subject: a.title || 'À documenter',
      applicableFrom: '',
    });
  }

  saveState(state);
  writeUpdates({ amendments: newAmendments, consolidation: newConsolidation });

  console.log(`🚨 ${newAmendments.length} nouvel(x) actif(s) :`);
  newAmendments.forEach((a) => console.log(`   - ${a.celex} (${a.date}) — ${a.title || ''}`));
  if (newConsolidation) {
    console.log(`   📄 Consolidation : ${newConsolidation.celex} (${newConsolidation.date})`);
  }

  writeStatus({
    ok: true,
    checkedAt: new Date().toISOString(),
    newAmendments: newAmendments.length,
    consolidation: newConsolidation ?? { celex: latestCelex, date: latestDate },
  });
}

try {
  await main();
} catch (err) {
  console.error('❌ Échec de la vérification :', err.message);
  writeStatus({
    ok: false,
    checkedAt: new Date().toISOString(),
    error: err.message,
  });
  process.exit(1);
}