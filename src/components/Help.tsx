import { CELEX, DATA_DATE, LAST_CHECKED, officialUrl, ROWS } from '../lib/data';
import { formatDate, type Lang } from '../lib/i18n';

/** Version pour laquelle la comparaison indépendante avec le texte officiel a été faite. */
const AUDIT = { celex: '02023R0915-20260819', date: '2026-12-29' };

type Block = { title: string; intro?: string; items: [string, string][] };

const content = (lang: Lang): { title: string; lead: string; blocks: Block[]; link: string } => {
  const date = formatDate(DATA_DATE, lang);
  const checked = formatDate(LAST_CHECKED, lang);
  const audit = AUDIT.celex === CELEX ? formatDate(AUDIT.date, lang) : null;
  const valued = ROWS.filter((r) => r.values.length).length;

  if (lang === 'en') return {
    title: 'How to use it, and where the data comes from',
    lead: 'This tool answers one question: which maximum contaminant levels concern my product?',
    link: 'Open the official text on EUR-Lex',
    blocks: [
      { title: 'Using it in 3 steps', items: [
        ['1. Choose your product', 'Type its name (date, flour, salmon…) or click a family.'],
        ['2. Choose its form', 'The tool asks for the form: fresh, dried, syrup… If unsure, “show everything” gathers them, and blue labels show which form each entry comes from.'],
        ['3. Read the official wording', 'Under each figure, the number (e.g. 1.1.2) and the exact wording of the Regulation say what it covers and what it excludes.'],
      ] },
      { title: 'The buttons', items: [
        ['Copy', 'Copies one level as a sentence (contaminant, value, unit, entry number, wording), ready to paste into an email, a specification or a control plan.'],
        ['Remove', 'Hides an entry that does not concern you, so your list, export and printout only keep what is useful. Nothing is deleted: “Restore” brings it back, and everything returns when you leave the product.'],
        ['Broader list', 'Closed by default. It gathers other entries mentioning the same family (e.g. all cereals for wheat). Open it only if you fear you are missing something; many of them will not apply.'],
        ['Excel, CSV', 'Export exactly what is displayed, without removed entries.'],
        ['Print / PDF', 'Produces an A4 sheet with references, table of levels and a signature line. Choose “Save as PDF” in the print window.'],
      ] },
      { title: 'Sources', items: [
        ['Official text', `Regulation (EU) 2023/915, consolidated version of ${date} (${CELEX}), downloaded from the EU Publications Office in French and English.`],
        ['Legal value', 'A consolidated version is a documentation tool. Only the texts published in the Official Journal of the European Union are authentic.'],
      ] },
      { title: 'How often is it updated?', items: [
        ['Watch', `Every Monday an automatic check looks for a new consolidated version on EUR-Lex. Last run shown: ${checked}.`],
        ['Update', 'The check only warns the maintainer. The data is then regenerated, reviewed and published by hand: there can be a delay.'],
        ['Between two consolidations', 'A newly published act may not be consolidated yet, and therefore not shown here.'],
      ] },
      { title: 'Is it complete?', items: [
        ['Levels', `All ${valued} entries with a level in Annex I are included.` + (audit ? ` An independent comparison of this version with the official text on ${audit} found no missing entry and no differing value (French version).` : '')],
        ['Product matching', 'This is our interpretation, not an official list. Completeness and relevance per product are NOT guaranteed.'],
        ['Not included', 'Footnotes of the Regulation (definitions of categories), its articles (sampling, processing factors, exemptions), pesticide residues, microbiological criteria, veterinary drugs, additives, food contact materials and national rules.'],
      ] },
    ],
  };

  return {
    title: 'Mode d’emploi et sources',
    lead: 'Cet outil répond à une question : quelles teneurs maximales en contaminants concernent mon produit ?',
    link: 'Ouvrir le texte officiel sur EUR-Lex',
    blocks: [
      { title: 'L’utiliser en 3 étapes', items: [
        ['1. Choisir le produit', 'Tapez son nom (datte, farine, saumon…) ou cliquez sur une famille.'],
        ['2. Choisir sa forme', 'L’outil demande la forme : frais, séché, sirop… Si vous hésitez, « Tout voir » les réunit et des étiquettes bleues indiquent de quelle forme vient chaque ligne.'],
        ['3. Lire le libellé officiel', 'Sous chaque chiffre, le numéro (ex. 1.1.2) et le texte exact du règlement disent ce qui est couvert et ce qui est exclu.'],
      ] },
      { title: 'À quoi servent les boutons ?', items: [
        ['Copier', 'Copie une teneur sous forme de phrase (contaminant, valeur, unité, numéro, libellé), à coller dans un e-mail, un cahier des charges ou un plan de contrôle.'],
        ['Retirer', 'Masque une ligne qui ne vous concerne pas, pour que votre liste, votre export et votre impression ne gardent que l’utile. Rien n’est supprimé : « Rétablir » la fait revenir, et tout réapparaît quand vous quittez le produit.'],
        ['Liste élargie', 'Fermée par défaut. Elle rassemble d’autres lignes citant la même famille (ex. toutes les céréales pour le blé). Ouvrez-la seulement si vous craignez d’oublier quelque chose : beaucoup ne s’appliqueront pas.'],
        ['Excel, CSV', 'Exportent exactement ce qui est affiché, sans les lignes retirées.'],
        ['Imprimer / PDF', 'Produit une fiche A4 avec les références, le tableau des teneurs et une zone de visa. Choisissez « Enregistrer au format PDF » dans la fenêtre d’impression.'],
      ] },
      { title: 'D’où viennent les données ?', items: [
        ['Texte officiel', `Règlement (UE) 2023/915, version consolidée du ${date} (${CELEX}), téléchargée auprès de l’Office des publications de l’Union européenne, en français et en anglais.`],
        ['Valeur juridique', 'Une version consolidée est un outil de documentation. Seuls les textes publiés au Journal officiel de l’Union européenne font foi.'],
      ] },
      { title: 'À quelle fréquence sont-elles mises à jour ?', items: [
        ['Veille', `Chaque lundi, un contrôle automatique cherche une nouvelle version consolidée sur EUR-Lex. Dernier passage affiché : ${checked}.`],
        ['Mise à jour', 'Le contrôle ne fait qu’alerter le responsable de l’outil. Les données sont ensuite régénérées, relues et publiées à la main : un délai est possible.'],
        ['Entre deux consolidations', 'Un acte tout juste publié peut ne pas être encore consolidé, et donc ne pas apparaître ici.'],
      ] },
      { title: 'Est-ce complet ?', items: [
        ['Les teneurs', `Les ${valued} lignes de l’annexe I portant une teneur sont présentes.` + (audit ? ` Une comparaison indépendante de cette version avec le texte officiel, le ${audit}, n’a trouvé ni ligne manquante ni valeur différente (version française).` : '')],
        ['Le rattachement aux produits', 'C’est notre interprétation, pas une liste officielle. Son exhaustivité et sa pertinence pour un produit donné ne sont PAS garanties.'],
        ['Non couvert', 'Les notes de bas de page du règlement (définitions des catégories), ses articles (échantillonnage, facteurs de transformation, dérogations), les résidus de pesticides, les critères microbiologiques, les médicaments vétérinaires, les additifs, les matériaux au contact et les règles nationales.'],
      ] },
    ],
  };
};

export function Help({ lang }: { lang: Lang }) {
  const c = content(lang);
  return (
    <div className="help">
      <h1>{c.title}</h1>
      <p className="help__lead">{c.lead}</p>
      {c.blocks.map((b) => (
        <section key={b.title} className="help__block">
          <h2>{b.title}</h2>
          <dl>
            {b.items.map(([term, text]) => (
              <div key={term}><dt>{term}</dt><dd>{text}</dd></div>
            ))}
          </dl>
        </section>
      ))}
      <p><a href={officialUrl(lang)} target="_blank" rel="noopener noreferrer">{c.link}</a></p>
    </div>
  );
}
