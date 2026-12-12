import React, { useId } from 'react';
import { CARD_ILLUSTRATIONS } from '../data/card-illustrations';

/* ==========================================================================
   首页橱窗卡的插画：把每个产品的真实界面画成一张微缩界面。
   · 文案与数字一律来自 showcase-cards.js 的 card.stage，不在 JSX 里写死；
   · 颜色一律来自 card-illustrations.js 的主题对象（ui.*），不在 JSX 里写死；
   · 画布 360×205，与舞台同比例（桌面 302×177），内部卡片才能铺满舞台；
   · 动效只挂 translate / opacity / scale / stroke-dashoffset，类名在
     styles/showcase-cards.css 里。
   ========================================================================== */

const C = 'var(--art-color)';
const D = 'var(--art-ink)';
const L = 'var(--art-light)';
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';

function Text({ x, y, size = 12, weight = 600, fill = D, children, ...props }) {
  return <text x={x} y={y} fontSize={size} fontWeight={weight} fill={fill} {...props}>{children}</text>;
}

function Mono({ x, y, size = 8, weight = 500, fill = '#fff', children, ...props }) {
  return <text x={x} y={y} fontSize={size} fontWeight={weight} fill={fill} style={{ fontFamily: MONO }} {...props}>{children}</text>;
}

/* 估算文字宽度（em）：中日韩 1，等宽 0.6，大写与数字 0.62，小写 0.52，空格 0.3。 */
function textWidth(value, size, mono = false) {
  let em = 0;
  for (const ch of String(value)) {
    if (/[\u2e80-\u9fff\uff00-\uffef]/.test(ch)) em += 1;
    else if (mono) em += 0.6;
    else if (ch === ' ') em += 0.3;
    else if (/[A-Z0-9]/.test(ch)) em += 0.62;
    else em += 0.52;
  }
  return em * size;
}

/* 胶囊：宽度跟着文案走。dot 传 { color, className } 会在文字前加一个状态点。 */
function Pill({ x, y, h = 18, text, size = 8, weight = 600, fill, color, padX = 9, stroke, dot }) {
  const left = Number(x), top = Number(y);
  const lead = dot ? 10 : 0;
  const w = textWidth(text, size) + padX * 2 + lead;
  return <g>
    <rect x={left} y={top} width={w} height={h} rx={h / 2} fill={fill} stroke={stroke} />
    {dot ? <circle className={dot.className} cx={left + padX + 2.6} cy={top + h / 2} r="2.6" fill={dot.color} /> : null}
    <Text x={left + padX + lead} y={top + h / 2 + size * 0.36} size={size} weight={weight} fill={color}>{text}</Text>
  </g>;
}

function Spark({ x, y, size = 9 }) {
  return <path className="sc-art-spark" style={{ '--spark-delay': `${-(x % 7) * .4}s` }} d={`M${x} ${y - size} Q${x} ${y} ${x + size} ${y} Q${x} ${y} ${x} ${y + size} Q${x} ${y} ${x - size} ${y} Q${x} ${y} ${x} ${y - size}`} fill={C} />;
}

/* ── 01 Voyra Relay API：网关首页的演示终端 + 模型跑马灯 ─────────────────── */
function Relay({ shadow, stage, ui, uid }) {
  const models = stage.models || [];
  const gap = 7;
  let cursor = 0;
  const pills = models.map((name) => {
    const w = textWidth(name, 8.5) + 26;
    const item = { name, x: cursor, w };
    cursor += w + gap;
    return item;
  });
  const loop = cursor;
  const streamX = 54 + textWidth(stage.stream, 9.5, true) + 5;
  /* 遮罩宽度贴着代码行，敲出速度才是匀速的；光标跟着遮罩的左缘走 */
  const cover1 = textWidth(`$ ${stage.prompt}`, 9.5, true) + 4;
  const cover2 = (stage.body || []).reduce((sum, part) => sum + textWidth(part, 9.5, true), 0) + 4;
  const calloutW = textWidth(stage.callout, 9.5) + 24;
  const calloutX = 346 - calloutW;
  return <>
    <defs>
      <linearGradient id={`${uid}-badge`} x1="0" x2="1"><stop offset="0" stopColor={ui.brand2} /><stop offset="1" stopColor={ui.brand} /></linearGradient>
      <linearGradient id={`${uid}-fade-l`} x1="0" x2="1"><stop offset="0" style={{ stopColor: 'var(--art-canvas)' }} /><stop offset="1" style={{ stopColor: 'var(--art-canvas)', stopOpacity: 0 }} /></linearGradient>
      <linearGradient id={`${uid}-fade-r`} x1="1" x2="0"><stop offset="0" style={{ stopColor: 'var(--art-canvas)' }} /><stop offset="1" style={{ stopColor: 'var(--art-canvas)', stopOpacity: 0 }} /></linearGradient>
    </defs>
    <g className="sc-art-main" filter={shadow}>
      <rect x="14" y="40" width="332" height="112" rx="14" fill={ui.bg} stroke={ui.line} />
      <path d="M14 54q0-14 14-14h304q14 0 14 14v8H14z" fill={ui.bar} />
      {ui.dots.map((color, i) => <circle key={color} cx={30 + i * 11} cy="51" r="3.4" fill={color} />)}
      <Mono x="180" y="53.8" size="8" fill={ui.sub} textAnchor="middle" letterSpacing=".5">{stage.window}</Mono>
      <circle className="sc-live-dot" cx="330" cy="51" r="3.2" fill={ui.ok} />
      <g className="sc-api-code">
        <Mono x="28" y="84" size="9.5" fill={ui.ink}><tspan fill={ui.ok}>$ </tspan>{stage.prompt}</Mono>
        <Mono x="28" y="103" size="9.5" fill={ui.sub}>{stage.body?.[0]}<tspan fill={ui.code}>{stage.body?.[1]}</tspan>{stage.body?.[2]}<tspan fill={ui.ok}>{stage.body?.[3]}</tspan></Mono>
        <g className="sc-api-stream">
          {[0, 1, 2].map((i) => <circle key={i} className="sc-stream-dot" style={{ '--step': i }} cx={31 + i * 7.5} cy="123" r="2.2" fill={ui.ok} />)}
          <Mono x="54" y="126.4" size="9.5" fill={ui.sub}>{stage.stream}</Mono>
          <rect className="sc-caret" x={streamX} y="116" width="5.5" height="12" fill={ui.code} />
          <rect x="28" y="140" width="304" height="2.4" rx="1.2" fill={ui.bar} />
          <rect className="sc-stream-bar" x="28" y="140" width="72" height="2.4" rx="1.2" fill={ui.ok} />
        </g>
      </g>
      <rect className="sc-type-cover sc-type-cover-1" x="26" y="72" width={cover1} height="17" fill={ui.bg} />
      <rect className="sc-type-cover sc-type-cover-2" x="26" y="91" width={cover2} height="17" fill={ui.bg} />
      <rect className="sc-type-caret sc-type-caret-1" style={{ '--w': `${cover1 - 4}px` }} x="28" y="73" width="5" height="13" fill={ui.code} />
      <rect className="sc-type-caret sc-type-caret-2" style={{ '--w': `${cover2 - 4}px` }} x="28" y="92" width="5" height="13" fill={ui.code} />
    </g>
    <g className="sc-marquee" style={{ '--marquee-w': `${loop}px` }}>
      {[...pills, ...pills.map((p) => ({ ...p, x: p.x + loop }))].map((p, i) => <g key={`${p.name}-${i}`}>
        <rect x={p.x} y="164" width={p.w} height="24" rx="12" fill={ui.bg} stroke={ui.line} />
        <circle cx={p.x + 11} cy="176" r="2.6" fill={i % 2 ? ui.brand2 : ui.brand} />
        <Text x={p.x + 19} y="179" size="8.5" weight="500" fill={ui.ink}>{p.name}</Text>
      </g>)}
    </g>
    <rect x="0" y="160" width="44" height="32" fill={`url(#${uid}-fade-l)`} />
    <rect x="316" y="160" width="44" height="32" fill={`url(#${uid}-fade-r)`} />
    <g className="sc-art-pop" filter={shadow} transform={`rotate(2 ${calloutX + calloutW / 2} 22)`}>
      <rect x={calloutX} y="10" width={calloutW} height="24" rx="12" fill={`url(#${uid}-badge)`} />
      <Text x={calloutX + 12} y="25.4" size="9.5" weight="600" fill="#fff">{stage.callout}</Text>
    </g>
  </>;
}

