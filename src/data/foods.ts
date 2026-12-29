/**
 * Catalogue d'aide à la recherche : produit -> lignes du règlement.
 * Ce rattachement est une interprétation, pas un texte officiel : l'interface affiche
 * toujours le libellé officiel de chaque ligne pour que l'utilisateur la vérifie.
 * Contrôlé par `npm test` (codes existants, couverture de toutes les lignes).
 */
export type Text = { fr: string; en: string };
export interface Form {
  name: Text;
  /** Lignes applicables au produit sous cette forme. */
  codes: string[];
  /** Lignes applicables seulement si la condition est remplie. */
  cond?: { when: Text; codes: string[] }[];
  /** Point d'attention sur le classement du produit. */
  warn?: Text;
  /** Produit séché ou transformé : rappel de l'article 3. */
  processed?: boolean;
}
export interface Food {
  id: string;
  group: string;
  name: Text;
  /** Synonymes pour la recherche (FR et EN). */
  alias: string;
  forms: Form[];
  /** Motif des lignes de la famille, proposées en élargissement. */
  wide?: RegExp;
}

const t = (fr: string, en: string): Text => ({ fr, en });
const list = (s: string) => s.split(' ').filter(Boolean);
/** Plage de sous-codes : r('1.4', 1, 3) -> 1.4.1 1.4.2 1.4.3 */
const r = (p: string, a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => `${p}.${a + i}`).join(' ');

/** Applicable à toute denrée alimentaire. */
export const EVERY_FOOD = ['6.2.1'];

export const GROUPS: { id: string; name: Text }[] = [
  { id: 'fruit', name: t('Fruits', 'Fruit') },
  { id: 'veg', name: t('Légumes, champignons, algues', 'Vegetables, fungi, algae') },
  { id: 'nut', name: t('Fruits à coque et graines', 'Nuts and seeds') },
  { id: 'cereal', name: t('Céréales et dérivés', 'Cereals and products') },
  { id: 'spice', name: t('Épices, herbes, infusions', 'Spices, herbs, infusions') },
  { id: 'animal', name: t('Viandes, lait, œufs', 'Meat, milk, eggs') },
  { id: 'fish', name: t('Produits de la pêche', 'Fishery products') },
  { id: 'drink', name: t('Boissons', 'Drinks') },
  { id: 'fat', name: t('Huiles et graisses', 'Oils and fats') },
  { id: 'infant', name: t('Nourrissons et enfants en bas âge', 'Infants and young children') },
  { id: 'other', name: t('Autres produits', 'Other products') },
];

const canned = { when: t('En conserve', 'If canned'), codes: ['3.5.1'] };

/* ---------- Fruits ---------- */
const dried = (ota: string, extra: string[] = []): Form => ({
  name: t('Séché', 'Dried'),
  processed: true,
  codes: [...extra, ...list(`1.1.1 1.1.2 ${ota}`)],
});
const fruit = (id: string, name: Text, alias: string, o: {
  cd?: string; pb?: string; dry?: Form | false; more?: Form[];
} = {}): Food => ({
  id, group: 'fruit', name, alias,
  forms: [
    {
      name: t('Frais', 'Fresh'),
      codes: [o.pb ?? '3.1.1.2', o.cd ?? '3.2.1.2', '6.3.1'],
      cond: [canned],
    },
    ...(o.dry === false ? [] : [o.dry ?? dried('1.2.1.2')]),
    ...(o.more ?? []),
  ],
});
const juiceForm = (name: Text, codes: string): Form => ({ name, processed: true, codes: list(codes) });

const fruits: Food[] = [
  fruit('date', t('Datte', 'Date'), 'dattes dates phoenix', {
    cd: '3.2.1.1',
    more: [{ name: t('Sirop', 'Syrup'), processed: true, codes: ['1.2.2'] }],
  }),
  fruit('fig', t('Figue', 'Fig'), 'figues figs', {
    cd: '3.2.1.1',
    dry: { name: t('Séchée', 'Dried'), processed: true, codes: list('1.1.3 1.2.1.1') },
  }),
  fruit('grape', t('Raisin', 'Grape'), 'raisins secs sultanine corinthe grapes raisin', {
    cd: '3.2.1.3',
    dry: dried('1.2.1.1'),
    more: [
      juiceForm(t('Jus, moût', 'Juice, must'), '1.2.22 1.3.1 3.1.19.1 3.1.19.2 3.4.4 3.6.16.1'),
    ],
  }),
  fruit('apple', t('Pomme', 'Apple'), 'pommes apples compote', {
    more: [
      juiceForm(t('Jus', 'Juice'), '1.3.1 3.1.19.2 3.4.4 3.6.16.1'),
      { name: t('Compote, morceaux', 'Purée, pieces'), processed: true, codes: ['1.3.3'],
        cond: [{ when: t('Destiné aux nourrissons et enfants en bas âge', 'For infants and young children'), codes: ['1.3.4'] }, canned] },
      { name: t('Cidre, fermenté', 'Cider'), processed: true, codes: list('1.3.2 3.1.20.3') },
    ],
  }),
  fruit('pear', t('Poire', 'Pear'), 'poires pears poiré', { more: [{ name: t('Poiré', 'Perry'), processed: true, codes: ['3.1.20.3'] }] }),
  fruit('citrus', t('Agrumes', 'Citrus fruit'), 'orange citron mandarine pamplemousse clementine lemon grapefruit', {
    more: [juiceForm(t('Jus', 'Juice'), '1.3.1 3.1.19.2 3.4.4 3.6.16.1')],
  }),
  fruit('stone', t('Fruits à noyau', 'Stone fruit'), 'abricot pêche cerise prune pruneau apricot peach cherry plum nectarine'),
  fruit('tropical', t('Banane, mangue, ananas, kiwi, papaye', 'Banana, mango, pineapple, kiwi, papaya'), 'bananes mangues kiwis ananas papayes banana mango pineapple', {
    more: [{ name: t('Chips de banane', 'Banana chips'), processed: true, codes: list('5.1.1') }],
  }),
  fruit('olive', t('Olive de table', 'Table olive'), 'olives', { dry: false }),
  fruit('berry', t('Fraise, mûre, myrtille et petits fruits', 'Strawberry, blueberry and berries'), 'fraises myrtilles mûres cassis baies strawberry blueberry blackberry', {
    cd: '3.2.1.3',
    more: [juiceForm(t('Jus', 'Juice'), '1.3.1 3.1.19.1 3.4.4 3.6.16.1')],
  }),
  fruit('raspberry', t('Framboise', 'Raspberry'), 'framboises raspberries', { cd: '3.2.1.4' }),
  fruit('currant', t('Airelle, groseille, sureau, arbouse', 'Cranberry, currant, elderberry'), 'groseilles airelles canneberge cranberry redcurrant', { pb: '3.1.1.1', cd: '3.2.1.3' }),
  fruit('passion', t('Fruit de la passion, cactus et autres fruits', 'Passion fruit, cactus and other fruit'), 'grenade litchi melon pastèque goyave passion', {
    cd: '3.2.1.1',
    more: [juiceForm(t('Jus', 'Juice'), '1.3.1 3.1.19.2 3.4.4 3.6.16.1 3.6.16.2')],
  }),
];

fruits[0].forms[0].warn = t(
  'La datte n’est pas citée au point 3.2.1.2 (cadmium) : elle est rattachée ici aux « autres fruits » (3.2.1.1). À confirmer si vous la classez parmi les fruits à noyau (3.2.1.2).',
  'Dates are not listed in point 3.2.1.2 (cadmium): they are attached here to "other fruit" (3.2.1.1). Check if you class them as stone fruit (3.2.1.2).',
);

