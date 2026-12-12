# Voyra 海岸主题素材记录

2026-12-12 使用内置 imagegen 生成主画与卡片插画。横版日景的参考仅取原站人物形象。网页上的标题、按钮、标志和中文正文均由前端单独渲染。WebP 转码和透明图集切分使用 Sharp，项目无新增运行时依赖。

## 交付文件

- [首屏缩略图](../src/assets/home/) 使用原图等比例缩小，经典人物缩略图按原有图层顺序合成。每张小于 4 KiB，构建时由 Vite 内联。在完整图加载前显示，弱网下不会露出未拼齐的人物图层。

- [横版日景](../public/hero/coast-day.webp) 和 [横版夜景](../public/hero/coast-night.webp)
- [竖版日景](../public/hero/coast-day-mobile.webp) 和 [竖版夜景](../public/hero/coast-night-mobile.webp)
- [透明封面](../public/hero/objects/) 每张 512 × 512，文件名与卡片 ID 相同。第一组为 api、timetable、voyraai-mall、health，第二组为 shiwei、mathmodel、editorial、checkin。顺序为左上、右上、左下、右下。
- 站点标志由矢量路径绘制，见 [voyra.svg](../public/hero/voyra.svg)。
- 英文字体通过 Fontsource 的拉丁字符包本地提供。[DM Sans 授权](../public/hero/type/dm-sans-LICENSE.txt) 为 SIL OFL 1.1，[Yellowtail 授权](../public/hero/type/yellowtail-LICENSE.txt) 为 Apache 2.0。

## 生成提示词

### 横版日景

参考素材为原首页人物截图。

```text
Use case: illustration-story. Asset: edge-to-edge ultra-wide 2.6:1 landscape artwork only for a personal developer website. The input screenshot is rough character inspiration ONLY, disregard its layout and all typography and UI. Paint an entirely new panoramic illustration, a pristine animated-film key visual on a breezy bright summer day on the East Asian Pacific coast. NO TEXT or graphics of any kind.
Composition is crucial. An ocean of open saturated BLUE SKY with a detailed anime portrait off center on the RIGHT. Keep the LEFT 55 percent from the top to 72% height as absolutely clean rich azure blue sky negative space, a very gentle natural transition from deeper cobalt blue at the top to brilliant cornflower blue, as a quiet area for my white HTML type later. Do not draw the type. Near the bottom a low strip of glinting turquoise sea, a distant blue mountain coastline, a few white buildings of a coastal town receding in perspective at bottom right, wisps of grass. The horizon is around y=87%. Huge luminous cauliflower cumulus clouds rising behind the character only on the RIGHT and a few small bright low clouds just along the horizon on the left bottom. High clean blue sky across very top. A few distant flying seagulls, thin vapour trails drawn diagonally in sky near center/right.
Character occupies x=60–88% of frame, from hip to head, center of face at x=73%, y=40%, enough clear space above his hair (at least 19% of height above the head). One handsome young adult East Asian male developer, early twenties, same dark hair, confident and friendly eyes and slight smile as reference. Slim, three quarter back view, torso facing right, face in a beautiful clear three-quarter view turning back to the LEFT, looking towards us over his near shoulder, lit by the sun. Beautifully drawn black tousled layered hair blowing in sea wind, rim lit with streaks of blue. Wears a crisp oversized off-white technical hooded windbreaker with broad royal blue and deep navy panels blowing to the RIGHT, dark navy detailed urban backpack on his back, a small brilliant tangerine loop on the black strap, headphones resting around his neck, no hands visible. Dynamic asymmetrical silhouette. Make him the hero, memorable and charming.
Style: professional hand-drawn cinematic Japanese anime background art and modern fashion manga cover illustration, vibrant and optimistic palette, delicate expressive deep navy ink contours and sharp cel shaded folds, confident gestural brushwork and sparkling highlights. Immaculate detail. Wind and immense depth, summer nostalgia, fresh graphic clarity, no haze. The sky and the ocean extend to every edge. NO panels, no webpage, no letters, no numbers, no watermark, no border, no logos. DO NOT include any of the words from the reference.
```

### 横版夜景

参考素材为横版日景。

```text
Use case: lighting-weather. Turn THIS exact ultra-wide summer illustration into its cinematic, magical night mode twin for a website, edge to edge, same 2.60:1 ratio. Change ONLY lighting and time of day. Preserve the precise same framing, features and pose, clothes, silhouette, facial expression, hairstyle, placement and proportions of everything in the input, including the birds. Both pictures crossfade; they should register exactly. Keep the illustration style, crisp Japanese manga linework and cel shading. Rich deep midnight indigo gradient sky with scattered pinprick star field, one thin delicate shooting star trail, a little luminous ivory crescent moon in the blue gap high above the horizon to the left of the boy at x=48%, y=26%, tiny silver glimmers on inky blue water, warm gold lights from the faraway coastline reflecting in the sea, deep ultramarine and periwinkle clouds with cool lavender rim light and a trace of peach on the horizon. Cool silvery rim lighting brings out his hair against the dark sky. Soft warm reflected light grazes his face and nose so his expression is clearly legible in the night. Keep the left 47% as a quiet dark indigo night sky, reserved for overlay text. Vivid, sophisticated, high contrast and luminous blue hour. No new objects, no text, no logo, no letters, no UI.
```

### 竖版日景

参考素材为横版日景。

