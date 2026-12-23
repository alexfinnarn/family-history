// Plays the trailer in time with the music. render.mjs uses the same page to make the video.
import { draw, load } from './trailer.js';

const context = document.querySelector('#screen').getContext('2d');
const theme = document.querySelector('#theme');
theme.src = new URLSearchParams(location.search).get('theme') ?? '';
await load();
const step = () => {
  draw(context, theme.currentTime);
  requestAnimationFrame(step);
};
if (theme.getAttribute('src')) step();
document.documentElement.dataset.ready = 'yes';
