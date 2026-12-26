/**
 * 每张卡的插画主题。
 * accent / ink / canvas / soft / color / light 是卡片外壳与插画底板的配色；
 * label 是舞台左上角的英文副标，文案取自对应落地页的真实眉标；
 * ui 是「微缩界面」用到的界面色，全部取自对应产品页面的真实色值，
 * 插画里不写死颜色，只从这张表读。
 */
export const CARD_ILLUSTRATIONS = {
  /* Voyra Relay API：终端窗 + 模型跑马灯（voyra-relay-test.onrender.com），浅色版 */
  api: {
    accent: '#3454CB', ink: '#243A88', canvas: '#E8EDFF', soft: '#F6F8FF', color: '#5979F2', light: '#BBCBFF',
    label: 'VOYRA RELAY · OPENAI 兼容',
    ui: { bg: '#FFFFFF', bar: '#EEF2FF', ink: '#1E293B', sub: '#475569', dim: '#94A3B8', line: '#DCE3F7', ok: '#059669', code: '#4F46E5', dots: ['#FF5F57', '#FEBC2E', '#28C840'], brand: '#7C3AED', brand2: '#2563EB' },
  },
  /* 日程中心：周网格课表（/timetable，课程格配色取自 COURSE_THEMES） */
  timetable: {
    accent: '#B74B24', ink: '#81371E', canvas: '#FFEBDD', soft: '#FFF9F4', color: '#EE8A54', light: '#FFD2AF',
    label: 'COURSES · PLANNER · HOMEWORK',
    ui: {
      ink: '#1A1A1A', sub: '#5A5F66', dim: '#8A8F96', line: '#ECEEF1', today: '#B74B24',
      courses: [
        { bg: '#FFF9DF', border: '#DCD2B4', text: '#8A7327', room: '#9A7515' },
        { bg: '#E7F6EF', border: '#BBE3D4', text: '#127A53', room: '#17936A' },
        { bg: '#E9F2FF', border: '#C7D9F6', text: '#2563C9', room: '#3B77DF' },
      ],
    },
  },
  /* VoyraAI 商城：资源大厅筛选 + 商品卡 + 5 步流程（voyra.men），浅色版 */
  'voyraai-mall': {
    accent: '#7442BB', ink: '#502E83', canvas: '#EEE5FF', soft: '#FBF8FF', color: '#A77AE9', light: '#D8BFFA',
    label: 'VOYRA OFFICIAL · 16688',
    ui: { bg: '#FFFFFF', card: '#F8FAFC', bar: '#F1F5F9', line: '#E2E8F0', ink: '#1F2937', sub: '#4B5563', dim: '#6B7280', accent: '#047857', fill: '#059669', accentSoft: '#D1FAE5', accentInk: '#065F46' },
  },
  /* 血压记录：最近一次测量 + 趋势图（/health，色值取自 health-log.css） */
  health: {
    accent: '#B32E59', ink: '#852541', canvas: '#FDE5EE', soft: '#FFF7FA', color: '#ED759A', light: '#F9B7CE',
    label: 'HEALTH JOURNAL',
    ui: { paper: '#FFFEFA', ink: '#302E29', sub: '#77776E', line: '#E8E5DC', coral: '#B9614F', sage: '#557665', sageSoft: '#EEF0E6', sageInk: '#667451', track: '#F3E7E2' },
  },
  opengym: { accent: '#37640A', ink: '#25470C', canvas: '#E6F7BE', soft: '#F8FDEB', color: '#8ACB2D', light: '#C5FA7E', label: 'OPENGYM' },
  huhst: { accent: '#2C4BC5', ink: '#1B357B', canvas: '#DDEBFF', soft: '#F0F6FF', color: '#547EFF', light: '#B7D5FF', label: 'HUHST DAILY' },
  'form-studio': { accent: '#AB482B', ink: '#7C3522', canvas: '#FCE7DD', soft: '#FFF8F4', color: '#E17B53', light: '#F6C5AD', label: 'EXERCISE LIBRARY' },
  unicomp: { accent: '#176B59', ink: '#164439', canvas: '#E1F1EB', soft: '#F5FBF8', color: '#419C84', light: '#B1DBCD', label: 'COMPETITION CALENDAR' },
  /* 拾味：今日能量环 + 宏量营养素 + 餐次（/shiwei/，色值取自 styles.css） */
  shiwei: {
    accent: '#4D682C', ink: '#364B23', canvas: '#ECF0D9', soft: '#F9FAF2', color: '#819B54', light: '#D9E5B7',
    label: 'A LITTLE BETTER, EVERY DAY',
    ui: { green: '#285C48', greenDark: '#204936', lime: '#E6EDC8', ink: '#263C32', muted: '#91998F', line: '#E8ECE3', paper: '#F7F8F3', orange: '#D8A56B', track: '#E9EEE6' },
  },
  /* 数学建模 Skill：论文页 + 九阶段（github.com/liixnglinb/math-modeling-skill） */
  mathmodel: {
    accent: '#16765D', ink: '#165643', canvas: '#DFF3E9', soft: '#F5FCF8', color: '#55AF8C', light: '#AFE0C6',
    label: 'CUMCM · 本科组',
    ui: { ink: '#131C2D', gold: '#C09965', goldInk: '#8A5A00', goldSoft: '#FBF3E4', slate: '#62778E', paper: '#F8FDFF', sub: '#475569', line: '#E2E8F0', term: '#FFFFFF' },
  },
  /* Editorial 中译英：三顶帽子 + 三栏对照（github.com/liixnglinb/editorial-zh-en-translation） */
  editorial: {
    accent: '#8A5A2B', ink: '#5E3D1C', canvas: '#F6EADB', soft: '#FCF7F0', color: '#B9803F', light: '#E9CFAE',
    label: 'CHINA DAILY FEATURES',
    ui: { ink: '#3B2A1A', sub: '#7A6A5A', dim: '#A39685', line: '#EDE3D6', accent: '#8A5A2B', soft: '#F6EADB', warn: '#C98A1B', warnSoft: '#FBEFD3' },
  },
  /* 学习通自动签到助手：状态面板（/checkin/），浅色版，橙绿为落地页强调色 */
  checkin: {
    accent: '#526E1D', ink: '#3C521B', canvas: '#EEF4D8', soft: '#FBFCF4', color: '#9AB84E', light: '#D5E7A4',
    label: 'SUPERSTAR CHECK-IN · BY VOYRA',
    ui: { card: '#FFFFFF', bar: '#F1F5F9', line: '#E8EAED', ink: '#1F2937', sub: '#4B5563', dim: '#6B7280', accent: '#C2410C', accentSoft: '#FFF1E8', ok: '#15803D', okSoft: '#DCFCE7', warn: '#B45309', warnSoft: '#FEF3C7' },
  },
  toolbox: { accent: '#94600D', ink: '#6F4A16', canvas: '#FFF1CA', soft: '#FFFDF4', color: '#E3B548', light: '#F8DD8B', label: 'ROOM FOR WHAT MATTERS' },
  billtrace: { accent: '#8A43A1', ink: '#673079', canvas: '#F5E6FA', soft: '#FEF8FF', color: '#C389D4', light: '#E5BCEC', label: 'EVERY LITTLE COUNTS' },
  token: { accent: '#136D91', ink: '#15526B', canvas: '#DEF2FA', soft: '#F5FCFF', color: '#59B5D8', light: '#A7DFEE', label: 'KNOW YOUR AI USAGE' },
  chronicle: { accent: '#AB4C36', ink: '#7B3C2D', canvas: '#FAE6DC', soft: '#FFF9F5', color: '#D98C70', light: '#F0BDA5', label: 'GOOD WORK LEAVES A TRACE' },
};