/* ── 02 日程中心：课程表视图的周网格 + 课程明细卡 ───────────────────────── */
function Schedule({ shadow, stage, ui }) {
  const days = stage.days || [];
  const slots = stage.slots || [];
  const courses = stage.courses || [];
  const X = 14, Y = 28, W = 332, H = 152;
  const pad = 8, timeW = 54;
  const colW = (W - pad * 2 - timeW) / days.length;
  const gridX = X + pad, gridY = Y + 30, thH = 20, rowH = 34;
  const colX = (i) => gridX + timeW + i * colW;
  return <>
    <g className="sc-art-main" filter={shadow}>
      <rect x={X} y={Y} width={W} height={H} rx="14" fill="#fff" />
      <Text x={X + 14} y={Y + 19.5} size="10.5" weight="700" fill={ui.ink}>{stage.week}</Text>
      <Pill x={X + 56} y={Y + 9} h="14" text={stage.chip} size="7.2" fill={ui.line} color={ui.sub} padX={7} />
      <circle className="sc-live-dot" cx={X + W - 122} cy={Y + 16} r="2.8" fill={ui.today} />
      <Text x={X + W - 115} y={Y + 19} size="7.5" weight="700" fill={ui.today} letterSpacing=".6">{stage.todayLabel}</Text>
      <Text x={X + W - 14} y={Y + 19} size="8.5" weight="600" fill={ui.ink} textAnchor="end">{stage.today}</Text>
      <path d={`M${X + 1} ${gridY}h${W - 2}`} stroke={ui.line} />
      <Text x={gridX + 2} y={gridY + 13} size="7.5" fill={ui.dim}>{stage.periodHead}</Text>
      {days.map((day, i) => <Text key={day} x={colX(i) + colW / 2} y={gridY + 13} size="8.2" weight={i === 0 ? 700 : 500} fill={i === 0 ? ui.today : ui.sub} textAnchor="middle">周{day}</Text>)}
      {slots.map(([label, time], r) => {
        const y = gridY + thH + r * rowH;
        return <g key={label}>
          <path d={`M${X + 1} ${y}h${W - 2}`} stroke={ui.line} />
          <Text x={gridX + 2} y={y + 13.5} size="8.2" weight="700" fill={ui.ink}>{label}</Text>
          <Mono x={gridX + 2} y={y + 25} size="7.1" fill={ui.dim}>{time}</Mono>
        </g>;
      })}
      {courses.map((course, i) => {
        const theme = ui.courses[course.theme % ui.courses.length];
        const x = colX(course.day) + 2, y = gridY + thH + course.slot * rowH + 2;
        return <g key={course.name} className="sc-slot" style={{ '--step': i }}>
          <rect x={x} y={y} width={colW - 4} height={rowH - 4} rx="6" fill={theme.bg} stroke={theme.border} />
          <Text x={x + 6} y={y + 13.5} size="8.5" weight="700" fill={theme.text}>{course.name}</Text>
          <Text x={x + 6} y={y + 24} size="6.8" weight="500" fill={course.room ? theme.room : ui.dim}>{course.room || stage.emptyRoom}</Text>
        </g>;
      })}
    </g>
    <g className="sc-art-pop" filter={shadow} transform="rotate(3 278 170)">
      <rect x="210" y="146" width="136" height="48" rx="12" fill="#fff" />
      <rect x="220" y="157" width="26" height="26" rx="8" fill={ui.today} />
      <path d="M220 165h26" stroke="#fff" strokeOpacity=".45" />
      <path d="M228 171h10M228 177h6" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
      {courses.map((course, i) => <g key={course.name} className="sc-calendar-reminder" style={{ '--step': i }} opacity={i === 0 ? 1 : 0}>
        <Text x="254" y="167" size="10" weight="700" fill={ui.ink}>{course.name}</Text>
        <Text x="254" y="180" size="6.8" fill={ui.sub}>周一 · {slots[course.slot][0]} · {slots[course.slot][1]}</Text>
      </g>)}
    </g>
  </>;
}

