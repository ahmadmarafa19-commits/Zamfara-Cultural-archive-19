/* =========================================================
   stories.js
   Owns the Stories & Folklore section: data, filtering,
   rendering and the per-card English/Hausa language toggle.
   ========================================================= */

import { qs, qsa, el, getStore, setStore, showToast } from './utils.js';
import { DEFAULT_LANGUAGE, localizeStory } from './language.js';

const CUSTOM_STORIES_KEY = 'zca-custom-stories';

/** Base archive data. Every story carries full EN + HA text. */
export const stories = [
  {
    id: 'story_01', category: 'Folktale', readTime: '6 min',
    enTitle: "The Weaver's Debt",
    haTitle: 'Bashin Maɗinki',
    enSummary: "A skilled weaver in old Anka trades away his shadow to finish a robe by dawn — and learns what a shadow is really worth.",
    haSummary: 'Wani gwanin maɗinki a tsohuwar Anka ya sayar da inuwarsa domin kammala rigar kafin wayewar gari — sai ya koyi darajar inuwa ta gaskiya.',
    enFull: "In the town of Anka, a weaver named Danjuma was known for gowns so fine that even the emir's tailors asked his secret. One night, pressed to finish a robe before sunrise, a stranger offered to lend him hours from his own shadow. Danjuma agreed — and finished the gown. But each year after, his shadow grew shorter, until his neighbours noticed he cast none at noon. The tale is told to children to explain why one should never trade what cannot be seen for what can.",
    haFull: 'A garin Anka, wani maɗinki mai suna Danjuma ya shahara da kyawun rigunansa har ma masu ɗinkin sarki suna neman sanin sirrinsa. Wata dare, yayin da ake buƙatar ya kammala riga kafin fitowar rana, wani baƙo ya ba shi damar aro sa’o’i daga inuwarsa. Danjuma ya yarda — ya kuma kammala rigar. Amma kowace shekara bayan haka, inuwarsa na ta ƙarawa gajarta, har makwabtansa suka lura ba ya jefa inuwa da rana tsaka. Ana ba yara wannan labari domin su fahimci cewa kada a musanya abin da ba a iya gani da abin da ake iya gani.',
  },
  {
    id: 'story_02', category: 'Fable', readTime: '4 min',
    enTitle: 'Why the Hyena Laughs Alone',
    haTitle: 'Me Ya Sa Kura Take Dariya Ita Kaɗai',
    enSummary: 'A trickster hyena outsmarts every animal at the well, until the well itself teaches him a lesson.',
    haSummary: 'Wata kura mai wayo ta ci wa dukkan dabbobi mugunta a rijiya, har sai da rijiyar da kanta ta koya mata darasi.',
    enFull: 'The hyena boasted he could out-clever any creature at the village well, and for a season he did — stealing water rights from the goat, the guinea fowl, and the donkey by trickery. But the well, the story says, remembers every voice that drinks from it. One dry season, when the hyena came thirsty, the well gave up no water at all for him, though it flowed freely for the others. Since then, Hausa mothers tell this story to warn against cleverness without kindness.',
    haFull: 'Kura ta yi taƙama cewa za ta iya wuce kowace halitta wayo a rijiyar ƙauye, kuma na wani lokaci haka ya kasance — tana ƙwace ruwa daga akuya, zabuwa, da jaki ta hanyar wayo. Amma labarin ya ce rijiyar tana tuna kowace murya da ta sha daga cikinta. Wani lokacin rani, sa’ad da kura ta zo don sha ruwa, rijiyar ba ta ba ta ko ɗigon ruwa ba, alhali tana zubowa cikin sauƙi ga sauran dabbobi. Tun daga wannan lokaci, uwaye Hausawa suna ba da wannan labari domin gargaɗi game da wayo ba tare da kirki ba.',
  },
  {
    id: 'story_03', category: 'History', readTime: '8 min',
    enTitle: 'The Founding of Kaura Namoda',
    haTitle: 'Kafuwar Kaura Namoda',
    enSummary: "An oral account of the settlement's founding, passed down through the lineage of its earliest families.",
    haSummary: 'Labarin baka na kafuwar garin, wanda aka gada daga zuriyar iyalan farko na garin.',
    enFull: "Elders of Kaura Namoda recount that the settlement grew from a resting point for cattle traders following the dry-season routes toward Sokoto. A respected herder named Namoda is said to have settled his family by a reliable well, and travellers began to mark their journeys by 'Namoda's water.' Over generations, the resting point grew into a market town, and the name endured. Versions of this account differ slightly between families, which the community regards as part of its living, rather than fixed, history.",
    haFull: "Dattawan Kaura Namoda na cewa garin ya samo asali ne daga wurin hutawa na 'yan kasuwar shanu da ke bin hanyoyin rani zuwa Sakkwato. An ce wani makiyayi mai daraja mai suna Namoda ya zaunar da iyalinsa kusa da rijiya mai dogaro, kuma matafiya suka fara gane tafiyarsu da 'ruwan Namoda'. Cikin tsararraki, wurin hutawa ya girma ya zama garin kasuwa, sunan kuma ya dawwama. Sifofin wannan labari sun ɗan bambanta tsakanin iyalai, wanda al'umma ke ɗauka a matsayin wani ɓangare na tarihinta mai rai, ba tarihi tsayayye ba.",
  },
  {
    id: 'story_04', category: 'Legend', readTime: '5 min',
    enTitle: 'The River That Remembered',
    haTitle: 'Kogin da Ya Tuna',
    enSummary: 'A legend explaining why a certain stream near Talata Mafara never runs dry, even in the harshest harmattan.',
    haSummary: 'Wata almara da ke bayanin dalilin da ya sa wani rafi kusa da Talata Mafara ba ya bushewa, ko a lokacin hunturu mai tsanani.',
    enFull: "Long ago, it is said, a mother searching for her lost son wept along a dry riverbed for seven days until her tears filled the channel. The son was later found safe, but the river, moved by her devotion, never emptied again. To this day, farmers say the stream near Talata Mafara carries water even in the driest harmattan, and mothers invoke the story when speaking of persistence and hope.",
    haFull: 'An ce tun tuni, wata uwa da ke neman ɗanta da ya ɓace ta yi kuka a bakin rafin da ya bushe har kwana bakwai, sai hawayenta suka cika kwarin. Daga baya aka samo ɗan lafiya, amma rafin, saboda ƙaunar da ta nuna, bai sake bushewa ba. Har yau, manoma na cewa rafin kusa da Talata Mafara na ɗauke da ruwa ko a mafi tsananin hunturu, uwaye kuma na ambaton labarin idan suna magana kan tsayin daka da bege.',
  },
  {
    id: 'story_05', category: 'Fable', readTime: '5 min',
    enTitle: 'The Tortoise and the Talking Drum',
    haTitle: 'Kunkuru da Ganga Mai Magana',
    enSummary: "A patient tortoise wins a chieftaincy contest not with speed, but by truly listening to the drum's message.",
    haSummary: 'Wani kunkuru mai haƙuri ya ci gasar zaɓen wakilin dabbobi ba don gudu ba, sai don sauraron saƙon ganga da kyau.',
    enFull: "When the animals were told that whoever could correctly answer the talking drum's riddle would be named their representative to the chief, the hare and the antelope rushed to respond without listening fully. The tortoise, slow but attentive, waited until the drum finished its full pattern before answering — and answered correctly. The story is often told to children before exams and important decisions, reminding them to listen fully before they speak.",
    haFull: 'Sa’ad da aka gaya wa dabbobi cewa duk wanda ya iya amsa tatsuniyar ganga daidai zai zama wakilinsu ga sarki, zomo da barewa suka gaggauta amsawa ba tare da sauraro sosai ba. Kunkuru, ko da yake a hankali, ya jira har ganga ta gama cikakken saƙonta kafin ya amsa — kuma ya amsa daidai. Ana yawan ba da wannan labari ga yara kafin jarrabawa da yanke shawarwari masu muhimmanci, domin tunatar da su su saurara sosai kafin su yi magana.',
  },
  {
    id: 'story_06', category: 'Folktale', readTime: '7 min',
    enTitle: 'Salt for the Wind',
    haTitle: 'Gishiri Domin Iska',
    enSummary: 'A caravan trader learns to read the harmattan wind from an old woman who trades wisdom instead of goods.',
    haSummary: 'Wani ɗan kasuwar ayari ya koyi karanta iskar hunturu daga wata tsohuwa da ke ciniki da hikima maimakon kaya.',
    enFull: "A young trader travelling the salt routes out of Zamfara once mocked an old woman for having no goods to sell at market. She replied that she traded in something rarer than salt — knowing which way the wind would turn. He laughed until a sudden harmattan storm scattered his caravan; she alone had moved her shelter in time. He returned each season after to learn what she knew, and the phrase 'salt for the wind' is still used in Zamfara to describe a fair trade of goods for wisdom.",
    haFull: "Wani matashin ɗan kasuwa da ke tafiya hanyoyin gishiri daga Zamfara ya taɓa yi wa wata tsohuwa dariya saboda ba ta da kaya don sayarwa a kasuwa. Ta amsa cewa tana ciniki da wani abu mafi wuyar samu fiye da gishiri — sanin inda iska za ta juya. Ya yi dariya har sai wata guguwar hunturu ta warwatsa ayarinsa; ita kaɗai ce ta motsa mafakarta cikin lokaci. Ya dawo kowace shekara bayan haka domin koyon abin da ta sani, kuma har yanzu ana amfani da furcin 'gishiri domin iska' a Zamfara don kwatanta cinikin kaya da hikima daidai gwargwado.",
  },
];

