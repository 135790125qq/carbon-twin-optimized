'use client';

import Image from 'next/image';
import { Users, Focus, Check } from 'lucide-react';
import type { CSSProperties } from 'react';
import { FACTORS } from '@/lib/emissions';

export function CompanionIllustration({ mood, touches, onTouch }: { mood: string; touches: number; onTouch: () => void }) {
  return <button type="button" className="companion-illustration" onClick={onTouch} aria-label="轻触猫咪" data-mood={mood}>
    <span className="section-kicker">A SMALL COMPANION / 生态伙伴</span>
    <svg viewBox="0 0 480 360" role="img" aria-label={`${mood}的猫咪插画`}>
      <ellipse cx="245" cy="302" rx="145" ry="17" fill="currentColor" opacity=".07" />
      <path d="M330 278 Q421 278 392 210 Q380 181 365 211" fill="none" stroke="#b5916c" strokeWidth="27" strokeLinecap="round" />
      <path d="M143 282 Q133 183 219 178 Q308 160 331 288 Q239 313 143 282" fill="#c5a47c" />
      <path d="M148 176 L147 89 L198 122 Q225 109 255 123 L299 87 L300 183 Q286 238 221 239 Q159 232 148 176" fill="#d9bd96" />
      <path d="M158 109 L160 150 L187 131 M264 132 L287 108 L286 152" fill="#ad826e" />
      <path d={touches % 2 ? 'M178 171 Q188 181 198 171 M248 171 Q258 181 268 171' : 'M178 174 Q188 163 198 174 M248 174 Q258 163 268 174'} stroke="#263a31" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M213 189 L232 189 L223 199 Z" fill="#ad826e" />
      <path d="M223 199 Q209 214 202 201 M223 199 Q236 214 244 201" stroke="#6d6556" strokeWidth="2.5" fill="none" />
      <path d="M167 191 L120 181 M167 204 L119 209 M277 191 L323 181 M278 204 L325 211" stroke="#8b8067" strokeWidth="2" />
      <path d="M176 272 L174 295 M205 275 L205 298" stroke="#9b7d5d" strokeWidth="4" strokeLinecap="round" />
      <path d="M94 297 Q70 249 96 229 Q124 257 94 297 M99 275 Q132 242 147 268 Q131 293 99 275" fill="#91a985" />
    </svg>
    <span>{touches ? '它眯了眯眼，回应你的轻触。' : '轻触插画，和它打个招呼。'}</span>
    <small>姿态是故事表达，不是动物健康或生态预测。</small>
  </button>;
}

export type BuildingScene = { area: number; people: number; intensity: number };

const parameters = [
  { key: 'area', label: '使用面积', unit: 'm²', max: 2000 },
  { key: 'people', label: '使用人数', unit: '人', max: 200 },
  { key: 'intensity', label: '年度用电强度', unit: 'kWh / m²·年', max: 350 },
] as const;

type BuildingPanelProps = {
  office?: boolean;
  input: BuildingScene;
  selected: boolean;
  onSelect: () => void;
  onChange: (input: BuildingScene) => void;
};

export function BuildingPanel({ office = false, input, selected, onSelect, onChange }: BuildingPanelProps) {
  const id = office ? 'office' : 'home';
  const name = office ? '办公' : '住宅';
  const kwh = input.area * input.intensity;
  const scale = .64 + .36 * Math.sqrt(input.area / 2000);
  const intensity = input.intensity / 350;
  const occupants = Math.ceil(input.people / 10);
  return (
    <article className="building-workbench" data-building={id} data-selected={selected}>
      <header><h3>{office ? 'B / 办公' : 'A / 住宅'}</h3>
        <button type="button" aria-label={`查看${name}情景`} aria-pressed={selected} onClick={onSelect}>
          <Focus size={15} aria-hidden="true" />聚焦
        </button>
      </header>
      <div className="building-readout">
        <div className="building-annual"><small>年度购电排放</small>
          <strong>{(kwh * FACTORS.electricity.value / 1000).toFixed(2)}</strong><span>t CO₂ / 年</span>
          <p>年用电 {kwh.toLocaleString('zh-CN')} kWh</p>
        </div>
        <div className="building-miniature">
          <Image src={`/media/building-comparison/${id}.webp`} alt={`${name}建筑示意`} width={office ? 216 : 214} height={office ? 295 : 240}
            style={{ transform: `scale(${scale})`, filter: `brightness(${.58 + intensity * .85}) saturate(${.72 + intensity * .55})` }} />
        </div>
      </div>
      <div className="building-occupants" aria-label={`使用人数 ${input.people} 人`}>
        <Users size={15} aria-hidden="true" /><span>{input.people} 人</span>
        <div aria-hidden="true">{Array.from({ length: 20 }, (_, i) => <i key={i} data-lit={i < occupants} />)}</div>
      </div>
      <fieldset className="building-faders" data-building-control={id}>
        <legend className="sr-only">{name}参数</legend>
        {parameters.map(({ key, label, unit, max }) => {
          const field = `building-${office ? 1 : 0}-${key}`;
          return <label key={key} htmlFor={field} className={key === 'intensity' ? 'building-intensity' : undefined}>
            <span>{label}</span><strong>{input[key]} {unit}</strong>
            <input id={field} type="range" min="1" max={max} step="1" value={input[key]}
              aria-valuetext={`${input[key]} ${unit}`}
              style={{ '--fill': `${100 * (input[key] - 1) / (max - 1)}%` } as CSSProperties}
              onChange={event => onChange({ ...input, [key]: Number(event.target.value) })} />
          </label>;
        })}
      </fieldset>
    </article>
  );
}

const milkScenes = [
  { title: '牧场', file: 'farm', detail: '奶牛在牧草地采食，谷仓旁汇集当天的原奶。' },
  { title: '加工', file: 'plant', detail: '原奶进入杀菌罐，经过热处理和冷却，再送到灌装线。' },
  { title: '冷链', file: 'cold', detail: '乳品从冷库装入冷藏车，沿配送路线保持低温。' },
  { title: '消费', file: 'kitchen', detail: '牛奶从冷藏室取出，按饮用量倒入杯中。' },
] as const;

export function MilkJourneyDiagram({ stage, onSelect }: { stage: number; onSelect: (stage: number) => void }) {
  const active = milkScenes[stage];
  return <div className="dairy-atlas">
    <figure aria-live="polite">
      <Image key={active.file} src={`/media/dairy/${active.file}.webp`} width={768} height={512} alt={active.detail} />
      <figcaption><strong>{active.title}</strong><span>{active.detail}</span></figcaption>
    </figure>
    <ol aria-label="乳品环节画面">
      {milkScenes.map((scene, index) => <li key={scene.file}>
        <button type="button" aria-pressed={stage === index} onClick={() => onSelect(index)}>
          <Image src={`/media/dairy/${scene.file}.webp`} width={90} height={60} alt="" />
          <span>{scene.title}</span>
          {stage === index && <Check size={16} aria-hidden="true" />}
        </button>
      </li>)}
    </ol>
  </div>;
}
