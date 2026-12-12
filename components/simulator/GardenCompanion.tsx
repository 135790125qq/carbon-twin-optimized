'use client';

import Image from 'next/image';
import { BookOpen, Leaf, SlidersHorizontal, Sprout, Volume2, VolumeX } from 'lucide-react';
import type { Activity, EmissionResult } from '@/lib/emissions';
import ActivityControl, { ACTIVITY_CONTROLS, type ActivityKey } from './ActivityControl';

type Props = {
  inputs: Activity; result: EmissionResult | null; annual: number; mood: string;
  busy: boolean; touches: number; muted: boolean;
  update: (key: ActivityKey, value: number) => void;
  onTouch: () => void; onMute: () => void;
};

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
        <div className="garden-result-top"><div className="garden-total" aria-live="polite" aria-busy={busy}><strong>{(annual / 1000).toFixed(2)}</strong><span>t / 年<small>{busy ? '正在计算…' : '年度教学合计'}</small></span></div><p className="garden-message">{touches ? '收到你的招呼了。一起慢慢改变吧。' : message}<span>✧</span></p></div>
        <div className="garden-habitat">
          <div className="garden-orbit" aria-hidden="true" /><span className="garden-spark garden-spark-one" aria-hidden="true">✧</span><span className="garden-spark garden-spark-two" aria-hidden="true">✦</span>
          <div className="garden-state garden-state-rest" data-active={mood === '疲惫'}><Image src="/media/garden/resting.webp" alt="" width={132} height={147} /><span>疲惫<small>试着减少消耗</small></span></div>
          <button type="button" className="garden-pet" onClick={onTouch} aria-label="轻触猫咪" data-touched={touches % 2 === 1}><Image src="/media/garden/companion.webp" alt="戴着花冠、穿着绿披风的生态猫咪，站在花草之间" width={445} height={231} /><span className="garden-pet-hint">轻触，打个招呼</span></button>
          <div className="garden-state garden-state-live" data-active={mood === '活力'}><Image src="/media/garden/lively.webp" alt="" width={155} height={144} /><span>活力<small>积累更轻的日常</small></span></div>
          <div className="garden-current" role="status"><Leaf size={16} /><span>当前状态 · <b>{mood}</b><small>{touches ? `已回应 ${touches} 次轻触` : '伙伴状态随情景变化'}</small></span></div>
        </div>
        {result && <div className="garden-sources" aria-label="同一情景的排放来源构成"><header><span>排放来源构成 <small>kg / 年</small></span><span>占比</span></header>{result.sectors.map(sector => <div className="garden-source" key={sector.id} data-sector={sector.id}><span><i />{sector.name}</span><strong>{sector.value.toLocaleString('zh-CN', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}</strong><div className="garden-bar"><i style={{ width: `${annual > 0 ? sector.value / annual * 100 : 0}%` }} /></div><small>{annual > 0 ? (sector.value / annual * 100).toFixed(1) : '0.0'}%</small></div>)}</div>}
        <footer className="garden-result-footer"><span>轻触不会改变计算结果</span><button type="button" aria-pressed={!muted} onClick={onMute}>{muted ? <VolumeX size={14} /> : <Volume2 size={14} />}{muted ? '开启轻声回应' : '静音'}</button></footer>
      </div>
    </div>
    <p className="garden-boundary">伙伴状态是教学隐喻，不是动物健康或生态预测。电力与汽油按 CO₂ 核算，牛肉为生命周期 CO₂e，合计仅供教学比较。</p>
  </div>;
}
