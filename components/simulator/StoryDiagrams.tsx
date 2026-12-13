'use client';

import Image from 'next/image';
import { ArrowRight, Leaf, Factory, Truck, Milk, House, Building2, Info, Scale, Zap, Users, Ruler, SlidersHorizontal, Eye } from 'lucide-react';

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

type BuildingScene = { area: number; people: number; intensity: number };
export function BuildingDiagram({ view, onSelect, onEdit, home, office, homeAnnual, officeAnnual, a, b, metric, perA, perB }: {
  view: 'both' | 'home' | 'office'; onSelect: (v: 'home' | 'office') => void;
  onEdit: (v: 'home' | 'office') => void; home: number; office: number; homeAnnual: number; officeAnnual: number;
  a: BuildingScene; b: BuildingScene; metric: 'area' | 'person'; perA: number; perB: number;
}) {
  const scenes = [
    { id: 'home', title: '住宅情景', short: '住宅', description: '阳台绿意，窗里的日常。', value: home, annual: homeAnnual, input: a, Icon: House, width: 214, height: 240, alt: '暖灯亮起的住宅，层层阳台种着绿植' },
    { id: 'office', title: '办公情景', short: '办公', description: '幕墙灯火，城市的另一面。', value: office, annual: officeAnnual, input: b, Icon: Building2, width: 216, height: 295, alt: '暮色中的玻璃办公楼，楼层灯光映照公共空间' },
  ] as const;
  const delta = perB - perA, percent = perA > 0 ? delta / perA * 100 : 0;
  const unit = metric === 'area' ? 'm²' : '人';
  return <div className="building-illustrated building-reference" aria-label="住宅与办公用电强度示意" data-view={view}>
    <div className="building-reference-top">
      <header className="building-reference-intro"><span className="section-kicker">07 / DATA & CHOICE</span><h2>把改变留下来，<br /><em>再看清它的重量。</em></h2><p>一盏灯，一扇窗，都是生活里的日常。<br />住宅与办公室服务不同的人，<br />比较之前，先站在同一把尺上。</p><p className="building-intro-note">调节下方参数，上方结果随之更新。<br />换成相同面积或人数，再看差异。</p><a href="#building-method" className="building-outline-link">了解核算方法 <ArrowRight size={16} /></a></header>
      <div className="building-illustrated-grid">{scenes.map(scene => <article key={scene.id} className="building-illustrated-card" onClick={event => { if (event.target instanceof Element && !event.target.closest('button,a')) onSelect(scene.id); }} data-building={scene.id} data-selected={view === scene.id || view === 'both'}>
        <header className="building-card-heading"><scene.Icon size={32} strokeWidth={1.4} /><div><small>情景 {scene.id === 'home' ? 'A' : 'B'}</small><h3>{scene.title} <Leaf size={17} /></h3><p>{scene.description}</p></div><a href="#building-method" aria-label={`${scene.short}核算说明`}><Info size={18} /></a></header>
        <div className="building-art-stage">
          <Image src={`/media/building-comparison/${scene.id}.webp`} alt={scene.alt} width={scene.width} height={scene.height} />
          <div className="building-annual" aria-live="polite"><small>年度购电排放</small><strong>{(scene.annual / 1000).toFixed(2)}</strong><span>t CO₂ / 年</span></div>
          <dl className="building-reference-ledger"><div><dt><Zap size={13} />年用电</dt><dd>{(scene.input.area * scene.value).toLocaleString('zh-CN')}<small> kWh</small></dd></div><div><dt><Ruler size={13} />使用面积</dt><dd>{scene.input.area}<small> m²</small></dd></div><div><dt><Users size={13} />使用人数</dt><dd>{scene.input.people}<small> 人</small></dd></div></dl>
        </div>
        <div className="building-intensity"><span><Leaf size={13} /> 年度用电强度</span><strong>{scene.value}<small> kWh / m²·年</small></strong></div>
        <meter min={0} max={350} value={scene.value} aria-label={`${scene.short}年度用电强度`} />
        <footer className="building-card-actions"><button type="button" onClick={() => onEdit(scene.id)}><SlidersHorizontal size={14} />调整{scene.short}参数 <ArrowRight size={14} /></button><button type="button" aria-label={`查看${scene.short}情景`} aria-pressed={view === scene.id} onClick={() => onSelect(scene.id)}><Eye size={15} />{view === scene.id ? '已选中' : '选择情景'}</button></footer>
      </article>)}</div>
    </div>
    <div className="building-difference" data-metric={metric} aria-live="polite"><div><Scale size={30} strokeWidth={1.3} /><span><strong>两种情景的排放差异</strong><small>按{metric === 'area' ? '单位面积' : '使用人数'} · B 办公 − A 住宅</small></span></div><p><strong data-difference-value>{delta > 0 ? '+' : ''}{delta.toFixed(2)}</strong><small> kg CO₂ / {unit}·年</small></p><span className="building-difference-ratio">{Math.abs(delta) < .000001 ? '两个情景相同' : `B 比 A ${delta > 0 ? '高' : '低'} ${Math.abs(percent).toFixed(1)}%`}<small>以住宅情景为比较基准</small></span></div>
    <div className="building-riverside"><div><span>EVERY NUMBER HAS A BOUNDARY.</span><p>数字之外，是你想留下的生活。</p><small>从一项用量开始，看看改变带来的差异。<br />沿着同一套参数，让每个结果都有来处。</small><button type="button" className="building-outline-link" onClick={() => onEdit(view === 'office' ? 'office' : 'home')}><Leaf size={16} />继续调整情景 <ArrowRight size={16} /></button></div></div>
  </div>;
}

const stages = [ { title: '牧场', note: '饲料与饲养', Icon: Leaf }, { title: '加工', note: '冷却与包装', Icon: Factory }, { title: '冷链', note: '运输与储存', Icon: Truck }, { title: '消费', note: '饮用与损失', Icon: Milk } ];
export function MilkJourneyDiagram({ stage, onSelect }: { stage: number; onSelect: (stage: number) => void }) {
  return <div className="milk-journey-diagram"><span className="section-kicker">FOLLOW THE MILK / 一杯牛奶的旅程</span><ol>{stages.map(({ title, note, Icon }, index) => <li key={title}><button type="button" aria-pressed={index === stage} onClick={() => onSelect(index)}><span>{String(index + 1).padStart(2, '0')}</span><Icon size={38} strokeWidth={1.3} aria-hidden="true" /><strong>{title}</strong><small>{note}</small></button></li>)}</ol><p>点击节点，查看这一阶段的资源消耗与核算边界。</p></div>;
}