/* ── 03 VoyraAI 商城：资源大厅筛选 + 商品卡 + 5 步购买流程 ───────────────── */
function Mall({ shadow, stage, ui }) {
  const filters = stage.filters || [];
  const products = stage.products || [];
  const steps = stage.steps || [];
  let fx = 28;
  const pills = filters.map(([name, count], i) => {
    const w = textWidth(name, 7.5) + textWidth(count, 7) + 22;
    const item = { name, count, x: fx, w, active: i === 0 };
    fx += w + 6;
    return item;
  });
  const stepX = (i) => 40 + i * 70;
  const toastW = textWidth(stage.toast, 7.5) + 36;
  return <>
    <g className="sc-art-main" filter={shadow}>
      <rect x="16" y="34" width="328" height="114" rx="14" fill={ui.bg} stroke={ui.line} />
      {pills.map((pill) => <g key={pill.name}>
        <rect x={pill.x} y="45" width={pill.w} height="18" rx="9" fill={pill.active ? ui.accentSoft : ui.bar} />
        <Text x={pill.x + 8} y="57" size="7.5" weight="600" fill={pill.active ? ui.accentInk : ui.sub}>{pill.name}</Text>
        <Text x={pill.x + 12 + textWidth(pill.name, 7.5)} y="57" size="7" weight="600" fill={pill.active ? ui.accentInk : ui.dim} opacity={pill.active ? .8 : 1}>{pill.count}</Text>
      </g>)}
      {products.slice(0, 3).map(([name, price, brand], i) => {
        const x = 28 + i * 104, y = 70;
        return <g key={name} className={i === 0 ? 'sc-mall-pick' : undefined}>
          <rect x={x} y={y} width="96" height="68" rx="10" fill={ui.card} stroke={ui.line} />
          {brand === 'muse'
            ? <g><rect x={x + 9} y={y + 9} width="17" height="17" rx="5" fill={ui.accentSoft} /><Text x={x + 17.5} y={y + 21.2} size="9" weight="700" fill={ui.accentInk} textAnchor="middle">M</Text></g>
            : <image href={`/voyraai/brands/${brand}.svg`} x={x + 9} y={y + 9} width="17" height="17" />}
          <Text x={x + 31} y={y + 21.4} size="8.5" weight="600" fill={ui.ink}>{name}</Text>
          <Text x={x + 9} y={y + 36} size="6.6" fill={ui.dim}>{stage.priceLabel}</Text>
          <Text x={x + 9} y={y + 49.5} size="12" weight="700" fill={ui.accent}>{price}</Text>
          <g className={i === 0 ? 'sc-buy-press' : undefined}>
            <rect x={x + 9} y={y + 53} width="78" height="11.5" rx="5.75" fill={ui.bar} />
            <Text x={x + 48} y={y + 61.4} size="6.5" weight="600" fill={ui.sub} textAnchor="middle">{stage.buy}</Text>
          </g>
        </g>;
      })}
    </g>
    <g>
      <path d={`M${stepX(0)} 168H${stepX(steps.length - 1)}`} stroke="rgba(17,17,17,.14)" strokeWidth="2" strokeLinecap="round" />
      {steps.slice(0, -1).map((_, i) => <path key={i} className="sc-flow-line" style={{ '--step': i }} d={`M${stepX(i)} 168H${stepX(i + 1)}`} stroke={ui.fill} strokeWidth="2" strokeLinecap="round" pathLength="1" />)}
      {steps.map((label, i) => <g key={label}>
        <circle cx={stepX(i)} cy="168" r="7" fill="#fff" stroke="rgba(17,17,17,.16)" strokeWidth="2" />
        <g className={i === 0 ? undefined : 'sc-flow-dot'} style={{ '--step': i }}>
          <circle cx={stepX(i)} cy="168" r="7" fill={ui.fill} />
          <path d={`m${stepX(i) - 3} 168 2.2 2.3 3.8-4.3`} fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <Text x={stepX(i)} y="189" size="7.4" weight="600" fill="var(--vr-ink)" textAnchor="middle">{label}</Text>
      </g>)}
    </g>
    <g className="sc-art-pop" filter={shadow} transform={`rotate(-2 ${150 + toastW / 2} 25)`}>
      <rect x="150" y="14" width={toastW} height="22" rx="11" fill="#fff" />
      <circle className="sc-toast-check" cx="163" cy="25" r="6" fill={ui.fill} />
      <path d="m160 25 2.2 2.2 4-4.4" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <Text x="174" y="27.8" size="7.5" weight="600" fill="var(--vr-ink)">{stage.toast}</Text>
    </g>
  </>;
}

/* ── 04 血压记录：最近一次测量卡 + 趋势图 ───────────────────────────────── */
function Health({ shadow, stage, ui }) {
  const rows = stage.rows || [];
  /* rows[0] 是最近一次；趋势图按时间正序排，最新一点落在最右 */
  const points = [...rows].reverse().map(([time, bp, hr]) => {
    const [sys, dia] = String(bp).split('/').map(Number);
    return { time, sys, dia, hr };
  });
  const latest = points[points.length - 1];
  const avg = (key) => Math.round(points.reduce((sum, p) => sum + p[key], 0) / Math.max(points.length, 1));
  const cx0 = 240, cx1 = 330, cy0 = 76, cy1 = 138;
  const X = (i) => (points.length > 1 ? cx0 + (i / (points.length - 1)) * (cx1 - cx0) : (cx0 + cx1) / 2);
  const Y = (v) => cy1 - ((v - 70) / 70) * (cy1 - cy0);
  const line = (key) => points.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(p[key]).toFixed(1)}`).join(' ');
  const statusW = textWidth(stage.status, 7.2) + 16;
  return <>
    <g className="sc-art-main" filter={shadow}>
      <rect x="16" y="30" width="182" height="150" rx="16" fill={ui.paper} />
      <path d="M36 49c-3-2.3-6.3-5-5.6-7.6.7-3.3 4.6-3.6 5.6-1 .9-2.6 5.3-2.3 5.9 1 .7 2.6-2.7 5.3-5.9 7.6z" fill={ui.coral} />
      <Text x="45" y="48" size="8" weight="600" fill={ui.sub}>{stage.latest}</Text>
      <Text x="186" y="48" size="7" fill={ui.sub} textAnchor="end">{stage.date} · {stage.time} {stage.period}</Text>
      <Text x="30" y="68" size="7" fill={ui.sub}>{stage.sysLabel}<tspan fontSize="6.2" fill={ui.dim}> {stage.sysHint}</tspan></Text>
      <Text x="104" y="68" size="7" fill={ui.sub}>{stage.diaLabel}<tspan fontSize="6.2" fill={ui.dim}> {stage.diaHint}</tspan></Text>
      <Text x="30" y="97" size="27" weight="750" fill={ui.ink}>{latest?.sys}</Text>
      <Text x="86" y="95" size="18" weight="500" fill={ui.dim}>/</Text>
      <Text x="104" y="97" size="27" weight="750" fill={ui.ink}>{latest?.dia}</Text>
      <Text x="148" y="97" size="7.5" fill={ui.sub}>{stage.unit}</Text>
      <g className="sc-status-pop"><Pill x="30" y="108" h="16" text={stage.status} size="7.2" fill={ui.sageSoft} color={ui.sageInk} padX={8} /></g>
      <Text x={30 + statusW + 6} y="119" size="7" fill={ui.sub}>· {stage.ref}</Text>
      <path d="M28 136h158" stroke={ui.line} />
      <path d="M35 159c-2.4-1.8-5-4-4.5-6 .5-2.6 3.7-2.9 4.5-.8.8-2.1 4.2-1.8 4.7.8.5 2-2.2 4.2-4.7 6z" fill={ui.coral} />
      <Text x="43" y="157" size="11" weight="700" fill={ui.ink}>{latest?.hr}</Text>
      <Text x="62" y="157" size="6.8" fill={ui.sub}>bpm<tspan fill={ui.dim}> {stage.hrLabel}</tspan></Text>
      <path d="M104 145v17" stroke={ui.line} />
      <Text x="114" y="157" size="11" weight="700" fill={ui.ink}>{latest ? latest.sys - latest.dia : ''}</Text>
      <Text x="134" y="157" size="6.8" fill={ui.sub}>mmHg<tspan fill={ui.dim}> {stage.ppLabel}</tspan></Text>
    </g>
    <g className="sc-art-pop" filter={shadow}>
      <rect x="206" y="44" width="138" height="124" rx="14" fill={ui.paper} />
      <Text x="218" y="61" size="8.2" weight="700" fill={ui.ink}>{stage.trend}</Text>
      <rect x="296" y="51" width="38" height="14" rx="7" fill={ui.track} />
      <rect x="297" y="52" width="18" height="12" rx="6" fill="#fff" />
      <Text x="306" y="60.5" size="6.2" weight="700" fill={ui.coral} textAnchor="middle">{stage.metrics[0]}</Text>
      <Text x="325" y="60.5" size="6.2" weight="500" fill={ui.sub} textAnchor="middle">{stage.metrics[1]}</Text>
      {[140, 105, 70].map((v) => <g key={v}>
        <path d={`M${cx0 - 8} ${Y(v)}H${cx1 + 5}`} stroke={ui.line} strokeWidth="1" />
        <Text x={cx0 - 11} y={Y(v) + 2.2} size="6" fill={ui.dim} textAnchor="end">{v}</Text>
      </g>)}
      <path d={`M${cx0 - 8} ${Y(135)}H${cx1 + 5}`} stroke={ui.coral} strokeOpacity=".45" strokeDasharray="3 3" />
      <path className="sc-line-draw" pathLength="1" d={line('dia')} fill="none" stroke={ui.sage} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path className="sc-line-draw" pathLength="1" d={line('sys')} fill="none" stroke={ui.coral} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${X(points.length - 1)} ${cy0}V${cy1}`} stroke={ui.coral} strokeOpacity=".28" strokeDasharray="2 3" />
      {points.map((p, i) => <g key={`${p.time}-${i}`}>
        <circle cx={X(i)} cy={Y(p.dia)} r="2.4" fill="#fff" stroke={ui.sage} strokeWidth="1.6" />
        <circle cx={X(i)} cy={Y(p.sys)} r="2.4" fill="#fff" stroke={ui.coral} strokeWidth="1.6" />
        <Text x={X(i)} y={cy1 + 10} size="6" fill={ui.dim} textAnchor="middle">{p.time}</Text>
      </g>)}
      <circle className="sc-status-pulse" cx={X(points.length - 1)} cy={Y(latest.sys)} r="3.4" fill={ui.coral} />
      <Text x="218" y="163" size="6.6" fill={ui.sub}>{stage.avgLabel} <tspan weight="700" fill={ui.ink}>{avg('sys')} / {avg('dia')}</tspan> mmHg · {stage.range}</Text>
    </g>
  </>;
}