/* ---------- Légumes ---------- */
const veg = (id: string, name: Text, alias: string, codes: string, extra: Form[] = []): Food => ({
  id, group: 'veg', name, alias,
  forms: [{ name: t('Frais', 'Fresh'), codes: list(codes), cond: [canned] }, ...extra],
});
const vegetables: Food[] = [
  veg('potato', t('Pomme de terre, carotte, racines', 'Potato, carrot, root vegetables'), 'pommes de terre carottes potatoes carrots', '3.1.2.1 3.2.2.1 3.6.2 6.3.1'),
  veg('beet', t('Betterave', 'Beetroot'), 'betteraves beet', '3.1.2.1 3.2.2.2 3.6.2 6.3.1'),
  veg('celeriac', t('Céleri-rave', 'Celeriac'), 'celeri rave', '3.1.2.1 3.2.2.3 3.6.2 6.3.1'),
  veg('salsify', t('Salsifis, panais, raifort', 'Salsify, parsnip, horseradish'), 'salsifis panais raifort', '3.1.2.1 3.1.2.3 3.2.2.4 3.6.2 6.3.1'),
  veg('radish', t('Radis', 'Radish'), 'radis radishes', '3.1.2.1 3.2.2.5 3.6.2 6.3.1'),
  veg('turnip', t('Navet, manioc et tubercules tropicaux', 'Turnip, cassava, tropical roots'), 'navet manioc patate douce tapioca persil racine cassava yam', '3.1.2.1 3.2.2.7 3.6.2 6.3.1', [
    { name: t('Manioc frais épluché', 'Fresh peeled cassava'), codes: ['2.3.5'] },
    { name: t('Farine de manioc, tapioca', 'Cassava flour, tapioca'), processed: true, codes: ['2.3.6'] },
  ]),
  veg('ginger', t('Gingembre et curcuma frais', 'Fresh ginger and turmeric'), 'gingembre curcuma ginger turmeric', '3.1.2.2 3.2.2.1 3.6.2 6.3.1'),
  veg('tigernut', t('Souchet (noix tigrée)', 'Tiger nut'), 'souchet noix tigrée chufa', '3.1.2.1 3.2.2.6 3.6.2 6.3.1'),
  veg('onion', t('Oignon, échalote', 'Onion, shallot'), 'oignons echalotes onions bulbes', '3.1.3 3.2.3.1 3.6.2 6.3.1'),
  veg('garlic', t('Ail', 'Garlic'), 'ails aulx garlic', '3.1.3 3.2.3.2 3.6.2 6.3.1'),
  veg('tomato', t('Tomate, poivron et légumes-fruits', 'Tomato, pepper, fruiting vegetables'), 'tomates poivrons piment frais tomatoes', '3.1.4.1 3.2.4.1 3.6.3 6.3.1'),
  veg('cucurbit', t('Concombre, courgette, courge', 'Cucumber, courgette, squash'), 'concombres courgettes potiron cucumber zucchini pumpkin cucurbitacées', '3.1.4.1 3.2.4.1 3.6.3 6.3.1.1'),
  veg('aubergine', t('Aubergine', 'Aubergine'), 'aubergines eggplant', '3.1.4.1 3.2.4.2 3.6.3 6.3.1'),
  veg('sweetcorn', t('Maïs doux', 'Sweetcorn'), 'mais doux sweet corn', '3.1.4.2 3.2.4.1 3.6.3 6.3.1'),
  veg('cabbage', t('Choux (brocoli, chou-fleur, chou pommé)', 'Brassicas (broccoli, cauliflower, cabbage)'), 'chou brocoli choux de bruxelles cabbage broccoli', '3.1.5.1 3.2.5.1 3.6.4 6.3.1'),
  veg('kale', t('Chou feuilles (chou frisé)', 'Leafy brassicas (kale)'), 'chou frise kale chou chinois', '3.1.5.2 3.2.5.2 3.6.4 6.3.1.1'),
  veg('spinach', t('Épinard', 'Spinach'), 'epinards spinach blette', '3.1.6 3.2.6.2 3.6.5.1 6.1.1 6.3.1.2', [
    { name: t('Conservé, surgelé', 'Preserved, frozen'), processed: true, codes: list('6.1.2 3.1.6 3.2.6.2 3.6.5.1 6.3.1.2'), cond: [canned] },
  ]),
  veg('lettuce', t('Laitue, salade', 'Lettuce'), 'laitues salades batavia lettuce', '3.1.6 3.2.6.1 3.6.5.1 6.3.1.2 6.1.3.1 6.1.3.2 6.1.3.3 6.1.3.4', [
    { name: t('Type « Iceberg »', 'Iceberg type'), codes: list('6.1.4.1 6.1.4.2 3.1.6 3.2.6.1 3.6.5.1 6.3.1.2') },
  ]),
  veg('rocket', t('Roquette', 'Rocket'), 'roquette arugula rucola', '3.1.6 3.2.6.1 3.6.5.1 6.3.1.2 6.1.5.1 6.1.5.2'),
  veg('freshherbs', t('Herbes fraîches, fleurs comestibles', 'Fresh herbs, edible flowers'), 'persil basilic coriandre ciboulette menthe herbs parsley basil', '3.2.6.2 3.6.5.2 6.3.1.2'),
  veg('beans', t('Haricot vert, petit pois (frais)', 'Green beans, fresh peas'), 'haricots verts petits pois legumineuses potageres green beans peas', '3.1.7 3.2.7 3.6.6.1 6.3.1', [
    { name: t('Haricot non écossé (Phaseolus)', 'Beans with pods'), codes: list('6.3.1.3 3.1.7 3.2.7 3.6.6.1') },
    { name: t('Edamame (soja frais)', 'Edamame'), codes: list('3.1.7 3.2.7 3.6.6.2 6.3.1') },
  ]),
  veg('celery', t('Céleri branche', 'Celery'), 'celeri branche celery', '3.1.8 3.2.8.2 3.6.7 6.3.1'),
  veg('leek', t('Poireau', 'Leek'), 'poireaux leeks', '3.1.8 3.2.8.3 3.6.7 6.3.1'),
  veg('asparagus', t('Asperge et autres légumes-tiges', 'Asparagus and stem vegetables'), 'asperges rhubarbe fenouil artichaut asparagus', '3.1.8 3.2.8.1 3.6.7 6.3.1'),
  veg('mushroom', t('Champignons de culture', 'Cultivated mushrooms'), 'champignon de paris pleurote shiitake agaricus mushrooms', '3.1.9.1 3.2.9.1 6.3.1', [
    { name: t('Autres que Agaricus bisporus', 'Other than Agaricus bisporus'), codes: list('3.1.9.1 3.2.9.2 6.3.1') },
  ]),
  veg('wildmushroom', t('Champignons sauvages', 'Wild mushrooms'), 'cepes girolles wild mushrooms', '3.1.9.2 3.2.9.3 6.3.1'),
  { id: 'seaweed', group: 'veg', name: t('Algues', 'Seaweed'), alias: 'algues wakame nori seaweed', forms: [
    { name: t('Algues (hors wakamé)', 'Seaweed (not wakame)'), codes: list('3.6.8.1') },
    { name: t('Wakamé', 'Wakame'), codes: list('3.6.8.2') },
  ] },
  { id: 'pulses', group: 'veg', name: t('Légumes secs (lentilles, pois, haricots, lupin)', 'Pulses (lentils, peas, beans, lupin)'), alias: 'legumineuses sechees lentilles pois chiches haricots secs lupin lentils chickpeas', forms: [
    { name: t('Lentilles, pois…', 'Lentils, peas…'), codes: list('3.1.10 3.2.10.1 3.6.9.1') },
    { name: t('Haricots secs, lupins', 'Dry beans, lupins'), codes: list('3.1.10 3.2.10.1 3.6.9.2') },
    { name: t('Protéines de légumineuses', 'Pulse protein'), processed: true, codes: list('3.2.10.2'), cond: [{ when: t('Protéine végétale hydrolysée', 'Hydrolysed vegetable protein'), codes: ['5.2.1'] }] },
  ] },
  { id: 'soy', group: 'veg', name: t('Soja', 'Soya'), alias: 'soja soybean sauce de soja tofu', forms: [
    { name: t('Fèves de soja', 'Soya beans'), codes: list('1.1.4 1.1.5 3.2.11.3 3.6.10.3') },
    { name: t('Sauce de soja', 'Soy sauce'), processed: true, codes: list('5.2.2') },
  ] },
];

