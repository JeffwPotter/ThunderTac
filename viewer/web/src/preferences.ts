import type { Settings } from './scene';

type Mode = 'air' | 'ground';
type Layers = Partial<Settings>;
type Profile = { preset: string; custom: Layers };
const globalKeys = ['me','wingmen','pkScope','liveRecord','units','view'] as const;
const clean: Layers = {
  acTrail:0, msTrail:0, sticks:false, grid:false, labels:'focus', missileLabels:false,
  radar:'off', desig:'off', seeker:false, dlz:false, notchAssist:false, cms:false,
  activeMark:false, gunLines:'off', mgRounds:false, shells:false, airfields:false,
};
const common: Record<string,Layers> = {
  Tactical:{}, Clean:clean,
  Cinematic:{...clean, labels:'off', missiles:false, bombs:false},
};
const presets: Record<Mode,Record<string,Layers>> = {
  air:{...common, BVR:{radar:'all',desig:'all',msKeep:'all',acTrail:60,lblSpeed:true},
    Defensive:{labels:'focus', radar:'off', dlz:false, sticks:false, acTrail:10, msTrail:15, grid:false}},
  ground:{...common, Gunnery:{labels:'focus', mgRounds:false, shellKeep:30, gunLines:'all', acTrail:0, radar:'off'},
    CAS:{shells:false,mgRounds:false,gunLines:'off',radar:'all',desig:'all',lblSpeed:true}},
};
const headers = {'X-ThunderTac':'settings'};
const select = document.getElementById('preset') as HTMLSelectElement;
const warning = document.getElementById('saveWarning')!;
const controls = Array.from(document.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-set]'));

export function preferences(settings: Settings, defaults: Settings) {
  const profiles: Record<Mode,Profile> = {
    air:{preset:'Tactical',custom:{}}, ground:{preset:'Tactical',custom:{}},
  };
  let mode:Mode = 'air', pending = Promise.resolve(), writable = false;
  function copyLayers(source:Layers): Layers {
    const result: Layers = {};
    for (const c of controls) {
      const key = c.dataset.set as keyof Settings;
      if (key === 'liveRecord') continue;
      const value = source[key];
      if (typeof value !== typeof defaults[key]) continue;
      if (c instanceof HTMLSelectElement && !Array.from(c.options).some(o => o.value === String(value))) continue;
      Object.assign(result, {[key]:value});
    }
    return result;
  }
  async function load() {
    try {
      const response = await fetch('/api/preferences',{headers});
      if (!response.ok) throw Error();
      const data = await response.json();
      for (const key of globalKeys) {
        const value = data.global?.[key];
        if (typeof value === typeof defaults[key]) Object.assign(settings,{[key]:value});
      }
      for (const id of ['air','ground'] as const) {
        const stored = data[id];
        if (stored && (stored.preset === 'Custom' || Object.prototype.hasOwnProperty.call(presets[id],stored.preset))) {
          profiles[id] = {preset:stored.preset,custom:copyLayers(stored.custom || {})};
        }
      }
      writable = true;
    } catch { warning.hidden = false; }
  }
  function save() {
    if (!writable) return;
    const global = Object.fromEntries(globalKeys.map(k => [k,settings[k]]));
    const body = JSON.stringify({global,...profiles});
    pending = pending.then(async () => {
      const response = await fetch('/api/preferences',{headers,method:'PUT',body,keepalive:true});
      warning.hidden = response.ok;
    }).catch(() => { warning.hidden = false; });
  }
  function apply() {
    const {preset,custom} = profiles[mode];
    Object.assign(settings,copyLayers(defaults),preset === 'Custom' ? custom : presets[mode][preset]);
    select.value = preset;
    for (const c of controls) {
      const value = settings[c.dataset.set as keyof Settings];
      if (c instanceof HTMLInputElement) c.checked = !!value;
      else c.value = String(value);
    }
  }
  function enter(ground:boolean) {
    mode = ground ? 'ground' : 'air';
    select.replaceChildren();
    for (const name of [...Object.keys(presets[mode]), 'Custom']) select.add(new Option(name,name));
    apply();
  }
  function customize() {
    profiles[mode] = {preset:'Custom',custom:copyLayers(settings)};
    select.value = 'Custom';
  }
  function bind(refresh:()=>void) {
    select.onchange = () => {
      profiles[mode].preset = select.value;
      apply(); refresh(); save();
    };
  }
  return {load,save,enter,customize,bind};
}