/* ── 05 拾味：今日能量环 + 宏量营养素 + 餐次 ─────────────────────────────── */
function Shiwei({ shadow, stage, ui }) {
  const macros = stage.macros || [];
  const meals = stage.meals || [];
  const barW = 178;
  return <>
    <g className="sc-art-main" filter={shadow}>
      <rect x="16" y="30" width="206" height="150" rx="16" fill="#fff" />
      <Text x="30" y="51" size="9.5" weight="700" fill={ui.ink}>{stage.energy}</Text>
      <Pill x="158" y="40" h="15" text={stage.badge} size="6.6" fill={ui.lime} color={ui.green} padX={7} />
      <circle cx="66" cy="92" r="29" fill="none" stroke={ui.track} strokeWidth="7" />
      <circle className="sc-ring-62" cx="66" cy="92" r="29" fill="none" stroke={ui.green} strokeWidth="7" strokeLinecap="round" pathLength="100" strokeDasharray="62 100" transform="rotate(-90 66 92)" />
      <Text x="66" y="89" size="6.4" fill={ui.muted} textAnchor="middle">{stage.ringLabel}</Text>
      <Text x="66" y="101" size="11.5" weight="750" fill={ui.ink} textAnchor="middle">{stage.value}<tspan fontSize="6.2" fontWeight="500" fill={ui.muted}> {stage.unit}</tspan></Text>
      <Text x="112" y="78" size="7" fill={ui.muted}>{stage.targetLabel}</Text>
      <Text x="112" y="91" size="10.5" weight="700" fill={ui.ink}>{stage.target}<tspan fontSize="6.2" fontWeight="500" fill={ui.muted}> {stage.unit}</tspan></Text>
      <Text x="112" y="107" size="7" fill={ui.muted}>{stage.remainLabel}</Text>
      <Text x="112" y="120" size="10.5" weight="700" fill={ui.green}>{stage.remaining}<tspan fontSize="6.2" fontWeight="500" fill={ui.muted}> {stage.unit}</tspan></Text>
      {macros.map(([label, value, target], i) => {
        const y = 140 + i * 13;
        return <g key={label}>
          <Text x="30" y={y} size="7" fill={ui.ink}>{label}</Text>
          <Text x="208" y={y} size="6.6" fill={ui.muted} textAnchor="end">{value} / {target} g</Text>
          <rect x="30" y={y + 3} width={barW} height="3.5" rx="1.75" fill={ui.track} />
          <rect className="sc-macro-bar" style={{ '--step': i }} x="30" y={y + 3} width={Math.min(Number(value) / Number(target), 1) * barW} height="3.5" rx="1.75" fill={ui.green} />
        </g>;
      })}
    </g>
    <g className="sc-art-pop" filter={shadow}>
      {meals.map(([name, kcal, target], i) => {
        const y = 34 + i * 29;
        const active = i === stage.activeMeal;
        return <g key={name}>
          <rect x="232" y={y} width="112" height="25" rx="10" fill={active ? ui.paper : '#fff'} stroke={active ? ui.green : 'rgba(17,17,17,.08)'} strokeWidth={active ? 1.4 : 1} />
          <circle cx="246" cy={y + 12.5} r="6" fill={active ? ui.green : ui.track} />
          <Text x="258" y={y + 11} size="8.2" weight="700" fill={ui.ink}>{name}</Text>
          <Text x="258" y={y + 20} size="6.4" fill={ui.muted}>{kcal} / {target} {stage.unit}</Text>
        </g>;
      })}
      <g className="sc-meal-entry">
        <rect x="232" y="152" width="112" height="28" rx="10" fill={ui.green} />
        <Text x="242" y="164" size="7.6" weight="600" fill="#fff">{stage.entry[0]}</Text>
        <Text x="242" y="173.5" size="6.4" fill="#fff" opacity=".82">{stage.entry[1]}</Text>
        <g className="sc-plus">
          <circle cx="330" cy="166" r="6.5" fill="#fff" />
          <path d="M330 163v6m-3-3h6" stroke={ui.green} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      </g>
    </g>
  </>;
}