/* ---------- Fruits à coque et graines ---------- */
const nut = (id: string, name: Text, alias: string, raw: string, final: string): Food => ({
  id, group: 'nut', name, alias,
  forms: [
    { name: t('Prêt à consommer / ingrédient', 'Ready to eat / ingredient'), codes: list(final) },
    { name: t('Avant tri ou traitement', 'Before sorting or treatment'), codes: list(raw) },
  ],
});
const seed = (id: string, name: Text, alias: string, codes: string, extra: Form[] = []): Food => ({
  id, group: 'nut', name, alias, forms: [{ name: t('Graines', 'Seeds'), codes: list(codes) }, ...extra],
});
const nuts: Food[] = [
  nut('almond', t('Amande', 'Almond'), 'amandes almonds', '1.1.8 3.2.1.5.1 3.6.1.1', '1.1.9 3.2.1.5.1 3.6.1.1 2.3.3'),
  nut('apricotkernel', t('Amande d’abricot', 'Apricot kernel'), 'noyau abricot apricot kernels', '1.1.8 3.2.1.5.1 3.6.1.1', '1.1.9 2.3.4 3.2.1.5.1 3.6.1.1'),
  nut('pistachio', t('Pistache', 'Pistachio'), 'pistaches pistachios', '1.1.8 1.2.3 3.2.1.5.1 3.6.1.1', '1.1.9 1.2.4 3.2.1.5.1 3.6.1.1'),
  nut('hazelnut', t('Noisette', 'Hazelnut'), 'noisettes hazelnuts', '1.1.10 3.2.1.5.1 3.6.1.1', '1.1.11 3.2.1.5.1 3.6.1.1'),
  nut('brazil', t('Noix du Brésil', 'Brazil nut'), 'noix bresil brazil nuts', '1.1.10 3.2.1.5.1 3.6.1.2', '1.1.11 3.2.1.5.1 3.6.1.2'),
  nut('walnut', t('Noix, noix de cajou, châtaigne', 'Walnut, cashew, chestnut'), 'noix cajou marron chataigne walnuts cashews', '1.1.6 3.2.1.5.1 3.6.1.2', '1.1.7 3.2.1.5.1 3.6.1.2'),
  nut('pinenut', t('Pignon', 'Pine nut'), 'pignons pine nuts', '1.1.6 3.2.1.5.2 3.6.1.2', '1.1.7 3.2.1.5.2 3.6.1.2'),
  nut('othernut', t('Autres fruits à coque (pécan, macadamia…)', 'Other tree nuts'), 'pecan macadamia', '1.1.6 3.2.1.5.1 3.6.1.1', '1.1.7 3.2.1.5.1 3.6.1.1'),
  nut('peanut', t('Arachide (cacahuète)', 'Peanut'), 'arachides cacahuetes peanuts groundnuts', '1.1.4 3.2.11.3 3.6.10.2', '1.1.5 3.2.11.3 3.6.10.2'),
  seed('sunflower', t('Graines de tournesol', 'Sunflower seeds'), 'tournesol sunflower', '1.1.4 1.1.5 1.2.8 3.2.11.5 3.6.10.1'),
  seed('pumpkinseed', t('Graines de courge, melon, pastèque', 'Pumpkin, melon seeds'), 'courge pepin pumpkin', '1.1.4 1.1.5 1.2.8 3.2.11.1'),
  seed('linseed', t('Graines de lin', 'Linseed'), 'lin linseed flaxseed', '1.1.4 1.1.5 2.3.1 2.3.2 3.2.11.5'),
  seed('hemp', t('Chènevis (chanvre)', 'Hemp seed'), 'chanvre chenevis hemp thc', '1.1.4 1.1.5 1.2.8 2.6.1 2.6.2 3.2.11.1', [
    { name: t('Huile de chènevis', 'Hemp seed oil'), processed: true, codes: list('2.6.3') },
  ]),
  seed('poppy', t('Graines de pavot', 'Poppy seeds'), 'pavot poppy', '1.1.4 1.1.5 2.5.1 3.2.11.6', [
    { name: t('Produits de boulangerie au pavot', 'Poppy bakery products'), processed: true, codes: list('2.5.2') },
  ]),
  seed('rapeseed', t('Colza', 'Rapeseed'), 'colza rapeseed canola', '1.1.4 1.1.5 3.2.11.2'),
  seed('mustard', t('Moutarde', 'Mustard'), 'graines de moutarde condiment mustard', '1.1.4 1.1.5 3.2.11.4', [
    { name: t('Condiment', 'Condiment'), processed: true, codes: list('2.1.3') },
  ]),
  seed('otherseed', t('Sésame et autres graines oléagineuses', 'Sesame and other oilseeds'), 'sesame coton oilseeds', '1.1.4 1.1.5 3.2.11.1'),
];

