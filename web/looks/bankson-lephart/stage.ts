import { onReading, showStage } from '../../scripts/reading';

const stage = document.querySelector<HTMLElement>('#stage')!;
const papers = [...stage.querySelectorAll<HTMLElement>('.paper')];

function show(name: string) {
  for (const paper of papers) paper.toggleAttribute('data-shown', paper.dataset.name === name);
}

show('township');
showStage();
stage.dataset.ready = '';
onReading([...document.querySelectorAll<HTMLElement>('[data-paper]')], passage => show(passage.dataset.paper!));