```text
Art-direct this exact same panoramic picture into a PORTRAIT 4:5 phone wallpaper version of it, no text. It is essential to add sky vertically above the character. Reposition the same character to occupy the LOWER-RIGHT portion of the frame. The whole head must be comfortably BELOW y=43%, his hair begins at y=44%, face center at x=75%, y=59%, same expression and same hairstyle, headphones, backpack, white and cobalt jacket, body naturally cropped along the bottom right corner. Preserve his face. Draw him large in the foreground. The sky extends across the full upper 45%: clear clean deep rich cobalt in the top half with zero clouds, dark enough to later put my own white words over it; continuing to mid blue on the left towards the lower left and lighten at the low horizon. Same stylized Japanese anime film quality. Puffy white clouds on lower right rising behind his shoulders. Beautiful turquoise seashore with little distant buildings and mountains along the bottom edge. Put the seagulls and thin white airplane contrail on the LEFT at y=65% between horizon and blue sky. Crisp, breezy, bright. Keep the sky truly clear of objects in the upper 45%. Artwork only. No typography, no border, no UI, no letters or logos.
```

### 竖版夜景

参考素材为竖版日景、横版夜景。

```text
Use case: lighting-weather. Make a night version of image one (the portrait 4:5 picture), completely preserving its exact pose, composition, object proportions, and lines, but using the night lighting palette of reference two. Maintain a vertical 4:5 portrait image, identical to the first input except colors and lighting. Same portrait of a smiling man below the halfway line with his black hair, blue and white windbreaker, black backpack with orange trim and headphones. Deep navy indigo night sky, stars, tiny thin crescent moon at x=40% y=55% by the wispy shooting star trail above the birds on the LEFT of the person. Keep upper 45 percent clear dark blue with sparse pinprick stars for future title overlay. A little warm reflected light on his face to show his features at night, silver rim light, midnight blue clouds, warm pinprick lights of the coastline reflecting on beautiful blue sea, faint peach at the horizon, matching second image. Absolutely NO text, labels, icons or borders. NO layout change, no split frame, output portrait ratio.
```

### 第一组卡片

参考素材为空。

```text
Use case: stylized-concept. Create a SQUARE transparent PNG sheet of FOUR individual, polished illustrated gadgets for a Japanese summer technology portfolio with anime art. Exact equally spaced 2x2 grid, no borders. Fully transparent background, separate elements, full alpha between them. Each gadget floats in its own invisible square quadrant, completely visible on all sides with 10% clear margin from all edges of that quadrant. NO touching the centerlines. ALL four rendered in the same art style: crisp cel shaded Japanese animation prop design, elegant thin dark ink contour, bright glossy specular highlights, beautiful simplified asymmetric silhouette and depth, clean meticulous layered construction details. Vibrant candy colors with rich detailed cool shadows, sunlight from upper left, like an iconic object from a very well-drawn modern anime film. Three-quarter angle slightly above, each object dynamically tilted diagonally, no ground plane. Each surrounded closely by 2 or 3 small twinkling four point stars and little flying accents in its own palette. No characters or hands, no white sticker outlines, no dropshadow, no scenery, NO words, NO lettering.
TOP LEFT centered x=25% y=25%: Ultramarine blue and cyan high-tech levitating server stack. 3 horizontal stacked rounded-square blue glass and white porcelain slabs, separated by glowing cyan light gaps. A raised white chunky three dimensional developer code symbol "</>" in center on dark cobalt glass top. Tiny orange power light on front. A few floating network cubes and a thin white swooping orbital line. Iconic and visually simple.
TOP RIGHT centered x=75% y=25%: Happy tangerine orange and ivory flip desk calendar, chunky white paper pages, orange cover, two metallic polished silver ring bindings. Simple neat grid of squares with one selected day marked with a check. A small golden yellow pencil leaning diagonally on it. No numbers.
BOTTOM LEFT centered x=25% y=75%: Purple and periwinkle glossy shopping bag with loop handles, white four-point AI sparkle on its front. A couple of shiny purple and peach digital subscription cards with golden microchips peeking out above.
BOTTOM RIGHT centered x=75% y=75%: Bright coral red glossy heart with an inset bold white heartbeat zigzag ECG line over it, and a little white and pink digital blood pressure monitor attached, with LCD and navy buttons.
Keep all four centered and fully separate. No accompanying writing or other elements.
```

### 第二组卡片

参考素材为第一组卡片。

```text
This image is a STYLE and LAYOUT reference. Generate a second set of FOUR totally different objects to exactly match the first. Transparent square sheet, isolated, exactly 2x2 aligned grid, center each object exactly in the middle of its own quadrant and leave at least 10% clear transparent space on all sides of each. No overlap and nothing on the centerlines. Keep the same crisp thin ink contours, diagonal angles, vibrant cel-shaded anime four-point twinkles and reflective highlights, glossy finish, color, shadows, scale, soft glows, clean silhouettes and charming style as the reference image. No labels, letters or text. No background. No borders. Replace the objects with the following:
TOP LEFT x=25%, y=25%: An appetizing pastel light green Japanese ceramic bowl of rice with avocado slices, orange grilled salmon, broccoli, red cherry tomatoes, sunny side up egg and sesame, two wooden chopsticks tucked in the side with green leaves fluttering, green sparkles.
TOP RIGHT x=75%, y=25%: A mint teal wire-bound science notebook, pages showing a violet isometric 3D mathematical mesh plot. A clear turquoise triangular set square and a glossy golden pencil lean diagonally against the book. Matching turquoise sparkles near.
BOTTOM LEFT x=25%,y=75%: an open, thick translation dictionary, pale golden and ivory pages curled, little navy blue and red ribbon bookmarks trailing out, and a big vintage gold and deep navy fountain pen with a nib in front of the book. Orange sparkles.
BOTTOM RIGHT x=75%,y=75%: A glossy sky blue tilted clipboard with royal blue clip and an ivory sheet with a couple of short grey lines and checks, and a mint green button with a white checkmark in front. A few cyan sparkles.
Retain transparent background. Triple check that the new four items are all visibly separated on all sides.
```