/* ---------- Céréales ---------- */
const bakery = '1.2.11.1 1.2.11.2 1.2.11.3 1.4.7 1.5.4 1.9.4 1.9.5';
const RAW_GRAIN = t('Grain brut, avant transformation', 'Unprocessed grain');
const cereal = (id: string, name: Text, alias: string, raw: string, flour: string, extra: Form[] = []): Food => ({
  id, group: 'cereal', name, alias,
  forms: [
    { name: t('Grain, farine, son vendus au consommateur', 'Grain, flour, bran sold to consumers'), processed: true, codes: list(flour) },
    ...extra,
    { name: RAW_GRAIN, codes: list(raw) },
  ],
});
const cer = '1.1.12 1.2.10 3.1.11';
const cereals: Food[] = [
  cereal('wheat', t('Blé tendre et épeautre', 'Wheat and spelt'), 'ble froment epeautre farine wheat flour',
    '1.2.9 1.4.1 1.5.1 1.8.1.1 1.9.1 3.1.11 3.2.12.1 3.6.11.1 1.1.12',
    `${cer} 1.4.4 1.4.5 1.5.3 1.9.2 1.9.3 1.8.2.1 3.2.12.1 3.6.11.1`, [
      { name: t('Son, germe, gluten', 'Bran, germ, gluten'), processed: true, codes: list('1.2.13 1.8.2.4 1.9.3.2 3.2.12.3 3.2.12.5 1.1.12 3.1.11 3.6.11.1') },
    ]),
  cereal('durum', t('Blé dur', 'Durum wheat'), 'ble dur semoule durum semolina',
    '1.2.9 1.4.2 1.5.1 1.8.1.1 1.9.1.3 1.1.12 3.1.11 3.2.12.4 3.6.11.2', `${cer} 1.4.4 1.4.5 1.9.2.2 1.9.3 3.2.12.4 3.6.11.2`),
  cereal('maize', t('Maïs', 'Maize'), 'mais corn polenta popcorn pop-corn',
    '1.1.13 1.2.9 1.4.2 1.5.2 1.6.1 1.9.1.3 2.2.3 3.1.11 3.2.12.1 3.6.11.1',
    `${cer} 1.4.4 1.4.6.1 1.4.6.3 1.5.3 1.5.5 1.6.2 1.9.2.2 1.9.3.2 2.2.5 3.2.12.1 3.6.11.1`, [
      { name: t('Pour l’industrie (non vendu au consommateur)', 'For industry (not sold to consumers)'), processed: true, codes: list('1.4.6.2 1.5.6.1 1.5.6.2 1.6.4.1 1.6.4.2 1.1.12') },
      { name: t('Céréales petit-déjeuner, snacks', 'Breakfast cereals, snacks'), processed: true, codes: list('1.6.3 1.5.5 1.4.7 1.9.4 1.2.11.1 1.1.12') },
    ]),
  cereal('rice', t('Riz', 'Rice'), 'riz rice',
    '1.1.13 1.2.9 1.4.1 1.5.1 1.9.1 3.1.11 3.2.12.3 3.6.11.2', `${cer} 1.4.4 1.4.5 1.9.2 1.9.3 3.2.12.3`, [
      { name: t('Blanc (poli)', 'White (polished)'), processed: true, codes: list('3.4.1.1 3.2.12.3 3.6.11.2 1.1.12 1.2.10 3.1.11') },
      { name: t('Étuvé ou décortiqué (complet)', 'Parboiled or husked'), processed: true, codes: list('3.4.1.2 3.6.11.3 3.2.12.3 1.1.12 1.2.10 3.1.11') },
      { name: t('Farine, galettes, crackers', 'Flour, cakes, crackers'), processed: true, codes: list('3.4.1.3 3.4.1.4 1.1.12 3.2.12.3') },
      { name: t('Destiné aux aliments pour nourrissons', 'For infant food'), processed: true, codes: list('3.4.1.5') },
      { name: t('Boisson à base de riz', 'Rice drink'), processed: true, codes: list('3.4.1.6') },
    ]),
  cereal('oat', t('Avoine', 'Oats'), 'avoine flocons porridge oats',
    '1.2.9 1.4.1 1.4.3 1.5.1 1.8.1.1 1.9.1 1.9.1.4 3.1.11 3.2.12.1 3.6.11.5 1.1.12',
    `${cer} 1.4.4 1.4.5 1.5.3 1.8.2.1 1.8.2.2 1.9.2.1 1.9.3.1 3.2.12.1 3.6.11.5`, [
      { name: t('Flocons, céréales petit-déjeuner', 'Flakes, breakfast cereals'), processed: true, codes: list('1.9.6 1.9.7 1.9.8 1.9.5 1.4.7 1.1.12') },
    ]),
  cereal('barley', t('Orge', 'Barley'), 'orge malt barley',
    '1.2.9 1.4.1 1.5.1 1.8.1.1 1.9.1.1 1.9.1.2 3.1.11 3.2.12.2 3.6.11.1 1.1.12',
    `${cer} 1.4.4 1.4.5 1.5.3 1.8.2.1 1.8.2.2 1.9.2.2 1.9.3 3.2.12.2 3.6.11.1`, [
      { name: t('Boisson non alcoolisée au malt', 'Non-alcoholic malt drink'), processed: true, codes: list('1.2.12') },
    ]),
  cereal('rye', t('Seigle', 'Rye'), 'seigle rye',
    '1.2.9 1.4.1 1.5.1 1.8.1.2 1.9.1 3.1.11 3.2.12.2 3.6.11.1 1.1.12', `${cer} 1.4.4 1.4.5 1.5.3 1.8.2.3 1.9.2 1.9.3 3.2.12.2 3.6.11.1`),
  cereal('pseudo', t('Sarrasin, millet, sorgho, quinoa', 'Buckwheat, millet, sorghum, quinoa'), 'sarrasin millet sorgho quinoa buckwheat',
    '1.2.9 1.4.1 1.5.1 1.9.1 2.2.2 2.2.4 3.1.11 3.2.12.1 3.2.12.3 3.6.11.4 1.1.12', `${cer} 2.2.5 2.2.6 1.4.5 1.9.3 3.6.11.4 3.2.12.1 3.2.12.3`),
  { id: 'bread', group: 'cereal', name: t('Pain, biscuits, céréales petit-déjeuner', 'Bread, biscuits, breakfast cereals'), alias: 'pain biscuit patisserie snack boulangerie muesli bread bakery', forms: [
    { name: t('Produit fini', 'Finished product'), processed: true, codes: list(`${bakery} 1.1.12 3.1.11`), cond: [
      { when: t('Contient des graines de pavot', 'Contains poppy seeds'), codes: ['2.5.2'] },
      { when: t('Plus de 5 % de graisses avec huiles raffinées', 'More than 5 % fat with refined oils'), codes: list('5.3.5.1 5.3.5.2 5.3.5.3 5.4.5') },
    ] },
  ] },
  { id: 'pasta', group: 'cereal', name: t('Pâtes', 'Pasta'), alias: 'pates nouilles spaghetti pasta noodles', forms: [
    { name: t('Pâtes', 'Pasta'), processed: true, codes: list('1.4.8 1.9.4 1.1.12 1.2.10 3.1.11') },
  ] },
];

/* ---------- Épices, herbes, infusions ---------- */
const sp = '3.2.6.2';
const spices: Food[] = [
  { id: 'pepper', group: 'spice', name: t('Piment, paprika (Capsicum) séché', 'Dried chilli, paprika (Capsicum)'), alias: 'piment paprika cayenne chili capsicum epices', forms: [
    { name: t('Séché, poudre', 'Dried, powder'), processed: true, codes: list('1.1.14 1.2.18 3.1.12.2 5.1.10') },
  ] },
  { id: 'peppercorn', group: 'spice', name: t('Poivre et muscade', 'Pepper and nutmeg'), alias: 'poivre noir blanc muscade pepper nutmeg epices', forms: [
    { name: t('Séché', 'Dried'), processed: true, codes: list('1.1.14 1.2.17 3.1.12.2 3.1.12.1 5.1.10'), warn: t('Plomb : la catégorie (fruit ou graine) dépend de la partie de la plante utilisée.', 'Lead: the category (fruit or seed spice) depends on the plant part used.') },
  ] },
  { id: 'drygingerturmeric', group: 'spice', name: t('Gingembre et curcuma séchés', 'Dried ginger and turmeric'), alias: 'gingembre curcuma sec ginger turmeric epices', forms: [
    { name: t('Épice', 'Spice'), processed: true, codes: list('1.1.14 1.1.15 1.2.17 3.1.12.4 5.1.10') },
    { name: t('Racine pour infusion', 'Root for infusions'), processed: true, codes: list('1.2.6') },
  ] },
  { id: 'cumin', group: 'spice', name: t('Cumin et épices en graines', 'Cumin and seed spices'), alias: 'cumin coriandre graine fenouil anis cardamome', forms: [
    { name: t('Cumin', 'Cumin'), processed: true, codes: list('2.4.9 1.2.17 3.1.12.1 5.1.10') },
    { name: t('Autres épices en graines', 'Other seed spices'), processed: true, codes: list('1.2.17 3.1.12.1 5.1.10') },
  ] },
  { id: 'otherspice', group: 'spice', name: t('Cannelle, clou de girofle, safran', 'Cinnamon, clove, saffron'), alias: 'cannelle girofle safran capres cinnamon clove saffron epices', forms: [
    { name: t('Écorce (cannelle)', 'Bark (cinnamon)'), processed: true, codes: list('3.1.12.3 1.2.17 5.1.10') },
    { name: t('Boutons (girofle)', 'Buds (clove)'), processed: true, codes: list('3.1.12.5 1.2.17 5.1.10') },
    { name: t('Pistils (safran)', 'Stigmas (saffron)'), processed: true, codes: list('3.1.12.6 1.2.17 5.1.10') },
  ] },
  { id: 'dryherbs', group: 'spice', name: t('Herbes séchées (origan, marjolaine…)', 'Dried herbs (oregano, marjoram…)'), alias: 'herbes sechees origan marjolaine liveche bourrache thym basilic oregano', forms: [
    { name: t('Herbes séchées', 'Dried herbs'), processed: true, codes: list('1.2.5 2.4.2 5.1.3'), warn: t(`Métaux : voir la teneur du produit frais (ex. ${sp}) avec facteur de concentration.`, `Metals: see the fresh product level (e.g. ${sp}) with concentration factor.`) },
    { name: t('Bourrache, livèche, marjolaine, origan', 'Borage, lovage, marjoram, oregano'), processed: true, codes: list('1.2.5 2.4.3 5.1.3') },
    { name: t('Feuilles de bourrache fraîches', 'Fresh borage leaves'), codes: list('2.4.1 3.2.6.2') },
  ] },
  { id: 'tea', group: 'spice', name: t('Thé', 'Tea'), alias: 'the vert noir camellia tea', forms: [
    { name: t('Feuilles (sec)', 'Dry leaves'), processed: true, codes: list('2.4.4 6.3.2') },
    { name: t('Pour nourrissons et enfants en bas âge', 'For infants and young children'), processed: true, codes: list('2.4.5 2.4.6') },
  ] },
  { id: 'infusion', group: 'spice', name: t('Infusions et tisanes', 'Herbal infusions'), alias: 'infusion tisane camomille verveine rooibos anis fenouil herbal tea', forms: [
    { name: t('Plantes sèches', 'Dry ingredients'), processed: true, codes: list('2.2.7 2.2.8 2.4.7 2.4.8 6.3.2'), cond: [
      { when: t('Racines de guimauve, pissenlit, fleurs d’oranger', 'Marshmallow, dandelion, orange blossom'), codes: ['1.2.7'] },
      { when: t('Racine de gingembre', 'Ginger root'), codes: ['1.2.6'] },
      { when: t('Racine de réglisse', 'Liquorice root'), codes: ['1.2.19.1'] },
    ] },
    { name: t('Infusion liquide', 'Brewed'), processed: true, codes: list('2.2.9 2.4.6') },
    { name: t('Pour nourrissons et enfants en bas âge', 'For infants and young children'), processed: true, codes: list('2.4.5 2.4.6 3.1.25.2') },
  ] },
];