/* ── Skills 01 数学建模：论文首页 + 九阶段流程 ───────────────────────────── */
function MathModel({ shadow, stage, ui }) {
  const steps = stage.steps || [];
  const claims = stage.claims || [];
  const lines = [136, 134, 130, 100];
  const stepY = (i) => 82 + i * 13.6;
  return <>
    <g className="sc-art-main"><g transform="rotate(-2 102 103)" filter={shadow}>
      <rect x="20" y="12" width="164" height="182" rx="5" fill="#fff" />
      <Text x="102" y="31" size="9.5" weight="700" fill={ui.ink} textAnchor="middle" letterSpacing="2">{stage.abstract}</Text>
      {lines.map((w, i) => {
        const y = 39 + i * 8.5;
        const claim = i === 1 ? claims[0] : i === 3 ? claims[1] : null;
        return <g key={y}>
          <rect x="32" y={y} width={claim ? w - 62 : w} height="3" rx="1.5" fill={ui.line} />
          {claim ? <g className="sc-claim"><rect x={32 + w - 58} y={y - 3.5} width="58" height="10" rx="5" fill={ui.gold} fillOpacity=".18" stroke={ui.gold} strokeWidth=".8" /><Mono x={32 + w - 29} y={y + 3.6} size="5.8" weight="700" fill={ui.goldInk} textAnchor="middle">{claim}</Mono></g> : null}
        </g>;
      })}
      <Text x="102" y="83" size="8" weight="700" fill={ui.ink} textAnchor="middle">{stage.sections[0]}</Text>
      <rect x="32" y="89" width="138" height="3" rx="1.5" fill={ui.line} />
      <rect x="32" y="96" width="126" height="3" rx="1.5" fill={ui.line} />
      <rect x="56" y="104" width="92" height="31" rx="3" fill={ui.paper} stroke={ui.line} />
      <path d="M64 129h76M64 129V110" stroke={ui.slate} strokeWidth="1" fill="none" />
      <path className="sc-line-draw" pathLength="1" d="M66 126c12 0 14-13 26-11s14 7 26-6 12-2 20-4" fill="none" stroke={ui.ink} strokeWidth="1.6" strokeLinecap="round" />
      <Text x="102" y="144" size="6.6" weight="700" fill={ui.ink} textAnchor="middle">{stage.figure}</Text>
      <Text x="102" y="158" size="8" weight="700" fill={ui.ink} textAnchor="middle">{stage.sections[1]}</Text>
      <rect x="32" y="164" width="138" height="3" rx="1.5" fill={ui.line} />
      <rect x="32" y="171" width="112" height="3" rx="1.5" fill={ui.line} />
    </g></g>
    <g filter={shadow}>
      <rect x="198" y="18" width="148" height="46" rx="10" fill={ui.term} stroke={ui.line} />
      <Mono x="208" y="36" size="8.2" fill={ui.ink}><tspan fill={ui.goldInk}>$ </tspan>{stage.cmd[0]}</Mono>
      <Mono x="208" y="51" size="7.6" fill={ui.sub}>{stage.cmd[1]}</Mono>
      <rect className="sc-caret" x="208" y="55" width="4.5" height="7" fill={ui.goldInk} />
    </g>
    <g>
      <path d={`M210 ${stepY(steps.length - 1)}V${stepY(0)}`} stroke={ui.line} strokeWidth="1.6" />
      {steps.map((label, i) => {
        const y = stepY(i);
        return <g key={label}>
          <circle cx="210" cy={y} r="3.6" fill="#fff" stroke={ui.slate} strokeWidth="1.4" />
          <g className="sc-step-node" style={{ '--step': i }}>
            <circle cx="210" cy={y} r="3.6" fill={ui.gold} />
            <Text x="221" y={y + 2.8} size="7.8" weight="500" fill={ui.ink}>{label}</Text>
          </g>
          <g className="sc-step-active" style={{ '--step': i }}>
            <circle cx="210" cy={y} r="6.6" fill="none" stroke={ui.gold} strokeWidth="1.2" />
            <Text x="221" y={y + 2.8} size="7.8" weight="700" fill={ui.ink}>{label}</Text>
          </g>
        </g>;
      })}
    </g>
    <g className="sc-art-pop sc-check-badge" filter={shadow} transform="rotate(-3 100 182)">
      <rect x="20" y="170" width="160" height="24" rx="12" fill={ui.goldSoft} stroke={ui.gold} />
      <circle cx="34" cy="182" r="6.5" fill={ui.gold} />
      <path d="m31 182 2.3 2.3 4.2-4.6" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <Mono x="46" y="184.6" size="7.4" weight="700" fill={ui.ink}>{stage.check[0]}</Mono>
      <Text x="170" y="184.6" size="7.4" weight="600" fill={ui.ink} textAnchor="end">{stage.check[1]}</Text>
    </g>
  </>;
}

/* ── Skills 02 Editorial：三顶帽子 + 中文 / AI 直译 / 外刊英文 三栏对照 ─── */
function Editorial({ shadow, stage, ui }) {
  const hats = stage.hats || [];
  const cols = stage.cols || [];
  const chips = stage.chips || [];
  const colX = [26, 132, 238];
  const keyW = textWidth(stage.key, 7.6) + 12;
  const hatW = 74;
  const hatX = (i) => 40 + i * 103;
  const lineY = (r) => 92 + r * 11;
  const keyRow = (col) => col.lines.findIndex((line) => typeof line === 'object');
  /* 关键短语在第二栏的位置（埋在句中）与第三栏的位置（提到句首） */
  const keyFrom = { x: colX[1], y: lineY(Math.max(keyRow(cols[1]), 0)) };
  const keyTo = { x: colX[2], y: lineY(Math.max(keyRow(cols[2]), 0)) };
  let chipX = 26;
  return <>
    <g>
      <path d={`M${hatX(0)} 40H${hatX(hats.length - 1)}`} stroke={ui.line} strokeWidth="1.6" />
      {hats.map((hat, i) => <g key={hat}>
        <rect x={hatX(i) - hatW / 2} y="30" width={hatW} height="20" rx="10" fill="#fff" stroke={ui.line} />
        <Text x={hatX(i)} y="43.2" size="8" weight="600" fill={ui.sub} textAnchor="middle">{hat}</Text>
        <g className="sc-hat" style={{ '--step': i }}>
          <rect x={hatX(i) - hatW / 2} y="30" width={hatW} height="20" rx="10" fill={ui.accent} />
          <Text x={hatX(i)} y="43.2" size="8" weight="700" fill="#fff" textAnchor="middle">{hat}</Text>
        </g>
      </g>)}
    </g>
    <g className="sc-art-main" filter={shadow}>
      <rect x="16" y="58" width="328" height="106" rx="14" fill="#fff" />
      {cols.map((col, c) => <g key={col.label} className={c === 1 ? 'sc-col-ai' : undefined}>
        <rect x={colX[c]} y="68" width={textWidth(col.label, 7.4) + 14} height="15" rx="7.5" fill={c === 2 ? ui.accent : ui.soft} />
        <Text x={colX[c] + 7} y="78.3" size="7.4" weight="700" fill={c === 2 ? '#fff' : ui.sub}>{col.label}</Text>
        {col.lines.map((raw, r) => {
          const y = lineY(r);
          if (typeof raw === 'object') return <rect key={`${c}-${r}`} className="sc-key-slot" x={colX[c]} y={y - 8.5} width={keyW} height="12.5" rx="6" fill="none" stroke={ui.line} strokeDasharray="2 2" />;
          return <g key={`${c}-${r}`}>
            <Text x={colX[c] + (c === 2 && r === 0 ? keyW + 5 : 0)} y={y} size="7.4" weight="500" fill={c === 2 ? ui.ink : ui.sub}>{raw}</Text>
            {c === 2 ? <rect className="sc-write-cover" style={{ '--step': r }} x={colX[c] + (r === 0 ? keyW + 4 : -1)} y={y - 7.5} width="100" height="10" fill="#fff" /> : null}
          </g>;
        })}
      </g>)}
      <path d={`M${colX[1] - 8} 68V152M${colX[2] - 8} 68V152`} stroke={ui.line} strokeDasharray="2 3" />
    </g>
    <g className="sc-key-a">
      <rect x={keyFrom.x} y={keyFrom.y - 8.5} width={keyW} height="12.5" rx="6" fill={ui.warnSoft} stroke={ui.warn} strokeWidth=".8" />
      <Text x={keyFrom.x + 6} y={keyFrom.y} size="7.6" weight="700" fill={ui.warn}>{stage.key}</Text>
    </g>
    <g className="sc-key-b">
      <rect x={keyTo.x} y={keyTo.y - 8.5} width={keyW} height="12.5" rx="6" fill={ui.accent} />
      <Text x={keyTo.x + 6} y={keyTo.y} size="7.6" weight="700" fill="#fff">{stage.key}</Text>
    </g>
    <g>
      {chips.map(([name, count]) => {
        const w = textWidth(name, 7) + textWidth(count, 7) + 20;
        const item = { name, count, x: chipX, w };
        chipX += w + 7;
        return <g key={name}>
          <rect x={item.x} y="173" width={w} height="17" rx="8.5" fill="#fff" />
          <Text x={item.x + 8} y="184.3" size="7" weight="600" fill={ui.sub}>{name}</Text>
          <Text x={item.x + 12 + textWidth(name, 7)} y="184.3" size="7" weight="700" fill={ui.accent}>{count}</Text>
        </g>;
      })}
    </g>
  </>;
}

