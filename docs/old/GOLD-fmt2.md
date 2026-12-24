# The gold cards: what a 5 looks like

Four cards from the published day of 18 December 2026 are the quality bar. Their full copies, with their parts of
the spoken briefing, are in `docs/gold-cards.json`. Every run compares its day against them and writes a self-score
(`self`, DATA-SPEC section 2), and the morning review scores every card against them after the day is live (QUALITY-RULES 12): a card
as good as the gold card of its kind scores 5.

Gold is a bar, not a template. Never copy a gold card's words, shape or picture plan: each day's cards follow their
own stories. Never edit `data/` to change a gold card. To replace one, copy a better published card into
`docs/gold-cards.json` and update this page in the same commit (AGENTS.md: never weaken a rule, so a new gold card
must be at least as good on every point below).

**Plain English (21 Dec, the owner's ask).** Every gold card is written so a 14-year-old follows it on one read
(DATA-SPEC 3.23, QUALITY-RULES 15): short sentences with one idea each, the point first, every hard word explained.
The Kenya card's b and why and the Seneca card's b and example were split into shorter sentences on 21 Dec, every
fact kept. On 23 Dec the listen parts moved to the briefing's 60-40 Hinglish, and the verse's to Hindi (DATA-SPEC 12).

## 1. News: "Anthrax from a dead hippo's meat kills five people in Kenya's Kilifi County" (`kenya-anthrax-hippo`)

- **Story.** The headline says who, what and where, with no number. The face (hook and body) says what happened and
  the one fact a reader most needs: anthrax passes from animals to people, not between people.
- **Why it matters.** `why` turns that fact into the point that saves lives now: find everyone who ate the meat and
  treat them early.
- **Picture.** A grim story gets the calm response picture (`kit`): a treatment tent, a queue, the river, the
  antibiotics, every label from the story. Nothing cheerful, no figures of people.
- **The picture says something (from 19 Dec, added in the 18 Dec correction).** Its `see`, "About one in seven of
  those exposed fell ill, so the rest still need tracing and treatment", turns the ring of 156 out of 1,000 into the
  point of the story, with no digit of its own.
- **Each fact in one place.** Deaths, hospital cases and first cases sit in the fact tiles; the chart shows the share
  with symptoms; the text does not repeat them.
- **Depth.** "What officials are doing" names the people in charge and the steps taken, and "What to watch" says
  what would change the picture.
- **Sources.** Two different sites: an agency story (AP on PBS NewsHour) and a regional publisher (allAfrica).
- **Listen part.** Natural Hinglish (DATA-SPEC 12, from 23 Dec): Hindi grammar carrying English phrases, about 60% English and 40%
  Hindi: four short sentences that tell the whole story and end on what matters now.

## 2. Lesson: "Confirmation bias: we look for proof we are right, not for proof we are wrong" (`confirmation-bias`)

- **The face is the insight.** The headline and hook state the idea itself, not a teaser.
- **One real, specific example.** Peter Wason's 2-4-6 experiments of the 1960s, named and dated, carry the idea.
- **Depth without padding.** Three ways the bias works, when it is strongest, and why arguments about politics or
  money rarely change minds; every part adds something new.
- **A diagram of the idea (added in the 18 Dec correction).** `v` is four steps (search, read, remember, belief
  grows) and `see` says what they add up to: "Each stage tilts the evidence a little, and together they turn a hunch
  into a certainty."
- **Useful.** The `try` is one concrete act for tonight; the quiz tests the real point, with an explanation.

## 3. Wisdom: "Seneca's great essay on time: we are not given a short life, we make it short" (`seneca-shortness-of-life`)

- **Credited work.** Author, title, kind and year (`wk`), with who it was written for.
- **In its own words.** It explains the argument plainly instead of quoting at length, with the telling detail
  (people guard money and give away time) that makes it stick.
- **Honest about what it builds.** `amp` names the one habit it strengthens, in plain words, with no promise.
- **Listen part.** Two lines that carry the whole idea, 60% English and 40% Hindi.

## 4. Shastras and Vedas: "Asato ma sadgamaya" (`asato-ma-sadgamaya`)

- **A real, cited verse.** Brihadaranyaka Upanishad 1.3.28, with the Devanagari, the transliteration and a plain
  meaning that agree with each other, and the meaning marked as plain, not word for word.
- **Key terms.** Four Sanskrit words, each with its sound and meaning.
- **Respectful and exact.** It says what the text says (the Upanishad's own reading: "make me immortal"), places
  it (attached to the Shukla Yajurveda), and claims nothing the text does not.
- **Two good sources** and a gentle `try` that fits a morning.
- **Listen part.** It opens with the verse's meaning in simple Hindi, right after the voice reads the Sanskrit,
  names the source and the three steps, and ends with the small act; about 90% Hindi.

## The self-score

Before a day is published, its writer compares every card with the gold card of its kind and writes `self`:
`story`, `picture`, `depth`, `hinglish` and `verse`, each a whole number from 1 to 5 for the day as a whole, and
`weak`, one or two sentences naming the weakest card by key and what you did to lift it. Any point below 4 means the
writer fixes the day before publishing (scripts/check_day.py refuses it). The reviewer sees the self-score but
judges for itself.