/* ---------- Animal ---------- */
const meatForm = (name: Text, codes: string): Form => ({
  name, codes: list(codes),
  cond: [{ when: t('Fumé', 'If smoked'), codes: ['5.1.6'] }, canned],
});
const meat = (id: string, name: Text, alias: string, forms: Form[]): Food => ({ id, group: 'animal', name, alias, forms });
const animals: Food[] = [
  meat('beef', t('Bœuf', 'Beef'), 'boeuf veau bovin viande beef veal', [
    meatForm(t('Viande', 'Meat'), '3.1.13 3.2.13.1 4.1.1.1 4.2.1.1'),
    meatForm(t('Abats, foie', 'Offal, liver'), '3.1.14.1 3.2.13.3 3.2.13.4 4.1.2.1 4.2.1.3'),
    meatForm(t('Graisse', 'Fat'), '4.1.3.1'),
  ]),
  meat('sheep', t('Mouton, agneau, chèvre', 'Sheep, lamb, goat'), 'agneau mouton ovin caprin lamb goat viande', [
    meatForm(t('Viande', 'Meat'), '3.1.13 3.2.13.1 4.1.1.1 4.2.1.2'),
    meatForm(t('Abats, foie', 'Offal, liver'), '3.1.14.1 3.2.13.3 3.2.13.4 4.1.2.1 4.1.2.2 4.2.1.3'),
    meatForm(t('Graisse', 'Fat'), '4.1.3.1'),
  ]),
  meat('pork', t('Porc', 'Pork'), 'porc cochon porcin charcuterie pork viande', [
    meatForm(t('Viande', 'Meat'), '3.1.13 3.2.13.1 4.1.1.2 4.2.1.1'),
    meatForm(t('Abats, foie', 'Offal, liver'), '3.1.14.2 3.2.13.3 3.2.13.4 4.1.2.1 4.2.1.3'),
    meatForm(t('Graisse', 'Fat'), '4.1.3.2'),
  ]),
  meat('poultry', t('Volaille', 'Poultry'), 'poulet dinde canard volaille chicken turkey viande', [
    meatForm(t('Viande', 'Meat'), '3.1.13 3.2.13.1 4.1.1.3 4.2.1.1'),
    meatForm(t('Abats, foie', 'Offal, liver'), '3.1.14.3 3.2.13.3 3.2.13.4 4.1.2.1 4.2.1.3'),
    meatForm(t('Graisse', 'Fat'), '4.1.3.3'),
  ]),
  meat('horse', t('Cheval, lapin', 'Horse, rabbit'), 'cheval lapin horse rabbit viande', [
    meatForm(t('Viande de cheval', 'Horse meat'), '3.2.13.2 4.1.1.4'),
    meatForm(t('Viande de lapin', 'Rabbit meat'), '4.1.1.5'),
    meatForm(t('Foie, rognons de cheval', 'Horse liver, kidney'), '3.2.13.3 3.2.13.4 4.1.2.1'),
  ]),
  meat('game', t('Gibier', 'Game'), 'sanglier cerf chevreuil faisan gibier venison boar', [
    meatForm(t('Sanglier', 'Wild boar'), '4.1.1.6 4.2.1.4'),
    meatForm(t('Cervidés', 'Deer'), '4.1.1.8 4.2.1.4'),
    meatForm(t('Gibier à plumes', 'Game birds'), '4.1.1.7 4.1.2.3 4.2.1.4'),
    meatForm(t('Abats de gibier', 'Game offal'), '4.2.1.5'),
  ]),
  meat('mixedfat', t('Graisses animales mélangées', 'Mixed animal fats'), 'saindoux suif lard animal fat', [meatForm(t('Graisse', 'Fat'), '4.1.4')]),
  { id: 'milk', group: 'animal', name: t('Lait et produits laitiers', 'Milk and dairy'), alias: 'lait fromage yaourt beurre creme milk cheese dairy', forms: [
    { name: t('Lait cru ou traité', 'Raw or treated milk'), codes: list('1.1.16 3.1.16 4.1.11') },
    { name: t('Produits laitiers', 'Dairy products'), processed: true, codes: list('4.1.11'), cond: [canned] },
  ] },
  { id: 'egg', group: 'animal', name: t('Œuf et ovoproduits', 'Eggs and egg products'), alias: 'oeufs egg', forms: [
    { name: t('Œuf', 'Egg'), codes: list('4.1.12 4.2.3') },
  ] },
  { id: 'honey', group: 'animal', name: t('Miel et produits apicoles', 'Honey and bee products'), alias: 'miel pollen honey', forms: [
    { name: t('Miel', 'Honey'), codes: list('3.1.17') },
    { name: t('Pollen', 'Pollen'), codes: list('2.4.11') },
  ] },
];