/* ── 应用 01 学习通自动签到助手：落地页的「签到助手」状态面板 ─────────────── */
function Checkin({ shadow, stage, ui }) {
  const metrics = stage.metrics || [];
  const metricsDone = stage.metricsDone || [];
  const rows = stage.rows || [];
  const rowDone = stage.rowDone || [];
  const tagW = 36;
  return <>
    <g className="sc-art-main" filter={shadow} transform="translate(0 5)">
      <rect x="38" y="20" width="284" height="166" rx="16" fill={ui.card} stroke={ui.line} />
      <image href="/checkin/favicon.png" x="52" y="31" width="22" height="22" />
      <Text x="82" y="41" size="10" weight="700" fill={ui.ink}>{stage.app}</Text>
      <Text x="82" y="51" size="7" fill={ui.sub}>{stage.mood}</Text>
      <Pill x="262" y="34" h="16" text={stage.pill} size="7.2" fill={ui.accentSoft} color={ui.accent} padX={8} dot={{ color: ui.accent, className: 'sc-live-dot' }} />
      <path d="M52 62h256" stroke={ui.line} />
      {metrics.map(([label, value, unit], i) => {
        const x = 52 + i * 88;
        const done = metricsDone.find(([name]) => name === label);
        return <g key={label}>
          <Text x={x} y="76" size="6.8" fill={ui.dim}>{label}</Text>
          {done ? <g>
            <g className="sc-metric-old"><Text x={x} y="92" size="15" weight="700" fill={ui.ink}>{value}</Text><Text x={x + 22} y="92" size="7" fill={ui.sub}>{unit}</Text></g>
            <g className="sc-metric-new"><Text x={x} y="92" size="15" weight="700" fill={ui.ink}>{done[1]}</Text><Text x={x + 22} y="92" size="7" fill={ui.sub}>{done[2]}</Text></g>
          </g> : <g><Text x={x} y="92" size="15" weight="700" fill={ui.ink}>{value}</Text><Text x={x + 22} y="92" size="7" fill={ui.sub}>{unit}</Text></g>}
        </g>;
      })}
      <path d="M52 101h256" stroke={ui.line} />
      <Text x="52" y="113" size="7.2" weight="600" fill={ui.sub}>{stage.rowsTitle}</Text>
      <Text x="308" y="113" size="6.8" fill={ui.dim} textAnchor="end">{stage.rowsMore}</Text>
      {rows.map(([name, sub, tag, kind], i) => {
        const y = 120 + i * 22;
        const last = i === rows.length - 1;
        return <g key={name}>
          <rect x="52" y={y + 2} width="14" height="14" rx="4" fill={ui.bar} />
          {last
            ? <path d={`M56 ${y + 6}h6v6h-6zM58 ${y + 6}v2m2-2v2m-2 2v2m2-2v2`} stroke={ui.accent} strokeWidth="1" fill="none" />
            : <path d={`M56 ${y + 6}l3 1 3-1v6l-3 1-3-1zM59 ${y + 7}v6`} stroke={ui.sub} strokeWidth="1" fill="none" />}
          {last ? <g className="sc-row-wait">
            <Text x="74" y={y + 8} size="8.2" weight="700" fill={ui.ink}>{name}</Text>
            <Text x="74" y={y + 16.5} size="6.5" fill={ui.sub}>{sub}</Text>
            <rect x={308 - tagW} y={y + 2} width={tagW} height="14" rx="7" fill={ui.warnSoft} />
            <Text x={308 - tagW / 2} y={y + 11.4} size="6.8" weight="600" fill={ui.warn} textAnchor="middle">{tag}</Text>
            <rect className="sc-scan" x="54" y={y + 2} width="10" height="1.6" fill={ui.accent} />
          </g> : <g>
            <Text x="74" y={y + 8} size="8.2" weight="700" fill={ui.ink}>{name}</Text>
            <Text x="74" y={y + 16.5} size="6.5" fill={ui.sub}>{sub}</Text>
            <rect x={308 - tagW} y={y + 2} width={tagW} height="14" rx="7" fill={ui.okSoft} />
            <Text x={308 - tagW / 2} y={y + 11.4} size="6.8" weight="600" fill={ui.ok} textAnchor="middle">{tag}</Text>
          </g>}
          {last ? <g className="sc-row-done">
            <rect className="sc-row-flash" x="46" y={y - 1} width="268" height="22" rx="7" fill={ui.ok} />
            <Text x="74" y={y + 8} size="8.2" weight="700" fill={ui.ink}>{rowDone[0]}</Text>
            <Text x="74" y={y + 16.5} size="6.5" fill={ui.sub}>{rowDone[1]}</Text>
            <rect x={308 - tagW} y={y + 2} width={tagW} height="14" rx="7" fill={ui.okSoft} />
            <Text x={308 - tagW / 2} y={y + 11.4} size="6.8" weight="600" fill={ui.ok} textAnchor="middle">{rowDone[2]}</Text>
          </g> : null}
        </g>;
      })}
    </g>
  </>;
}