function getCustomStories() {
  return getStore(CUSTOM_STORIES_KEY, []);
}

/** All stories available to render: built-in archive + anything added via the admin panel. */
export function getAllStories() {
  return [...stories, ...getCustomStories()];
}

/** Used by the admin panel to add a new story, persisted in localStorage. */
export function addCustomStory(story) {
  const custom = getCustomStories();
  const newStory = { id: `custom_${Date.now()}`, ...story };
  custom.push(newStory);
  setStore(CUSTOM_STORIES_KEY, custom);
  return newStory;
}

/** Used by the admin panel to remove a previously-added custom story. */
export function deleteCustomStory(id) {
  const custom = getCustomStories().filter((s) => s.id !== id);
  setStore(CUSTOM_STORIES_KEY, custom);
}

let activeCategory = 'all';

function buildStoryCard(story) {
  const card = el('div', { class: 'card', 'data-id': story.id });
  const localized = localizeStory(story, DEFAULT_LANGUAGE);

  card.appendChild(el('span', { class: 'card-tag' }, story.category));
  const title = el('h3', {}, localized.title);
  card.appendChild(title);
  const summary = el('p', {}, localized.summary);
  card.appendChild(summary);

  const full = el('div', { class: 'story-full' }, localized.full);
  card.appendChild(full);

  const meta = el('div', { class: 'card-meta' });
  meta.appendChild(el('span', {}, `${story.readTime} read`));

  const langToggle = el('div', { class: 'lang-toggle', role: 'group', 'aria-label': 'Language' });
  const enBtn = el('button', { type: 'button', class: 'active', 'aria-pressed': 'true' }, 'EN');
  const haBtn = el('button', { type: 'button', 'aria-pressed': 'false' }, 'HA');
  langToggle.appendChild(enBtn);
  langToggle.appendChild(haBtn);
  meta.appendChild(langToggle);
  card.appendChild(meta);

  const readMore = el('button', { type: 'button', class: 'read-more' }, 'Read More \u2192');
  card.appendChild(readMore);

  let currentLang = DEFAULT_LANGUAGE;
  let isOpen = false;

  function refresh() {
    const loc = localizeStory(story, currentLang);
    title.textContent = loc.title;
    summary.textContent = loc.summary;
    full.textContent = loc.full;
  }

  function setLanguage(lang, btn) {
    currentLang = lang;
    [enBtn, haBtn].forEach((b) => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
    });
    refresh();
  }

  enBtn.addEventListener('click', () => setLanguage('en', enBtn));
  haBtn.addEventListener('click', () => setLanguage('ha', haBtn));

  readMore.addEventListener('click', () => {
    isOpen = !isOpen;
    full.classList.toggle('open', isOpen);
    readMore.textContent = isOpen ? 'Show Less \u2191' : 'Read More \u2192';
  });

  return card;
}

/** Render the story grid, optionally filtered by category ('all' shows everything). */
export function renderStories(filter = activeCategory) {
  activeCategory = filter;
  const grid = qs('#storyGrid');
  if (!grid) return;
  grid.innerHTML = '';
  const filtered = getAllStories().filter((s) => filter === 'all' || s.category === filter);

  if (filtered.length === 0) {
    grid.appendChild(el('p', { style: 'color:var(--ink-soft);' }, 'No stories match this filter yet.'));
    return;
  }
  filtered.forEach((story) => grid.appendChild(buildStoryCard(story)));
}

function bindFilters() {
  const filterRow = qs('#storyFilters');
  if (!filterRow) return;
  filterRow.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    qsa('.chip', filterRow).forEach((c) => c.classList.remove('active'));
    btn.classList.add('active');
    renderStories(btn.dataset.cat);
  });
}

/** Entry point called from app.js when the Stories section is present. */
export function initStories() {
  bindFilters();
  renderStories('all');
}
