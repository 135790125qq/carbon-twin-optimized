'use client';

import Image from 'next/image';
import { ArrowUpRight, Leaf, Factory, Truck, Milk } from 'lucide-react';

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

export function BuildingDiagram({ view, onSelect, home, office, homeAnnual, officeAnnual }: { view: 'both' | 'home' | 'office'; onSelect: (v: 'home' | 'office') => void; home: number; office: number; homeAnnual: number; officeAnnual: number }) {
  const scenes = [
    { id: 'home', title: '住宅', english: 'A quieter home.', description: '阳台绿意，窗里的日常。', value: home, annual: homeAnnual, width: 214, height: 240, alt: '暖灯亮起的住宅，层层阳台种着绿植' },
    { id: 'office', title: '办公', english: 'A working city.', description: '幕墙灯火，城市的另一面。', value: office, annual: officeAnnual, width: 216, height: 295, alt: '暮色中的玻璃办公楼，楼层灯光映照公共空间' },
  ] as const;
  return <div className="building-illustrated" aria-label="住宅与办公用电强度示意" data-view={view}>
    <div className="building-illustrated-grid">{scenes.map(scene => <button key={scene.id} type="button" className="building-illustrated-card" data-building={scene.id} data-selected={view === scene.id || view === 'both'} aria-label={`查看${scene.title}情景`} aria-pressed={view === scene.id} onClick={() => onSelect(scene.id)}>
      <span className="building-card-heading"><span><small>情景 {scene.id === 'home' ? 'A' : 'B'} / {scene.id.toUpperCase()}</small><strong>{scene.title}<Leaf size={19} /></strong><em>{scene.english}</em></span><ArrowUpRight size={22} /></span>
      <span className="building-art-stage">
        <Image src={`/media/building-comparison/${scene.id}.webp`} alt={scene.alt} width={scene.width} height={scene.height} />
        <span className="building-art-caption">{scene.description}</span>
        <span className="building-annual"><small>年度购电排放</small><strong>{(scene.annual / 1000).toFixed(2)}</strong><span>t CO₂ / 年</span></span>
      </span>
      <span className="building-intensity"><span>年度用电强度</span><strong>{scene.value}<small> kWh / m²·年</small></strong></span>
      <meter min={0} max={350} value={scene.value} aria-label={`${scene.title}年度用电强度`} />
      <span className="building-card-note">{view === scene.id ? '正在查看此情景' : '点击聚焦此情景'}<ArrowUpRight size={13} /></span>
    </button>)}</div>
    <div className="building-riverside"><div><span>THE SAME BOUNDARY / 同一核算边界</span><p>两种生活，同一把尺。</p><small>调整下方的面积、人数和用电强度，再比较每平方米或每人的排放。</small></div><Leaf size={27} aria-hidden="true" /></div>
  </div>;
}

const stages = [ { title: '牧场', note: '饲料与饲养', Icon: Leaf }, { title: '加工', note: '冷却与包装', Icon: Factory }, { title: '冷链', note: '运输与储存', Icon: Truck }, { title: '消费', note: '饮用与损失', Icon: Milk } ];
export function MilkJourneyDiagram({ stage, onSelect }: { stage: number; onSelect: (stage: number) => void }) {
  return <div className="milk-journey-diagram"><span className="section-kicker">FOLLOW THE MILK / 一杯牛奶的旅程</span><ol>{stages.map(({ title, note, Icon }, index) => <li key={title}><button type="button" aria-pressed={index === stage} onClick={() => onSelect(index)}><span>{String(index + 1).padStart(2, '0')}</span><Icon size={38} strokeWidth={1.3} aria-hidden="true" /><strong>{title}</strong><small>{note}</small></button></li>)}</ol><p>点击节点，查看这一阶段的资源消耗与核算边界。</p></div>;
}
