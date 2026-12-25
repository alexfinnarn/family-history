import { onReading, showStage } from '../../scripts/reading';

const stage = document.querySelector<HTMLElement>('#stage')!;
const papers = [...stage.querySelectorAll<HTMLElement>('.paper')];

function show(name: string) {
  for (const paper of papers) {
    const shown = paper.dataset.name === name;
    paper.toggleAttribute('data-shown', shown);
    if (shown) continue;
    paper.querySelectorAll('audio').forEach(a => a.pause());
    paper.querySelectorAll('iframe').forEach(f => f.contentWindow?.postMessage('{"method":"pause"}', 'https://player.vimeo.com'));
  }
}

show('township');
showStage();
stage.dataset.ready = '';
onReading([...document.querySelectorAll<HTMLElement>('[data-paper]')], passage => show(passage.dataset.paper!));
