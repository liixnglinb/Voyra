import { EXTRA_FOODS } from './foods-extra.js';
export const CATEGORIES = [
 ['all','全部食物','grid'], ['grain','谷物主食','wheat'], ['fruit','缤纷水果','apple'], ['snack','零食小吃','spark'], ['hunan','湘菜·娄底','bowl'], ['cuisine','中国家常菜','bowl'], ['chain','连锁餐饮','cup'], ['protein','肉禽蛋鱼','egg'], ['veg','新鲜蔬菜','leaf'], ['dairy','奶制品','milk'], ['bean','豆类制品','sprout'], ['nut','坚果油脂','nut'], ['dish','中式餐点','bowl'], ['drink','饮品其他','cup']
];
// 每 100g 可食部分的参考估算；食物名称明确生熟状态。复合餐点的配方不同会使数值变化。
// 字段: id|名称|英文/搜索关键词|分类|kcal|蛋白质|碳水|脂肪|图片|常用份量g|份量名
const table = `
egg|水煮鸡蛋|Boiled egg jidan|protein|155|12.6|1.1|10.6|hard-boiled-egg|50|1 个
oats|原味燕麦片（干）|Rolled oats yanmai|grain|379|13.2|67.7|6.5|rolled-oats|40|1 小碗
blueberry|蓝莓|Blueberries lanmei|fruit|57|0.7|14.5|0.3|blueberries|100|1 小盒
avocado|牛油果|Avocado niuyouguo|fruit|160|2|8.5|14.7|avocado|80|半个
bread|全麦面包|Whole wheat bread quanmai|grain|247|13|41|4.2|whole-wheat-bread|35|1 片
yogurt|原味无糖酸奶|Plain yogurt suannai|dairy|61|3.5|4.7|3.3|plain-yogurt|200|1 杯
chicken|鸡胸肉（熟，去皮）|Chicken breast jixiong|protein|165|31|0|3.6|chicken-breasts|120|1 块
broccoli|西兰花（生）|Broccoli xilanhua|veg|34|2.8|6.6|0.4|broccoli|150|1 盘
rice|白米饭（熟）|Cooked rice mifan|grain|130|2.7|28.2|0.3|white-rice|150|1 碗
salmon|三文鱼（熟）|Salmon sanwenyu|protein|206|22|0|12.4|salmon|120|1 块
banana|香蕉|Banana xiangjiao|fruit|89|1.1|22.8|0.3|bananas|120|1 根
milk|全脂纯牛奶|Whole milk niunai|dairy|61|3.2|4.8|3.3|milk|250|1 杯
tomato|番茄（生）|Tomato fanqie xihongshi|veg|18|0.9|3.9|0.2|tomato|150|1 个
spinach|菠菜（生）|Spinach bocai|veg|23|2.9|3.6|0.4|spinach|150|1 盘
cucumber|黄瓜（生）|Cucumber huanggua|veg|15|0.7|3.6|0.1|cucumber|200|1 根
carrot|胡萝卜（生）|Carrot huluobo|veg|41|0.9|9.6|0.2|carrots|100|1 根
lettuce|生菜（生）|Lettuce shengcai|veg|15|1.4|2.9|0.2|iceberg-lettuce|100|1 盘
cabbage|圆白菜（生）|Cabbage yuanbaicai juanxincai|veg|25|1.3|5.8|0.1|cabbage|150|1 盘
cauliflower|菜花（生）|Cauliflower caihua|veg|25|1.9|5|0.3|cauliflower|150|1 盘
purplecabbage|紫甘蓝（生）|Red cabbage ziganlan|veg|31|1.4|7.4|0.2|red-cabbage|100|1 盘
celery|芹菜（生）|Celery qincai|veg|16|0.7|3|0.2|celery|150|1 盘
asparagus|芦笋（生）|Asparagus lusun|veg|20|2.2|3.9|0.1|asparagus|100|6 根
zucchini|西葫芦（生）|Zucchini xihulu|veg|17|1.2|3.1|0.3|zucchini|150|1 盘
eggplant|茄子（生）|Eggplant qiezi|veg|25|1|5.9|0.2|eggplant|150|1 盘
pumpkin|南瓜（生）|Pumpkin nangua|veg|26|1|6.5|0.1|pumpkin|200|1 碗
bellpepper|彩椒（生）|Bell pepper caijiao|veg|31|1|6|0.3|red-bell-pepper|120|1 个
greenpepper|青椒（生）|Green pepper qingjiao|veg|20|0.9|4.6|0.2|green-bell-pepper|100|1 个
onion|洋葱（生）|Onion yangcong|veg|40|1.1|9.3|0.1|brown-onion|100|半个
mushroom|白蘑菇（生）|Mushroom mogu|veg|22|3.1|3.3|0.3|mushrooms|100|1 盘
shiitake|香菇（鲜）|Shiitake xianggu|veg|34|2.2|6.8|0.5|shiitake-mushrooms|100|6 朵
enoki|金针菇（鲜）|Enoki jinzhengu|veg|37|2.7|7.8|0.3|enoki-mushrooms|100|1 份
bokchoy|小白菜（生）|Bok choy xiaobaicai|veg|13|1.5|2.2|0.2|bok-choy|150|1 盘
napacabbage|大白菜（生）|Napa cabbage dabaicai|veg|16|1.2|3.2|0.2|napa-cabbage|150|1 盘
kale|羽衣甘蓝（生）|Kale yuyiganlan|veg|35|2.9|4.4|1.5|kale|100|1 盘
arugula|芝麻菜（生）|Arugula zhimacai|veg|25|2.6|3.7|0.7|arugula|80|1 碗
watercress|西洋菜（生）|Watercress xiyangcai|veg|11|2.3|1.3|0.1|watercress|100|1 盘
leek|韭葱（生）|Leek jiucong|veg|61|1.5|14.2|0.3|leeks|100|1 根
chives|韭菜（生）|Chives jiucai|veg|30|3.3|4.4|0.7|chives|100|1 盘
radish|白萝卜（生）|Daikon radish bailuobo|veg|18|0.6|4.1|0.1|daikon|150|1 盘
radishred|樱桃萝卜（生）|Radish yingtaoluobo|veg|16|0.7|3.4|0.1|radishes|100|5 个
beet|甜菜根（生）|Beet tian caigen|veg|43|1.6|9.6|0.2|beets|100|1 个
greenbean|四季豆（生，需熟食）|Green beans sijidou|veg|31|1.8|7|0.2|green-beans|150|1 盘
snowpea|荷兰豆（生）|Snow peas helandou|veg|42|2.8|7.6|0.2|snow-peas|100|1 盘
peas|豌豆（熟）|Green peas wandou|veg|84|5.4|15.6|0.2|peas|100|1 小碗
okra|秋葵（生）|Okra qiukui|veg|33|1.9|7.5|0.2|okra|100|6 根
brussels|抱子甘蓝（生）|Brussels sprouts baoziganlan|veg|43|3.4|9|0.3|brussels-sprouts|100|5 个
sweetpotato|红薯（蒸熟）|Sweet potato hongshu|grain|90|2|20.7|0.2|sweet-potato|150|1 个
potato|土豆（水煮）|Potato tudou|grain|87|1.9|20.1|0.1|potatoes|150|1 个
corn|玉米（煮熟）|Sweet corn yumi|grain|96|3.4|21|1.5|corn|150|1 根可食部
brownrice|糙米饭（熟）|Brown rice caomi|grain|123|2.7|25.6|1|brown-rice|150|1 碗
quinoa|藜麦（熟）|Quinoa limai|grain|120|4.4|21.3|1.9|quinoa|150|1 碗
pasta|意大利面（水煮）|Pasta yidali mian|grain|158|5.8|30.9|0.9|spaghetti|150|1 碗
noodle|小麦面条（水煮）|Wheat noodles miantiao|grain|138|4.5|25|2.1|egg-noodles|150|1 碗
buckwheat|荞麦面（水煮）|Soba qiaomaimian|grain|99|5.1|21.4|0.1|soba-noodles|150|1 碗
toast|白吐司面包|White toast tus i|grain|266|8.9|49.4|3.3|white-bread|35|1 片
bagel|原味贝果|Bagel beiguo|grain|250|10|49|1.5|bagel|90|1 个
croissant|牛角可颂|Croissant kesong|grain|406|8.2|45.8|21|croissant|60|1 个
millet|小米粥（原味）|Millet porridge xiaomi|grain|46|1.4|8.5|0.7|millet|300|1 碗
congee|白米粥（原味）|Rice congee baizhou|grain|46|0.8|10|0.1|white-rice|300|1 碗
strawberry|草莓|Strawberries caomei|fruit|32|0.7|7.7|0.3|strawberries|150|1 碗
apple|苹果|Apple pingguo|fruit|52|0.3|13.8|0.2|apple|180|1 个
orange|橙子|Orange chengzi|fruit|47|0.9|11.8|0.1|orange|150|1 个
kiwi|猕猴桃|Kiwi mihoutao|fruit|61|1.1|14.7|0.5|kiwi|80|1 个
grape|葡萄|Grapes putao|fruit|69|0.7|18.1|0.2|red-grapes|100|1 小串
watermelon|西瓜|Watermelon xigua|fruit|30|0.6|7.6|0.2|watermelon|250|1 片
pineapple|菠萝|Pineapple boluo|fruit|50|0.5|13.1|0.1|pineapple|150|1 碗
mango|芒果|Mango mangguo|fruit|60|0.8|15|0.4|mango|150|1 份
peach|桃子|Peach taozi|fruit|39|0.9|9.5|0.3|peach|150|1 个
pear|梨|Pear li|fruit|57|0.4|15.2|0.1|pear|180|1 个
cherry|樱桃|Cherries yingtao|fruit|63|1.1|16|0.2|cherries|100|1 碗
raspberry|覆盆子|Raspberries fupenzi|fruit|52|1.2|11.9|0.7|raspberries|100|1 小盒
blackberry|黑莓|Blackberries heimei|fruit|43|1.4|9.6|0.5|blackberries|100|1 小盒
grapefruit|西柚|Grapefruit xiyou|fruit|42|0.8|10.7|0.1|grapefruit|150|半个
lemon|柠檬|Lemon ningmeng|fruit|29|1.1|9.3|0.3|lemon|30|2 片
papaya|木瓜|Papaya mugua|fruit|43|0.5|10.8|0.3|papaya|150|1 碗
plum|李子|Plum lizi|fruit|46|0.7|11.4|0.3|plum|70|1 个
cantaloupe|哈密瓜|Cantaloupe hamigua|fruit|34|0.8|8.2|0.2|cantaloupe|200|1 碗
pomegranate|石榴|Pomegranate shiliu|fruit|83|1.7|18.7|1.2|pomegranate|100|1 碗果粒
raisin|葡萄干|Raisins putaogan|fruit|299|3.1|79.2|0.5|raisins|25|1 小把
date|椰枣|Dates yezao|fruit|282|2.5|75|0.4|dates|30|3 颗
beef|瘦牛肉（熟）|Lean beef niurou|protein|217|26.1|0|11.8|beef|100|1 份
pork|猪里脊（熟）|Pork tenderloin zh urou|protein|143|26|0|3.5|pork-tenderloin|100|1 份
shrimp|虾仁（熟）|Shrimp xiaren|protein|99|24|0.2|0.3|shrimp|100|1 份
cod|鳕鱼（熟）|Cod xueyu|protein|89|19.9|0|0.7|cod-fillets|120|1 块
tuna|金枪鱼（水浸罐头）|Tuna jinqiangyu|protein|116|25.5|0|0.8|canned-tuna|100|1 份
sardine|沙丁鱼（油浸沥干）|Sardines shadingyu|protein|208|24.6|0|11.5|sardines|100|1 份
duck|鸭胸（熟，去皮）|Duck breast yaxiong|protein|201|23.5|0|11.2|duck-breast|100|1 份
turkey|火鸡胸（熟）|Turkey breast huoji|protein|147|30.1|0|2.1|turkey-breast|100|1 份
eggwhite|鸡蛋白（熟）|Egg white danbai|protein|52|10.9|0.7|0.2|egg-white|33|1 个蛋白
friedegg|煎鸡蛋|Fried egg jianjidan|protein|196|13.6|0.8|14.8|fried-egg|50|1 个
chickenleg|鸡腿肉（熟，去皮）|Chicken thigh jitui|protein|179|24.8|0|8.2|chicken-thighs|100|1 份
scallop|扇贝（熟）|Scallop shanbei|protein|111|20.5|5.4|0.8|scallops|100|1 份
lowfatmilk|低脂牛奶|Low fat milk dizhi|dairy|42|3.4|5|1|milk|250|1 杯
skim|脱脂牛奶|Skim milk tuozhi|dairy|34|3.4|5|0.1|milk|250|1 杯
greek|希腊酸奶（脱脂原味）|Greek yogurt xila|dairy|59|10.2|3.6|0.4|greek-yogurt|150|1 杯
cheese|切达奶酪|Cheddar cheese nailao|dairy|403|24.9|1.3|33.1|cheddar-cheese|20|1 片
cottage|茅屋奶酪（低脂）|Cottage cheese|dairy|82|11.1|3.4|2.3|cottage-cheese|100|1 份
mozzarella|马苏里拉奶酪|Mozzarella|dairy|280|28|3.1|17.1|mozzarella|30|1 份
tofu|北豆腐（硬豆腐）|Firm tofu beidoufu|bean|144|17.3|2.8|8.7|tofu|100|1 块
silkentofu|嫩豆腐|Silken tofu nendoufu|bean|55|4.8|2.9|2.7|silken-tofu|150|1 份
soymilk|无糖豆浆|Soy milk doujiang|bean|33|2.9|1.7|1.8|soy-milk|250|1 杯
edamame|毛豆（煮熟去壳）|Edamame maodou|bean|121|11.9|8.9|5.2|edamame|100|1 碗
chickpea|鹰嘴豆（熟）|Chickpeas yingzuidou|bean|164|8.9|27.4|2.6|chickpeas|100|1 小碗
blackbean|黑豆（熟）|Black beans heidou|bean|132|8.9|23.7|0.5|black-beans|100|1 小碗
kidneybean|红腰豆（熟）|Kidney beans hongyaodou|bean|127|8.7|22.8|0.5|kidney-beans|100|1 小碗
lentil|扁豆（熟）|Lentils biandou|bean|116|9|20.1|0.4|lentils|100|1 小碗
sprout|绿豆芽（生，需熟食）|Bean sprouts douya|bean|30|3|5.9|0.2|bean-sprouts|150|1 盘
almond|原味巴旦木|Almonds bad anmu|nut|579|21.2|21.6|49.9|almonds|15|1 小把
walnut|核桃仁|Walnuts hetao|nut|654|15.2|13.7|65.2|walnuts|15|3 颗
cashew|腰果|Cashews yaoguo|nut|553|18.2|30.2|43.8|cashews|15|1 小把
peanut|花生仁（烘烤）|Peanuts huasheng|nut|587|24.4|21.3|49.7|peanuts|15|1 小把
pistachio|开心果仁|Pistachios kaixinguo|nut|562|20.2|27.2|45.3|pistachios|15|1 小把
chia|奇亚籽|Chia seeds qiyazi|nut|486|16.5|42.1|30.7|chia-seeds|10|1 汤匙
flax|亚麻籽|Flax seeds yamazi|nut|534|18.3|28.9|42.2|flax-seeds|10|1 汤匙
sesame|白芝麻|Sesame zhim a|nut|573|17.7|23.4|49.7|sesame-seeds|10|1 汤匙
oliveoil|橄榄油|Olive oil ganlanyou|nut|884|0|0|100|olive-oil|5|1 茶匙
peanutbutter|花生酱（无糖）|Peanut butter huashengjiang|nut|588|25.1|20|50.4|peanut-butter|15|1 汤匙
butter|黄油|Butter huangyou|nut|717|0.9|0.1|81.1|butter|5|1 小块
sunflower|葵花籽仁|Sunflower seeds guazi|nut|584|20.8|20|51.5|sunflower-seeds|15|1 小把
dumpling|猪肉蔬菜水饺（熟）|Dumplings shuijiao|dish|210|9|27|7.3|dumplings|200|约 10 个
mantou|白面馒头|Steamed bun mantou|dish|223|7|47|1.1|steamed-bun|80|1 个
bao|猪肉包子|Pork bun baozi|dish|227|8|30|8.3|steamed-bun|80|1 个
friedrice|鸡蛋炒饭|Egg fried rice chaofan|dish|174|5.5|26|5.3|fried-rice|250|1 盘
tomatoegg|番茄炒蛋|Tomato egg stir fry|dish|115|6.5|4|8.1|scrambled-eggs|200|1 盘
mapotofu|麻婆豆腐|Mapo tofu|dish|130|8|5|8.5|tofu|200|1 盘
salad|蔬菜沙拉（不含酱）|Vegetable salad shala|dish|25|1.2|4.5|0.3|salad|200|1 碗
chickensalad|鸡胸肉蔬菜沙拉（无酱）|Chicken salad|dish|80|12|4|1.8|chicken-salad|250|1 碗
sushi|三文鱼寿司|Salmon sushi shousi|dish|145|7|22|3.2|sushi|120|约 4 个
omelet|蔬菜蛋饼|Vegetable omelette danbing|dish|154|10.6|3|11|omelet|150|1 份
soup|番茄蔬菜汤|Vegetable soup tang|dish|30|1|5|0.8|vegetable-soup|250|1 碗
wonton|鲜肉馄饨（含汤）|Wonton huntun|dish|85|4.5|11|2.6|wontons|300|1 碗
hamburger|牛肉汉堡|Beef burger hanbao|dish|254|12|28|10.5|hamburger|180|1 个
pizza|芝士披萨|Cheese pizza pisa|dish|266|11|33|10|pizza|100|1 片
coffee|美式咖啡（无糖）|Black coffee kafei|drink|1|0.1|0|0|coffee|250|1 杯
latte|拿铁（全脂无糖）|Latte natie|drink|50|2.8|4.2|2.5|latte|250|1 杯
tea|绿茶（无糖）|Green tea lvcha|drink|1|0|0.2|0|green-tea|250|1 杯
orangejuice|橙汁（无额外加糖）|Orange juice chengzhi|drink|45|0.7|10.4|0.2|orange-juice|250|1 杯
oatmilk|燕麦奶（无糖）|Oat milk yanmainai|drink|43|0.8|6.7|1.5|oat-milk|250|1 杯
almondmilk|杏仁奶（无糖）|Almond milk|drink|15|0.6|0.6|1.2|almond-milk|250|1 杯
coconutwater|椰子水|Coconut water yezishui|drink|19|0.7|3.7|0.2|coconut-water|250|1 杯
chocolate|黑巧克力（70%–85%）|Dark chocolate qiaokeli|drink|598|7.8|45.9|42.6|dark-chocolate|10|1 小块
honey|蜂蜜|Honey fengmi|drink|304|0.3|82.4|0|honey|10|1 小勺
saladdressing|油醋沙拉汁|Salad dressing jiang|drink|449|0|2.5|50|salad-dressing|15|1 汤匙
wintermelon|冬瓜（生）|Winter melon donggua|veg|13|0.4|3|0.2|winter-melon|150|1 盘
bittermelon|苦瓜（生）|Bitter melon kugua|veg|17|1|3.7|0.2|bitter-melon|150|1 盘
luffa|丝瓜（生）|Luffa sigua|veg|20|1.2|4.3|0.2|luffa|150|1 盘
lotus|莲藕（生）|Lotus root lianou|veg|74|2.6|17.2|0.1|lotus-root|100|1 份
bamboo|竹笋（鲜）|Bamboo shoots zhusun|veg|27|2.6|5.2|0.3|bamboo-shoots|100|1 盘
waterSpinach|空心菜（生）|Water spinach kongxincai|veg|19|2.6|3.1|0.2|water-spinach|150|1 盘
gailan|芥蓝（生）|Chinese broccoli jielan|veg|26|1.2|4.7|0.8|chinese-broccoli|150|1 盘
mustard|芥菜（生）|Mustard greens jiecai|veg|27|2.9|4.7|0.4|mustard-greens|100|1 盘
woodEar|黑木耳（泡发）|Wood ear mushroom heimuer|veg|25|0.5|6.8|0|wood-ear-mushrooms|100|1 盘
kingOyster|杏鲍菇（鲜）|King oyster mushroom xingbaogu|veg|35|2.7|6.4|0.3|king-oyster-mushroom|100|1 根
oyster|平菇（鲜）|Oyster mushroom pinggu|veg|33|3.3|6.1|0.4|oyster-mushrooms|100|1 盘
beanSprout|黄豆芽（生，需熟食）|Soybean sprouts huangdouya|veg|81|8.5|4.5|3.5|bean-sprouts|100|1 盘
kelp|海带（鲜）|Kelp haidai|veg|43|1.7|9.6|0.6|kelp|100|1 份
seaweed|紫菜（干）|Nori seaweed zicai|veg|306|43.2|29.4|4.3|nori|3|1 小片
cherryTomato|圣女果（生）|Cherry tomato shengnvguo|veg|18|0.9|3.9|0.2|cherry-tomatoes|100|1 小碗
garlic|大蒜（生）|Garlic dasuan|veg|149|6.4|33.1|0.5|garlic|5|1 瓣
ginger|生姜（鲜）|Ginger shengjiang|veg|80|1.8|17.8|0.8|ginger|5|2 片
scallion|小葱（生）|Scallion xiaocong|veg|32|1.8|7.3|0.2|spring-onions|10|1 小把
cilantro|香菜（生）|Cilantro xiangcai|veg|23|2.1|3.7|0.5|cilantro|10|1 小把
fennel|茴香球茎（生）|Fennel huixiang|veg|31|1.2|7.3|0.2|fennel|100|1 份
yam|山药（蒸熟）|Chinese yam shanyao|grain|72|1.9|16|0.2|yam|150|1 份
taro|芋头（蒸熟）|Taro yutou|grain|142|0.5|34.6|0.1|taro-root|100|1 份
purpleSweet|紫薯（蒸熟）|Purple sweet potato zishu|grain|90|2|20.7|0.2|purple-sweet-potato|150|1 个
riceNoodle|米粉（水煮）|Rice noodles mifen|grain|109|0.9|24.9|0.2|rice-noodles|150|1 碗
dragonfruit|火龙果|Dragon fruit huolongguo|fruit|57|0.4|13.3|0.1|dragon-fruit|150|1 份
lychee|荔枝|Lychee lizhi|fruit|66|0.8|16.5|0.4|lychees|100|约 8 颗可食部
longan|桂圆（鲜）|Longan guiyuan|fruit|60|1.3|15.1|0.1|longan|100|1 份可食部
persimmon|柿子|Persimmon shizi|fruit|70|0.6|18.6|0.2|persimmon|150|1 个
passionfruit|百香果|Passion fruit baixiangguo|fruit|97|2.2|23.4|0.7|passion-fruit|40|2 个可食部
youtiao|油条|Fried dough stick youtiao|dish|388|7|45|20|youtiao|50|1 根
jianbing|杂粮煎饼（含蛋薄脆）|Chinese crepe jianbing|dish|230|8|29|9|jianbing|200|1 份
teaegg|茶叶蛋|Tea egg chayedan|protein|150|13|1.5|10|hard-boiled-egg|50|1 个
tofunao|豆腐脑（咸味卤汁）|Tofu pudding doufunao|dish|55|4|3|3|silken-tofu|250|1 碗
zongzi|原味糯米粽|Rice dumpling zongzi|dish|210|4.5|46|1|zongzi|100|1 个
sesameBun|芝麻烧饼|Sesame flatbread shaobing|dish|300|8|50|8|sesame-bread|80|1 个
chawanmushi|鸡蛋羹（原味）|Steamed egg custard jidangeng|dish|72|6.2|1|4.8|egg-custard|150|1 碗
steamedCorn|玉米面窝头|Corn steamed bun wotou|dish|220|6|46|1.3|cornbread|70|1 个
`;
const fullEnglish = new Set(['cottage','mozzarella','chickensalad','tomatoegg','mapotofu']);
const BASE_FOODS = table.trim().split('\n').filter(Boolean).map(line => {
 const [id,name,en,category,kcal,p,c,f,img,portion,unit] = line.split('|');
 const displayEn = id==='pork'?'Pork tenderloin':id==='toast'?'White toast':id==='almond'?'Almonds':id==='sesame'?'Sesame seeds':fullEnglish.has(id)?en:en.split(' ').slice(0,-1).join(' ');
 return {id,name,en:displayEn,keywords:en,category,kcal:+kcal,p:+p,c:+c,f:+f,img:`assets/foods/${img}.jpg`,imageKey:img,portion:+portion,unit};
});
export const FOODS = [...BASE_FOODS,...EXTRA_FOODS];
export const CATEGORY_IMAGES = { grain:'rolled-oats',protein:'hard-boiled-egg',veg:'broccoli',fruit:'blueberries',dairy:'plain-yogurt',bean:'tofu',nut:'almonds',dish:'salad',drink:'coffee',snack:'sesame-bread',hunan:'tomato',cuisine:'scrambled-eggs',chain:'hamburger' };
