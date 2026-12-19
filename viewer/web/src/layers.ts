import type { Settings } from './scene';

const byId = (id: string) => document.getElementById(id)!;
const fields = new Map(Array.from(document.querySelectorAll<HTMLElement>('#layerFields [data-set]'),
  input => [input.dataset.set!, input.closest('label')!]));

export function bindPanels() {
  const dialog = byId('settingsDialog') as HTMLDialogElement;
  byId('settingsBtn').onclick = () => dialog.showModal();
  for (const [panel, name] of [['left','Players'], ['right','Right']]) {
    const open = byId('open' + name), close = byId('close' + name);
    function toggle(visible: boolean) {
      byId(panel).hidden = !visible;
      open.hidden = visible;
      (visible ? close : open).focus();
    }
    open.onclick = () => toggle(true);
    close.onclick = () => toggle(false);
  }
}

// Move the actual controls so each setting keeps one label and one binding.
export function layoutLayers(ground: boolean) {
  const badge = byId('battleMode');
  badge.hidden = false;
  badge.textContent = ground ? 'Ground RB' : 'Air RB';
  badge.classList.toggle('ground', ground);
  const groups = byId('groups');
  for (const field of fields.values()) byId('layerFields').append(field);
  groups.replaceChildren();
  function rows(parent: HTMLElement, ...keys: (keyof Settings)[]) {
    for (const key of keys) parent.append(fields.get(key)!);
  }
  function section(name: string, ...keys: (keyof Settings)[]) {
    const box = document.createElement('details'), title = document.createElement('summary');
    title.textContent = name;
    box.append(title);
    rows(box, ...keys);
    groups.append(box);
  }
  const weapons = ['seeker','activeMark','cms','bombs','scanZone','desig','dlz'] as const;
  if (ground) {
    rows(byId('quick'), 'shells','gunLines','shellKeep','labels');
    section('Guns & ammunition', 'mgRounds');
    section('Air support', 'missiles','radar','notchAssist', ...weapons);
  } else {
    rows(byId('quick'), 'notchAssist','missiles','radar','labels');
    section('Weapons & radar', ...weapons);
  }
  section('Trails & labels', 'lblName','lblType','lblAlt','lblSpeed','missileLabels',
    'acTrail','msTrail','msKeep','trailStyle', 'lineWidth');
  section('Units & terrain','ai','ground','dead','sticks','vector','airfields','areas','objects','trees','shade','grid');
}