/* ---------- Pêche ---------- */
const smoked = { when: t('Fumé', 'If smoked'), codes: ['5.1.7'] };
const fishForm = (name: Text, codes: string, cond = [smoked, canned]): Form => ({ name, codes: list(codes), cond });
const fish: Food[] = [
  { id: 'fish', group: 'fish', name: t('Poisson (chair)', 'Fish (muscle meat)'), alias: 'poisson saumon cabillaud thon sardine maquereau anchois truite colin fish salmon tuna cod', forms: [
    { ...fishForm(t('Cas général', 'General case'), '3.1.15.1 3.2.14.1 3.3.1.1 3.4.5.1 4.1.5 4.2.2.1.1'),
      warn: t('Beaucoup d’espèces ont une teneur propre : lisez les listes ci-dessous ou choisissez une autre forme.', 'Many species have their own level: read the lists below or pick another form.') },
    fishForm(t('Espèces à teneur spécifique (thon, anchois, sardine, espadon…)', 'Species with specific levels (tuna, anchovy, sardine, swordfish…)'), '3.1.15.1 3.2.14.2 3.2.14.3 3.2.14.4 3.3.1.2 3.3.1.3 3.4.5.2 4.1.5 4.2.2.1.2 4.2.2.1.3'),
    fishForm(t('Poisson d’eau douce sauvage', 'Wild freshwater fish'), '4.1.6 4.2.2.1.1'),
    fishForm(t('Anguille, aiguillat', 'Eel, spiny dogfish'), '4.1.7 4.1.8'),
    fishForm(t('Sprat, hareng de la Baltique fumés', 'Smoked sprat, Baltic herring'), '5.1.8 3.2.14.1'),
    fishForm(t('Foie de poisson', 'Fish liver'), '4.1.9', [canned]),
  ] },
  { id: 'crustacean', group: 'fish', name: t('Crustacés', 'Crustaceans'), alias: 'crevette crabe homard langoustine gambas shrimp prawn crab lobster', forms: [
    fishForm(t('Crabes, crevettes', 'Crabs, shrimps'), '3.1.15.3 3.2.14.5 3.3.1.1 3.4.6.1 4.1.5 4.2.2.2'),
    fishForm(t('Langoustine, langouste', 'Norway lobster, spiny lobster'), '3.1.15.3 3.2.14.5 3.3.1.1 3.4.6.3 4.1.5 4.2.2.2'),
    fishForm(t('Autres (homard…)', 'Others (lobster…)'), '3.1.15.3 3.2.14.5 3.3.1.1 3.4.6.2 4.1.5 4.2.2.2'),
  ] },
  { id: 'bivalve', group: 'fish', name: t('Coquillages (moules, huîtres, St-Jacques)', 'Bivalve molluscs'), alias: 'moules huitres coquilles saint jacques palourdes mollusques bivalves mussels oysters scallops', forms: [
    fishForm(t('Moules, huîtres…', 'Mussels, oysters…'), '3.1.15.4 3.2.14.6 3.3.1.1 3.4.7.2 4.1.5 4.2.2.2', [{ when: t('Fumé', 'If smoked'), codes: ['5.1.9'] }, canned]),
    fishForm(t('Coquilles Saint-Jacques', 'Scallops'), '3.1.15.4 3.2.14.6 3.3.1.1 3.4.7.1 4.1.5 4.2.2.2', [{ when: t('Fumé', 'If smoked'), codes: ['5.1.9'] }, canned]),
  ] },
  { id: 'cephalopod', group: 'fish', name: t('Céphalopodes et escargots de mer', 'Cephalopods and sea snails'), alias: 'calamar seiche poulpe encornet bulot squid octopus', forms: [
    fishForm(t('Calamar, seiche, poulpe', 'Squid, cuttlefish, octopus'), '3.1.15.2 3.2.14.7 3.3.1.3 3.4.8 4.1.5'),
    fishForm(t('Gastéropodes marins', 'Marine gastropods'), '3.3.1.3'),
  ] },
  { id: 'fishoil', group: 'fish', name: t('Huile de poisson et huiles marines', 'Fish and marine oils'), alias: 'huile poisson krill omega fish oil', forms: [
    { name: t('Huile raffinée', 'Refined oil'), processed: true, codes: list('4.1.10 5.3.1.2 5.4.1 3.1.18 5.1.11') },
    { name: t('Destinée aux aliments pour nourrissons', 'For infant food'), processed: true, codes: list('4.1.10 5.3.2 5.4.2') },
  ] },
];

/* ---------- Boissons ---------- */
const drink = (id: string, name: Text, alias: string, forms: [Text, string][]): Food => ({
  id, group: 'drink', name, alias,
  forms: forms.map(([n, c]) => ({ name: n, processed: true, codes: list(c) })),
});
const vintages = (p: string) => r(p, 1, 3);
const drinks: Food[] = [
  drink('wine', t('Vin, cidre et boissons à base de vin', 'Wine, cider, wine-based drinks'), 'vin cidre champagne liqueur wine cider', [
    [t('Vin', 'Wine'), `1.2.20 ${vintages('3.1.20')}`],
    [t('Vin aromatisé, cocktail', 'Aromatised wine, cocktail'), `1.2.21 ${vintages('3.1.21')}`],
    [t('Vin de liqueur', 'Liqueur wine'), '3.1.22.1'],
    [t('Cidre, poiré', 'Cider, perry'), `1.3.2 ${vintages('3.1.20')}`],
  ]),
  drink('spirits', t('Spiritueux à base de pommes', 'Apple-based spirits'), 'calvados alcool spirit', [[t('Spiritueux', 'Spirits'), '1.3.2']]),
  drink('juice', t('Jus et nectars de fruits ou de légumes', 'Fruit and vegetable juices and nectars'), 'jus nectar concentre juice', [
    [t('Jus de fruits', 'Fruit juice'), '1.3.1 3.1.19.2 3.4.4 3.6.16.1'],
    [t('Baies et petits fruits uniquement', 'Berries only'), '1.3.1 3.1.19.1 3.4.4 3.6.16.1'],
    [t('Avec passion ou figue de cactus', 'With passion fruit or cactus'), '1.3.1 3.6.16.2 3.1.19.2 3.4.4'],
    [t('Jus de légumes', 'Vegetable juice'), '3.6.16.1'],
  ]),
  drink('canneddrink', t('Boisson en boîte métallique', 'Canned drink'), 'canette soda boite can', [[t('En boîte', 'Canned'), '3.5.2']]),
  drink('powderdrink', t('Poudres végétales pour boissons', 'Plant powders for drinks'), 'poudre boisson instantanee matcha powder', [[t('Poudre', 'Powder'), '5.1.2']]),
  { id: 'coffee', group: 'drink', name: t('Café', 'Coffee'), alias: 'cafe expresso coffee', forms: [
    { name: t('Torréfié (grains, moulu)', 'Roasted'), processed: true, codes: list('1.2.14') },
    { name: t('Soluble', 'Instant'), processed: true, codes: list('1.2.15') },
  ] },
];

/* ---------- Huiles ---------- */
const oil = (id: string, name: Text, alias: string, codes: string, extra: Form[] = []): Food => ({
  id, group: 'fat', name, alias,
  forms: [
    { name: t('Vendue au consommateur ou ingrédient', 'For consumer or ingredient'), processed: true, codes: list(codes) },
    ...extra,
    { name: t('Destinée aux aliments pour nourrissons', 'For infant food'), processed: true, codes: list('5.3.2 5.4.2') },
  ],
});
const fatBase = '2.1.1 3.1.18 4.1.13 5.1.11 5.4.1';
const fats: Food[] = [
  oil('vegoil', t('Huile de tournesol, colza, soja, palmiste', 'Sunflower, rapeseed, soya, palm kernel oil'), 'huile vegetale tournesol colza soja oil', `${fatBase} 5.3.1.1`),
  oil('otheroil', t('Autres huiles végétales (palme, arachide…)', 'Other vegetable oils (palm, peanut…)'), 'huile palme arachide sesame pepins margarine', `${fatBase} 5.3.1.2 5.3.1.3`),
  oil('maizeoil', t('Huile de maïs', 'Maize oil'), 'huile mais corn oil', `${fatBase} 1.5.7 5.3.1.1`),
  oil('coconutoil', t('Huile de coco', 'Coconut oil'), 'coco coprah coconut', '2.1.1 3.1.18 4.1.13 5.1.12 5.3.1.1 5.4.1'),
  oil('olive-oil', t('Huile d’olive', 'Olive oil'), 'huile olive vierge', '2.1.1 3.1.18 4.1.13 5.1.11', [
    { name: t('Huile d’olive raffinée ou de grignons', 'Refined or pomace olive oil'), processed: true, codes: list('5.3.1.2 5.4.1 2.1.1 3.1.18 4.1.13 5.1.11') },
  ]),
  oil('mustardoil', t('Huile de cameline, moutarde, bourrache', 'Camelina, mustard, borage oil'), 'cameline moutarde bourrache', '2.1.2 3.1.18 4.1.13 5.1.11 5.3.1.2 5.4.1'),
];