/* ── 历史卡（不在首页展示）：沿用 360×280 画布，不随宽画布改动 ─────────── */
function Toolbox({ shadow }) {
  return <>
    <circle cx="178" cy="145" r="97" fill="white" fillOpacity=".3" />
    <g transform="rotate(8 213 119)" filter={shadow}><rect x="135" y="64" width="149" height="130" rx="13" fill="white" /><path d="M153 86h74m-74 13h108m-108 13h94" stroke={L} strokeWidth="5" strokeLinecap="round" /></g>
    <g className="sc-art-main" filter={shadow}>
      <path d="M63 112q0-12 12-12h55l18 18h125v100H63z" fill="var(--p-accent)" />
      <path d="M63 129h215l-13 94H75z" fill={C} /><path d="M75 223h190" stroke={D} strokeOpacity=".2" strokeWidth="2" />
      <rect x="96" y="155" width="74" height="35" rx="10" fill="white" fillOpacity=".8" /><Text x="132" y="177" size="12" textAnchor="middle">CLEAN UP</Text>
    </g>
    <g className="sc-art-pop"><g className="sc-clean-broom"><g filter={shadow} transform="rotate(22 268 180)"><rect x="258" y="112" width="14" height="82" rx="7" fill={D} /><path d="M250 174h30l12 48h-54z" fill="white" /><path d="m250 186-3 29m17-29v29m13-29 4 29" stroke={L} strokeWidth="3" strokeLinecap="round" /></g></g></g>
    <Spark x={63} y={62} size={13} /><Spark x={309} y={141} size={8} /><Spark x={202} y={41} size={6} />
    <g filter={shadow}><rect x="45" y="220" width="119" height="28" rx="10" fill="white" /><Text x="105" y="238" size="9" textAnchor="middle">先预览，再安心清理</Text></g>
  </>;
}

function BillTrace({ shadow, stage }) {
  return <>
    <circle cx="176" cy="146" r="96" fill="white" fillOpacity=".3" />
    <g className="sc-art-main"><g filter={shadow} transform="rotate(-10 149 143)">
      <rect x="85" y="32" width="131" height="211" rx="25" fill={D} /><rect x="92" y="39" width="117" height="197" rx="19" fill="white" /><rect x="127" y="44" width="47" height="10" rx="5" fill={D} />
      <Text x="107" y="82" size="10">今日支出</Text><Text x="107" y="115" size="24" weight="750">{stage.focus || '¥39.80'}</Text>
      <path d="M109 128h82" stroke={L} />
      {(stage.bills || []).slice(0, 2).map(([name, , amount], i) => <g className="sc-bill-row" style={{ '--step': i }} key={name}><circle cx="117" cy={151 + i * 35} r="10" fill={L} /><Text x="134" y={149 + i * 35} size="9">{name}</Text><Text x="134" y={162 + i * 35} size="9" weight="400">{amount}</Text></g>)}
      <rect x="135" y="221" width="32" height="3" rx="2" fill={L} />
    </g></g>
    <g className="sc-art-pop sc-receipt" filter={shadow} transform="rotate(9 251 165)"><path d="M211 105h91v109l-9-5-9 5-9-5-9 5-9-5-9 5-9-5-9 5-9-5-10 5z" fill="white" /><Text x="225" y="130" size="9">PAYMENT</Text><path d="M225 144h62m-62 11h50m-50 11h58" stroke={L} strokeWidth="3" strokeLinecap="round" /><Text x="225" y="192" size="14">自动记一笔</Text></g>
    <g className="sc-bill-coin"><circle cx="265" cy="65" r="20" fill={C} /><Text x="265" y="72" size="21" fill="white" textAnchor="middle">¥</Text></g><Spark x={47} y={163} size={8} />
  </>;
}

function Token({ shadow, stage }) {
  return <>
    <circle cx="185" cy="144" r="99" fill="white" fillOpacity=".3" />
    <g className="sc-art-main"><g transform="rotate(-6 173 147)" filter={shadow}>
      <rect x="58" y="77" width="231" height="151" rx="17" fill="white" /><circle cx="76" cy="94" r="3" fill={C} /><circle cx="87" cy="94" r="3" fill={L} /><circle cx="98" cy="94" r="3" fill={L} />
      <Text x="79" y="122" size="9">TOKEN USAGE</Text><Text x="79" y="154" size="29" weight="750">{stage.focus || '1.37'}<tspan fontSize="16"> M</tspan></Text><Text x="258" y="147" size="9" textAnchor="end">本机统计</Text>
      <path d="M79 205h189m-189-23h189m-189-23h189" stroke={L} strokeOpacity=".5" />
      <path d="m80 201 23-10 23 5 25-21 20 7 25-27 24 10 23-18 24-4v62H80z" fill={L} fillOpacity=".55" /><path className="sc-token-line" pathLength="1" d="m80 201 23-10 23 5 25-21 20 7 25-27 24 10 23-18 24-4" fill="none" stroke={C} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><circle className="sc-token-dot" cx="267" cy="143" r="5" fill={C} stroke="white" strokeWidth="2" />
    </g></g>
    <g className="sc-art-pop" filter={shadow}><rect x="221" y="37" width="91" height="78" rx="15" fill="white" /><circle cx="267" cy="72" r="22" fill="none" stroke={L} strokeWidth="6" /><circle className="sc-token-ring" pathLength="100" cx="267" cy="72" r="22" fill="none" stroke={C} strokeWidth="6" strokeDasharray="68 100" transform="rotate(-90 267 72)" strokeLinecap="round" /><Text x="267" y="76" size="11" textAnchor="middle">68%</Text><Text x="267" y="104" size="8" textAnchor="middle">缓存命中</Text></g>
    <Spark x={48} y={65} size={8} /><circle cx="306" cy="194" r="4" fill={C} opacity=".4" />
  </>;
}

function Chronicle({ shadow, stage }) {
  return <>
    <path d="M50 196c38-77 8-125 82-129s117 36 151 16 39 96-9 131" fill="none" stroke={C} strokeOpacity=".3" strokeWidth="2" strokeDasharray="5 6" />
    <g transform="rotate(6 197 144)" filter={shadow}><rect x="99" y="59" width="183" height="164" rx="15" fill={L} /></g>
    <g className="sc-art-main"><g transform="rotate(-6 176 141)" filter={shadow}>
      <rect x="76" y="47" width="194" height="177" rx="15" fill="white" /><Text x="94" y="75" size="11">MY AI JOURNAL</Text><rect x="222" y="62" width="32" height="15" rx="6" fill={L} /><Text x="238" y="73" size="8" textAnchor="middle">12 源</Text>
      <path d="M107 96v100" stroke={L} strokeWidth="2" />
      {(stage.trace || []).slice(0, 3).map(([time, event], i) => <g className="sc-timeline-step" style={{ '--step': i }} key={time}><circle cx="107" cy={106 + i * 38} r="5" fill={i === 2 ? D : C} stroke="white" strokeWidth="2" /><Text x="122" y={102 + i * 38} size="8" weight="400">{time}</Text><Text x="122" y={118 + i * 38} size="10">{event}</Text></g>)}
      <path d="M95 207h127" stroke={L} />
    </g></g>
    <g className="sc-art-pop" filter={shadow} transform="rotate(10 285 188)"><rect x="242" y="158" width="76" height="65" rx="14" fill={C} /><path d="m260 179-7 7 7 7m39-14 7 7-7 7m-16-17-7 29" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><path className="sc-code-caret" d="M269 210h18" stroke="white" strokeWidth="2" strokeLinecap="round" /></g>
    <Spark x={48} y={111} size={9} /><Spark x={298} y={63} size={7} />
  </>;
}

