// Stable order for the random draw, shareable preview URLs and browser tests.
export const homeStyles = {
  classic: '经典',
  coast: '海岸',
  ink: '水墨',
  bricks: '积木',
  neon: '霓虹',
  clay: '软陶',
  prism: '流银星河',
  studio: '蓝橙潮玩',
  sky: '夏日天台',
  holo: '全息',
  jade: '竹影',
  brass: '蒸汽机械',
};

export function editionImage(style, mobile = false) {
  return '/hero/editions/' + style + (mobile ? '-mobile' : '') + '.webp';
}
