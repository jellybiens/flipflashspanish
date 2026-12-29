// Between Learn and Adventure: what Learn has to offer at a place of the journey, and the way there and back.

import { learnActivity } from '../core/learn/steps.js';
import { LEARN_COURSE } from '../data/learn/course.js';
import { chTieLearn } from '../features/adventure/learn-offer.js';
import { chOpenMap } from '../features/adventure/map/screen.js';
import { chWorldReached } from '../features/adventure/rules/bosses.js';
import { openLearnFrom, whenOnToAdventure, whereInAdventure } from '../features/learn/pages.js';
import { isDone } from '../features/learn/progress.js';

const offer = (world) => (world && world.guide ? { id: world.guide, title: learnActivity(world.guide).title, done: isDone(world.guide) } : null);

whereInAdventure(() => chWorldReached().id);
whenOnToAdventure(() => chOpenMap());
chTieLearn({
  before: (lesson) => offer(LEARN_COURSE.find((w) => (w.before || []).includes(lesson))),
  guide: (world) => offer(LEARN_COURSE.find((w) => w.id === world)),
  open: openLearnFrom,
});