/* ---------- Nourrissons ---------- */
const infantForm = (name: Text, codes: string, cond?: Form['cond']): Form => ({ name, codes: list(codes), cond });
const infant = (id: string, name: Text, alias: string, forms: Form[]): Food => ({ id, group: 'infant', name, alias, forms });
const cannedInfant = (code: string) => [{ when: t('En conserve', 'If canned'), codes: [code] }];
const infants: Food[] = [
  infant('formula', t('Préparations pour nourrissons et de suite', 'Infant and follow-on formulae'), 'lait infantile preparation nourrisson bebe formula', [
    infantForm(t('En poudre', 'Powder'), '1.1.17 3.1.24.1 3.2.17.1 3.2.17.3 3.4.2.1 3.6.13.1 3.6.13.2 4.1.14 5.1.13.1 5.3.3.1 5.4.3.1 6.2.2.1 6.3.3', cannedInfant('3.5.3')),
    infantForm(t('Liquide', 'Liquid'), '1.1.17 3.1.24.2 3.2.17.2 3.2.17.4 3.4.2.2 3.6.13.3 4.1.14 5.1.13.2 5.3.3.2 5.4.3.2 6.2.2.2 6.3.3', cannedInfant('3.5.3')),
  ]),
  infant('toddlerformula', t('Préparations pour enfants en bas âge', 'Young-child formulae'), 'lait croissance enfant bas age toddler', [
    infantForm(t('En poudre', 'Powder'), '1.1.17 3.1.24.1 3.2.18.1 4.1.14 5.1.13.1 6.2.2.1 3.6.13.1', cannedInfant('3.5.3')),
    infantForm(t('Liquide', 'Liquid'), '1.1.17 3.1.24.2 3.2.18.2 4.1.14 5.1.13.2 6.2.2.2 3.6.13.3', cannedInfant('3.5.3')),
  ]),
  infant('babyfood', t('Aliments pour bébés', 'Baby food'), 'petit pot bebe compote baby food', [
    infantForm(t('Aliments pour bébés', 'Baby food'), '1.1.18 1.2.23 1.3.5 1.4.9 2.2.1 3.1.26 3.2.20 3.4.3 3.6.15 4.1.14 5.1.14 5.3.4 5.4.4 6.1.6 6.3.4', cannedInfant('3.5.4')),
    infantForm(t('À base de pomme', 'Apple-based'), '1.3.4 1.3.5 3.6.15 3.1.26 3.2.20', cannedInfant('3.5.4')),
  ]),
  infant('babycereal', t('Préparations à base de céréales pour enfants', 'Cereal-based food for infants'), 'bouillie cereales infantiles baby cereal', [
    infantForm(t('Céréales infantiles', 'Infant cereals'), '1.1.18 1.2.23 1.4.9 1.5.8 1.8.2.5 1.9.9 2.2.1 3.1.26 3.2.20 3.6.14 4.1.14 5.1.14 5.3.4 5.4.4 6.1.6 6.3.5', cannedInfant('3.5.4')),
    infantForm(t('À base de maïs', 'Maize-based'), '1.6.5 1.5.8 1.1.18 3.1.26 3.2.20', cannedInfant('3.5.4')),
  ]),
  infant('fsmp', t('Aliments à fins médicales pour nourrissons', 'Medical foods for infants'), 'dadfms fins medicales speciales medical', [
    infantForm(t('En poudre', 'Powder'), '1.1.19 1.2.24 1.4.10 1.9.10 3.1.27.1 3.2.17.1 3.2.17.3 3.4.2.1 3.6.13.1 4.1.14 5.1.15.1 5.3.3.1 5.4.3.1 6.3.3', cannedInfant('3.5.5')),
    infantForm(t('Liquide', 'Liquid'), '1.1.19 1.2.24 1.4.10 1.9.10 3.1.27.2 3.2.17.2 3.2.17.4 3.4.2.2 3.6.13.3 4.1.14 5.1.15.2 5.3.3.2 5.4.3.2 6.3.3', cannedInfant('3.5.5')),
  ]),
  infant('babydrink', t('Boissons et jus pour nourrissons', 'Drinks for infants'), 'boisson jus bebe infusion', [
    infantForm(t('Liquide', 'Liquid'), '3.1.25.1 3.2.19.1 3.6.16.1 1.3.4', cannedInfant('3.5.4')),
    infantForm(t('Infusion à préparer', 'To be brewed'), '3.1.25.2 2.4.5'),
  ]),
];

/* ---------- Autres ---------- */
const other = (id: string, name: Text, alias: string, forms: [Text, string][]): Food => ({
  id, group: 'other', name, alias,
  forms: forms.map(([n, c]) => ({ name: n, codes: list(c) })),
});
const others: Food[] = [
  other('cocoa', t('Cacao et chocolat', 'Cocoa and chocolate'), 'cacao chocolat cocoa chocolate feves', [
    [t('Poudre de cacao', 'Cocoa powder'), '1.2.16 3.2.15.4 3.6.12.3 5.1.4'],
    [t('Chocolat noir ≥ 50 % cacao', 'Chocolate ≥ 50 % cocoa'), '3.2.15.3 3.6.12.2 5.1.4'],
    [t('Chocolat < 50 %, ou au lait ≥ 30 %', 'Chocolate < 50 %, or milk ≥ 30 %'), '3.2.15.2 3.6.12.2 5.1.4'],
    [t('Chocolat au lait < 30 % cacao', 'Milk chocolate < 30 % cocoa'), '3.2.15.1 3.6.12.1 5.1.4'],
    [t('Fèves et fibre de cacao', 'Cocoa beans and fibre'), '5.1.4 5.1.5'],
  ]),
  other('liquorice', t('Réglisse', 'Liquorice'), 'reglisse bonbon glycyrrhiza liquorice', [
    [t('Racine séchée', 'Dried root'), '1.2.19.1'],
    [t('Extrait', 'Extract'), '1.2.19.2'],
    [t('Confiserie ≥ 97 % d’extrait', 'Confectionery ≥ 97 % extract'), '1.2.19.3'],
    [t('Autres confiseries', 'Other confectionery'), '1.2.19.4'],
  ]),
  other('salt', t('Sel', 'Salt'), 'sel fleur de sel gris salt', [
    [t('Sel', 'Salt'), '3.1.23.1 3.2.16 3.3.3 3.4.9'],
    [t('Fleur de sel, sel gris', 'Fleur de sel, grey salt'), '3.1.23.2 3.2.16 3.3.3 3.4.9'],
  ]),
  other('supplement', t('Compléments alimentaires', 'Food supplements'), 'complement supplement gelule spiruline', [
    [t('Cas général', 'General'), '3.1.28 3.2.21.1 3.3.2'],
    [t('À base d’algues', 'Seaweed-based'), '3.1.28 3.2.21.2 3.3.2'],
    [t('Levure de riz rouge', 'Red yeast rice'), '1.7.1 3.1.28 3.2.21.1 3.3.2'],
    [t('Préparation de plantes', 'Botanical preparation'), '2.4.10 5.1.16 3.1.28 3.2.21.1 3.3.2'],
    [t('Pollen', 'Pollen'), '2.4.11 3.1.28 3.2.21.1 3.3.2'],
  ]),
  other('compound', t('Plat composé riche en graisses', 'Compound food with fat'), 'sauce plat prepare mayonnaise compose', [
    [t('> 5 % de graisses avec huiles raffinées', '> 5 % fat with refined oils'), '5.3.5.1 5.3.5.2 5.3.5.3 5.4.5'],
  ]),
];

