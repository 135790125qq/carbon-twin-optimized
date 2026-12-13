'use client';

import Image from 'next/image';
import { BookOpen, Leaf, SlidersHorizontal, Sprout, Volume2, VolumeX } from 'lucide-react';
import type { Activity, EmissionResult } from '@/lib/emissions';
import ActivityControl, { ACTIVITY_CONTROLS, type ActivityKey } from './ActivityControl';

type Props = {
  inputs: Activity; result: EmissionResult | null; annual: number; mood: '平衡' | '疲惫' | '活力';
  busy: boolean; touches: number; muted: boolean;
  update: (key: ActivityKey, value: number) => void;
  onTouch: () => void; onMute: () => void;
};

const COMPANION_SCENES = [
  { mood: '疲惫', image: 'resting', width: 1536, height: 1024, description: '疲惫的奶油色猫咪垂下眼睛坐在花间，花冠上方飘着雨云' },
  { mood: '平衡', image: 'companion', width: 1536, height: 1024, description: '戴着花冠的奶油色猫咪安稳地坐在花间，微笑着抬起一只爪子' },
  { mood: '活力', image: 'lively', width: 1536, height: 1024, description: '同一只花冠猫咪开心地跃起，绿色披风展开，四周闪着星光' },
] as const;

/** Illustrated scenery is decorative; every displayed value uses simulator data. */
export default function GardenCompanion({ inputs, result, annual, mood, busy, touches, muted, update, onTouch, onMute }: Props) {
  const message = mood === '活力' ? '轻一点的日常，也能积累成改变。' : mood === '疲惫' ? '从一项用量开始，试试更轻的选择。' : '慢慢来，找到适合自己的节奏。';
  return <div className="garden-sandbox" data-mood={mood}>
    <header className="garden-heading"><span className="garden-eyebrow"><Leaf size={14} /> 06 / A LIVING RESPONSE</span><h2>碳排放互动沙盒 <em>Carbon Sandbox</em></h2><p>调节日常用量，看见排放的变化。让每一次选择，都有迹可循。</p></header>
    <div className="garden-columns">
      <div className="garden-panel garden-settings">
        <header className="garden-panel-heading"><SlidersHorizontal size={25} /><div><h3>活动情景设置</h3><em>Set Your Activity</em></div><span className="garden-hint">拖动滑块<br />右侧结果随之更新</span></header>
        {ACTIVITY_CONTROLS.filter(c => c.key !== 'beef').map(control => <ActivityControl key={control.key} idPrefix="companion-" control={control} value={inputs[control.key]} disabled={busy} highlighted={false} onChange={update} />)}
        <details className="garden-food"><summary>还有一项：牛肉消费 <span>{inputs.beef.toFixed(1)} kg / 周</span></summary><ActivityControl idPrefix="companion-" control={ACTIVITY_CONTROLS[2]} value={inputs.beef} disabled={busy} highlighted={false} onChange={update} /></details>
        <p className="garden-settings-note">三项用量与前面的沙盘同步，结果包含牛肉消费。</p>
      </div>
      <div className="garden-panel garden-results">
        <header className="garden-panel-heading"><Sprout size={27} /><div><h3>排放结果与生态伙伴</h3><em>Emissions & Eco Companion</em></div><a href="#data-echo" className="garden-method-link"><BookOpen size={14} /><span>数据与因子</span></a></header>
        <div className="garden-result-top"><div className="garden-total" aria-live="polite" aria-busy={busy}><strong>{(annual / 1000).toFixed(2)}</strong><span>t / 年<small>{busy ? '正在计算…' : '年度教学合计'}</small></span></div><p className="garden-message">{message}<span>✧</span></p></div>
        <div className="garden-habitat" data-main-state={mood}>
          <div className="garden-orbit" aria-hidden="true" /><span className="garden-spark garden-spark-one" aria-hidden="true">✧</span><span className="garden-spark garden-spark-two" aria-hidden="true">✦</span>
          <button type="button" className="garden-pet garden-pet-switcher" onClick={onTouch} aria-label="轻触猫咪" data-touched={touches % 2 === 1}>
            {COMPANION_SCENES.map(scene => <span key={scene.mood} className="garden-main-scene" data-state={scene.mood} data-active={mood === scene.mood} aria-hidden={mood !== scene.mood}>
              <Image src={`/media/garden/${scene.image}.webp?v=20261213-redraw`} alt={mood === scene.mood ? scene.description : ''} width={scene.width} height={scene.height} loading="eager" />
            </span>)}
            <span className="garden-pet-hint">轻触，打个招呼</span>
          </button>
          <div className="garden-current" role="status"><Leaf size={16} /><span>当前状态 · <b>{mood}</b><small>{touches ? `已回应 ${touches} 次轻触` : '伙伴状态随情景变化'}</small></span></div>
        </div>
        <div className="garden-state-legend" aria-label="伙伴状态随排放结果自动切换">{COMPANION_SCENES.map(scene => <span key={scene.mood} data-active={mood === scene.mood}><i />{scene.mood}</span>)}</div>
        {result && <div className="garden-sources" aria-label="同一情景的排放来源构成"><header><span>排放来源构成 <small>kg / 年</small></span><span>占比</span></header>{result.sectors.map(sector => <div className="garden-source" key={sector.id} data-sector={sector.id}><span><i />{sector.name}</span><strong>{sector.value.toLocaleString('zh-CN', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}</strong><div className="garden-bar"><i style={{ width: `${annual > 0 ? sector.value / annual * 100 : 0}%` }} /></div><small>{annual > 0 ? (sector.value / annual * 100).toFixed(1) : '0.0'}%</small></div>)}</div>}
        <footer className="garden-result-footer"><span>轻触不会改变计算结果</span><button type="button" aria-pressed={!muted} onClick={onMute}>{muted ? <VolumeX size={14} /> : <Volume2 size={14} />}{muted ? '开启轻声回应' : '静音'}</button></footer>
      </div>
    </div>
    <p className="garden-boundary">伙伴状态是教学隐喻，不是动物健康或生态预测。电力与汽油按 CO₂ 核算，牛肉为生命周期 CO₂e，合计仅供教学比较。</p>
  </div>;
}
