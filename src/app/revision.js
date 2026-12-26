// From Learn to Flashcards: what was finished there can be revised as cards.

import { offerLearned } from '../features/flashcards/learned.js';
import { reviseLearned } from '../features/flashcards/session.js';
import { whenReviseTopic } from '../features/learn/pages.js';
import { whenRevise } from '../features/learn/player.js';
import { learnedWords } from '../features/learn/progress.js';
import { el } from '../shared/dom.js';

offerLearned(learnedWords);

const revise = (id) => reviseLearned(id, el.stepLearnPage);
whenRevise(revise);
whenReviseTopic(revise);