export const FOODS: Food[] = [
  ...fruits, ...vegetables, ...nuts, ...cereals, ...spices, ...animals, ...fish, ...drinks, ...fats, ...infants, ...others,
];

// Code à espace (« 1.8.2.1 bis ») : ajouté hors de list().
FOODS.find((f) => f.id === 'wheat')!.forms[0].codes.push('1.8.2.1 bis');

/* ====================================================================
   Élargissement : synonymes, entrées transversales, lignes « de la famille ».
   Principe retenu : proposer plus large, l'utilisateur retire ce qui ne le concerne pas.
   ==================================================================== */
const MORE: Record<string, string> = {
  wheat: 'ble froment farine semoule son germe gluten amidon epeautre boulgour couscous chapelure mouture wheat flour bran germ starch bulgur couscous',
  durum: 'ble dur farine semoule couscous boulgour mouture durum flour semolina',
  maize: 'farine semoule fecule amidon maizena grits gruau son germe flour cornflour cornmeal starch cornflakes tortilla',
  rice: 'farine semoule son galettes crackers boisson riz complet basmati flour',
  oat: 'farine son flocons muesli gruau mouture flour bran oatmeal',
  barley: 'farine son malt biere perle mouture flour',
  rye: 'farine son mouture flour',
  pseudo: 'farine ble noir son mouture flour',
  bread: 'ble farine biscotte gateau viennoiserie croissant brioche pizza tarte crackers barre cereales cornflakes muesli granola gaufre crepe cake cookie',
  pasta: 'ble semoule farine vermicelle lasagne ravioli',
  turnip: 'farine fecule tapioca manioc flour',
  pulses: 'farine pois chiche feve proteine vegetale flour',
  soy: 'farine lait de soja tonyu flour',
  almond: 'poudre farine pate d amande massepain',
  hazelnut: 'poudre farine pate praline',
  peanut: 'beurre huile pate farine',
  cocoa: 'poudre pate a tartiner tablette',
  milk: 'lait poudre fromage yaourt kefir glace',
  beef: 'steak hache jambon saucisse foie rognons graisse',
  pork: 'jambon saucisson saucisse lardon foie',
  poultry: 'oeuf poulet escalope foie gras',
  fish: 'conserve filet surimi fume pane',
  salt: 'sel marin iode',
};
for (const f of FOODS) if (MORE[f.id]) f.alias += ` ${MORE[f.id]}`;

/**
 * Lignes « de la famille » d'un produit : motif cherché dans le libellé officiel
 * français (sans accents). Elles sont proposées à part, à vérifier.
 */
const GROUP_WIDE: Record<string, RegExp> = {
  fruit: /(?<!legumes )\bfruits?\b(?! a coque)/,
  veg: /\blegumes?\b|legumineuses|champignons|algues/,
  nut: /fruits a coque|graines oleagineuses/,
  cereal: /cereales?\b|boulangerie/,
  spice: /\bepices\b|\bherbes\b|infusions?\b/,
  animal: /viandes?\b|\babats\b|graisses animales/,
  fish: /poissons?\b|produits de la peche|mollusques|crustaces|organismes marins/,
  drink: /boissons?\b|\bjus\b|\bvins?\b|nectars?\b|\bcidre/,
  fat: /\bhuiles?\b|\bgraisses\b/,
  infant: /nourrissons|bas age|bebes/,
};
const FOOD_WIDE: Record<string, RegExp> = {
  wheat: /\bble\b|froment|epeautre|cereales?\b|boulangerie|\bpates\b|gluten/,
  durum: /\bble\b|cereales?\b|boulangerie|\bpates\b/,
  maize: /\bmais\b|cereales?\b|boulangerie/,
  rice: /\briz\b|cereales?\b/,
  oat: /avoine|cereales?\b|boulangerie/,
  barley: /\borge\b|\bmalt\b|cereales?\b|boulangerie/,
  rye: /seigle|cereales?\b|boulangerie/,
  pseudo: /sarrasin|millet|sorgho|quinoa|cereales?\b/,
  bread: /boulangerie|cereales?\b|biscuits|\bpain\b/,
  pasta: /\bpates\b|cereales?\b|\bble\b/,
  milk: /\blait\b|produits laitiers/,
  egg: /\boeufs?\b|ovoproduits/,
  honey: /\bmiel\b|pollen/,
  soy: /soja/,
  cocoa: /cacao|chocolat/,
  liquorice: /reglisse/,
  salt: /\bsels?\b/,
  supplement: /complements alimentaires/,
  compound: /composees/,
  coffee: /\bcafe\b/,
};
for (const f of FOODS) f.wide = FOOD_WIDE[f.id] ?? GROUP_WIDE[f.group];

/* ---------- Entrées transversales : une forme par produit réuni ---------- */
const codesOf = (forms: Form[]) =>
  [...new Set(forms.flatMap((x) => [...x.codes, ...(x.cond ?? []).flatMap((c) => c.codes)]))];
const byId = (id: string) => FOODS.find((f) => f.id === id)!;

const umbrella = (id: string, group: string, name: Text, alias: string, wide: RegExp | undefined,
  members: { food: Food; forms: Form[] }[]): Food => ({
  id, group, name, alias, wide,
  forms: members.map(({ food, forms }) => ({ name: food.name, codes: codesOf(forms) })),
});

const groupUmbrellas = GROUPS.filter((g) => g.id !== 'other').map((g) =>
  umbrella(`all-${g.id}`, g.id, t(`${g.name.fr} : tout`, `${g.name.en}: everything`),
    `tous toutes all ${g.name.fr} ${g.name.en}`, GROUP_WIDE[g.id],
    FOODS.filter((f) => f.group === g.id).map((food) => ({ food, forms: food.forms }))));

const flours = umbrella('all-flours', 'cereal', t('Farines, semoules et sons (toutes origines)', 'Flours, semolina and bran (all sources)'),
  'farine farines semoule son mouture fecule flour flours meal bran', /farine|mouture|semoule|\bsons?\b/,
  [
    ...['wheat', 'durum', 'maize', 'rice', 'rye', 'oat', 'barley', 'pseudo'].map((id) => ({ food: byId(id), forms: byId(id).forms.filter((x) => x.name !== RAW_GRAIN) })),
    { food: byId('turnip'), forms: byId('turnip').forms.slice(2) },
    { food: byId('pulses'), forms: byId('pulses').forms },
  ]);

const driedFruits = umbrella('all-dried', 'fruit', t('Fruits séchés (tous)', 'Dried fruit (all)'),
  'fruits secs seches dried fruit', /fruits seches|raisins secs|figues/,
  FOODS.filter((f) => f.group === 'fruit').flatMap((food) => {
    const forms = food.forms.filter((x) => x.name.fr.startsWith('Séché'));
    return forms.length ? [{ food, forms }] : [];
  }));

FOODS.unshift(flours, driedFruits, ...groupUmbrellas);