function Movement({ shadow }) {
  return <>
    <circle cx="184" cy="144" r="98" fill="white" fillOpacity=".3" />
    <g filter={shadow} transform="rotate(7 250 130)">
      <rect x="213" y="63" width="89" height="128" rx="15" fill="white" />
      <Text x="229" y="88" size="10">动作要领</Text>
      {['准备', '发力', '还原'].map((label, index) => <g key={label}>
        <circle className="sc-form-step" style={{ '--step': index }} cx="234" cy={112 + index * 25} r="7" fill={C} opacity={index === 0 ? 1 : .28} />
        <Text x="249" y={116 + index * 25} size="10">{label}</Text>
      </g>)}
    </g>
    <g className="sc-art-main" filter={shadow}>
      <circle cx="151" cy="76" r="19" fill={D} />
      <path d="m145 105 32 43-42 31m42-31 32 45m-64-88-35 34-29-19m64-15 43-1 28-27" fill="none" stroke={D} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m145 108 19 27" stroke={C} strokeWidth="19" strokeLinecap="round" />
      <path d="m135 178-25 38m99-23 25 22" stroke={D} strokeWidth="15" strokeLinecap="round" />
      <path d="M96 222h23m106-1h27" stroke={C} strokeWidth="10" strokeLinecap="round" />
      <g transform="rotate(25 81 119)"><path d="M62 119h39" stroke={C} strokeWidth="7" /><path d="M62 109v20m39-20v20" stroke={D} strokeWidth="10" strokeLinecap="round" /></g>
    </g>
    <g className="sc-art-pop" filter={shadow}><rect x="204" y="209" width="106" height="30" rx="11" fill="white" /><Text x="257" y="229" size="10" textAnchor="middle">真人动作示范</Text></g>
    <Spark x={66} y={69} size={10} /><Spark x={315} y={116} size={7} />
  </>;
}

function UniComp({ shadow }) {
  const markedDays = { 3: '#EAC679', 9: '#D5916D', 11: C, 17: C, 20: '#EAC679' };
  return <>
    <circle cx="180" cy="144" r="100" fill="white" fillOpacity=".34" />
    <circle cx="180" cy="144" r="118" fill="none" stroke={C} strokeOpacity=".2" strokeDasharray="3 7" />
    <g className="sc-art-main"><g transform="rotate(-3 170 140)" filter={shadow}>
      <rect x="76" y="48" width="190" height="180" rx="17" fill="white" />
      <path d="M76 65q0-17 17-17h156q17 0 17 17v29H76z" fill="var(--p-accent)" />
      <Text x="92" y="83" size="11" fill="white">竞赛月历</Text>
      <rect x="196" y="67" width="54" height="17" rx="8.5" fill="white" fillOpacity=".22" />
      <Text x="223" y="79.5" size="8.5" fill="white" textAnchor="middle">60 赛项</Text>
      {['一', '二', '三', '四', '五', '六', '日'].map((day, i) =>
        <Text key={day} x={101 + i * 23} y="112" size="8" textAnchor="middle">{day}</Text>
      )}
      {Array.from({ length: 21 }, (_, i) => {
        const day = i + 1;
        const x = 90 + (i % 7) * 23;
        const y = 121 + Math.floor(i / 7) * 26;
        return <g key={day}>
          <rect x={x} y={y} width="21" height="23" rx="5" fill={day === 11 ? L : '#F2F7F4'} />
          <Text x={x + 10.5} y={y + 11} size="8" textAnchor="middle">{day}</Text>
          {markedDays[day] && <circle className={day === 11 ? 'sc-status-pulse' : undefined} cx={x + 10.5} cy={y + 17} r="2" fill={markedDays[day]} />}
        </g>;
      })}
      <Text x="92" y="215" size="8.5" weight="400" fill={D} opacity=".66">月历 · 赛事库 · 报名提醒</Text>
    </g></g>
    <g className="sc-art-pop" filter={shadow} transform="rotate(4 283 36)">
      <rect x="232" y="26" width="100" height="30" rx="15" fill="white" />
      <circle cx="248" cy="41" r="3.4" fill="#F59E0B" />
      <Text x="258" y="45" size="10">报名节点</Text>
    </g>
    <g filter={shadow}>
      <rect x="160" y="232" width="180" height="34" rx="13" fill="white" />
      <circle className="sc-status-pulse" cx="176" cy="249" r="4.2" fill="var(--p-accent)" />
      <Text x="188" y="253" size="10">收藏赛事 · 导出日历</Text>
    </g>
    <Spark x={48} y={112} size={8} /><Spark x={308} y={157} size={7} />
  </>;
}

const SCENES = { api: Relay, timetable: Schedule, 'voyraai-mall': Mall, health: Health, unicomp: UniComp, 'form-studio': Movement, shiwei: Shiwei, mathmodel: MathModel, editorial: Editorial, checkin: Checkin, toolbox: Toolbox, billtrace: BillTrace, token: Token, chronicle: Chronicle };

/* 首页展示的 8 张卡按舞台比例（桌面 302×177）画在 360×205 的宽画布上，插画才能铺满舞台；
   其余历史卡仍是 360×280 的旧画布，保持原样。 */
const WIDE_VIEWBOX = { api: 1, timetable: 1, 'voyraai-mall': 1, health: 1, shiwei: 1, mathmodel: 1, editorial: 1, checkin: 1 };

/** Local vector artwork stays sharp on mobile and adds no image downloads or animation runtime. */
export function CardIllustration({ card }) {
  const uid = `card-art-${useId().replace(/:/g, '')}`;
  const Scene = SCENES[card.id];
  if (!Scene) return null;
  return <svg className="sc-illustration" viewBox={WIDE_VIEWBOX[card.id] ? '0 0 360 205' : '0 0 360 280'} aria-hidden="true" focusable="false">
    <defs><filter id={`${uid}-shadow`} x="-35%" y="-35%" width="180%" height="190%" colorInterpolationFilters="sRGB"><feDropShadow dx="0" dy="7" stdDeviation="7" floodColor="var(--art-ink)" floodOpacity=".13" /></filter></defs>
    <Scene shadow={`url(#${uid}-shadow)`} uid={uid} stage={card.stage || {}} ui={CARD_ILLUSTRATIONS[card.id]?.ui || {}} />
  </svg>;
}
