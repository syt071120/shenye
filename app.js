/* =========================================================
   深页 · 阅读手帐
   一个不依赖后端的、本地优先的阅读记录应用
   ========================================================= */
'use strict';

// ---------- 常量 ----------

const STORAGE_KEY = 'shenye.reader.state.v1';
const LEGACY_STORAGE_KEY = 'shiye.reader.state.v1';
const APP_VERSION = '3.0.0';
const FONT_SIZE_MIN = 14;
const FONT_SIZE_MAX = 20;
const FONT_SIZE_DEFAULT = 16;
const FONT_SIZE_STEP = 0.5;
const FONT_SIZE_PRESETS = [
  { key: 'sm', label: '小', px: 15 },
  { key: 'md', label: '中', px: 16 },
  { key: 'lg', label: '大', px: 18.5 }
];
const SENTENCE_GROUP_ID = 'grp-sentence-library';
const SYNC_PREFIX = 'shenye3-';
const SENTENCE_GROUP_NAME = '句子库';
const DEFAULT_HOME_SENTENCE = '把读过的句子，留给明天的自己。';
const SENTENCE_IDEAS = [
  '把读过的句子，留给明天的自己。',
  '书页之间，藏着一个人安静下来的方式。',
  '阅读不是逃离生活，而是带着更多问题回到生活。',
  '慢一点读，字里行间会长出回声。',
  '真正的阅读，是在别人的故事里认出自己。',
  '有些句子不必记住，它会在需要的时候回来。',
  '一本书读完，世界并没有变小，反而多开了一扇门。',
  '在字里行间，慢慢成为一个更宽阔的人。'
];
const PAGE_META = {
  shelf:   { label: '书架', icon: 'shelf' },
  record:  { label: '记录', icon: 'pen' },
  notes:   { label: '笔记', icon: 'note' },
  stats:   { label: '统计', icon: 'chart' },
  explore: { label: '拓展', icon: 'compass' },
  profile: { label: '我的', icon: 'user' }
};
const STATUS_META = {
  reading: { label: '在读', className: 'pill' },
  wish:    { label: '想读', className: 'pill pill-wish' },
  done:    { label: '已读', className: 'pill pill-done' }
};
const STAT_MODULES = [
  { id: 'reading-heatmap', label: '阅读时间热力图', desc: '每一次翻开书，都会留下微光' },
  { id: 'excerpt-heatmap', label: '书摘数量热力图', desc: '看见自己摘录的节奏' },
  { id: 'reading-stats', label: '读书统计', desc: '按日、周、月、年查看书籍与书摘' },
  { id: 'genre-stats', label: '书籍类型统计', desc: '你的阅读，偏向哪些方向' },
  { id: 'time-stats', label: '阅读时间段统计', desc: '一天之中，你最爱在何时翻开书' },
  { id: 'thought-stats', label: '心得统计', desc: '那些被认真想过的时刻' }
];
const GENRE_COLORS = ['#2f6fed', '#73a8f2', '#a9c8f4', '#2d8f84', '#d6b37b', '#8a7ac8', '#d68b8b', '#8ba2bd'];
const MAX_IMAGE_BYTES = 4.7 * 1024 * 1024;
const STAT_MODULE_DEFAULTS = {
  'reading-heatmap': { width: 'full', rangeDays: 365 },
  'excerpt-heatmap': { width: 'full', rangeDays: 365 },
  'reading-stats': { width: 'full', defaultRange: 'month' },
  'genre-stats': { width: 'half', genreMetric: 'books' },
  'time-stats': { width: 'half', timeMetric: 'minutes' },
  'thought-stats': { width: 'full', showRanking: true }
};
const SYSTEM_COVERS = [
  { id: 'deep-sea', label: '深海', src: 'assets/covers/cover-01.jpg' },
  { id: 'paper-arch', label: '纸间', src: 'assets/covers/cover-02.jpg' },
  { id: 'star-map', label: '星图', src: 'assets/covers/cover-03.jpg' },
  { id: 'tide', label: '潮汐', src: 'assets/covers/cover-04.jpg' },
  { id: 'mountains', label: '远山', src: 'assets/covers/cover-05.jpg' },
  { id: 'folded-page', label: '折页', src: 'assets/covers/cover-06.jpg' }
];

const RECOMMENDATION_POOL = [
  { title: '活着', author: '余华', genre: '文学', description: '一个人和他命运之间的相互讲述。苦难没有被浪漫化，活着本身成了最朴素的答案。', quote: '人是为了活着本身而活着，而不是为了活着之外的任何事物而活着。' },
  { title: '我与地坛', author: '史铁生', genre: '文学', description: '在废园里与命运对坐，把伤残、母亲和时间写成一条缓慢的河。适合在安静的时候重读。', quote: '死是一件不必急于求成的事，死是一个必然会降临的节日。' },
  { title: '霍乱时期的爱情', author: '加西亚·马尔克斯', genre: '文学', description: '一场跨越半个世纪的等待。爱情被写成执念、习惯、衰老与重新出发的总和。', quote: '一个人可以为另一个人等待五十三年七个月零十一天。' },
  { title: '月亮与六便士', author: '毛姆', genre: '文学', description: '一个体面中年人突然抛下一切去画画。理想并不高尚，它更像一种无法拒绝的召唤。', quote: '满地都是六便士，他却抬头看见了月亮。' },
  { title: '局外人', author: '阿尔贝·加缪', genre: '文学', description: '一个人因为没有在母亲葬礼上哭而被审判。冷漠背后，是人与世界之间巨大的错位。', quote: '今天，妈妈死了。也许是昨天，我不知道。' },
  { title: '额尔古纳河右岸', author: '迟子建', genre: '文学', description: '一位鄂温克族老人讲述民族与森林的百年迁徙。自然、死亡与记忆在文字里缓慢发光。', quote: '我是雨和雪的老熟人了，我有九十岁了。' },
  { title: '小径分岔的花园', author: '豪尔赫·路易斯·博尔赫斯', genre: '文学', description: '一座花园、一部小说和无限分岔的时间。薄薄一本，却足以改变你看待选择的方式。', quote: '时间永远分岔，通向无数的未来。' },

  { title: '万历十五年', author: '黄仁宇', genre: '历史', description: '从看似平淡的一年切入，看见明代制度如何一点点失去弹性。历史不是结论，而是结构。', quote: '万历十五年，表面上四海升平，实际上已经走到了尽头。' },
  { title: '枪炮、病菌与钢铁', author: '贾雷德·戴蒙德', genre: '历史', description: '为什么是某些文明扩张到全世界？答案藏在地理、作物、病菌与大陆轴线的差异里。', quote: '历史之所以不同，是因为环境不同，而不是因为人种不同。' },
  { title: '显微镜下的大明', author: '马伯庸', genre: '历史', description: '从基层档案里打捞普通人的税粮、诉讼与生计。宏大历史在细节里露出真实的纹理。', quote: '历史不只是帝王将相，也是无数普通人的账本。' },
  { title: '人类群星闪耀时', author: '斯蒂芬·茨威格', genre: '历史', description: '十四个决定历史的瞬间。个人在时代拐点上的犹豫、勇气与偶然，被写得像小说一样紧。', quote: '一个人生命中的最大幸运，莫过于在他年富力强时发现了自己的使命。' },
  { title: '翦商', author: '李硕', genre: '历史', description: '从考古与甲骨文重新理解商周之变。它让“中国文明从哪里来”这个问题重新变得具体。', quote: '商周之变，是中国文明的一次深层转折。' },

  { title: '乡土中国', author: '费孝通', genre: '经济与社科', description: '用“差序格局”“礼治秩序”等概念，解释中国人情社会的底层结构。篇幅短，后劲长。', quote: '从基层上看去，中国社会是乡土性的。' },
  { title: '可能性的艺术', author: '刘瑜', genre: '经济与社科', description: '用比较政治的视角看制度、国家能力与公共选择。不急着站队，先学会看见条件。', quote: '政治是可能性的艺术。' },
  { title: '叫魂', author: '孔飞力', genre: '经济与社科', description: '一场“妖术恐慌”如何席卷盛世。权力、谣言与普通人的恐惧，在档案里彼此缠绕。', quote: '一个关于盛世妖术的故事，也是一次对权力与恐惧的凝视。' },
  { title: '扫地出门', author: '马修·德斯蒙德', genre: '经济与社科', description: '八个家庭在房租、驱逐与贫困之间挣扎。它把结构性问题还原成一个个具体的日子。', quote: '贫穷不是一个人的失败，而是一整套结构的合谋。' },
  { title: '创新者的窘境', author: '克莱顿·克里斯坦森', genre: '经济与社科', description: '为什么好公司也会错过颠覆式创新？答案不在懒惰，而在它们太擅长服务现有客户。', quote: '真正危险的不是失败，而是把正确的事做错。' },

  { title: '三体', author: '刘慈欣', genre: '科幻', description: '一次向宇宙发出的信号，改变了人类的命运。宏大的尺度里，仍然是最基本的人性选择。', quote: '弱小和无知不是生存的障碍，傲慢才是。' },
  { title: '你一生的故事', author: '特德·姜', genre: '科幻', description: '如果语言能改变时间感，你会怎样面对已知的离别？温柔、克制，又足够锋利。', quote: '从一开始我就知道结局，我选定了自己要走的路。' },
  { title: '沙丘', author: '弗兰克·赫伯特', genre: '科幻', description: '沙漠、香料、宗教与帝国。它写的不只是未来，也是权力如何制造神话。', quote: '恐惧是思维杀手。' },
  { title: '银河系漫游指南', author: '道格拉斯·亚当斯', genre: '科幻', description: '地球被拆迁、宇宙没有答案，但你仍然可以带上毛巾。荒诞是它最认真的部分。', quote: '不要恐慌。' },
  { title: '克拉拉与太阳', author: '石黑一雄', genre: '科幻', description: '一个人工智能孩子观察人类的爱与自私。温柔的第一人称，让“何以为人”变得难答。', quote: '太阳总有办法照到我们，不管我们在哪里。' },

  { title: '蛤蟆先生去看心理医生', author: '罗伯特·戴博德', genre: '心理学', description: '用童话式的咨询过程，讲清情绪、依赖与自我负责。轻，但不浅。', quote: '没有人能让你不快乐，是你自己选择了不快乐。' },
  { title: '心流', author: '米哈里·契克森米哈赖', genre: '心理学', description: '为什么投入一件事会让人忘记时间？心流不是效率工具，而是一种生活品质。', quote: '幸福不是可以直接追求的状态，而是全神贯注投入生活的副产品。' },
  { title: '思考，快与慢', author: '丹尼尔·卡尼曼', genre: '心理学', description: '两套思维系统如何制造偏见、错觉和自信。读完会更谨慎，也会更宽容。', quote: '我们对自己的无知视而不见。' },
  { title: '也许你该找个人聊聊', author: '洛莉·戈特利布', genre: '心理学', description: '一个心理咨询师自己也去咨询。那些说不出口的脆弱，在双向的注视里慢慢松开。', quote: '我们都是在自己的故事里，寻找一个可以安放自己的地方。' },

  { title: '佩德罗·巴拉莫', author: '胡安·鲁尔福', genre: '魔幻现实主义', description: '一个活人走进全是亡魂的村庄。时间、声音与记忆被打碎，又被重新拼成一座小镇。', quote: '我来找我的父亲。' },
  { title: '族长的秋天', author: '加西亚·马尔克斯', genre: '魔幻现实主义', description: '一位独裁者在权力的秋天里孤独地腐烂。长句如潮水，把权力写成一场漫长的幻觉。', quote: '族长在权力中孤独地老去。' },
  { title: '南方高速', author: '胡里奥·科塔萨尔', genre: '魔幻现实主义', description: '一场堵车让时间进入另一种秩序。日常稍微偏转，世界就露出陌生的一面。', quote: '在一条堵死的路上，时间开始另一种流动。' },

  { title: '悉达多', author: '赫尔曼·黑塞', genre: '哲学', description: '一个人用一生去学习“如何活”。知识可以被传授，智慧只能自己走过。', quote: '知识可以传授，但智慧不能。' },
  { title: '沉思录', author: '马可·奥勒留', genre: '哲学', description: '一位罗马皇帝写给自己的札记。控制能控制的，接受不能控制的，然后把今天过好。', quote: '你有控制自己心灵的力量，而不是外部事件。' },
  { title: '苏菲的世界', author: '乔斯坦·贾德', genre: '哲学', description: '一封神秘来信，把哲学史变成一场侦探故事。适合重新找回“世界为什么是这样”的好奇。', quote: '你是谁？世界从哪里来？' },
  { title: '禅与摩托车维修艺术', author: '罗伯特·波西格', genre: '哲学', description: '一次公路旅行，一场关于“良质”的追问。技术、艺术与生活，可以在同一双手里相通。', quote: '佛陀坐在山顶，也在摩托车的齿轮里。' },
  { title: '瓦尔登湖', author: '亨利·戴维·梭罗', genre: '哲学', description: '在湖边独居两年，重新计算生活到底需要多少。它不是逃离，而是一次清醒的减法。', quote: '我步入丛林，因为我希望生活得有意义。' },

  { title: '万物简史', author: '比尔·布莱森', genre: '科普', description: '从大爆炸到生命出现，把科学史讲成一场好玩的旅行。适合重新点燃对世界的好奇。', quote: '宇宙没有义务让你理解。' },
  { title: '时间简史', author: '史蒂芬·霍金', genre: '科普', description: '时间有没有起点？宇宙为什么存在？用尽量少的公式，把最大的问题摊开。', quote: '宇宙的未来，藏在它最初的瞬间里。' },

  { title: '苏东坡传', author: '林语堂', genre: '传记', description: '一个被一再贬谪的人，仍然把日子过成诗、酒和朋友。传记也可以是一种生活示范。', quote: '一蓑烟雨任平生。' },
  { title: '史蒂夫·乔布斯传', author: '沃尔特·艾萨克森', genre: '传记', description: '一个偏执、迷人又难以相处的人，如何把审美和意志注入产品。不是榜样，是样本。', quote: '求知若饥，虚心若愚。' },
  { title: '成为', author: '米歇尔·奥巴马', genre: '传记', description: '从芝加哥南城到白宫，一个女性如何在自己的节奏里成为自己。', quote: '成为，不是一个终点，而是一段持续的过程。' },

  { title: '乌合之众', author: '古斯塔夫·勒庞', genre: '社会学', description: '人在群体中如何失去判断、获得情绪。读它不是为了鄙视人群，而是为了保持距离。', quote: '群体中的个人，智商会下降。' },
  { title: '娱乐至死', author: '尼尔·波兹曼', genre: '社会学', description: '当一切都被娱乐化，公共讨论会发生什么？在短视频时代重读，格外锋利。', quote: '我们终将毁于我们所热爱的东西。' },
  { title: '社会学的想象力', author: 'C.赖特·米尔斯', genre: '社会学', description: '把个人的烦恼放回公共结构中看。它不是让你更愤世，而是让你更清楚地理解处境。', quote: '把个人困扰放进公共议题里，才能看见结构。' }
];

const RECOMMENDATION_EXTRA = [
  { title: '围城', author: '钱钟书', genre: '文学', description: '一座婚姻的城，也是一群知识分子进退失据的群像。机锋背后，是对人生的温柔刻薄。', quote: '婚姻是一座围城，城外的人想进去，城里的人想出来。' },
  { title: '平凡的世界', author: '路遥', genre: '文学', description: '在黄土高原上，一群普通人用劳动、爱情和尊严抵抗命运。它的力量来自不回避生活。', quote: '生活不能等待别人来安排，要自己去争取和奋斗。' },
  { title: '边城', author: '沈从文', genre: '文学', description: '茶峒的渡口、翠翠和一条河。故事很轻，等待很重，读完会留下很久的水声。', quote: '这个人也许永远不回来了，也许明天回来。' },

  { title: '中国历代政治得失', author: '钱穆', genre: '历史', description: '用几场讲演梳理汉唐宋明清的制度得失。读制度，也是在读人如何在约束中做事。', quote: '制度必须与人事相配合，才能看出历史的真相。' },
  { title: '史记', author: '司马迁', genre: '历史', description: '从帝王将相到游侠刺客，一部由人物构成的历史。文字有重量，也有体温。', quote: '究天人之际，通古今之变，成一家之言。' },
  { title: '罗马人的故事', author: '盐野七生', genre: '历史', description: '从一个城邦到横跨地中海的帝国。它关心的不只是胜负，还有制度、道路和人的选择。', quote: '罗马不是一天建成的。' },
  { title: '丝绸之路', author: '彼得·弗兰科潘', genre: '历史', description: '把世界史的中心从欧洲挪到中亚与丝路。贸易、宗教和战争，在一条路上彼此穿过。', quote: '世界的历史，是一部在丝路上彼此相遇的历史。' },
  { title: '大分流', author: '彭慕兰', genre: '历史', description: '为什么工业革命发生在欧洲而不是中国？答案不是优劣，而是一连串偶然与条件的汇合。', quote: '欧洲的崛起并非必然，而是多重偶然的汇合。' },

  { title: '贫穷的本质', author: '阿比吉特·班纳吉 / 埃斯特·迪弗洛', genre: '经济与社科', description: '用田野实验理解穷人每天的选择。贫穷不是一句道德判断，而是一组具体的约束。', quote: '贫穷不是懒惰，而是环境与信息的结果。' },
  { title: '大转型', author: '卡尔·波兰尼', genre: '经济与社科', description: '市场不是自然长出来的，它由社会制造，也会激起社会的自我保护。理解今天的经济，值得回到这里。', quote: '市场不是自然生成的，它需要社会保护性的反向运动。' },
  { title: '规训与惩罚', author: '米歇尔·福柯', genre: '经济与社科', description: '从监狱、学校到工厂，权力如何通过细密的规训塑造现代人。读起来不安，但很难忘记。', quote: '权力通过细密的规训，塑造了现代人的身体。' },
  { title: '债务危机', author: '瑞·达利欧', genre: '经济与社科', description: '把债务周期拆成可以理解的机器。它不保证预测未来，但能让你少一点措手不及。', quote: '痛苦加反思，等于进步。' },
  { title: '好的经济学', author: '阿比吉特·班纳吉 / 埃斯特·迪弗洛', genre: '经济与社科', description: '用证据回答移民、贸易和不平等。好的经济学不急着给口号，而是先承认人的复杂。', quote: '好的经济学，先承认人的复杂。' },

  { title: '海伯利安', author: '丹·西蒙斯', genre: '科幻', description: '七位朝圣者走向时间之墓，各自讲一个故事。太空歌剧的外壳里，是关于爱与死亡的史诗。', quote: '在时间的尽头，仍有一个人在等待。' },
  { title: '基地', author: '艾萨克·阿西莫夫', genre: '科幻', description: '用心理史学预测帝国的衰亡，再用一群人的选择缩短黑暗。宏大的尺度，清晰的逻辑。', quote: '暴力是无能者的最后一招。' },
  { title: '神经漫游者', author: '威廉·吉布森', genre: '科幻', description: '赛博空间的发明现场。网络、身体与资本纠缠在一起，未来感至今没有过时。', quote: '未来已经到来，只是分布不均。' },
  { title: '球状闪电', author: '刘慈欣', genre: '科幻', description: '一个被球状闪电改变的人生。它从微观的执念出发，最后抵达宏大的自然与命运。', quote: '在宏大的自然面前，人的执念显得既渺小又明亮。' },
  { title: '火星救援', author: '安迪·威尔', genre: '科幻', description: '一个被留在火星的宇航员，用植物学、化学和幽默活下来。硬核，但不失轻盈。', quote: '我要用科学活下去。' },

  { title: '自卑与超越', author: '阿尔弗雷德·阿德勒', genre: '心理学', description: '自卑不是缺陷，而是成长的起点。关键不在摆脱它，而在把它变成与他人的连接。', quote: '生活的意义在于对他人发生兴趣以及互助合作。' },
  { title: '非暴力沟通', author: '马歇尔·卢森堡', genre: '心理学', description: '把指责翻译成需要，把对抗翻译成请求。它不是话术，而是一种更诚实的倾听。', quote: '当我们的语言褪去指责，爱才会显现。' },
  { title: '亲密关系', author: '罗兰·米勒', genre: '心理学', description: '用研究拆解吸引、依恋、冲突与修复。它让亲密关系从玄学变成可以学习的能力。', quote: '亲密不是没有冲突，而是冲突之后仍愿意靠近。' },
  { title: '影响力', author: '罗伯特·西奥迪尼', genre: '心理学', description: '互惠、承诺、社会认同与稀缺。理解这些开关，不是为了操控别人，而是为了不被轻易带走。', quote: '我们更容易答应那些我们觉得亏欠的人。' },
  { title: '拖延心理学', author: '简·博克 / 莱诺拉·袁', genre: '心理学', description: '拖延不是懒，而是对失败、成功和控制感的复杂恐惧。先理解，再行动。', quote: '拖延不是懒，而是对失败的恐惧。' },
  { title: '正念的奇迹', author: '一行禅师', genre: '心理学', description: '在一呼一吸之间回到当下。薄薄一本，适合在焦虑的时候反复翻开。', quote: '呼吸是连接生命与意识的桥梁。' },

  { title: '迷宫中的将军', author: '加西亚·马尔克斯', genre: '魔幻现实主义', description: '一位将军沿着河流最后一次航行。权力、病痛与记忆，在热带的光线里一起腐烂。', quote: '将军在权力的迷宫里，寻找一个可以停下来的房间。' },
  { title: '爱情和其他魔鬼', author: '加西亚·马尔克斯', genre: '魔幻现实主义', description: '一个被当作魔鬼附身的女孩，和一场无法被祝福的爱情。宗教、欲望与疯狂彼此缠绕。', quote: '爱情是一种病，也是一种救赎。' },
  { title: '绿房子', author: '马里奥·巴尔加斯·略萨', genre: '魔幻现实主义', description: '一座绿房子串起小镇的欲望与秘密。多线叙事像一张越拉越紧的网。', quote: '绿房子是一座欲望的迷宫，也是一座小镇的良心。' },
  { title: '城市与狗', author: '马里奥·巴尔加斯·略萨', genre: '魔幻现实主义', description: '军校的铁律、少年之间的暴力与背叛。青春并不浪漫，它更像一场生存训练。', quote: '军校的铁律之下，每个人都在学习如何活下去。' },
  { title: '总统先生', author: '米格尔·安赫尔·阿斯图里亚斯', genre: '魔幻现实主义', description: '一个没有名字的独裁者，和一座被恐惧统治的城市。拉美魔幻现实主义的先声。', quote: '权力的孤独，比权力本身更漫长。' },
  { title: '利图马在安第斯山', author: '马里奥·巴尔加斯·略萨', genre: '魔幻现实主义', description: '一桩失踪案，把军警、山神与印第安人的世界撞在一起。现实比神话更离奇。', quote: '山神、恐惧与暴力，在安第斯山的夜里一起醒来。' },
  { title: '卑微的英雄', author: '马里奥·巴尔加斯·略萨', genre: '魔幻现实主义', description: '两个普通商人的生活，被一场意外推入荒诞。平凡人的尊严，藏在最难堪的选择里。', quote: '平凡人的尊严，常常藏在最不起眼的选择里。' },

  { title: '理想国', author: '柏拉图', genre: '哲学', description: '什么是正义？谁适合统治？一场关于城邦与灵魂的对话，至今仍在追问。', quote: '正义不是强者的利益，而是灵魂的秩序。' },
  { title: '查拉图斯特拉如是说', author: '弗里德里希·尼采', genre: '哲学', description: '一部诗性的哲学书。上帝死了之后，人如何成为自己，是它最尖锐的问题。', quote: '一个人必须心中仍有混沌，才能诞生一颗跳舞的星。' },
  { title: '哲学的慰藉', author: '阿兰·德波顿', genre: '哲学', description: '用六位哲学家回应失意、焦虑和不被理解。哲学不必高冷，它可以是一种日常的安慰。', quote: '哲学不是答案，而是一种安放困惑的方式。' },
  { title: '大问题', author: '罗伯特·所罗门', genre: '哲学', description: '从“生命的意义”到“上帝存在吗”，把哲学还原成每个人都绕不开的问题。', quote: '哲学始于一个简单的问题：为什么会有而不是无？' },
  { title: '西方哲学史', author: '伯特兰·罗素', genre: '哲学', description: '把哲学放回政治、科学与个人的处境里。它有偏见，但绝不无聊。', quote: '哲学史是一连串对常识的重新提问。' },

  { title: '自私的基因', author: '理查德·道金斯', genre: '科普', description: '从基因的视角重新看生命与利他。它不冷酷，只是换了一个尺度。', quote: '我们只是基因的生存机器。' },
  { title: '宇宙的琴弦', author: '布赖恩·格林', genre: '科普', description: '把弦论讲成一场关于宇宙结构的探险。难懂的地方，作者都尽量留了台阶。', quote: '宇宙的深处，可能是一首振动的弦。' },
  { title: '癌症传', author: '悉达多·穆克吉', genre: '科普', description: '一部关于癌症的传记，也是一部医学与人类恐惧的历史。厚重，但值得。', quote: '癌症不是外来者，而是我们自身细胞的一次叛变。' },
  { title: '万物解释者', author: '兰道尔·门罗', genre: '科普', description: '只用最常见的词，解释复杂的世界。适合所有被术语挡在门外的好奇心。', quote: '用最简单的词，解释最复杂的世界。' },
  { title: '七堂极简物理课', author: '卡洛·罗韦利', genre: '科普', description: '用七堂课讲相对论、量子与时间。短小、优美，像一封写给物理的情书。', quote: '时间不是一条均匀的河，它在引力里弯曲。' },
  { title: '基因传', author: '悉达多·穆克吉', genre: '科普', description: '从孟德尔的豌豆到基因编辑，一部基因科学的社会史。', quote: '基因不是命运，但它写下了起点。' },
  { title: '复杂', author: '梅拉妮·米歇尔', genre: '科普', description: '蚁群、城市、互联网和生命，如何从简单规则里长出复杂秩序。', quote: '复杂系统里，整体大于部分之和。' },
  { title: '生命是什么', author: '埃尔温·薛定谔', genre: '科普', description: '一位物理学家追问生命的本质。薄薄一本，却影响了整个分子生物学。', quote: '生命以负熵为食。' },

  { title: '邓小平时代', author: '傅高义', genre: '传记', description: '把一个人放回他的时代，也把一个时代放回一个人的选择里。理解现代中国的一把钥匙。', quote: '改革不是一句口号，而是一次次在约束中打开缝隙。' },
  { title: '曾国藩', author: '唐浩明', genre: '传记', description: '一个资质平常的人，如何靠笨功夫、自省和耐心做成难事。', quote: '结硬寨，打呆仗。' },
  { title: '富兰克林自传', author: '本杰明·富兰克林', genre: '传记', description: '一个印刷学徒如何成为科学家、政治家和作家。自律、好奇与实用主义的一生。', quote: '时间就是金钱。' },
  { title: '爱因斯坦传', author: '沃尔特·艾萨克森', genre: '传记', description: '天才、时代与个人生活的复杂交织。它让相对论背后的人重新变得具体。', quote: '想象力比知识更重要。' },
  { title: '梵高传', author: '欧文·斯通', genre: '传记', description: '一个把生命烧进画布的人。读完后，再看那些向日葵，会多一层疼。', quote: '每个人心里都有一团火，路过的人只看到烟。' },
  { title: '奥本海默传', author: '凯·伯德 / 马丁·舍温', genre: '传记', description: '原子弹之父的荣耀与审判。科学、权力和良心，在一个人的一生里彼此撕扯。', quote: '我成了死神，世界的毁灭者。' },
  { title: '香奈儿', author: '保罗·莫朗', genre: '传记', description: '一个从孤儿院走出的女人，如何用剪裁和意志改写时尚。', quote: '时尚易逝，风格永存。' },

  { title: '区分', author: '皮埃尔·布迪厄', genre: '社会学', description: '品味不是天生的，它标记着阶层与资本。理解这一点，才能看见日常选择背后的结构。', quote: '品味不是天生的，它是社会位置的标记。' },
  { title: '新教伦理与资本主义精神', author: '马克斯·韦伯', genre: '社会学', description: '资本主义为什么不只是赚钱，而是一套生活方式？韦伯把答案追到宗教与伦理。', quote: '资本主义精神有其宗教起源。' },
  { title: '孤独的人群', author: '大卫·理斯曼', genre: '社会学', description: '现代人如何从“传统导向”变成“他人导向”。它解释了为什么我们如此在意别人的目光。', quote: '现代人渴望被看见，却害怕被真正了解。' },
  { title: '工作、消费主义和新穷人', author: '齐格蒙特·鲍曼', genre: '社会学', description: '当消费成为身份，穷人如何被重新定义？一本理解当代焦虑的锋利小书。', quote: '消费社会把穷人变成了有缺陷的消费者。' },
  { title: '社会契约论', author: '让-雅克·卢梭', genre: '社会学', description: '自由与秩序如何共存？现代政治思想的一块基石，也是不断被重新解释的经典。', quote: '人生而自由，却无往不在枷锁之中。' },
  { title: '江村经济', author: '费孝通', genre: '社会学', description: '一座江南村庄的土地、家庭与生计。中国社会学最朴素的田野起点。', quote: '从一座村庄，看见中国社会的底层结构。' },
  { title: '金翼', author: '林耀华', genre: '社会学', description: '两个家族的兴衰，织出一部地方社会史。它像小说，却是严肃的人类学。', quote: '一个家族的兴衰，就是一部地方社会史。' }
];

RECOMMENDATION_POOL.push(...RECOMMENDATION_EXTRA);

const RECOMMENDATION_COMPLEMENT = {
  '文学': ['历史', '哲学', '心理学'],
  '历史': ['文学', '经济与社科', '传记'],
  '经济与社科': ['文学', '心理学', '历史'],
  '科幻': ['哲学', '科普', '社会学'],
  '心理学': ['文学', '哲学', '传记'],
  '魔幻现实主义': ['历史', '文学', '哲学'],
  '哲学': ['科普', '文学', '历史'],
  '科普': ['哲学', '历史', '社会学'],
  '传记': ['历史', '文学', '心理学'],
  '社会学': ['文学', '心理学', '历史'],
  '未分类': ['文学', '历史', '科普']
};

const OCR_DEMO_TEXT = '我们读过的每一页，都会在某个时刻重新亮起来。';
const AI_OCR_ENDPOINT = ''; // 接入 AI OCR 时填入后端地址，保持返回结构不变
const AI_OCR_ADAPTER = {
  endpoint: AI_OCR_ENDPOINT,
  async recognize({ imageDataUrl, fileName = '' }) {
    if (!this.endpoint) throw new Error('AI OCR 接口尚未配置');
    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: imageDataUrl, fileName })
    });
    if (!response.ok) throw new Error(`AI OCR 请求失败：${response.status}`);
    const result = await response.json();
    return {
      text: String(result.text || '').trim(),
      confidence: Number(result.confidence) || 0,
      engine: result.engine || 'ai',
      needsReview: true
    };
  }
};
const OCR_ADAPTER = {
  engine: 'demo',
  async recognize(input = {}) {
    if (AI_OCR_ENDPOINT) return AI_OCR_ADAPTER.recognize(input);
    await new Promise((resolve) => setTimeout(resolve, 850));
    return {
      text: OCR_DEMO_TEXT,
      confidence: 0.86,
      engine: 'demo',
      needsReview: true
    };
  }
};

const mainEl = document.getElementById('appMain');
const navEl = document.getElementById('bottomNav');
const modalLayer = document.getElementById('modalLayer');
const modalTitle = document.getElementById('modalTitle');
const modalSubtitle = document.getElementById('modalSubtitle');
const modalEyebrow = document.getElementById('modalEyebrow');
const modalBody = document.getElementById('modalBody');
const modalFooter = document.getElementById('modalFooter');
const toastHost = document.getElementById('toastHost');
const inlineImagePicker = document.getElementById('inlineImagePicker');
const backupPicker = document.getElementById('backupPicker');
const ocrPicker = document.getElementById('ocrPicker');

let state = null;
const ui = {
  page: 'shelf',
  shelfTab: 'reading',
  recordContext: null,
  editingNoteId: null,
  notesQuery: '',
  notesDate: '',
  notesGroup: 'all',
  batchMode: false,
  batchSelected: new Set(),
  statsRange: 'month',
  statsRangeInitialized: false,
  statsBucketKey: null,
  exploreQuery: '',
  exploreResults: null,
  exploreLoading: false,
  exploreSearched: false,
  recommendOffsets: { same: 0, complementary: 0 },
  recommendSeen: { same: [], complementary: [] },
  sourcePickerTab: 'reading',
  recordDirty: false,
  activeEditorField: null,
  lastModalFocus: null,
  pendingInlineImageField: null,
  ocrTargetField: 'excerpt',
  savedSelections: {}
};
let modalDismissHandler = null;
let syncPeer = null;
let syncConn = null;
let syncLoadPromise = null;
let persistTimer = null;
let draftTimer = null;
let dailyMottoTimer = null;
let quotaWarned = false;

// ---------- 图标 ----------

const ICONS = {
  brand: '<path d="M12 6.3C9.6 5.2 6.7 5 4 6.1v11.7c2.7-1.1 5.6-.9 8 .2 2.4-1.1 5.3-1.3 8-.2V6.1c-2.7-1.1-5.6-.9-8 .2Z"/><path d="M12 6.3v11.7"/>',
  shelf: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H8v16H5.5A1.5 1.5 0 0 1 4 18.5v-13Z"/><path d="M8 4h4v16H8z"/><path d="m13.8 5.1 2.7-.7a1.2 1.2 0 0 1 1.5.8l3 12.2a1.2 1.2 0 0 1-.8 1.5l-3 .7a1.2 1.2 0 0 1-1.5-.8L12.8 6.6a1.2 1.2 0 0 1 1-1.5Z"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/><path d="m14 6 3 3"/>',
  note: '<path d="M5 3.5h10.5L19 7v13.5H5z"/><path d="M15 3.5V7h3.5"/><path d="M8.5 11h6.5M8.5 14.5h6.5M8.5 18h4"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  compass: '<circle cx="12" cy="12" r="8.7"/><path d="m15.8 8.2-2 5.6-5.6 2 2-5.6 5.6-2Z"/>',
  user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.8 20.5c.7-3.6 3.5-5.7 7.2-5.7s6.5 2.1 7.2 5.7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  upload: '<path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5"/><path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15"/>',
  download: '<path d="M12 4v12m0 0 4.5-4.5M12 16l-4.5-4.5"/><path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.6"/><path d="m16 16 4.5 4.5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 9.5h17"/>',
  clock: '<circle cx="12" cy="12" r="8.7"/><path d="M12 7.5V12l3 2"/>',
  tag: '<path d="m20.4 13.2-7.2 7.2a2 2 0 0 1-2.8 0L3.6 13.6V3.6h10l6.8 6.8a2 2 0 0 1 0 2.8Z"/><circle cx="8" cy="8" r="1.4"/>',
  page: '<path d="M6 2.8h8l4 4V21H6z"/><path d="M14 2.8V7h4"/><path d="M9 11h6M9 14.5h6M9 18h3.5"/>',
  hash: '<path d="M10 3 8 21M17 3l-2 18M4 8.5h16M3 15.5h16"/>',
  more: '<circle cx="5" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  arrowRight: '<path d="M4 12h16m0 0-6-6m6 6-6 6"/>',
  arrowLeft: '<path d="M20 12H4m0 0 6-6m-6 6 6 6"/>',
  chevronRight: '<path d="m9 5 7 7-7 7"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  image: '<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><circle cx="8.5" cy="9" r="1.6"/><path d="m4 17 4.5-4 3.5 3 3-2.5 5 4"/>',
  camera: '<path d="M4.5 7.5h3l1.4-2h6.2l1.4 2h3v11h-15z"/><circle cx="12" cy="13" r="3.2"/><path d="M8 10.5h.01"/>',
  undo: '<path d="M9 7 4 12l5 5"/><path d="M4 12h9.2a5.8 5.8 0 0 1 5.8 5.8V19"/>',
  redo: '<path d="m15 7 5 5-5 5"/><path d="M20 12h-9.2A5.8 5.8 0 0 0 5 17.8V19"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.34 5.66"/><path d="M20 4v7h-7"/>',
  eraser: '<path d="m4.5 15.5 7-7a2 2 0 0 1 2.8 0l3.2 3.2a2 2 0 0 1 0 2.8l-4 4H8Z"/><path d="M9 19.5h11M8.5 11.5l5 5"/>',
  check: '<path d="m5 12.5 4.2 4.2L19 7"/>',
  trash: '<path d="M4 7h16M9.5 7V4h5v3M6.5 7l1 13.5h9l1-13.5M10 11v6M14 11v6"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
  group: '<path d="M3.5 7A2.5 2.5 0 0 1 6 4.5h3.2l2 2H18a2.5 2.5 0 0 1 2.5 2.5v8A2.5 2.5 0 0 1 18 19.5H6A2.5 2.5 0 0 1 3.5 17Z"/>',
  sparkles: '<path d="M12 3.5 13.6 9l5.4 1.6-5.4 1.6L12 17.5l-1.6-5.3L5 10.6 10.4 9Z"/><path d="M19 16.5v3M17.5 18h3M5 3.5v3M3.5 5h3"/>',
  external: '<path d="M14 4h6v6M20 4 10 14"/><path d="M18 14.5V19a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 19V8a1.5 1.5 0 0 1 1.5-1.5H10"/>',
  info: '<circle cx="12" cy="12" r="8.7"/><path d="M12 11v5.5M12 7.8v.2"/>',
  shield: '<path d="M12 3 5 6v5c0 4.4 2.8 7.6 7 9.5 4.2-1.9 7-5.1 7-9.5V6Z"/><path d="m8.7 11.8 2.2 2.2 4.5-4.7"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16.5H6.5A2.5 2.5 0 0 0 4 22Z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 9 19.36a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.64 15a1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.64 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.64h.09A1.7 1.7 0 0 0 10.1 3.08V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.36 9v.09a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1.03Z"/>',
  text: '<path d="M5 5.5h14M12 5.5V19M8.5 19h7"/>',
  database: '<ellipse cx="12" cy="5.5" rx="7.5" ry="3"/><path d="M4.5 5.5v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6"/><path d="M4.5 11.5v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6"/>',
  manual: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v18H5.5A1.5 1.5 0 0 1 4 19.5Z"/><path d="M8 7.5h8M8 11h8M8 14.5h5"/>',
  alert: '<path d="M12 3.5 21 20H3Z"/><path d="M12 9v4.5M12 17v.2"/>',
  save: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
  link: '<path d="M10 13.5a4 4 0 0 0 5.7 0l2.8-2.8a4 4 0 0 0-5.7-5.7L11.5 6.3"/><path d="M14 10.5a4 4 0 0 0-5.7 0l-2.8 2.8a4 4 0 0 0 5.7 5.7l1.3-1.3"/>',
  quote: '<path d="M9.5 6.5H5.8A1.8 1.8 0 0 0 4 8.3v3.4a1.8 1.8 0 0 0 1.8 1.8h2.5c0 2-1 3.4-3 4.5M20 6.5h-3.7a1.8 1.8 0 0 0-1.8 1.8v3.4a1.8 1.8 0 0 0 1.8 1.8h2.5c0 2-1 3.4-3 4.5"/>',
  volume: '<path d="M5 9v6M9 6v12M13 4v16M17 7v10M21 10v4"/>',
  type: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
  eye: '<path d="M2.8 12S6.5 5.8 12 5.8 21.2 12 21.2 12 17.5 18.2 12 18.2 2.8 12 2.8 12Z"/><circle cx="12" cy="12" r="3"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18h1.2a1.8 1.8 0 0 0 0-3.6h-.7a1.4 1.4 0 0 1 0-2.8H16A5 5 0 0 0 21 9.6C21 5.9 17 3 12 3Z"/><circle cx="7.8" cy="9" r=".9" fill="currentColor" stroke="none"/><circle cx="11" cy="6.7" r=".9" fill="currentColor" stroke="none"/><circle cx="15.2" cy="7.4" r=".9" fill="currentColor" stroke="none"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  lightbulb: '<path d="M9 18h6M10 21h4"/><path d="M8.2 14.8A6 6 0 1 1 15.8 14.8c-.7.6-1 1.2-1 2.2H9.2c0-1-.3-1.6-1-2.2Z"/>',
  flame: '<path d="M12 22c4 0 6.5-2.6 6.5-6 0-3.1-2.3-5.2-3.5-7.8-.4-.8-1.4-.9-1.8 0-.7 1.7-1.7 2.6-3 3.4.2-2.3-.8-4.3-2.2-5.8-.6-.7-1.7-.4-1.8.5-.5 5-3.7 7.1-3.7 10.7 0 3.4 2.6 5 6.5 5Z"/>',
  star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9Z"/>',
  listChecks: '<path d="m3 6 2 2 4-4"/><path d="M12 7h9"/><path d="m3 13 2 2 4-4"/><path d="M12 14h9"/><path d="m3 20 2 2 4-4"/><path d="M12 21h9"/>'
};

function icon(name, size = 20, extraClass = '') {
  const content = ICONS[name] || ICONS.info;
  return `<svg${extraClass ? ` class="${extraClass}"` : ''} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${content}</svg>`;
}

// ---------- 通用工具 ----------

function escapeHTML(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function safeDate(value, fallback = new Date()) {
  const d = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  return Number.isNaN(d.getTime()) ? fallback : d;
}

function pad2(n) { return String(n).padStart(2, '0'); }

function dayKey(date) {
  const d = safeDate(date);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function monthKey(date) {
  const d = safeDate(date);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
}

function yearKey(date) {
  return String(safeDate(date).getFullYear());
}

function startOfDay(date) {
  const d = new Date(safeDate(date));
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date, days) {
  const d = new Date(safeDate(date));
  d.setDate(d.getDate() + days);
  return d;
}

function addMonths(date, months) {
  const d = new Date(safeDate(date));
  d.setMonth(d.getMonth() + months);
  return d;
}

function startOfWeek(date) {
  const d = startOfDay(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  return addDays(d, diff);
}

function startOfMonth(date) {
  const d = startOfDay(date);
  d.setDate(1);
  return d;
}

function startOfYear(date) {
  const d = startOfDay(date);
  d.setMonth(0, 1);
  return d;
}

function fmtDate(date) {
  const d = safeDate(date);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

function fmtDateLong(date) {
  const d = safeDate(date);
  const week = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()];
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 · 周${week}`;
}

function fmtDateTime(date) {
  const d = safeDate(date);
  return `${d.getMonth() + 1}月${d.getDate()}日 ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function fmtFullDateTime(date) {
  const d = safeDate(date);
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function toDateTimeLocal(date) {
  const d = safeDate(date);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function toDateInput(date) {
  return dayKey(date);
}

function formatDuration(minutes, short = false) {
  const value = Math.max(0, Math.round(Number(minutes) || 0));
  if (value === 0) return short ? '0 分' : '0 分钟';
  const h = Math.floor(value / 60);
  const m = value % 60;
  if (h <= 0) return `${m} 分钟`;
  if (m === 0) return `${h} 小时`;
  return `${h} 小时 ${m} 分`;
}

function relativeDay(date) {
  const diff = Math.round((startOfDay(new Date()) - startOfDay(date)) / 86400000);
  if (diff === 0) return '今天';
  if (diff === 1) return '昨天';
  if (diff === 2) return '前天';
  if (diff > 2 && diff < 7) return `${diff} 天前`;
  return fmtDate(date);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function normalizeFontSizePx(value) {
  const numeric = Number(value);
  const fallback = Number.isFinite(numeric) && numeric > 0 ? numeric : FONT_SIZE_DEFAULT;
  const stepped = Math.round(fallback / FONT_SIZE_STEP) * FONT_SIZE_STEP;
  return Number(clamp(stepped, FONT_SIZE_MIN, FONT_SIZE_MAX).toFixed(1));
}

function formatFontSizePx(value) {
  return Number(value).toFixed(1).replace(/\.0$/, '');
}

function fontSizeProgress(value) {
  const numeric = normalizeFontSizePx(value);
  return ((numeric - FONT_SIZE_MIN) / (FONT_SIZE_MAX - FONT_SIZE_MIN)) * 100;
}

function debounce(fn, wait = 220) {
  let timer = null;
  return function debounced(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  };
}

function stripHTML(html = '') {
  const template = document.createElement('template');
  template.innerHTML = String(html);
  return (template.content.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

function escapeRegExp(value = '') {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function truncateText(text = '', length = 70) {
  const normalized = String(text).replace(/\s+/g, ' ').trim();
  return normalized.length > length ? `${normalized.slice(0, length)}…` : normalized;
}

function richTextIsEmpty(html = '') {
  if (!html) return true;
  const plain = stripHTML(html);
  if (plain.length) return false;
  const template = document.createElement('template');
  template.innerHTML = html;
  return !template.content.querySelector('img');
}

function sanitizeRichHTML(html = '') {
  if (!html) return '';
  const template = document.createElement('template');
  template.innerHTML = String(html);
  const allowedTags = new Set(['P', 'DIV', 'BR', 'SPAN', 'B', 'STRONG', 'I', 'EM', 'U', 'S', 'FONT', 'IMG', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'H1', 'H2', 'H3', 'H4', 'A', 'HR', 'SUB', 'SUP']);
  const allowedAttrs = new Set(['href', 'src', 'alt', 'face', 'size', 'color', 'style', 'target', 'rel']);
  const allowedStyles = new Set(['color', 'background-color', 'font-family', 'font-size', 'font-weight', 'font-style', 'text-decoration', 'text-align', 'width', 'max-width', 'height', 'max-height', 'border-radius', 'margin', 'margin-top', 'margin-bottom', 'margin-left', 'margin-right']);
  const cleanStyle = (styleText) => String(styleText)
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .filter((part) => {
      const [prop, ...rest] = part.split(':');
      const val = rest.join(':').trim().toLowerCase();
      return allowedStyles.has(prop.trim().toLowerCase()) &&
        !val.includes('url(') && !val.includes('expression') && !val.includes('javascript:') && !val.includes('@import');
    })
    .join('; ');

  function clean(node) {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.COMMENT_NODE) {
        child.remove();
        return;
      }
      if (child.nodeType !== Node.ELEMENT_NODE) return;
      const tag = child.tagName;
      if (!allowedTags.has(tag)) {
        while (child.firstChild) node.insertBefore(child.firstChild, child);
        child.remove();
        return;
      }
      [...child.attributes].forEach((attr) => {
        const name = attr.name.toLowerCase();
        if (!allowedAttrs.has(name) || name.startsWith('on')) {
          child.removeAttribute(attr.name);
          return;
        }
        if (name === 'href' || name === 'src') {
          const value = attr.value.trim();
          if (/^\s*javascript:/i.test(value) || /^\s*data:text\/html/i.test(value)) {
            child.removeAttribute(attr.name);
          }
        }
        if (name === 'src' && tag === 'IMG' && !/^(data:image\/|https?:\/\/|blob:)/i.test(attr.value.trim())) {
          child.removeAttribute(attr.name);
        }
        if (name === 'style') {
          const style = cleanStyle(attr.value);
          if (style) child.setAttribute('style', style);
          else child.removeAttribute('style');
        }
      });
      if (tag === 'A') {
        if (!child.getAttribute('href')) child.removeAttribute('href');
        child.setAttribute('target', '_blank');
        child.setAttribute('rel', 'noopener noreferrer');
      }
      if (tag === 'IMG' && !child.getAttribute('src')) {
        child.remove();
        return;
      }
      clean(child);
    });
  }

  clean(template.content);
  return template.innerHTML;
}

function htmlToExcerpt(html = '', limit = 62) {
  return truncateText(stripHTML(html), limit);
}

function createElement(html) {
  const template = document.createElement('template');
  template.innerHTML = html.trim();
  return template.content.firstElementChild;
}

function downloadBlob(filename, content, type = 'application/json;charset=utf-8') {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

async function fetchJSONWithTimeout(url, timeout = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

function normalizeGoogleCover(url = '') {
  if (!url) return '';
  let next = String(url).replace(/^http:/i, 'https:');
  next = next.replace(/[?&]zoom=\d/, (match) => match.replace(/zoom=\d/, 'zoom=2'));
  return next;
}

async function searchOnlineBooks(title, author = '', limit = 10) {
  const query = [title, author].filter(Boolean).join(' ').trim();
  if (!query) return [];

  const openLibraryTask = (async () => {
    const params = new URLSearchParams({
      q: query,
      limit: String(Math.min(8, limit)),
      fields: 'key,title,author_name,first_publish_year,cover_i,number_of_pages_median,subject,language'
    });
    const data = await fetchJSONWithTimeout(`https://openlibrary.org/search.json?${params.toString()}`);
    return (data.docs || []).map((doc) => ({
      source: 'Open Library',
      sourceKey: 'openlibrary',
      title: doc.title || '',
      authors: Array.isArray(doc.author_name) ? doc.author_name.slice(0, 3) : [],
      year: doc.first_publish_year ? String(doc.first_publish_year) : '',
      pages: Number(doc.number_of_pages_median) || 0,
      subjects: Array.isArray(doc.subject) ? doc.subject.slice(0, 6) : [],
      coverUrl: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg` : '',
      description: '',
      url: doc.key ? `https://openlibrary.org${doc.key}` : ''
    }));
  })();

  const googleBooksTask = (async () => {
    const params = new URLSearchParams({
      q: query,
      maxResults: String(Math.min(10, limit + 2)),
      printType: 'books'
    });
    const data = await fetchJSONWithTimeout(`https://www.googleapis.com/books/v1/volumes?${params.toString()}`);
    return (data.items || []).map((item) => {
      const info = item.volumeInfo || {};
      return {
        source: 'Google Books',
        sourceKey: 'googlebooks',
        title: info.title || '',
        authors: Array.isArray(info.authors) ? info.authors.slice(0, 3) : [],
        year: (info.publishedDate || '').slice(0, 4),
        pages: Number(info.pageCount) || 0,
        subjects: Array.isArray(info.categories) ? info.categories.slice(0, 6) : [],
        coverUrl: normalizeGoogleCover(info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || ''),
        description: info.description || '',
        url: info.infoLink || (item.id ? `https://books.google.com/books?id=${item.id}` : '')
      };
    });
  })();

  const settled = await Promise.allSettled([openLibraryTask, googleBooksTask]);
  const merged = [];
  settled.forEach((entry) => {
    if (entry.status === 'fulfilled') merged.push(...entry.value);
  });
  const seen = new Set();
  return merged.filter((item) => {
    if (!item.title) return false;
    const key = `${item.title.toLowerCase()}::${(item.authors[0] || '').toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, limit);
}

async function compressImage(file, maxWidth = 1400, quality = 0.84) {
  if (!file || !file.type.startsWith('image/')) throw new Error('请选择图片文件');
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('图片读取失败'));
    reader.readAsDataURL(file);
  });
  const image = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('图片加载失败'));
    img.src = dataUrl;
  });
  let { width, height } = image;
  const ratio = Math.min(1, maxWidth / Math.max(width, height));
  width = Math.max(1, Math.round(width * ratio));
  height = Math.max(1, Math.round(height * ratio));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(image, 0, 0, width, height);
  const outputType = file.type === 'image/png' && file.size < 700 * 1024 ? 'image/png' : 'image/jpeg';
  return canvas.toDataURL(outputType, quality);
}

// ---------- 示例数据 ----------

function makeSeedState() {
  const now = new Date();
  const at = (daysAgo, hour, minute = 0) => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    d.setHours(hour, minute, 0, 0);
    if (d > now) d.setTime(now.getTime() - (daysAgo + 1) * 60000);
    return d.toISOString();
  };

  const groups = [
    { id: SENTENCE_GROUP_ID, name: SENTENCE_GROUP_NAME, system: true, createdAt: at(300, 9) },
    { id: 'grp-inspiration', name: '灵感碎片', createdAt: at(210, 10) },
    { id: 'grp-reread', name: '待重读', createdAt: at(180, 10) },
    { id: 'grp-writing', name: '写作素材', createdAt: at(120, 10) }
  ];

  const books = [
    {
      id: 'bk-solitude',
      title: '百年孤独',
      author: '加西亚·马尔克斯',
      translator: '范晔',
      status: 'reading',
      totalChapters: 20,
      currentChapter: 13,
      genre: '魔幻现实主义',
      tags: ['拉美文学', '家族史诗'],
      description: '布恩迪亚家族七代人的传奇故事，也是加勒比海小镇马孔多百年兴衰的缩影。马尔克斯用魔幻的笔触，把孤独写成了一种共同的命运。',
      cover: { type: 'preset', preset: 0, src: '', zoom: 1, posX: 50, posY: 50, showTitle: true },
      createdAt: at(142, 20),
      startedAt: at(138, 21),
      finishedAt: null
    },
    {
      id: 'bk-government',
      title: '置身事内',
      author: '兰小欢',
      translator: '',
      status: 'reading',
      totalChapters: 25,
      currentChapter: 9,
      genre: '经济与社科',
      tags: ['中国经济', '地方政府'],
      description: '从地方政府的视角理解中国经济。作者把财税、土地、城市化与产业政策串成一条可以看见逻辑的线。',
      cover: { type: 'preset', preset: 1, src: '', zoom: 1, posX: 50, posY: 50, showTitle: true },
      createdAt: at(66, 19),
      startedAt: at(61, 20),
      finishedAt: null
    },
    {
      id: 'bk-sapiens',
      title: '人类简史',
      author: '尤瓦尔·赫拉利',
      translator: '林俊宏',
      status: 'reading',
      totalChapters: 20,
      currentChapter: 6,
      genre: '历史',
      tags: ['人类学', '文明'],
      description: '从认知革命、农业革命到科学革命，重新讲述智人如何成为地球的主宰，也重新追问我们是否因此更幸福。',
      cover: { type: 'preset', preset: 2, src: '', zoom: 1, posX: 50, posY: 50, showTitle: true },
      createdAt: at(95, 18),
      startedAt: at(90, 19),
      finishedAt: null
    },
    {
      id: 'bk-hulan',
      title: '呼兰河传',
      author: '萧红',
      translator: '',
      status: 'wish',
      totalChapters: 7,
      currentChapter: 0,
      genre: '文学',
      tags: ['现代文学', '东北'],
      description: '一座小城的四季与人事，在萧红克制又明亮的文字里，显出寂寞而悠长的底色。',
      cover: { type: 'preset', preset: 3, src: '', zoom: 1, posX: 50, posY: 50, showTitle: true },
      createdAt: at(38, 16),
      startedAt: null,
      finishedAt: null
    },
    {
      id: 'bk-courage',
      title: '被讨厌的勇气',
      author: '岸见一郎 / 古贺史健',
      translator: '渠海霞',
      status: 'wish',
      totalChapters: 5,
      currentChapter: 0,
      genre: '心理学',
      tags: ['阿德勒', '自我成长'],
      description: '一场关于自由与关系的对话。课题分离并不意味着疏离，而是把人生的选择权拿回自己手中。',
      cover: { type: 'preset', preset: 4, src: '', zoom: 1, posX: 50, posY: 50, showTitle: true },
      createdAt: at(31, 21),
      startedAt: null,
      finishedAt: null
    },
    {
      id: 'bk-littleprince',
      title: '小王子',
      author: '安托万·德·圣埃克苏佩里',
      translator: '李继宏',
      status: 'done',
      totalChapters: 27,
      currentChapter: 27,
      genre: '文学',
      tags: ['童话', '存在'],
      description: '写给大人的童话。关于驯养、责任与告别，也关于如何重新用一颗孩子的心看见世界。',
      cover: { type: 'preset', preset: 5, src: '', zoom: 1, posX: 50, posY: 50, showTitle: true },
      createdAt: at(122, 19),
      startedAt: at(119, 20),
      finishedAt: at(105, 22)
    },
    {
      id: 'bk-algernon',
      title: '献给阿尔吉侬的花束',
      author: '丹尼尔·凯斯',
      translator: '陈澄和',
      status: 'done',
      totalChapters: 17,
      currentChapter: 17,
      genre: '科幻',
      tags: ['人性', '实验'],
      description: '一个智力障碍者通过实验成为天才，又逐渐失去一切。查理用日记记录下智慧与爱的短暂绽放。',
      cover: { type: 'preset', preset: 6, src: '', zoom: 1, posX: 50, posY: 50, showTitle: true },
      createdAt: at(156, 21),
      startedAt: at(151, 22),
      finishedAt: at(130, 23)
    }
  ];

  const rawNotes = [
    { b: 'bk-solitude', d: 1, h: 22, m: 15, page: '218', chapter: '第 11 章', dur: 45, tags: ['孤独', '时间'], group: 'grp-inspiration',
      ex: '无论走到哪里，都应该记住，过去都是假的，回忆是一条没有归途的路。',
      th: '读到这一句，忽然理解了“孤独”并不是身边无人，而是时间把人一次次带离原点。马孔多所有的热闹，最后都落回一个人的房间。' },
    { b: 'bk-solitude', d: 12, h: 21, m: 40, page: '156', chapter: '第 8 章', dur: 32, tags: ['孤独', '命运'], group: 'grp-reread',
      ex: '生命中曾经有过的所有灿烂，终究都需要用寂寞来偿还。',
      th: '把灿烂与寂寞看成交易，未免残忍；但如果把寂寞当作灿烂留下的回声，好像就能接受一点。' },
    { b: 'bk-solitude', d: 46, h: 23, m: 5, page: '302', chapter: '第 16 章', dur: 50, tags: ['记忆'], group: '',
      ex: '我们趋行在人生这个亘古的旅途，在坎坷中奔跑，在挫折里涅槃。', th: '' },
    { b: 'bk-solitude', d: 129, h: 20, m: 30, page: '171', chapter: '第 9 章', dur: 28, tags: ['亲情', '死亡'], group: '',
      ex: '父母是隔在我们和死亡之间的帘子。',
      th: '以前读不懂这句话。现在再读，才发现帘子后面一直有人替你站着。' },
    { b: 'bk-solitude', d: 287, h: 19, m: 20, page: '87', chapter: '第 5 章', dur: 41, tags: ['魔幻'], group: 'grp-writing',
      ex: '买下一张永久车票，登上一列永无终点的火车。', th: '' },

    { b: 'bk-government', d: 0, h: 8, m: 35, page: '96', chapter: '第 4 章', dur: 36, tags: ['地方政府', '财税'], group: '',
      ex: '地方政府不仅是政治主体，也是经济主体。',
      th: '把政府当作一个会算账、也会受激励约束的组织来理解，很多看似矛盾的现象忽然有了因果。' },
    { b: 'bk-government', d: 4, h: 21, m: 10, page: '132', chapter: '第 5 章', dur: 42, tags: ['土地财政', '城市化'], group: 'grp-inspiration',
      ex: '土地财政不是一句贬义标签，而是一整套激励结构。',
      th: '理解制度时，先别急着评价。把它放回当时的地方竞争、税收分成和增长目标里，才知道它为什么能运转那么久。' },
    { b: 'bk-government', d: 21, h: 20, m: 5, page: '67', chapter: '第 3 章', dur: 26, tags: ['发展'], group: '',
      ex: '了解现实，才能改变现实。', th: '' },
    { b: 'bk-government', d: 83, h: 9, m: 20, page: '44', chapter: '第 2 章', dur: 33, tags: ['财政'], group: 'grp-writing',
      ex: '经济发展的故事，往往藏在财政账本里。', th: '' },
    { b: 'bk-government', d: 201, h: 22, m: 10, page: '180', chapter: '第 6 章', dur: 37, tags: ['系统'], group: '',
      ex: '在复杂系统中，理解约束比喊口号更重要。',
      th: '这句话不只适用于经济。做产品、做内容、甚至安排一天的生活，都是在约束中寻找可行解。' },

    { b: 'bk-sapiens', d: 2, h: 19, m: 45, page: '42', chapter: '第 2 章', dur: 38, tags: ['认知革命', '虚构'], group: 'grp-inspiration',
      ex: '认知革命让智人能够谈论虚构的事物。',
      th: '国家、货币、公司都是共同相信的故事。认识到这一点，既让人清醒，也让人对“共识”多了一层敬畏。' },
    { b: 'bk-sapiens', d: 9, h: 23, m: 30, page: '188', chapter: '第 6 章', dur: 47, tags: ['金钱', '信任'], group: '',
      ex: '金钱是有史以来最普遍也最有效的互信系统。',
      th: '把金钱理解为“陌生人之间的信任协议”，比单纯把它当作价值尺度更有意思。' },
    { b: 'bk-sapiens', d: 34, h: 21, m: 0, page: '274', chapter: '第 9 章', dur: 29, tags: ['幸福'], group: 'grp-reread',
      ex: '我们以为自己更快乐，但历史并没有提供证据。',
      th: '进步叙事最容易让人忽略个体感受。历史变大，个体反而变小，这大概也是作者想提醒的。' },
    { b: 'bk-sapiens', d: 68, h: 20, m: 15, page: '89', chapter: '第 4 章', dur: 31, tags: ['农业革命'], group: '',
      ex: '农业革命是史上最大的一桩骗局。', th: '' },
    { b: 'bk-sapiens', d: 154, h: 22, m: 40, page: '118', chapter: '第 5 章', dur: 44, tags: ['协作'], group: 'grp-writing',
      ex: '虚构故事的力量，让陌生人之间得以大规模协作。', th: '' },
    { b: 'bk-sapiens', d: 260, h: 19, m: 10, page: '326', chapter: '第 11 章', dur: 39, tags: ['历史'], group: '',
      ex: '历史的铁则就是：事后看来无可避免的事，在当时看来总是毫不明显。', th: '' },

    { b: 'bk-littleprince', d: 6, h: 21, m: 25, page: '88', chapter: '第 21 章', dur: 20, tags: ['驯养', '关系'], group: 'grp-reread',
      ex: '真正重要的东西，用眼睛是看不见的。',
      th: '重读时才发现，这句话并不只是浪漫。它要求人用时间、耐心和承担，去辨认那些看不见的东西。' },
    { b: 'bk-littleprince', d: 55, h: 20, m: 50, page: '70', chapter: '第 17 章', dur: 24, tags: ['爱', '责任'], group: '',
      ex: '你在你的玫瑰花身上耗费的时间，使得你的玫瑰花变得如此重要。', th: '' },
    { b: 'bk-littleprince', d: 118, h: 22, m: 5, page: '12', chapter: '第 1 章', dur: 18, tags: ['童年'], group: 'grp-inspiration',
      ex: '所有的大人都曾经是小孩，虽然只有少数人记得。',
      th: '长大不是失去童心，而是把那个小孩藏得更深。好的书会替我们把他叫出来一会儿。' },
    { b: 'bk-littleprince', d: 245, h: 19, m: 35, page: '64', chapter: '第 16 章', dur: 22, tags: ['关系'], group: '',
      ex: '如果你驯养了我，我们就会彼此需要。', th: '' },

    { b: 'bk-algernon', d: 16, h: 23, m: 15, page: '236', chapter: '第 13 章', dur: 55, tags: ['智慧', '孤独'], group: 'grp-reread',
      ex: '智慧是一种很奇怪的东西，它让你看见更多，也失去更多。',
      th: '查理变聪明之后，最先失去的是人们对他的温柔。这让我想到，能力并不自动带来理解，有时反而让人更难被靠近。' },
    { b: 'bk-algernon', d: 72, h: 22, m: 20, page: '301', chapter: '第 17 章', dur: 48, tags: ['告别'], group: '',
      ex: '请你们多放些花在阿尔吉侬的坟上。',
      th: '读到结尾，眼泪几乎是突然掉下来的。一个被世界反复试验的人，最后仍然记得给另一只小老鼠放花。' },
    { b: 'bk-algernon', d: 188, h: 21, m: 45, page: '154', chapter: '第 9 章', dur: 51, tags: ['人性'], group: 'grp-writing',
      ex: '我曾经以为聪明能解决一切，后来才发现心才是。', th: '' },

    { b: null, d: 3, h: 20, m: 45, page: '', chapter: '', dur: 16, tags: ['随笔', '城市'], group: 'grp-inspiration',
      ex: '', th: '今天在地铁上看见一个女孩读纸质书，书页折了很多角。忽然觉得，在这个所有东西都在加速的城市里，仍然有人愿意用很慢的方式，把一段时间留给自己。' },
    { b: null, d: 19, h: 23, m: 10, page: '', chapter: '', dur: 12, tags: ['阅读'], group: '',
      ex: '阅读不是逃离生活，而是带着更多问题回到生活。',
      th: '如果一本书读完之后，只让人更想躲起来，那可能还不是好的阅读。好的阅读会让人重新有勇气走进人群。' },
    { b: null, d: 97, h: 8, m: 50, page: '', chapter: '', dur: 9, tags: ['重读'], group: 'grp-writing',
      ex: '', th: '关于重读：年轻时读书像赶路，总想知道后面发生了什么；现在重读，反而愿意在某一页停很久，像在旧房子里重新认领一件家具。' },
    { b: null, d: 230, h: 22, m: 30, page: '', chapter: '', dur: 14, tags: ['夜晚'], group: '',
      ex: '书页之间，藏着一个人安静下来的方式。',
      th: '越来越觉得，阅读不是一项需要完成的任务，而是一种把注意力收回来的练习。' },
    { b: null, d: 0, h: 7, m: 40, page: '', chapter: '', dur: 7, tags: ['清晨'], group: 'grp-inspiration',
      ex: '', th: '清晨读了几页书，窗外还没完全亮。一天之中，只有这段时间是完全属于自己的。' }
  ];

  const notes = rawNotes.map((item, index) => {
    const created = at(item.d, item.h, item.m || 0);
    return {
      id: `note-seed-${String(index + 1).padStart(2, '0')}`,
      bookId: item.b,
      excerpt: item.ex ? `<p>${escapeHTML(item.ex)}</p>` : '',
      thought: item.th ? `<p>${escapeHTML(item.th)}</p>` : '',
      page: item.page || '',
      chapter: item.chapter || '',
      tags: item.tags || [],
      duration: item.dur || 0,
      groupId: item.group || null,
      createdAt: created,
      updatedAt: created
    };
  });
  const sentenceSeeds = SENTENCE_IDEAS.map((text, index) => {
    const created = at(index * 3, 9 + (index % 3), 20 + index * 4);
    return makeSentenceNote(text, {
      id: `sentence-seed-${String(index + 1).padStart(2, '0')}`,
      createdAt: created,
      updatedAt: created
    });
  });
  notes.push(...sentenceSeeds);
  notes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return {
    version: 1,
    profile: {
      name: '阿页',
      bio: '在字里行间，慢慢成为一个更宽阔的人。'
    },
    books,
    notes,
    groups,
    motto: { text: '', noteId: null, dateKey: '', source: 'default' },
    drafts: {},
    settings: {
      theme: 'blue',
      fontSizePx: FONT_SIZE_DEFAULT,
      reduceMotion: false,
      statsModules: STAT_MODULES.map((m) => m.id),
      statModuleConfig: normalizeStatModuleConfig()
    },
    meta: {
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    }
  };
}

function normalizeState(raw) {
  if (!raw || typeof raw !== 'object') return makeSeedState();
  const legacyFontPx = { sm: 15, md: 16, lg: 18.5 }[raw.settings?.fontSize];
  const storedFontPx = Number(raw.settings?.fontSizePx);
  const fontSizePx = normalizeFontSizePx(
    Number.isFinite(storedFontPx) && storedFontPx > 0 ? storedFontPx : legacyFontPx
  );
  const normalized = {
    version: 1,
    profile: {
      name: raw.profile?.name || '阿页',
      bio: raw.profile?.bio || '在字里行间，慢慢成为一个更宽阔的人。'
    },
    books: Array.isArray(raw.books) ? raw.books.filter((b) => b && b.id && b.title).map((b) => {
      const rawCoverSrc = typeof b.cover?.src === 'string' ? b.cover.src.trim() : '';
      const coverSrc = /^(data:image\/|https?:\/\/|blob:|assets\/)/i.test(rawCoverSrc) ? rawCoverSrc : '';
      const bookCreated = new Date(b.createdAt || Date.now());
      return {
        ...b,
        status: ['reading', 'wish', 'done'].includes(b.status) ? b.status : 'reading',
        totalChapters: Math.max(0, Number(b.totalChapters) || 0),
        currentChapter: Math.max(0, Number(b.currentChapter) || 0),
        tags: Array.isArray(b.tags) ? b.tags.slice(0, 12) : [],
        cover: {
          type: b.cover?.type === 'image' && coverSrc ? 'image' : 'preset',
          preset: clamp(Number(b.cover?.preset) || 0, 0, 7),
          src: coverSrc,
          zoom: clamp(Number(b.cover?.zoom) || 1, 1, 2.6),
          posX: clamp(Number(b.cover?.posX) || 50, 0, 100),
          posY: clamp(Number(b.cover?.posY) || 50, 0, 100),
          showTitle: b.cover?.showTitle !== false
        },
        createdAt: Number.isNaN(bookCreated.getTime()) ? new Date().toISOString() : bookCreated.toISOString()
      };
    }) : [],
    notes: Array.isArray(raw.notes) ? raw.notes.filter((n) => n && n.id).map((n) => {
      const noteCreated = new Date(n.createdAt || Date.now());
      const noteUpdated = new Date(n.updatedAt || n.createdAt || Date.now());
      const sentenceKind = n.kind === 'sentence' || n.groupId === SENTENCE_GROUP_ID;
      return {
        ...n,
        bookId: sentenceKind ? null : (n.bookId || null),
        kind: sentenceKind ? 'sentence' : 'note',
        groupId: sentenceKind ? SENTENCE_GROUP_ID : (n.groupId || null),
        excerpt: sanitizeRichHTML(n.excerpt || ''),
        thought: sanitizeRichHTML(n.thought || ''),
        tags: Array.isArray(n.tags) ? n.tags.slice(0, 20) : [],
        duration: sentenceKind ? 0 : Math.max(0, Number(n.duration) || 0),
        createdAt: Number.isNaN(noteCreated.getTime()) ? new Date().toISOString() : noteCreated.toISOString(),
        updatedAt: Number.isNaN(noteUpdated.getTime()) ? new Date().toISOString() : noteUpdated.toISOString()
      };
    }) : [],
    groups: Array.isArray(raw.groups) ? raw.groups.filter((g) => g && g.id && g.name).map((g) => ({
      id: g.id,
      name: String(g.name).slice(0, 30),
      system: Boolean(g.system || g.id === SENTENCE_GROUP_ID),
      createdAt: g.createdAt || new Date().toISOString()
    })) : [],
    motto: normalizeMotto(raw.motto),
    drafts: raw.drafts && typeof raw.drafts === 'object' ? raw.drafts : {},
    settings: {
      theme: ['blue', 'mist', 'paper'].includes(raw.settings?.theme) ? raw.settings.theme : 'blue',
      fontSizePx,
      reduceMotion: Boolean(raw.settings?.reduceMotion),
      statsModules: Array.isArray(raw.settings?.statsModules)
        ? [...new Set(raw.settings.statsModules.filter((id) => STAT_MODULES.some((m) => m.id === id)))]
        : STAT_MODULES.map((m) => m.id),
      statModuleConfig: normalizeStatModuleConfig(raw.settings?.statModuleConfig)
    },
    meta: {
      createdAt: raw.meta?.createdAt || new Date().toISOString(),
      updatedAt: raw.meta?.updatedAt || new Date().toISOString()
    }
  };

  const existingSentenceGroup = normalized.groups.find((group) => group.id === SENTENCE_GROUP_ID);
  normalized.groups = normalized.groups.filter((group) => group.id !== SENTENCE_GROUP_ID);
  normalized.groups.unshift({
    id: SENTENCE_GROUP_ID,
    name: SENTENCE_GROUP_NAME,
    system: true,
    createdAt: existingSentenceGroup?.createdAt || new Date().toISOString()
  });

  // 旧版本没有句子库：自动补一组可用的示例句子，功能打开即完整体验。
  if (!existingSentenceGroup && !normalized.notes.some(isSentenceNote)) {
    const base = new Date();
    SENTENCE_IDEAS.forEach((text, index) => {
      const created = new Date(base.getTime() - index * 2 * 86400000);
      created.setHours(9 + (index % 3), 20 + index * 3, 0, 0);
      normalized.notes.push(makeSentenceNote(text, {
        id: `sentence-migrated-${index + 1}-${base.getTime().toString(36)}`,
        createdAt: created.toISOString(),
        updatedAt: created.toISOString()
      }));
    });
    normalized.notes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  return normalized;
}

function loadState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!stored) return makeSeedState();
    return normalizeState(JSON.parse(stored));
  } catch (err) {
    console.warn('读取本地数据失败，已载入示例数据。', err);
    return makeSeedState();
  }
}

function persistState(immediate = false) {
  if (persistTimer) {
    clearTimeout(persistTimer);
    persistTimer = null;
  }
  const write = () => {
    try {
      state.meta = state.meta || {};
      state.meta.updatedAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('保存失败', err);
      if (!quotaWarned) {
        quotaWarned = true;
        showToast('本地存储空间不足，请先导出备份并压缩图片', { type: 'error', duration: 5000 });
      }
    }
  };
  if (immediate) write();
  else persistTimer = setTimeout(write, 180);
}

function applyPreferences() {
  const settings = state.settings;
  document.documentElement.dataset.theme = settings.theme || 'blue';
  document.documentElement.dataset.motion = settings.reduceMotion ? 'reduced' : 'full';
  document.documentElement.style.setProperty('--base-size', `${normalizeFontSizePx(settings.fontSizePx)}px`);
}

// ---------- Toast ----------

function showToast(message, options = {}) {
  const { type = 'success', actionLabel = '', action = null, duration = 3200 } = options;
  const toast = document.createElement('div');
  toast.className = 'toast';
  const glyph = type === 'error' ? 'alert' : type === 'info' ? 'info' : 'check';
  toast.innerHTML = `
    <span class="toast-icon">${icon(glyph, 12)}</span>
    <span class="toast-message">${escapeHTML(message)}</span>
    ${actionLabel ? `<button class="toast-action" type="button">${escapeHTML(actionLabel)}</button>` : ''}
  `;
  toastHost.appendChild(toast);
  const timer = setTimeout(() => {
    toast.classList.add('is-out');
    setTimeout(() => toast.remove(), 260);
  }, duration);
  if (actionLabel && action) {
    toast.querySelector('.toast-action')?.addEventListener('click', () => {
      clearTimeout(timer);
      action();
      toast.classList.add('is-out');
      setTimeout(() => toast.remove(), 260);
    });
  }
  return toast;
}

// ---------- 弹窗 ----------

function openModal(options = {}) {
  const {
    eyebrow = '',
    title = '',
    subtitle = '',
    body = '',
    footer = '',
    size = '',
    onOpen = null,
    onDismiss = null
  } = options;

  if (!modalLayer.hidden) {
    closeModal({ dismiss: false, restoreFocus: false });
  }

  ui.lastModalFocus = document.activeElement;
  modalEyebrow.textContent = eyebrow;
  modalTitle.textContent = title;
  modalSubtitle.textContent = subtitle;
  modalBody.innerHTML = body;
  modalFooter.innerHTML = footer;
  const card = modalLayer.querySelector('.modal-card');
  card.classList.remove('modal-wide', 'modal-small');
  if (size) card.classList.add(`modal-${size}`);
  modalDismissHandler = typeof onDismiss === 'function' ? onDismiss : null;

  modalLayer.hidden = false;
  document.body.classList.add('modal-open');

  modalLayer.querySelectorAll('[data-close="modal"]').forEach((btn) => {
    btn.onclick = () => closeModal({ dismiss: true });
  });

  if (typeof onOpen === 'function') onOpen(modalLayer);

  requestAnimationFrame(() => {
    const focusable = modalLayer.querySelector('input:not([type="hidden"]), textarea, select, button:not([data-close="modal"])');
    if (focusable) focusable.focus({ preventScroll: true });
  });
}

function closeModal({ dismiss = true, restoreFocus = true } = {}) {
  if (modalLayer.hidden) return;
  const dismissHandler = modalDismissHandler;
  modalDismissHandler = null;
  modalLayer.hidden = true;
  document.body.classList.remove('modal-open');
  modalBody.innerHTML = '';
  modalFooter.innerHTML = '';
  modalEyebrow.textContent = '';
  modalTitle.textContent = '';
  modalSubtitle.textContent = '';
  if (restoreFocus && ui.lastModalFocus && typeof ui.lastModalFocus.focus === 'function') {
    try { ui.lastModalFocus.focus({ preventScroll: true }); } catch (_) {}
  }
  if (dismiss && typeof dismissHandler === 'function') dismissHandler();
}

function modalButton(text, action, style = 'btn-soft', attrs = '') {
  return `<button type="button" class="btn ${style}" data-modal-action="${action}" ${attrs}>${text}</button>`;
}

function confirmDialog(options = {}) {
  const {
    title = '确认操作',
    message = '',
    confirmText = '确认',
    cancelText = '取消',
    danger = false,
    eyebrow = ''
  } = options;

  return new Promise((resolve) => {
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      closeModal({ dismiss: false });
      resolve(value);
    };
    openModal({
      eyebrow,
      title,
      size: 'small',
      body: `
        <div class="confirm-copy">
          <span class="confirm-icon">${icon(danger ? 'alert' : 'info', 20)}</span>
          <div>
            <h3>${escapeHTML(confirmText === '删除' ? '此操作无法撤销' : '请确认')}</h3>
            <p>${message}</p>
          </div>
        </div>
      `,
      footer: `
        <button type="button" class="btn btn-ghost" data-confirm-cancel>${escapeHTML(cancelText)}</button>
        <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-confirm-ok>${escapeHTML(confirmText)}</button>
      `,
      onOpen(root) {
        root.querySelector('[data-confirm-cancel]').addEventListener('click', () => finish(false));
        root.querySelector('[data-confirm-ok]').addEventListener('click', () => finish(true));
      },
      onDismiss() { finish(false); }
    });
  });
}

// ---------- 数据派生 ----------

function getDefaultStatConfig(moduleId) {
  const module = STAT_MODULES.find((item) => item.id === moduleId);
  const extra = STAT_MODULE_DEFAULTS[moduleId] || {};
  return {
    title: module?.label || '统计模块',
    subtitle: module?.desc || '',
    width: extra.width || 'full',
    rangeDays: extra.rangeDays || 365,
    defaultRange: extra.defaultRange || 'month',
    genreMetric: extra.genreMetric || 'books',
    timeMetric: extra.timeMetric || 'minutes',
    showRanking: extra.showRanking !== false
  };
}

function normalizeStatModuleConfig(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const normalized = {};
  STAT_MODULES.forEach((module) => {
    const defaults = getDefaultStatConfig(module.id);
    const item = source[module.id] && typeof source[module.id] === 'object' ? source[module.id] : {};
    normalized[module.id] = {
      title: typeof item.title === 'string' && item.title.trim() ? item.title.trim().slice(0, 30) : defaults.title,
      subtitle: typeof item.subtitle === 'string' ? item.subtitle.slice(0, 80) : defaults.subtitle,
      width: item.width === 'half' || item.width === 'full' ? item.width : defaults.width,
      rangeDays: [90, 182, 365].includes(Number(item.rangeDays)) ? Number(item.rangeDays) : defaults.rangeDays,
      defaultRange: ['day', 'week', 'month', 'year', 'all'].includes(item.defaultRange) ? item.defaultRange : defaults.defaultRange,
      genreMetric: ['books', 'excerpts', 'minutes'].includes(item.genreMetric) ? item.genreMetric : defaults.genreMetric,
      timeMetric: ['minutes', 'notes'].includes(item.timeMetric) ? item.timeMetric : defaults.timeMetric,
      showRanking: typeof item.showRanking === 'boolean' ? item.showRanking : defaults.showRanking
    };
  });
  return normalized;
}

function getStatConfig(moduleId) {
  const defaults = getDefaultStatConfig(moduleId);
  const saved = state?.settings?.statModuleConfig?.[moduleId] || {};
  return {
    ...defaults,
    ...saved,
    title: typeof saved.title === 'string' && saved.title.trim() ? saved.title.trim() : defaults.title,
    subtitle: typeof saved.subtitle === 'string' ? saved.subtitle : defaults.subtitle
  };
}

function getBook(bookId) {
  return state.books.find((b) => b.id === bookId) || null;
}

function getGroup(groupId) {
  return state.groups.find((g) => g.id === groupId) || null;
}

function isSystemGroup(group) {
  return Boolean(group && (group.system || group.id === SENTENCE_GROUP_ID));
}

function userGroups() {
  return state.groups.filter((group) => !isSystemGroup(group));
}

function isSentenceNote(note) {
  return Boolean(note && (note.kind === 'sentence' || note.groupId === SENTENCE_GROUP_ID));
}

function readingNotes() {
  return state.notes.filter((note) => !isSentenceNote(note));
}

function sentenceNotes() {
  return state.notes.filter(isSentenceNote);
}

function sentenceText(note) {
  return stripHTML(note?.excerpt || note?.thought || '').trim();
}

function makeSentenceNote(text, options = {}) {
  const cleanText = String(text || '').trim().slice(0, 180);
  const createdAt = options.createdAt || new Date().toISOString();
  return {
    id: options.id || uid('sentence'),
    bookId: null,
    kind: 'sentence',
    excerpt: `<p>${escapeHTML(cleanText).replace(/\n/g, '<br>')}</p>`,
    thought: '',
    page: '',
    chapter: '',
    tags: [],
    duration: 0,
    groupId: SENTENCE_GROUP_ID,
    createdAt,
    updatedAt: options.updatedAt || createdAt
  };
}

function normalizeMotto(raw) {
  if (!raw || typeof raw !== 'object' || typeof raw.text !== 'string') {
    return { text: '', noteId: null, dateKey: '', source: 'default' };
  }
  return {
    text: raw.text.slice(0, 180),
    noteId: raw.noteId || null,
    dateKey: typeof raw.dateKey === 'string' ? raw.dateKey : '',
    source: ['library', 'custom', 'default'].includes(raw.source) ? raw.source : 'library'
  };
}

function notesForBook(bookId) {
  return state.notes.filter((n) => n.bookId === bookId);
}

function excerptCount(bookId) {
  return notesForBook(bookId).filter((n) => !richTextIsEmpty(n.excerpt)).length;
}

function noteMinutes(note) {
  return Math.max(0, Number(note?.duration) || 0);
}

function hasThought(note) {
  return !richTextIsEmpty(note?.thought || '');
}

function hasExcerpt(note) {
  return !richTextIsEmpty(note?.excerpt || '');
}

function bookProgress(book) {
  if (!book) return 0;
  if (book.status === 'done') return 100;
  if (!book.totalChapters) return 0;
  return clamp(Math.round((Number(book.currentChapter) / Number(book.totalChapters)) * 100), 0, 100);
}

function bookLastActive(bookId) {
  const notes = notesForBook(bookId);
  if (!notes.length) return null;
  return notes.reduce((latest, n) => {
    const d = new Date(n.updatedAt || n.createdAt);
    return !latest || d > latest ? d : latest;
  }, null);
}

function totalReadingMinutes(notes = null) {
  return (notes || readingNotes()).reduce((sum, n) => sum + noteMinutes(n), 0);
}

function sortNotesDesc(notes) {
  return [...notes].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function pickRandomSentence(excludeId = null) {
  const pool = sentenceNotes();
  if (!pool.length) return null;
  const candidates = pool.filter((note) => note.id !== excludeId);
  const source = candidates.length ? candidates : pool;
  return source[Math.floor(Math.random() * source.length)] || null;
}

function ensureDailyMotto() {
  const today = dayKey(new Date());
  const current = normalizeMotto(state.motto);
  state.motto = current;
  if (current.text && current.dateKey === today) return;
  const chosen = pickRandomSentence(current.noteId);
  if (chosen) {
    const text = sentenceText(chosen);
    state.motto = { text, noteId: chosen.id, dateKey: today, source: 'library' };
  } else {
    state.motto = {
      text: current.text || DEFAULT_HOME_SENTENCE,
      noteId: current.noteId || null,
      dateKey: today,
      source: current.text ? current.source : 'default'
    };
  }
  persistState();
}

function setMottoFromSentence(note, source = 'library') {
  const text = sentenceText(note);
  if (!text) return false;
  state.motto = {
    text,
    noteId: note.id,
    dateKey: dayKey(new Date()),
    source
  };
  persistState(true);
  return true;
}

function scheduleDailyMottoTick() {
  if (dailyMottoTimer) clearTimeout(dailyMottoTimer);
  const now = new Date();
  const next = new Date(now);
  next.setHours(24, 0, 2, 0);
  dailyMottoTimer = setTimeout(() => {
    ensureDailyMotto();
    if (ui.page === 'shelf') updateHeroMotto(true);
    scheduleDailyMottoTick();
  }, Math.max(1000, next.getTime() - now.getTime()));
}

function shuffleMotto() {
  const pool = sentenceNotes();
  if (!pool.length) {
    showToast('句子库还是空的，先写下一句吧', {
      type: 'info',
      actionLabel: '去添加',
      action: openMottoPicker
    });
    return;
  }
  const currentId = state.motto?.noteId || null;
  const candidates = pool.filter((note) => note.id !== currentId);
  if (!candidates.length) {
    showToast('句子库里暂时只有这一句', {
      type: 'info',
      actionLabel: '去添加',
      action: openMottoPicker
    });
    return;
  }
  const next = candidates[Math.floor(Math.random() * candidates.length)];
  if (!next) return;
  setMottoFromSentence(next);
  updateHeroMotto(true);
}

function noteSource(note) {
  if (isSentenceNote(note)) return { type: 'sentence', label: '句子库', book: null };
  if (!note.bookId) return { type: 'essay', label: '随笔', book: null };
  const book = getBook(note.bookId);
  return { type: 'book', label: book ? `《${book.title}》` : '已移出书架的书', book };
}

function noteMatchesQuery(note, query) {
  if (!query) return true;
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const book = note.bookId ? getBook(note.bookId) : null;
  const group = note.groupId ? getGroup(note.groupId) : null;
  const haystack = [
    stripHTML(note.excerpt || ''),
    stripHTML(note.thought || ''),
    note.chapter || '',
    note.page || '',
    note.tags?.join(' ') || '',
    book?.title || '',
    book?.author || '',
    group?.name || ''
  ].join(' ').toLowerCase();
  return q.split(/\s+/).filter(Boolean).every((word) => haystack.includes(word));
}

function filteredNotes() {
  let notes = sortNotesDesc(state.notes);
  if (ui.notesGroup === 'ungrouped') notes = notes.filter((n) => !n.groupId || !getGroup(n.groupId));
  else if (ui.notesGroup !== 'all') notes = notes.filter((n) => n.groupId === ui.notesGroup);
  if (ui.notesDate) notes = notes.filter((n) => dayKey(n.createdAt) === ui.notesDate);
  if (ui.notesQuery.trim()) notes = notes.filter((n) => noteMatchesQuery(n, ui.notesQuery));
  return notes;
}

// ---------- 封面渲染 ----------

function coverMarkup(book, options = {}) {
  const cover = book?.cover || {};
  const preset = clamp(Number(cover.preset) || 0, 0, 7);
  const isImage = cover.type === 'image' && cover.src;
  const showTitle = cover.showTitle !== false;
  const title = book?.title || '未命名';
  const author = book?.author || '';
  const titleClass = title.length > 8 ? ' is-long' : '';
  const styleVars = [
    `--cover-zoom:${cover.zoom || 1}`,
    `--cover-pos-x:${cover.posX ?? 50}%`,
    `--cover-pos-y:${cover.posY ?? 50}%`
  ].join(';');
  const editButton = options.editId ? `
    <button type="button" class="cover-edit-badge" data-cover-edit="${escapeHTML(options.editId)}" title="更换封面图片" aria-label="更换《${escapeHTML(title)}》的封面图片">
      ${icon('image', 13)}
    </button>
  ` : '';

  if (isImage) {
    return `
      <div class="book-cover cover-theme-${preset}" style="${styleVars}" data-cover>
        <div class="cover-content cover-fallback">
          <span class="cover-brand">SHENYE · 深页</span>
          <span class="cover-title${titleClass}">${escapeHTML(title)}</span>
          <span class="cover-rule"></span>
          <span class="cover-author">${escapeHTML(author)}</span>
        </div>
        <img class="cover-image" src="${escapeHTML(cover.src)}" alt="" loading="lazy" data-cover-img>
        <span class="cover-scrim"></span>
        ${showTitle ? `<span class="cover-image-title">${escapeHTML(title)}</span>${author ? `<span class="cover-image-author">${escapeHTML(author)}</span>` : ''}` : ''}
        ${editButton}
      </div>
    `;
  }

  const seal = options.seal ?? String((Number(book?.order) || 1)).padStart(2, '0');
  return `
    <div class="book-cover cover-theme-${preset}" style="${styleVars}" data-cover>
      <span class="cover-arc"></span>
      <span class="cover-seal">${escapeHTML(seal)}</span>
      <div class="cover-content">
        <span class="cover-brand">SHENYE · 深页</span>
        <span class="cover-title${titleClass}">${escapeHTML(title)}</span>
        <span class="cover-rule"></span>
        <span class="cover-author">${escapeHTML(author)}</span>
      </div>
      ${editButton}
    </div>
  `;
}

// 图片封面加载失败时，回退到预设封面文字
document.addEventListener('error', (event) => {
  const img = event.target;
  if (!(img instanceof HTMLImageElement)) return;
  if (img.matches('[data-cover-img]')) {
    img.style.display = 'none';
    const title = img.parentElement?.querySelector('.cover-image-title');
    if (title) title.remove();
    const author = img.parentElement?.querySelector('.cover-image-author');
    if (author) author.remove();
  }
}, true);

// ---------- 导航 ----------

function buildNav() {
  navEl.innerHTML = Object.entries(PAGE_META).map(([page, meta]) => `
    <button class="nav-item ${ui.page === page ? 'active' : ''}" type="button" data-nav="${page}" aria-label="${meta.label}" ${ui.page === page ? 'aria-current="page"' : ''}>
      <span class="nav-icon">${icon(meta.icon, 21)}${page === 'record' && Object.keys(state.drafts || {}).length ? '<i class="nav-dot"></i>' : ''}</span>
      <span class="nav-label">${meta.label}</span>
    </button>
  `).join('');
}

function updateNavActive() {
  navEl.querySelectorAll('[data-nav]').forEach((btn) => {
    const active = btn.dataset.nav === ui.page;
    btn.classList.toggle('active', active);
    if (active) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
}

function syncNavDraftDot() {
  const recordBtn = navEl.querySelector('[data-nav="record"] .nav-icon');
  if (!recordBtn) return;
  const hasDrafts = Object.keys(state.drafts || {}).length > 0;
  const dot = recordBtn.querySelector('.nav-dot');
  if (hasDrafts && !dot) recordBtn.insertAdjacentHTML('beforeend', '<i class="nav-dot"></i>');
  if (!hasDrafts && dot) dot.remove();
}

function updateDocumentTitle() {
  const label = PAGE_META[ui.page]?.label || '书架';
  document.title = `${label} · 深页`;
}

function navigateTo(page, options = {}) {
  if (!PAGE_META[page]) return;
  if (ui.page === 'record' && page !== 'record') {
    flushRecordDraft();
  }
  if (ui.page === 'notes' && page !== 'notes' && ui.batchMode) {
    exitBatchMode(false);
  }
  ui.page = page;
  if (page === 'record' && options.resetScroll !== false) ui.recordDirty = false;
  updateDocumentTitle();
  updateNavActive();
  renderCurrentPage();
  if (options.scroll !== false) window.scrollTo({ top: 0, behavior: 'smooth' });
}

navEl.addEventListener('click', (event) => {
  const button = event.target.closest('[data-nav]');
  if (!button) return;
  const page = button.dataset.nav;
  if (page === 'record') {
    if (ui.page === 'record') flushRecordDraft();
    openRecordSourcePicker();
    return;
  }
  if (ui.page === 'record') flushRecordDraft();
  if (ui.page === page) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  navigateTo(page);
});

modalLayer.addEventListener('mousedown', (event) => {
  if (event.target.matches('[data-close="modal"]')) closeModal({ dismiss: true });
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (!modalLayer.hidden) {
    closeModal({ dismiss: true });
  } else if (ui.batchMode) {
    exitBatchMode(true);
  }
});

// ---------- 页面路由 ----------

function renderCurrentPage() {
  switch (ui.page) {
    case 'shelf': renderShelf(); break;
    case 'record': renderRecordPage(); break;
    case 'notes': renderNotesPage(); break;
    case 'stats': renderStatsPage(); break;
    case 'explore': renderExplorePage(); break;
    case 'profile': renderProfilePage(); break;
    default: renderShelf();
  }
}

// ---------- 通用片段 ----------

function brandMarkup() {
  return `
    <div class="brand" aria-label="深页">
      <span class="brand-mark">${icon('brand', 23)}</span>
      <span class="brand-copy">
        <span class="brand-name">深页</span>
        <span class="brand-en">SHENYE · READING NOTES</span>
      </span>
    </div>
  `;
}

function topbarMarkup(right = '') {
  const now = new Date();
  return `
    <header class="topbar">
      ${brandMarkup()}
      <div class="topbar-right">
        <span class="topbar-date">${now.getFullYear()}.${pad2(now.getMonth() + 1)}.${pad2(now.getDate())} <strong>· ${['周日', '周一', '周二', '周三', '周四', '周五', '周六'][now.getDay()]}</strong></span>
        ${window.SHENYE_MOBILE_ENTRY ? `<button type="button" class="btn btn-ghost btn-sm" data-open-device-sync>${icon('refresh', 14)} 同步</button>` : ''}
        ${right}
      </div>
    </header>
  `;
}

function statusPill(book) {
  const meta = STATUS_META[book.status] || STATUS_META.reading;
  return `<span class="${meta.className}"><i class="status-dot"></i>${meta.label}</span>`;
}

// ---------- 启动 ----------

function init() {
  state = loadState();
  if (window.SHENYE_MOBILE_ENTRY) document.documentElement.classList.add('mobile-entry');
  applyPreferences();
  buildNav();
  updateDocumentTitle();
  renderShelf();
  scheduleDailyMottoTick();
  persistState(true);

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-open-device-sync]');
    if (!trigger) return;
    event.preventDefault();
    openDeviceSyncModal();
  });

  const syncParam = new URLSearchParams(location.search).get('sync');
  if (syncParam) {
    setTimeout(() => openDeviceSyncModal('join', syncParam), 360);
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden || !state) return;
  ensureDailyMotto();
  if (ui.page === 'shelf') updateHeroMotto();
});

document.addEventListener('DOMContentLoaded', init);

window.addEventListener('beforeunload', () => {
  if (ui.page === 'record') {
    try {
      saveRecordDraftNow();
      if (persistTimer) {
        clearTimeout(persistTimer);
        persistTimer = null;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }
});


// =========================================================
// 书架
// =========================================================

function recommendationKey(title) {
  return String(title || '').toLowerCase().replace(/[《》\s·:：,，.。!！?？'"“”‘’\-—_（）()]/g, '');
}

function recommendationPair(genre, offset, owned, seen = []) {
  const all = RECOMMENDATION_POOL.filter((item) => item.genre === genre && !owned.has(recommendationKey(item.title)));
  const seenKeys = new Set(seen);
  let pool = all.filter((item) => !seenKeys.has(recommendationKey(item.title)));
  if (all.length >= 2 && pool.length < 2) return [];
  if (pool.length < 2) {
    pool = RECOMMENDATION_POOL.filter((item) => !owned.has(recommendationKey(item.title)) && !seenKeys.has(recommendationKey(item.title)) && item.genre !== genre);
  }
  if (pool.length < 2) {
    pool = RECOMMENDATION_POOL.filter((item) => !owned.has(recommendationKey(item.title)) && item.genre !== genre);
  }
  if (!pool.length) return [];
  const start = ((Number(offset) || 0) % pool.length + pool.length) % pool.length;
  return [pool[start], pool[(start + 1) % pool.length]].filter(Boolean);
}

function recommendationPlan() {
  const wish = state.books.filter((book) => book.status === 'wish');
  const basis = wish.length ? wish : state.books;
  const genreMap = new Map();
  basis.forEach((book) => {
    const genre = String(book.genre || '').trim() || '未分类';
    if (!genreMap.has(genre)) genreMap.set(genre, { books: 0, notes: 0 });
    const item = genreMap.get(genre);
    item.books += 1;
    item.notes += notesForBook(book.id).length;
  });
  const topGenre = [...genreMap.entries()]
    .sort((a, b) => b[1].books - a[1].books || b[1].notes - a[1].notes || a[0].localeCompare(b[0], 'zh-CN'))[0]?.[0] || '文学';
  const owned = new Set(state.books.map((book) => recommendationKey(book.title)));
  let sameGenre = RECOMMENDATION_POOL.some((item) => item.genre === topGenre) ? topGenre : '文学';
  if (RECOMMENDATION_POOL.filter((item) => item.genre === sameGenre && !owned.has(recommendationKey(item.title))).length < 2) {
    sameGenre = [...new Set(RECOMMENDATION_POOL.map((item) => item.genre))]
      .find((genre) => RECOMMENDATION_POOL.filter((item) => item.genre === genre && !owned.has(recommendationKey(item.title))).length >= 2) || sameGenre;
  }
  const candidates = RECOMMENDATION_COMPLEMENT[sameGenre] || ['历史', '文学', '哲学'];
  const compGenre = candidates.find((genre) => genre !== sameGenre && RECOMMENDATION_POOL.filter((item) => item.genre === genre && !owned.has(recommendationKey(item.title))).length >= 2)
    || candidates.find((genre) => genre !== sameGenre)
    || '历史';
  return {
    sameGenre,
    compGenre,
    same: recommendationPair(sameGenre, ui.recommendOffsets.same, owned, ui.recommendSeen.same),
    complementary: recommendationPair(compGenre, ui.recommendOffsets.complementary, owned, ui.recommendSeen.complementary),
    baseLabel: wish.length ? '想读清单' : '书架'
  };
}

function recommendationCardMarkup(item, index) {
  return `
    <article class="rec-card">
      <div class="rec-card-top">
        <span class="rec-genre">${escapeHTML(item.genre)}</span>
        <span class="rec-index">0${index + 1}</span>
      </div>
      <h4>${escapeHTML(item.title)}</h4>
      <p class="rec-author">${escapeHTML(item.author)}</p>
      <p class="rec-desc">${escapeHTML(item.description)}</p>
      <blockquote>“${escapeHTML(item.quote)}”</blockquote>
    </article>
  `;
}

function recommendationBlockMarkup(kind, plan) {
  const same = kind === 'same';
  const items = same ? plan.same : plan.complementary;
  const genre = same ? plan.sameGenre : plan.compGenre;
  const reason = same
    ? `从你的${plan.baseLabel}里「${genre}」出发，找两本气质相近的书。`
    : `给「${plan.sameGenre}」的阅读，开一扇「${genre}」的窗。`;
  return `
    <div class="shelf-rec-block" data-rec-block="${kind}" style="--rec-tone:${same ? '#2f6fed' : '#2d8f84'}">
      <div class="rec-block-head">
        <div class="rec-block-copy">
          <p class="rec-kicker">${same ? '同类型' : '互补型'} · ${escapeHTML(genre)}</p>
          <h3>${same ? '同一条河' : '另一扇窗'}</h3>
          <p>${escapeHTML(reason)}</p>
        </div>
        <div class="rec-actions">
          ${items.length ? `<button type="button" class="btn btn-ghost btn-sm" data-rec-shuffle="${kind}">${icon('refresh', 13)} 换一换</button>` : ''}
          <button type="button" class="rec-authority-btn" data-rec-authority="${escapeHTML(genre)}">权威书单 ${icon('external', 12)}</button>
        </div>
      </div>
      <div class="rec-grid">
        ${items.length ? items.map(recommendationCardMarkup).join('') : '<div class="rec-empty">这个方向的推荐已经翻完一轮了，去「权威书单」里继续找。</div>'}
      </div>
    </div>
  `;
}

function recommendationMarkup() {
  const plan = recommendationPlan();
  return `
    <section class="shelf-recommend" id="shelfRecommendations" aria-labelledby="shelfRecommendTitle">
      <div class="rec-intro">
        <div>
          <p class="eyebrow">Next reads</p>
          <h2 id="shelfRecommendTitle">下一步，读什么</h2>
          <p>从${plan.baseLabel}里长出来的两条小路：一条靠近你已经喜欢的，一条带你去没走过的地方。</p>
        </div>
      </div>
      ${recommendationBlockMarkup('same', plan)}
      ${recommendationBlockMarkup('complementary', plan)}
    </section>
  `;
}

function openRecommendationAuthority(genre) {
  const value = String(genre || '文学');
  const links = [
    { label: '国家图书馆 · 文津图书奖', note: '权威评审书单', url: 'https://wenjin.nlc.cn/' },
    { label: '豆瓣读书 Top 250', note: '读者长期票选', url: 'https://book.douban.com/top250' },
    { label: '茅盾文学奖 · 维基百科', note: '长篇小说奖项', url: 'https://zh.wikipedia.org/wiki/茅盾文学奖' },
    { label: 'Open Library', note: `搜索 ${value}`, url: `https://openlibrary.org/search?q=${encodeURIComponent(value)}` },
    { label: 'Google Books', note: `${value} 经典`, url: `https://www.google.com/search?tbm=bks&q=${encodeURIComponent(`${value} 经典`)}` },
    { label: 'Bing · 权威推荐书单', note: `${value} 书单`, url: `https://www.bing.com/search?q=${encodeURIComponent(`${value} 权威 推荐书单`)}` }
  ];
  openModal({
    eyebrow: 'TRUSTED LISTS',
    title: '去更权威的书单里逛逛',
    subtitle: `给「${value}」找下一本，不急着做决定。`,
    body: `
      <p class="rec-authority-intro">推荐只是起点。想看得更远，可以去这些书单和资料库里继续翻。</p>
      <div class="rec-authority-list">
        ${links.map((link) => `
          <a class="rec-authority-link" href="${escapeHTML(link.url)}" target="_blank" rel="noopener noreferrer">
            <span><strong>${escapeHTML(link.label)}</strong><em>${escapeHTML(link.note)}</em></span>
            ${icon('external', 14)}
          </a>
        `).join('')}
      </div>
      <p class="rec-authority-help">链接会在新标签页打开；不会离开深页，也不会自动上传你的阅读数据。</p>
    `,
    footer: '<button type="button" class="btn btn-soft" data-close="modal">回到书架</button>'
  });
}

function renderShelf() {
  ensureDailyMotto();
  const counts = {
    reading: state.books.filter((b) => b.status === 'reading').length,
    wish: state.books.filter((b) => b.status === 'wish').length,
    done: state.books.filter((b) => b.status === 'done').length
  };
  const books = state.books.filter((b) => b.status === ui.shelfTab);
  const reading = readingNotes();
  const totalNotes = reading.length;
  const totalExcerpts = reading.filter(hasExcerpt).length;
  const lastActive = reading.length
    ? sortNotesDesc(reading)[0].createdAt
    : null;

  const tabs = [
    { key: 'reading', label: '在读' },
    { key: 'wish', label: '想读' },
    { key: 'done', label: '已读' }
  ];

  const rows = books.map((book, index) => {
    const progress = bookProgress(book);
    const chapterLabel = book.totalChapters
      ? `第 ${Math.min(book.currentChapter, book.totalChapters)} / ${book.totalChapters} 章`
      : '章节未设置';
    const last = bookLastActive(book.id);
    return `
      <article class="shelf-row" data-book-id="${escapeHTML(book.id)}" tabindex="0" role="button" aria-label="打开《${escapeHTML(book.title)}》的记录">
        ${coverMarkup(book, { seal: String(index + 1).padStart(2, '0'), editId: book.id })}
        <div class="book-info">
          <div class="book-title-line">
            <h3 class="book-title">${escapeHTML(book.title)}</h3>
            ${statusPill(book)}
          </div>
          <p class="book-author">
            <span>${escapeHTML(book.author || '佚名')}</span>
            <i class="dot"></i>
            <span>${escapeHTML(book.genre || '未分类')}</span>
            ${last ? `<i class="dot"></i><span>上次记录 ${relativeDay(last)}</span>` : ''}
            <button type="button" class="cover-inline-btn" data-cover-edit="${escapeHTML(book.id)}" title="更换封面图片">
              ${icon('image', 11)} 换封面
            </button>
          </p>
          <div class="book-progress ${book.status === 'done' ? 'is-done' : ''}">
            <div class="progress-labels">
              <span>${chapterLabel}</span>
              <strong>${progress}%</strong>
            </div>
            <div class="progress-track" aria-label="阅读进度 ${progress}%"><span class="progress-fill" style="--progress:${progress}%"></span></div>
          </div>
        </div>
        <div class="book-metrics" aria-label="书籍数据">
          <div class="book-metric">
            <span class="book-metric-label">总章节</span>
            <span class="book-metric-value">${book.totalChapters || '—'}${book.totalChapters ? '<small>章</small>' : ''}</span>
          </div>
          <div class="book-metric">
            <span class="book-metric-label">阅读进度</span>
            <span class="book-metric-value accent">${progress}<small>%</small></span>
          </div>
          <div class="book-metric">
            <span class="book-metric-label">摘录条数</span>
            <span class="book-metric-value">${excerptCount(book.id)}<small>条</small></span>
          </div>
        </div>
        <button class="icon-btn shelf-more" type="button" data-book-more="${escapeHTML(book.id)}" aria-label="管理《${escapeHTML(book.title)}》">
          ${icon('more', 19)}
        </button>
      </article>
    `;
  }).join('');

  mainEl.innerHTML = `
    <div class="page shelf-page">
      ${topbarMarkup(`
        <button type="button" class="btn btn-primary" data-import-book>
          ${icon('plus', 17)}<span>导入书籍</span>
        </button>
      `)}

      <section class="hero">
        <div class="hero-copy">
          <p class="eyebrow">Your private reading room</p>
          <h1>我的<em>书架</em></h1>
          <div class="hero-motto-row" data-motto-row>
            <button type="button" class="hero-motto-text" data-edit-motto title="选择或自定义今日句子" aria-label="选择或自定义今日句子">“${escapeHTML(state.motto.text || DEFAULT_HOME_SENTENCE)}”</button>
            <button type="button" class="motto-shuffle" data-shuffle-motto title="随机换一句" aria-label="随机换一句">${icon('refresh', 14)}</button>
          </div>
        </div>
        <aside class="hero-aside" aria-label="阅读寄语">
          <span class="quote-glyph">“</span>
          <div>
            <p>读书是在别人思想的帮助下，建立起自己的思想。</p>
            <span>— 尼古拉·鲁巴金</span>
          </div>
        </aside>
      </section>

      <section class="shelf-panel" aria-label="书架列表">
        <div class="shelf-toolbar">
          <div class="segmented" role="tablist" aria-label="阅读状态">
            ${tabs.map((tab) => `
              <button type="button" role="tab" data-shelf-tab="${tab.key}" class="${ui.shelfTab === tab.key ? 'active' : ''}" aria-selected="${ui.shelfTab === tab.key}">
                ${tab.label}<span class="seg-count">${counts[tab.key]}</span>
              </button>
            `).join('')}
          </div>
          <div class="shelf-meta">
            <span>${totalNotes} 条记录</span>
            <i class="dot" style="width:3px;height:3px;border-radius:50%;background:var(--muted-2)"></i>
            <span>${totalExcerpts} 条摘录</span>
            ${lastActive ? `<i class="dot" style="width:3px;height:3px;border-radius:50%;background:var(--muted-2)"></i><span>最近 ${relativeDay(lastActive)}</span>` : ''}
          </div>
        </div>
        <div class="shelf-list" role="tabpanel">
          ${rows || `
            <div class="empty-state">
              <span class="empty-art">${icon(ui.shelfTab === 'wish' ? 'star' : 'book', 30)}</span>
              <h3>${ui.shelfTab === 'wish' ? '想读的书，还在路上' : ui.shelfTab === 'done' ? '还没有读完的书' : '书架空着，正等你放一本书'}</h3>
              <p>${ui.shelfTab === 'wish' ? '遇到心动的书名，就先把它放进来。' : '导入一本书，或者从想读里挑一本开始。'}</p>
              <button type="button" class="btn btn-soft" data-import-book>${icon('plus', 16)} 导入第一本书</button>
            </div>
          `}
        </div>
        ${ui.shelfTab === 'wish' ? recommendationMarkup() : ''}
        <div class="shelf-foot">
          <span>${icon('book', 14)} 点击任意横栏，开始记录这本书</span>
          <span>${icon('shield', 14)} 数据仅保存在此浏览器</span>
        </div>
      </section>
    </div>
  `;

  bindShelfEvents();
}

function bindShelfEvents() {
  mainEl.querySelectorAll('[data-shelf-tab]').forEach((button) => {
    button.addEventListener('click', () => {
      ui.shelfTab = button.dataset.shelfTab;
      renderShelf();
    });
  });

  mainEl.querySelectorAll('[data-import-book]').forEach((button) => {
    button.addEventListener('click', () => openImportBookModal());
  });

  mainEl.querySelectorAll('[data-book-id]').forEach((row) => {
    row.addEventListener('click', (event) => {
      if (event.target.closest('[data-book-more]')) return;
      openRecordFor(row.dataset.bookId);
    });
    row.addEventListener('keydown', (event) => {
      if (event.target.closest('button')) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openRecordFor(row.dataset.bookId);
      }
    });
  });

  mainEl.querySelectorAll('[data-book-more]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      openBookActions(button.dataset.bookMore);
    });
  });

  mainEl.querySelectorAll('[data-cover-edit]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      openCoverEditor(button.dataset.coverEdit);
    });
  });

  mainEl.querySelector('[data-edit-motto]')?.addEventListener('click', openMottoPicker);
  mainEl.querySelector('[data-shuffle-motto]')?.addEventListener('click', shuffleMotto);

  mainEl.querySelector('#shelfRecommendations')?.addEventListener('click', (event) => {
    const shuffle = event.target.closest('[data-rec-shuffle]');
    if (shuffle) {
      const kind = shuffle.dataset.recShuffle;
      if (kind !== 'same' && kind !== 'complementary') return;
      const block = mainEl.querySelector(`[data-rec-block="${kind}"]`);
      if (!block) return;
      const oldTitles = [...block.querySelectorAll('.rec-card h4')].map((item) => recommendationKey(item.textContent));
      ui.recommendSeen[kind] = [...new Set([...(ui.recommendSeen[kind] || []), ...oldTitles])];
      ui.recommendOffsets[kind] += 2;
      block.outerHTML = recommendationBlockMarkup(kind, recommendationPlan());
      let nextBlock = mainEl.querySelector(`[data-rec-block="${kind}"]`);
      let nextTitles = nextBlock ? [...nextBlock.querySelectorAll('.rec-card h4')].map((item) => recommendationKey(item.textContent)) : [];
      if (!nextTitles.length) {
        ui.recommendSeen[kind] = [];
        ui.recommendOffsets[kind] = 0;
        nextBlock = mainEl.querySelector(`[data-rec-block="${kind}"]`);
        if (nextBlock) nextBlock.outerHTML = recommendationBlockMarkup(kind, recommendationPlan());
        const resetBlock = mainEl.querySelector(`[data-rec-block="${kind}"]`);
        const resetHasCards = Boolean(resetBlock?.querySelector('.rec-card'));
        if (resetHasCards) {
          const authorityGenre = resetBlock.querySelector('[data-rec-authority]')?.dataset.recAuthority || '';
          const note = document.createElement('div');
          note.className = 'rec-cycle-note';
          note.innerHTML = `这个方向已翻完一轮，回到最初推荐。更多好书请继续查看 <button type="button" data-rec-authority="${escapeHTML(authorityGenre)}">权威书单 ↗</button>`;
          resetBlock.appendChild(note);
        }
        showToast(
          resetHasCards
            ? '这一方向的书翻完一轮，已回到最初推荐；更多好书请继续翻「权威书单」'
            : '这个方向暂时没有可推荐的新书，请继续翻「权威书单」',
          { type: 'info' }
        );
      }
      return;
    }
    const authority = event.target.closest('[data-rec-authority]');
    if (authority) openRecommendationAuthority(authority.dataset.recAuthority);
  });
}

function updateHeroMotto(animate = false) {
  const button = mainEl.querySelector('[data-edit-motto]');
  const row = mainEl.querySelector('[data-motto-row]');
  if (!button || !row) return;
  button.textContent = `“${state.motto?.text || DEFAULT_HOME_SENTENCE}”`;
  if (animate) {
    row.classList.remove('is-changing');
    void row.offsetWidth;
    row.classList.add('is-changing');
    setTimeout(() => row.classList.remove('is-changing'), 520);
  }
}

function openMottoPicker() {
  ensureDailyMotto();
  const currentId = state.motto?.noteId;
  const sentences = sortNotesDesc(sentenceNotes());
  const rows = sentences.map((note) => {
    const text = sentenceText(note);
    return `
      <button type="button" class="motto-pick-item ${note.id === currentId ? 'is-current' : ''}" data-motto-note="${escapeHTML(note.id)}">
        <span class="motto-pick-mark">“</span>
        <span class="motto-pick-copy">${escapeHTML(text)}</span>
        <span class="motto-pick-end">${note.id === currentId ? icon('check', 14) : icon('chevronRight', 14)}</span>
      </button>
    `;
  }).join('');

  openModal({
    eyebrow: 'DAILY SENTENCE',
    title: '今天，想读哪一句？',
    subtitle: '从句子库挑一句，或者写下此刻想留给自己的话。每天首次打开会更新的。',
    size: 'wide',
    body: `
      <div class="motto-current-box">
        <span class="motto-current-label">今日正在使用</span>
        <p>“${escapeHTML(state.motto?.text || DEFAULT_HOME_SENTENCE)}”</p>
      </div>
      <div class="motto-section-head">
        <div>
          <strong>句子库</strong>
          <span>${sentences.length} 句 · 点击即可换用</span>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" data-manage-sentences>${icon('note', 14)} 管理句子库</button>
      </div>
      <div class="motto-pick-list">
        ${rows || `<div class="motto-empty">${icon('quote', 22)}<p>句子库还是空的，先写下第一句吧。</p></div>`}
      </div>
      <form class="motto-custom-form" id="mottoCustomForm">
        <div class="form-section-title">自定义一句</div>
        <div class="motto-custom-row">
          <textarea id="mottoCustomText" maxlength="180" rows="2" placeholder="写下一句想放在首页的话…" aria-label="自定义今日句子"></textarea>
          <button type="submit" class="btn btn-primary">${icon('plus', 15)} 保存并设为今日</button>
        </div>
        <p class="field-hint">自定义的句子会同时存入「笔记 → 句子库」，以后仍可选用。</p>
      </form>
    `,
    footer: `
      <button type="button" class="btn btn-ghost" data-close="modal">取消</button>
    `,
    onOpen(root) {
      root.querySelector('[data-manage-sentences]')?.addEventListener('click', () => {
        closeModal({ dismiss: false });
        ui.notesGroup = SENTENCE_GROUP_ID;
        navigateTo('notes');
      });

      root.querySelectorAll('[data-motto-note]').forEach((button) => {
        button.addEventListener('click', () => {
          const note = sentenceNotes().find((item) => item.id === button.dataset.mottoNote);
          if (!note) return;
          if (!setMottoFromSentence(note)) {
            showToast('这句话暂时无法读取', { type: 'error' });
            return;
          }
          closeModal({ dismiss: false });
          updateHeroMotto(true);
          showToast('已换上这一句');
        });
      });

      root.querySelector('#mottoCustomForm')?.addEventListener('submit', (event) => {
        event.preventDefault();
        const input = root.querySelector('#mottoCustomText');
        const text = input.value.trim();
        if (!text) {
          input.focus();
          showToast('先写下一句话吧', { type: 'info' });
          return;
        }
        const note = makeSentenceNote(text);
        state.notes.unshift(note);
        setMottoFromSentence(note, 'custom');
        closeModal({ dismiss: false });
        updateHeroMotto(true);
        showToast('已存入句子库，并设为今日句子');
      });
    }
  });
}

function openRecordFor(bookId) {
  if (!bookId) return;
  ui.recordContext = { bookId, editingNoteId: null };
  ui.editingNoteId = null;
  ui.recordDirty = false;
  navigateTo('record');
}

function openBookActions(bookId) {
  const book = getBook(bookId);
  if (!book) return;
  const notes = notesForBook(book.id);
  const progress = bookProgress(book);
  openModal({
    title: '书籍管理',
    subtitle: `《${book.title}》 · ${book.author || '佚名'}`,
    size: 'small',
    body: `
      <div class="book-action-head">
        <div class="book-action-cover">${coverMarkup(book)}</div>
        <div class="book-action-copy">
          <span class="${STATUS_META[book.status].className}">${STATUS_META[book.status].label}</span>
          <h3>${escapeHTML(book.title)}</h3>
          <p>${escapeHTML(book.author || '佚名')} · ${book.totalChapters || 0} 章 · 阅读 ${progress}%</p>
          <p>${notes.length} 条记录 · ${excerptCount(book.id)} 条摘录</p>
        </div>
      </div>
      <div class="manual-list book-actions-list">
        <button type="button" class="manual-item" data-book-action="record">
          <span class="manual-index">${icon('pen', 13)}</span>
          <span class="manual-item-copy"><strong>记录一条书摘</strong><span>写下新的摘录与心得</span></span>
          ${icon('chevronRight', 15, 'manual-arrow')}
        </button>
        <button type="button" class="manual-item" data-book-action="detail">
          <span class="manual-index">${icon('info', 13)}</span>
          <span class="manual-item-copy"><strong>书籍详情与相关资料</strong><span>简介、进度、联网检索</span></span>
          ${icon('chevronRight', 15, 'manual-arrow')}
        </button>
        <button type="button" class="manual-item" data-book-action="edit">
          <span class="manual-index">${icon('edit', 13)}</span>
          <span class="manual-item-copy"><strong>编辑书籍信息</strong><span>书名、作者、章节与阅读状态</span></span>
          ${icon('chevronRight', 15, 'manual-arrow')}
        </button>
        <button type="button" class="manual-item" data-book-action="cover">
          <span class="manual-index">${icon('image', 13)}</span>
          <span class="manual-item-copy"><strong>更换封面图片</strong><span>系统图库、本地上传或联网查找</span></span>
          ${icon('chevronRight', 15, 'manual-arrow')}
        </button>
        <button type="button" class="manual-item danger" data-book-action="remove">
          <span class="manual-index">${icon('trash', 13)}</span>
          <span class="manual-item-copy"><strong>移出书架</strong><span>相关笔记会保留为「随笔」</span></span>
          ${icon('chevronRight', 15, 'manual-arrow')}
        </button>
      </div>
    `,
    onOpen(root) {
      root.querySelector('[data-book-action="record"]')?.addEventListener('click', () => {
        closeModal({ dismiss: false });
        openRecordFor(book.id);
      });
      root.querySelector('[data-book-action="detail"]')?.addEventListener('click', () => {
        closeModal({ dismiss: false });
        openBookDetail(book.id);
      });
      root.querySelector('[data-book-action="edit"]')?.addEventListener('click', () => {
        closeModal({ dismiss: false });
        openImportBookModal(book);
      });
      root.querySelector('[data-book-action="cover"]')?.addEventListener('click', () => {
        closeModal({ dismiss: false });
        openCoverEditor(book.id);
      });
      root.querySelector('[data-book-action="remove"]')?.addEventListener('click', async () => {
        closeModal({ dismiss: false });
        const confirmed = await confirmDialog({
          title: '移出书架',
          message: `将《${escapeHTML(book.title)}》移出书架？这本书的 ${notes.length} 条笔记会保留下来，并转为「随笔」。`,
          confirmText: '移出书架',
          danger: true
        });
        if (!confirmed) return;
        state.notes.forEach((note) => {
          if (note.bookId === book.id) note.bookId = null;
        });
        state.books = state.books.filter((b) => b.id !== book.id);
        persistState(true);
        renderShelf();
        showToast('已移出书架，相关笔记已转为随笔', { type: 'info' });
      });
    }
  });
}

function openImportBookModal(book = null) {
  const isEdit = Boolean(book);
  const initialStatus = book?.status || 'reading';
  let draftCover = book ? JSON.parse(JSON.stringify(book.cover)) : {
    type: 'preset',
    preset: state.books.length % 2,
    src: '',
    zoom: 1,
    posX: 50,
    posY: 50,
    showTitle: true
  };
  let localCover = draftCover;
  let currentBook = book ? { ...book } : {
    title: '',
    author: '',
    cover: draftCover,
    status: initialStatus
  };
  let lookupRequest = 0;

  const body = `
    <form id="bookImportForm" class="import-layout" novalidate>
      <div class="form-grid">
        <div class="field full">
          <label for="bookTitle">书名 <span class="req">*</span></label>
          <input id="bookTitle" name="title" type="text" maxlength="60" autocomplete="off" placeholder="例如：百年孤独" value="${escapeHTML(book?.title || '')}" required>
        </div>
        <div class="field">
          <label for="bookAuthor">作者</label>
          <input id="bookAuthor" name="author" type="text" maxlength="50" autocomplete="off" placeholder="作者姓名" value="${escapeHTML(book?.author || '')}">
        </div>
        <div class="field">
          <label for="bookGenre">类型</label>
          <input id="bookGenre" name="genre" type="text" maxlength="24" list="genreSuggestions" placeholder="文学 / 历史 / 社科…" value="${escapeHTML(book?.genre || '')}">
          <datalist id="genreSuggestions">
            <option value="文学"></option><option value="历史"></option><option value="经济与社科"></option>
            <option value="心理学"></option><option value="科幻"></option><option value="传记"></option>
            <option value="哲学"></option><option value="艺术"></option><option value="科普"></option>
          </datalist>
        </div>
        <div class="field">
          <label for="bookChapters">总章节</label>
          <input id="bookChapters" name="totalChapters" type="number" min="0" max="9999" step="1" inputmode="numeric" placeholder="0" value="${book?.totalChapters || ''}">
        </div>
        <div class="field">
          <label for="bookCurrent">当前章节</label>
          <input id="bookCurrent" name="currentChapter" type="number" min="0" max="9999" step="1" inputmode="numeric" placeholder="0" value="${book?.currentChapter || ''}">
        </div>
        <div class="field">
          <label for="bookStatus">阅读状态</label>
          <select id="bookStatus" name="status">
            <option value="reading" ${initialStatus === 'reading' ? 'selected' : ''}>在读</option>
            <option value="wish" ${initialStatus === 'wish' ? 'selected' : ''}>想读</option>
            <option value="done" ${initialStatus === 'done' ? 'selected' : ''}>已读</option>
          </select>
        </div>
        <div class="field">
          <label for="bookTags">标签</label>
          <input id="bookTags" name="tags" type="text" maxlength="80" placeholder="用逗号分隔，如：拉美文学, 经典" value="${escapeHTML((book?.tags || []).join(', '))}">
        </div>
        <div class="field full">
          <label for="bookDescription">书籍简介</label>
          <textarea id="bookDescription" name="description" maxlength="600" placeholder="写下一点关于这本书的印象，或从网络资料中带入。">${escapeHTML(book?.description || '')}</textarea>
        </div>
        <div class="field full">
          <p class="field-hint">书籍信息只保存在你的浏览器中。联网检索会同时查询 Open Library 与 Google Books，帮助补充作者、简介、标签与封面。</p>
        </div>
      </div>
      <aside class="import-side">
        <div class="import-cover-preview" id="importCoverPreview">${coverMarkup(currentBook)}</div>
        <p class="import-cover-caption">${isEdit ? '保存后点击封面即可更换图片' : '导入后点击封面即可更换图片'}</p>
        <button type="button" class="btn btn-soft btn-sm btn-block lookup-btn" id="lookupBookBtn">${icon('sparkles', 15)} 联网查找资料</button>
        <div class="lookup-results" id="lookupResults">
          <p class="lookup-empty">输入书名后，可同时从 Open Library 与 Google Books 匹配作者、简介、标签与封面。</p>
        </div>
        <div class="external-caption" id="externalCaption">也可以前往：</div>
        <div class="external-mini-links" id="externalMiniLinks">${externalBookLinks('', '').map((link) => `<a href="${link.url}" target="_blank" rel="noopener noreferrer">${escapeHTML(link.label)}</a>`).join('')}</div>
      </aside>
    </form>
  `;

  openModal({
    eyebrow: isEdit ? 'EDIT BOOK' : 'IMPORT A BOOK',
    title: isEdit ? '编辑书籍信息' : '导入一本书',
    subtitle: isEdit ? '修改书架上的这本书。' : '把它放进书架，从今天开始留下页边的声音。',
    body,
    footer: `
      <span class="footer-note">${isEdit ? '修改会立即生效' : '可随时编辑或移出书架'}</span>
      <button type="button" class="btn btn-ghost" data-close="modal">取消</button>
      <button type="submit" form="bookImportForm" class="btn btn-primary">${icon('check', 16)} ${isEdit ? '保存修改' : '导入书架'}</button>
    `,
    size: 'wide',
    onOpen(root) {
      const form = root.querySelector('#bookImportForm');
      const titleInput = form.querySelector('[name="title"]');
      const authorInput = form.querySelector('[name="author"]');
      const coverPreview = root.querySelector('#importCoverPreview');

      const updatePreview = () => {
        currentBook = {
          ...currentBook,
          title: titleInput.value.trim() || '未命名',
          author: authorInput.value.trim(),
          cover: localCover
        };
        coverPreview.innerHTML = coverMarkup(currentBook);
        const query = titleInput.value.trim();
        root.querySelector('#externalMiniLinks').innerHTML = externalBookLinks(query, authorInput.value.trim())
          .map((link) => `<a href="${link.url}" target="_blank" rel="noopener noreferrer">${escapeHTML(link.label)}</a>`)
          .join('');
      };

      titleInput.addEventListener('input', updatePreview);
      authorInput.addEventListener('input', updatePreview);

      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const title = titleInput.value.trim();
        if (!title) {
          titleInput.focus();
          titleInput.closest('.field')?.classList.add('has-error');
          showToast('请先写下书名', { type: 'error' });
          return;
        }
        const totalChapters = clamp(Number(form.querySelector('[name="totalChapters"]').value) || 0, 0, 9999);
        let currentChapter = clamp(Number(form.querySelector('[name="currentChapter"]').value) || 0, 0, 9999);
        const status = form.querySelector('[name="status"]').value;
        if (status === 'done') currentChapter = totalChapters || currentChapter;
        if (totalChapters && currentChapter > totalChapters) currentChapter = totalChapters;
        const fields = {
          title,
          author: authorInput.value.trim(),
          translator: currentBook.translator || '',
          genre: form.querySelector('[name="genre"]').value.trim(),
          tags: form.querySelector('[name="tags"]').value.split(/[,，]/).map((t) => t.trim()).filter(Boolean).slice(0, 10),
          description: form.querySelector('[name="description"]').value.trim(),
          totalChapters,
          currentChapter,
          status,
          cover: localCover
        };
        if (isEdit) {
          Object.assign(book, fields);
          if (status === 'done' && !book.finishedAt) book.finishedAt = new Date().toISOString();
          if (status !== 'done') book.finishedAt = null;
          showToast('书籍信息已更新');
        } else {
          const newBook = {
            id: uid('bk'),
            ...fields,
            createdAt: new Date().toISOString(),
            startedAt: status === 'reading' ? new Date().toISOString() : null,
            finishedAt: status === 'done' ? new Date().toISOString() : null
          };
          state.books.unshift(newBook);
          ui.shelfTab = status;
          showToast('新书已放进书架');
        }
        persistState(true);
        closeModal({ dismiss: false });
        renderShelf();
      });

      root.querySelector('#lookupBookBtn').addEventListener('click', async () => {
        const title = titleInput.value.trim();
        if (!title) {
          titleInput.focus();
          showToast('先输入书名，再联网查找', { type: 'info' });
          return;
        }
        const requestId = ++lookupRequest;
        const resultsEl = root.querySelector('#lookupResults');
        resultsEl.innerHTML = `<div class="lookup-loading"><span class="spinner"></span>正在 Open Library 与 Google Books 中查找「${escapeHTML(title)}」…</div>`;
        try {
          const docs = await searchOnlineBooks(title, authorInput.value.trim(), 10);
          if (requestId !== lookupRequest) return;
          if (!docs.length) {
            resultsEl.innerHTML = `<p class="lookup-empty">两个书库暂时都没有返回匹配资料。你可以继续手动填写，或通过下方外部站点查找。</p>`;
            return;
          }
          resultsEl.innerHTML = docs.map((doc, index) => {
            const coverUrl = doc.coverUrl
              ? doc.coverUrl.replace(/-L\.jpg$/i, '-M.jpg')
              : '';
            return `
              <button type="button" class="lookup-result" data-lookup-index="${index}">
                ${coverUrl ? `<img src="${escapeHTML(coverUrl)}" alt="" loading="lazy" onerror="this.style.display='none'">` : `<span class="ol-cover-placeholder">书</span>`}
                <span class="lookup-result-copy">
                  <strong>${escapeHTML(doc.title || '未命名')}</strong>
                  <span><em class="lookup-source">${escapeHTML(doc.source)}</em>${escapeHTML(doc.authors.slice(0, 2).join(' / ') || '作者未知')}${doc.year ? ` · ${doc.year}` : ''}${doc.pages ? ` · ${doc.pages} 页` : ''}</span>
                  ${doc.subjects.length ? `<span class="lookup-subjects">${doc.subjects.slice(0, 2).map((subject) => escapeHTML(subject)).join(' · ')}</span>` : ''}
                </span>
              </button>
            `;
          }).join('');
          resultsEl.querySelectorAll('[data-lookup-index]').forEach((button) => {
            button.addEventListener('click', () => {
              const doc = docs[Number(button.dataset.lookupIndex)];
              if (!doc) return;
              titleInput.value = doc.title || titleInput.value;
              const authors = doc.authors.join(' / ');
              if (authors) authorInput.value = authors;
              const tagsInput = form.querySelector('[name="tags"]');
              if (doc.subjects.length && !tagsInput.value.trim()) tagsInput.value = doc.subjects.slice(0, 4).join(', ');
              const genreInput = form.querySelector('[name="genre"]');
              if (doc.subjects.length && !genreInput.value.trim()) genreInput.value = doc.subjects[0].slice(0, 24);
              const descriptionInput = form.querySelector('[name="description"]');
              if (doc.description) {
                descriptionInput.value = doc.description.slice(0, 600);
              } else if (doc.subjects.length || doc.year) {
                descriptionInput.value = [
                  doc.year ? `首次出版于 ${doc.year}。` : '',
                  doc.subjects.length ? `主题：${doc.subjects.slice(0, 5).join('、')}。` : ''
                ].filter(Boolean).join('');
              }
              if (doc.coverUrl) {
                localCover = {
                  ...localCover,
                  type: 'image',
                  src: doc.coverUrl,
                  zoom: 1,
                  posX: 50,
                  posY: 50,
                  showTitle: true
                };
              }
              currentBook.translator = '';
              updatePreview();
              showToast(`资料来自 ${doc.source}，可继续修改`);
            });
          });
        } catch (err) {
          if (requestId !== lookupRequest) return;
          console.warn(err);
          const reason = err.name === 'AbortError' ? '联网检索超时。' : '联网查找暂时没有成功。';
          resultsEl.innerHTML = `<p class="lookup-empty">${reason}你仍然可以手动填写，或通过下方链接继续查找。</p>`;
        }
      });

      updatePreview();
    }
  });
}

function externalBookLinks(title = '', author = '') {
  const query = [title, author].filter(Boolean).join(' ').trim() || '读书';
  return [
    { label: '豆瓣', url: `https://search.douban.com/book/subject_search?search_text=${encodeURIComponent(query)}` },
    { label: '维基百科', url: `https://zh.wikipedia.org/w/index.php?search=${encodeURIComponent(query)}` },
    { label: 'Open Library', url: `https://openlibrary.org/search?q=${encodeURIComponent(query)}` },
    { label: 'Google Books', url: `https://www.google.com/search?tbm=bks&q=${encodeURIComponent(query)}` },
    { label: 'Internet Archive', url: `https://archive.org/search?query=${encodeURIComponent(query)}` },
    { label: '更多书评', url: `https://www.bing.com/search?q=${encodeURIComponent(`${query} 书评 解读`)}` }
  ];
}

function openBookDetail(bookId) {
  const book = getBook(bookId);
  if (!book) return;
  const notes = sortNotesDesc(notesForBook(bookId));
  const progress = bookProgress(book);
  const links = externalBookLinks(book.title, book.author);
  openModal({
    eyebrow: 'BOOK PROFILE',
    title: book.title,
    subtitle: `${book.author || '佚名'}${book.translator ? ` · ${book.translator} 译` : ''}`,
    size: 'wide',
    body: `
      <div class="book-detail-layout">
        <div class="book-detail-cover">${coverMarkup(book, { seal: '·' })}</div>
        <div class="book-detail-copy">
          <div class="book-detail-badges">
            ${statusPill(book)}
            <span class="pill pill-muted">${escapeHTML(book.genre || '未分类')}</span>
            ${book.tags.slice(0, 3).map((tag) => `<span class="pill pill-muted">#${escapeHTML(tag)}</span>`).join('')}
          </div>
          <div class="book-detail-meta">
            <div><span>总章节</span><strong>${book.totalChapters || '—'}</strong></div>
            <div><span>阅读进度</span><strong>${progress}%</strong></div>
            <div><span>摘录条数</span><strong>${excerptCount(bookId)}</strong></div>
            <div><span>全部记录</span><strong>${notes.length}</strong></div>
          </div>
          <div class="book-progress" style="margin-top:15px">
            <div class="progress-labels"><span>第 ${book.currentChapter || 0} / ${book.totalChapters || 0} 章</span><strong>${progress}%</strong></div>
            <div class="progress-track"><span class="progress-fill" style="--progress:${progress}%"></span></div>
          </div>
          <p class="book-detail-description">${escapeHTML(book.description || '还没有写下简介。你可以在“编辑书籍信息”里补充它。')}</p>
          <div class="book-detail-resources">
            <span class="book-detail-resource-label">${icon('compass', 13)} 关联资料</span>
            <div class="resource-links">
              ${links.map((link) => `<a class="resource-link" href="${link.url}" target="_blank" rel="noopener noreferrer">${escapeHTML(link.label)} ${icon('external', 10)}</a>`).join('')}
            </div>
          </div>
        </div>
      </div>
      <div class="book-detail-notes">
        <div class="form-section-title">最近记录</div>
        ${notes.length ? `
          <div class="book-detail-note-list">
            ${notes.slice(0, 3).map((note) => `
              <button type="button" class="book-detail-note" data-open-note="${escapeHTML(note.id)}">
                <span class="note-detail-mini-date">${fmtDate(note.createdAt)}</span>
                <span class="note-detail-mini-text">${escapeHTML(htmlToExcerpt(note.excerpt || note.thought, 76))}</span>
                ${icon('chevronRight', 13)}
              </button>
            `).join('')}
          </div>
        ` : `<p class="lookup-empty">还没有记录。写下第一条摘录吧。</p>`}
      </div>
    `,
    footer: `
      <button type="button" class="btn btn-ghost" data-close="modal">关闭</button>
      <button type="button" class="btn btn-soft" data-book-detail-cover>${icon('image', 15)} 更换封面</button>
      <button type="button" class="btn btn-primary" data-book-detail-record>${icon('pen', 15)} 开始记录</button>
    `,
    onOpen(root) {
      root.querySelector('[data-book-detail-record]')?.addEventListener('click', () => {
        closeModal({ dismiss: false });
        openRecordFor(book.id);
      });
      root.querySelector('[data-book-detail-cover]')?.addEventListener('click', () => {
        closeModal({ dismiss: false });
        openCoverEditor(book.id);
      });
      root.querySelectorAll('[data-open-note]').forEach((btn) => {
        btn.addEventListener('click', () => {
          closeModal({ dismiss: false });
          openNoteDetail(btn.dataset.openNote);
        });
      });
    }
  });
}

function openCoverEditor(bookId) {
  const book = getBook(bookId);
  if (!book) return;
  let tempCover = JSON.parse(JSON.stringify(book.cover));
  const initialSystem = SYSTEM_COVERS.some((cover) => cover.src === tempCover.src);
  let activeTab = tempCover.type === 'image'
    ? (initialSystem ? 'system' : /^https?:/i.test(tempCover.src) ? 'online' : 'upload')
    : 'system';
  let onlineLoaded = false;
  let onlineLoading = false;
  let onlineResults = [];

  const body = `
    <div class="cover-editor">
      <div class="cover-stage">
        <div id="coverEditorPreview">${coverMarkup({ ...book, cover: tempCover }, { seal: '·' })}</div>
        <p>封面会以 2:3 的比例展示</p>
      </div>
      <div class="cover-controls">
        <div class="cover-tabs" role="tablist">
          <button type="button" data-cover-tab="system" class="${activeTab === 'system' ? 'active' : ''}">系统图库</button>
          <button type="button" data-cover-tab="upload" class="${activeTab === 'upload' ? 'active' : ''}">上传图片</button>
          <button type="button" data-cover-tab="preset" class="${activeTab === 'preset' ? 'active' : ''}">预设封面</button>
          <button type="button" data-cover-tab="online" class="${activeTab === 'online' ? 'active' : ''}">联网封面</button>
        </div>
        <div class="cover-tab-panel" data-cover-panel="system" ${activeTab === 'system' ? '' : 'hidden'}>
          <div class="system-cover-grid">
            ${SYSTEM_COVERS.map((cover) => `
              <button type="button" class="system-cover-swatch ${cover.src === tempCover.src ? 'active' : ''}" data-system-cover="${escapeHTML(cover.src)}" aria-label="使用系统封面：${escapeHTML(cover.label)}">
                <img src="${escapeHTML(cover.src)}" alt="" loading="lazy">
                <span>${escapeHTML(cover.label)}</span>
              </button>
            `).join('')}
          </div>
          <p class="cover-tip">选择一张深页系统图片，书名会自动叠加。也可以在下方调整构图。</p>
        </div>
        <div class="cover-tab-panel" data-cover-panel="upload" ${activeTab === 'upload' ? '' : 'hidden'}>
          <label class="upload-drop" for="coverUploadInput">
            ${icon('upload', 24)}
            <strong>从自己的图库选择一张图片</strong>
            <span>支持 JPG、PNG，自动压缩后保存在本地</span>
            <input id="coverUploadInput" type="file" accept="image/*">
          </label>
          <p class="cover-tip">上传后可在下方调整缩放与取景位置。图片只保存在你的浏览器里。</p>
        </div>
        <div class="cover-tab-panel" data-cover-panel="preset" ${activeTab === 'preset' ? '' : 'hidden'}>
          <div class="preset-swatches">
            ${Array.from({ length: 8 }).map((_, index) => `
              <button type="button" class="preset-swatch cover-theme-${index} ${tempCover.preset === index && tempCover.type !== 'image' ? 'active' : ''}" data-preset="${index}" aria-label="预设封面 ${index + 1}">
                <span>深页</span>
              </button>
            `).join('')}
          </div>
          <p class="cover-tip">选择一款安静的纯色封面。书名与作者会自动排版。</p>
        </div>
        <div class="cover-tab-panel" data-cover-panel="online" ${activeTab === 'online' ? '' : 'hidden'}>
          <div class="cover-online-head">
            <div><strong>联网查找封面</strong><span>来自 Open Library 与 Google Books</span></div>
            <button type="button" class="btn btn-soft btn-sm" data-cover-online-search>${icon('refresh', 13)} 重新搜索</button>
          </div>
          <div class="cover-online-results" id="coverOnlineResults">
            <div class="cover-online-status">${icon('sparkles', 16)} 正在查找与《${escapeHTML(book.title)}》相关的封面…</div>
          </div>
          <p class="cover-tip">联网封面会保存为图片地址。找不到时也可以前往外部站点查看书本封面。</p>
          <div class="cover-online-links" id="coverOnlineLinks"></div>
        </div>
        <div class="cover-adjust" id="coverAdjust" ${tempCover.type === 'image' ? '' : 'hidden'}>
          <p class="cover-adjust-title">构图调整</p>
          <div class="range-row">
            <label for="coverZoom">缩放</label>
            <input id="coverZoom" type="range" min="1" max="2.6" step="0.01" value="${tempCover.zoom || 1}">
          </div>
          <div class="range-row">
            <label for="coverPosX">水平</label>
            <input id="coverPosX" type="range" min="0" max="100" step="1" value="${tempCover.posX ?? 50}">
          </div>
          <div class="range-row">
            <label for="coverPosY">垂直</label>
            <input id="coverPosY" type="range" min="0" max="100" step="1" value="${tempCover.posY ?? 50}">
          </div>
          <label class="cover-toggle"><input id="coverShowTitle" type="checkbox" ${tempCover.showTitle !== false ? 'checked' : ''}> 在封面上显示书名</label>
        </div>
      </div>
    </div>
  `;

  openModal({
    eyebrow: 'CUSTOM COVER',
    title: '更换封面',
    subtitle: `为《${book.title}》选择系统图片、上传自己的图片，或联网查找书名封面。`,
    body,
    footer: `
      <button type="button" class="btn btn-ghost" data-cover-reset>恢复默认</button>
      <span style="flex:1"></span>
      <button type="button" class="btn btn-ghost" data-close="modal">取消</button>
      <button type="button" class="btn btn-primary" data-cover-save>${icon('check', 16)} 保存封面</button>
    `,
    onOpen(root) {
      const preview = root.querySelector('#coverEditorPreview');
      const showTitleInput = root.querySelector('#coverShowTitle');
      const zoomInput = root.querySelector('#coverZoom');
      const posXInput = root.querySelector('#coverPosX');
      const posYInput = root.querySelector('#coverPosY');
      const adjustPanel = root.querySelector('#coverAdjust');
      const onlineResultsEl = root.querySelector('#coverOnlineResults');
      const onlineLinksEl = root.querySelector('#coverOnlineLinks');
      const onlineSearchBtn = root.querySelector('[data-cover-online-search]');
      onlineLinksEl.innerHTML = externalBookLinks(book.title, book.author)
        .map((link) => `<a href="${link.url}" target="_blank" rel="noopener noreferrer">${escapeHTML(link.label)} ${icon('external', 9)}</a>`)
        .join('');

      const refresh = () => {
        preview.innerHTML = coverMarkup({ ...book, cover: tempCover }, { seal: '·' });
        const isImage = tempCover.type === 'image';
        adjustPanel.hidden = !isImage;
        if (isImage) {
          zoomInput.value = tempCover.zoom || 1;
          posXInput.value = tempCover.posX ?? 50;
          posYInput.value = tempCover.posY ?? 50;
          showTitleInput.checked = tempCover.showTitle !== false;
        }
        root.querySelectorAll('[data-system-cover]').forEach((button) => {
          button.classList.toggle('active', isImage && button.dataset.systemCover === tempCover.src);
        });
        root.querySelectorAll('.preset-swatch').forEach((button) => {
          button.classList.toggle('active', tempCover.type === 'preset' && Number(button.dataset.preset) === tempCover.preset);
        });
        root.querySelectorAll('[data-online-cover]').forEach((button) => {
          button.classList.toggle('is-selected', isImage && button.dataset.src === tempCover.src);
        });
      };

      const applyCoverImage = (src) => {
        tempCover = {
          ...tempCover,
          type: 'image',
          src,
          zoom: 1,
          posX: 50,
          posY: 50,
          showTitle: true
        };
        refresh();
      };

      const renderOnlineResults = () => {
        if (onlineLoading) {
          onlineResultsEl.innerHTML = `<div class="cover-online-status"><span class="spinner"></span>正在联网查找封面…</div>`;
          return;
        }
        if (!onlineLoaded) {
          onlineResultsEl.innerHTML = `<div class="cover-online-status">${icon('sparkles', 16)} 切换到联网封面时会自动查找。</div>`;
          return;
        }
        if (!onlineResults.length) {
          onlineResultsEl.innerHTML = `
            <div class="cover-online-empty">
              ${icon('search', 20)}
              <p>暂时没有找到可用的联网封面，可能是网络不可用或书目太少见。</p>
              <span>你仍然可以使用系统图片或上传自己的图片。</span>
            </div>
          `;
          return;
        }
        onlineResultsEl.innerHTML = `
          <div class="cover-online-grid">
            ${onlineResults.map((item) => `
              <button type="button" class="cover-online-item" data-online-cover data-src="${escapeHTML(item.coverUrl)}" title="${escapeHTML(item.title)} · ${escapeHTML(item.source)}">
                <img src="${escapeHTML(item.coverUrl)}" alt="${escapeHTML(item.title)}" loading="lazy" onerror="this.style.opacity='.18'">
                <span class="cover-online-source">${escapeHTML(item.source)}</span>
              </button>
            `).join('')}
          </div>
        `;
        onlineResultsEl.querySelectorAll('[data-online-cover]').forEach((button) => {
          button.addEventListener('click', () => {
            applyCoverImage(button.dataset.src);
            button.classList.add('is-selected');
            showToast('已选择联网封面，保存后生效');
          });
        });
        refresh();
      };

      const loadOnlineCovers = async (force = false) => {
        if (onlineLoading) return;
        if (onlineLoaded && !force) return;
        onlineLoading = true;
        onlineLoaded = false;
        onlineSearchBtn.disabled = true;
        renderOnlineResults();
        try {
          const results = await searchOnlineBooks(book.title, book.author, 12);
          onlineResults = results.filter((item) => item.coverUrl).slice(0, 12);
        } catch (err) {
          console.warn('联网封面查找失败', err);
          onlineResults = [];
        } finally {
          onlineLoading = false;
          onlineLoaded = true;
          onlineSearchBtn.disabled = false;
          renderOnlineResults();
        }
      };

      const switchTab = (tab) => {
        activeTab = tab;
        root.querySelectorAll('[data-cover-tab]').forEach((btn) => btn.classList.toggle('active', btn.dataset.coverTab === tab));
        root.querySelectorAll('[data-cover-panel]').forEach((panel) => {
          panel.hidden = panel.dataset.coverPanel !== tab;
        });
        if (tab === 'online') loadOnlineCovers();
      };

      root.querySelectorAll('[data-cover-tab]').forEach((btn) => {
        btn.addEventListener('click', () => switchTab(btn.dataset.coverTab));
      });

      root.querySelectorAll('[data-system-cover]').forEach((button) => {
        button.addEventListener('click', () => {
          applyCoverImage(button.dataset.systemCover);
          showToast('已选择系统图片，可以调整构图');
        });
      });

      root.querySelector('#coverUploadInput').addEventListener('change', async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        try {
          const src = await compressImage(file, 900, 0.85);
          applyCoverImage(src);
          showToast('图片已载入，可以继续调整');
        } catch (err) {
          showToast(err.message || '图片处理失败', { type: 'error' });
        }
      });

      zoomInput.addEventListener('input', () => {
        tempCover.zoom = Number(zoomInput.value);
        preview.innerHTML = coverMarkup({ ...book, cover: tempCover }, { seal: '·' });
      });
      posXInput.addEventListener('input', () => {
        tempCover.posX = Number(posXInput.value);
        preview.innerHTML = coverMarkup({ ...book, cover: tempCover }, { seal: '·' });
      });
      posYInput.addEventListener('input', () => {
        tempCover.posY = Number(posYInput.value);
        preview.innerHTML = coverMarkup({ ...book, cover: tempCover }, { seal: '·' });
      });
      showTitleInput.addEventListener('change', () => {
        tempCover.showTitle = showTitleInput.checked;
        preview.innerHTML = coverMarkup({ ...book, cover: tempCover }, { seal: '·' });
      });

      root.querySelectorAll('[data-preset]').forEach((button) => {
        button.addEventListener('click', () => {
          tempCover = {
            ...tempCover,
            type: 'preset',
            preset: Number(button.dataset.preset),
            src: '',
            zoom: 1,
            posX: 50,
            posY: 50,
            showTitle: true
          };
          refresh();
        });
      });

      onlineSearchBtn.addEventListener('click', () => loadOnlineCovers(true));

      root.querySelector('[data-cover-reset]').addEventListener('click', () => {
        tempCover = {
          type: 'preset',
          preset: state.books.indexOf(book) % 2,
          src: '',
          zoom: 1,
          posX: 50,
          posY: 50,
          showTitle: true
        };
        switchTab('preset');
        refresh();
      });

      root.querySelector('[data-cover-save]').addEventListener('click', () => {
        book.cover = JSON.parse(JSON.stringify(tempCover));
        persistState(true);
        closeModal({ dismiss: false });
        renderShelf();
        showToast('封面已更新');
      });

      if (activeTab === 'online') loadOnlineCovers();
      refresh();
    }
  });
}


// =========================================================
// 记录
// =========================================================

function openRecordSourcePicker() {
  ui.sourcePickerTab = ui.sourcePickerTab || 'reading';
  let pickerRoot = null;

  const getPickerBody = () => {
    const tabs = [
      { key: 'reading', label: '在读' },
      { key: 'wish', label: '想读' },
      { key: 'done', label: '已读' }
    ];
    const books = state.books.filter((b) => b.status === ui.sourcePickerTab);
    return `
      <button type="button" class="source-picker-essay" data-pick-essay>
        <span class="source-essay-icon">${icon('pen', 21)}</span>
        <span>
          <strong>随笔</strong>
          <span>不归属于任何一本书，记录此刻的想法</span>
        </span>
        <span class="arrow">${icon('chevronRight', 17)}</span>
      </button>
      <div class="source-divider">或者，记录在某一本书里</div>
      <div class="source-book-tabs">
        ${tabs.map((tab) => `<button type="button" data-source-tab="${tab.key}" class="${ui.sourcePickerTab === tab.key ? 'active' : ''}">${tab.label} · ${state.books.filter((b) => b.status === tab.key).length}</button>`).join('')}
      </div>
      <div class="source-book-list">
        ${books.length ? books.map((book) => {
          const draft = state.drafts?.[book.id];
          return `
            <button type="button" class="source-book-row" data-source-book="${escapeHTML(book.id)}">
              ${coverMarkup(book)}
              <span class="source-book-copy">
                <strong>${escapeHTML(book.title)}</strong>
                <span>${escapeHTML(book.author || '佚名')} · ${excerptCount(book.id)} 条摘录</span>
              </span>
              ${draft ? `<span class="draft-mark">有草稿</span>` : ''}
              <span class="arrow">${icon('chevronRight', 15)}</span>
            </button>
          `;
        }).join('') : `<div class="empty-state" style="min-height:150px;padding:20px 10px"><span class="empty-art" style="width:52px;height:52px;border-radius:16px">${icon('book', 21)}</span><p style="margin-bottom:0">这个状态下还没有书</p></div>`}
      </div>
    `;
  };

  const bindPicker = (root) => {
    root.querySelector('[data-pick-essay]')?.addEventListener('click', () => {
      closeModal({ dismiss: false });
      startRecordSession(null);
    });
    root.querySelectorAll('[data-source-tab]').forEach((button) => {
      button.addEventListener('click', () => {
        ui.sourcePickerTab = button.dataset.sourceTab;
        if (pickerRoot) {
          pickerRoot.innerHTML = getPickerBody();
          bindPicker(pickerRoot);
        }
      });
    });
    root.querySelectorAll('[data-source-book]').forEach((button) => {
      button.addEventListener('click', () => {
        closeModal({ dismiss: false });
        startRecordSession(button.dataset.sourceBook);
      });
    });
  };

  openModal({
    eyebrow: 'WHERE TO WRITE',
    title: '这条记录，写在哪里？',
    subtitle: '选择一本书，或者写一段不归属于任何书的随笔。',
    body: getPickerBody(),
    footer: `<span class="footer-note">${Object.keys(state.drafts || {}).length ? '你有未完成的草稿，选择对应书籍会自动恢复。' : '每次记录都会自动保存为草稿。'}</span><button type="button" class="btn btn-ghost" data-close="modal">取消</button>`,
    onOpen(root) {
      pickerRoot = root.querySelector('.modal-body');
      bindPicker(pickerRoot);
    }
  });
}

function blankRecordData(bookId = null) {
  return {
    bookId,
    excerpt: '',
    thought: '',
    page: '',
    chapter: '',
    tags: [],
    duration: '',
    createdAt: new Date().toISOString(),
    groupId: ''
  };
}

function draftKey(bookId) {
  return bookId || 'essay';
}

function getRecordDraft(bookId) {
  return state.drafts?.[draftKey(bookId)] || null;
}

function startRecordSession(bookId, options = {}) {
  ui.recordContext = { bookId, editingNoteId: options.editingNoteId || null };
  ui.editingNoteId = options.editingNoteId || null;
  ui.recordDirty = false;
  navigateTo('record');
}

function openEditRecord(noteId) {
  const note = state.notes.find((n) => n.id === noteId);
  if (!note) return;
  closeModal({ dismiss: false });
  startRecordSession(note.bookId, { editingNoteId: note.id });
}

function renderRecordPage() {
  if (!ui.recordContext) {
    renderShelf();
    openRecordSourcePicker();
    return;
  }
  const { bookId } = ui.recordContext;
  const editingNote = ui.editingNoteId ? state.notes.find((n) => n.id === ui.editingNoteId) : null;
  if (ui.editingNoteId && !editingNote) {
    ui.recordContext = null;
    ui.editingNoteId = null;
    renderShelf();
    showToast('这条笔记似乎已经不存在了', { type: 'error' });
    return;
  }
  const book = bookId ? getBook(bookId) : null;
  if (bookId && !book) {
    ui.recordContext = null;
    renderShelf();
    showToast('这本书已不在书架上', { type: 'error' });
    return;
  }

  const draft = !editingNote ? getRecordDraft(bookId) : null;
  const data = editingNote ? {
    excerpt: editingNote.excerpt,
    thought: editingNote.thought,
    page: editingNote.page,
    chapter: editingNote.chapter,
    tags: editingNote.tags || [],
    duration: editingNote.duration ?? '',
    createdAt: editingNote.createdAt,
    groupId: editingNote.groupId || ''
  } : (draft || blankRecordData(bookId));
  const restoredDraft = Boolean(draft && (hasExcerpt(draft) || hasThought(draft) || draft.page || draft.chapter || (draft.tags || []).length));

  const contextTitle = book ? `《${book.title}》` : '随笔';
  const contextMeta = book
    ? `${book.author || '佚名'}${book.totalChapters ? ` · ${book.totalChapters} 章` : ''} · ${excerptCount(book.id)} 条摘录`
    : '不归属于任何一本书，只属于此刻的你';
  const groupOptions = `
    <option value="">未分组</option>
    ${userGroups().map((group) => `<option value="${escapeHTML(group.id)}" ${data.groupId === group.id ? 'selected' : ''}>${escapeHTML(group.name)}</option>`).join('')}
  `;

  mainEl.innerHTML = `
    <div class="page record-page">
      <header class="record-topbar">
        ${brandMarkup()}
        <div class="record-topbar-actions">
          <span class="record-draft-state"><i class="status-dot"></i> <span id="draftStateText">${editingNote ? '正在编辑已有笔记' : restoredDraft ? '已恢复上次草稿' : '草稿自动保存'}</span></span>
          <button type="button" class="btn btn-ghost btn-sm" data-record-switch>${icon('arrowLeft', 14)} 换一本书</button>
        </div>
      </header>

      <section class="record-hero">
        <div class="record-context">
          ${book ? coverMarkup(book) : `<span class="empty-art" style="width:54px;height:70px;border-radius:10px;margin:0">${icon('pen', 22)}</span>`}
          <div class="record-context-copy">
            <p class="eyebrow">${editingNote ? 'Editing note' : 'New note'} · ${book ? STATUS_META[book.status].label : 'ESSAY'}</p>
            <h1>${escapeHTML(contextTitle)}</h1>
            <p>${escapeHTML(contextMeta)}</p>
          </div>
        </div>
        <div class="record-context-actions">
          <label class="group-inline">
            ${icon('group', 14)}
            <span>分组</span>
            <select id="recordGroup" aria-label="笔记分组">${groupOptions}</select>
          </label>
          <button type="button" class="btn btn-ghost btn-sm" data-record-clear>${icon('eraser', 14)} 清空</button>
        </div>
      </section>

      <form class="record-sheet" id="recordForm" novalidate>
        <div class="record-sheet-head">
          <div>
            <h2>${editingNote ? '修改这条笔记' : '留下这一页'}</h2>
            <p>摘录与心得都可以单独保存，也可以只写其中一边。</p>
          </div>
          <div class="record-sheet-tools">
            <span class="pill pill-muted">${editingNote ? '编辑中' : '本地草稿'}</span>
          </div>
        </div>
        <div class="record-sheet-body">
          ${editorBlockMarkup('excerpt', '摘录', 'Excerpt', '把让你停留的句子，留在这里…', data.excerpt)}
          ${editorBlockMarkup('thought', '心得', 'Thoughts', '读到这里，你想到了什么？', data.thought)}

          <div class="record-meta">
            <div class="record-meta-head">
              <span>This page, in details</span>
              <span>下方信息都可以稍后补填</span>
            </div>
            <div class="meta-grid">
              <label class="meta-field">
                <span>${icon('page', 11)} 页码</span>
                <input id="recordPage" type="text" maxlength="20" inputmode="numeric" placeholder="如 128" value="${escapeHTML(String(data.page || ''))}">
              </label>
              <label class="meta-field">
                <span>${icon('hash', 11)} 章节</span>
                <input id="recordChapter" type="text" maxlength="30" placeholder="如 第 7 章" value="${escapeHTML(String(data.chapter || ''))}">
              </label>
              <label class="meta-field">
                <span>${icon('tag', 11)} 标签</span>
                <div class="tag-field" id="tagField">
                  ${renderTagChips(data.tags || [])}
                  <input id="tagInput" type="text" maxlength="18" placeholder="${(data.tags || []).length ? '' : '输入后按回车'}" aria-label="添加标签">
                </div>
              </label>
              <label class="meta-field">
                <span>${icon('clock', 11)} 阅读时长 / 分钟</span>
                <input id="recordDuration" type="number" min="0" max="1440" step="1" inputmode="numeric" placeholder="30" value="${data.duration || ''}">
              </label>
              <label class="meta-field">
                <span>${icon('calendar', 11)} 创建时间</span>
                <input id="recordCreatedAt" type="datetime-local" value="${toDateTimeLocal(data.createdAt)}">
              </label>
            </div>
          </div>
        </div>
        <footer class="record-footer">
          <div class="record-footer-left">
            ${icon('shield', 14)}
            <span id="recordFooterState">${editingNote ? '修改后点击“更新记录”保存' : '内容会自动保存到本地草稿'}</span>
          </div>
          <div class="record-footer-actions">
            <button type="button" class="btn btn-ghost" data-record-cancel>取消</button>
            <button type="submit" class="btn btn-primary save-record-btn">${icon('save', 17)} ${editingNote ? '更新记录' : '保存记录'}</button>
          </div>
        </footer>
      </form>
      <div class="record-hint">
        ${icon('lightbulb', 14)}
        <span>小提示：高亮一段文字后，编辑栏会自动展开。支持 <kbd>Ctrl</kbd> + <kbd>Z</kbd> 撤回，图片会自动压缩后插入。</span>
      </div>
    </div>
  `;

  const form = mainEl.querySelector('#recordForm');
  const editors = [...mainEl.querySelectorAll('.rich-editor')];
  editors.forEach((editor) => {
    editor.innerHTML = sanitizeRichHTML(editor.dataset.initial || '');
    editor.removeAttribute('data-initial');
    setupRichEditor(editor);
    refreshEditorEmpty(editor);
  });

  setupTagField(form, data.tags || []);
  bindRecordMeta(form);
  mainEl.querySelector('#recordGroup')?.addEventListener('change', () => {
    markRecordDirty();
    scheduleDraftSave();
  });
  bindRecordHeader(book);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    saveRecordFromForm({ book, editingNote });
  });

  if (!editingNote) {
    const firstField = restoredDraft ? null : mainEl.querySelector('.editor-excerpt');
    if (firstField && window.matchMedia('(min-width: 801px)').matches) {
      setTimeout(() => {
        firstField.focus({ preventScroll: true });
      }, 240);
    }
  }
}

function editorBlockMarkup(field, label, en, placeholder, content) {
  return `
    <div class="editor-block" data-editor-block="${field}">
      <div class="editor-head">
        <span class="editor-label">
          ${field === 'excerpt' ? '<span class="quote-glyph">“</span>' : ''}
          ${label}<em>${en}</em>
        </span>
        <span class="editor-count" data-count-for="${field}">0 字</span>
      </div>
      <div class="editor-toolbar" role="toolbar" aria-label="${label}编辑工具">
        <button type="button" class="tool-btn bold" data-cmd="bold" title="加粗 (Ctrl+B)" aria-label="加粗">B</button>
        <button type="button" class="tool-btn italic" data-cmd="italic" title="斜体 (Ctrl+I)" aria-label="斜体">I</button>
        <button type="button" class="tool-btn underline" data-cmd="underline" title="下划线" aria-label="下划线">U</button>
        <span class="toolbar-divider"></span>
        <span class="tool-select-wrap">
          <select class="tool-select" data-font-family aria-label="字体">
            <option value="">字体</option>
            <option value="Songti SC">宋体</option>
            <option value="KaiTi">楷体</option>
            <option value="Microsoft YaHei">黑体</option>
            <option value="FangSong">仿宋</option>
            <option value="Georgia">Georgia</option>
          </select>
        </span>
        <span class="tool-select-wrap">
          <select class="tool-select" data-font-size aria-label="字号">
            <option value="">字号</option>
            <option value="2">小</option>
            <option value="3">标准</option>
            <option value="4">大</option>
            <option value="5">更大</option>
            <option value="6">标题</option>
          </select>
        </span>
        <label class="tool-color" title="文字颜色">
          ${icon('type', 16)}
          <span></span>
          <input type="color" value="#1d4ed8" data-text-color aria-label="文字颜色">
        </label>
        <span class="toolbar-divider"></span>
        <button type="button" class="tool-btn" data-insert-image title="插入图片" aria-label="插入图片">${icon('image', 16)}</button>
        ${field === 'excerpt' ? `<button type="button" class="tool-btn tool-ocr" data-ocr-capture title="拍照识字" aria-label="拍照识字">${icon('camera', 16)}<span>拍照识字</span></button>` : ''}
        <button type="button" class="tool-btn" data-clear-format title="清除格式" aria-label="清除格式">${icon('eraser', 16)}</button>
        <span class="toolbar-divider"></span>
        <button type="button" class="tool-btn" data-undo title="撤回 (Ctrl+Z)" aria-label="撤回" disabled>${icon('undo', 16)}</button>
        <button type="button" class="tool-btn" data-redo title="重做 (Ctrl+Shift+Z)" aria-label="重做" disabled>${icon('redo', 16)}</button>
        <span class="tool-hint">选中文字后使用</span>
      </div>
      <div class="rich-editor editor-${field}" contenteditable="true" role="textbox" aria-multiline="true" data-field="${field}" data-placeholder="${escapeHTML(placeholder)}" data-initial="${escapeHTML(content || '')}" spellcheck="false"></div>
    </div>
  `;
}

function setupRichEditor(editor) {
  const block = editor.closest('.editor-block');
  const countEl = block.querySelector(`[data-count-for="${editor.dataset.field}"]`);
  let history = [editor.innerHTML];
  let historyIndex = 0;
  let inputTimer = null;

  const updateCount = () => {
    const plain = stripHTML(editor.innerHTML).replace(/\s+/g, '');
    const images = editor.querySelectorAll('img').length;
    countEl.textContent = `${plain.length} 字${images ? ` · ${images} 图` : ''}`;
    refreshEditorEmpty(editor);
  };

  const updateButtons = () => {
    const undoBtn = block.querySelector('[data-undo]');
    const redoBtn = block.querySelector('[data-redo]');
    if (undoBtn) undoBtn.disabled = historyIndex <= 0;
    if (redoBtn) redoBtn.disabled = historyIndex >= history.length - 1;
  };

  const commit = () => {
    const current = editor.innerHTML;
    if (current === history[historyIndex]) return;
    history = history.slice(0, historyIndex + 1);
    history.push(current);
    if (history.length > 70) history.shift();
    historyIndex = history.length - 1;
    updateButtons();
  };

  const flushPending = () => {
    if (inputTimer) {
      clearTimeout(inputTimer);
      inputTimer = null;
    }
    commit();
  };

  const setCaretToEnd = () => {
    editor.focus();
    const selection = window.getSelection();
    if (!selection) return;
    const range = document.createRange();
    range.selectNodeContents(editor);
    range.collapse(false);
    selection.removeAllRanges();
    selection.addRange(range);
  };

  const undo = () => {
    flushPending();
    if (historyIndex <= 0) return;
    historyIndex -= 1;
    editor.innerHTML = history[historyIndex];
    updateButtons();
    updateCount();
    markRecordDirty();
    setCaretToEnd();
    editor.__savedRange = null;
  };

  const redo = () => {
    flushPending();
    if (historyIndex >= history.length - 1) return;
    historyIndex += 1;
    editor.innerHTML = history[historyIndex];
    updateButtons();
    updateCount();
    markRecordDirty();
    setCaretToEnd();
    editor.__savedRange = null;
  };

  const saveSelection = () => {
    const selection = window.getSelection();
    if (!selection || !selection.rangeCount) return;
    const range = selection.getRangeAt(0);
    if (editor.contains(range.commonAncestorContainer)) {
      editor.__savedRange = range.cloneRange();
    }
  };

  const restoreSelection = () => {
    editor.focus();
    if (editor.__savedRange) {
      const selection = window.getSelection();
      selection.removeAllRanges();
      try { selection.addRange(editor.__savedRange); } catch (_) {}
    } else {
      setCaretToEnd();
    }
  };

  const runCommand = (command, value = null) => {
    restoreSelection();
    flushPending();
    try {
      document.execCommand('styleWithCSS', false, false);
      document.execCommand(command, false, value);
    } catch (err) {
      console.warn('编辑命令失败', err);
    }
    commit();
    updateCount();
    saveSelection();
    markRecordDirty();
  };

  block.querySelectorAll('[data-cmd]').forEach((button) => {
    button.addEventListener('mousedown', (event) => event.preventDefault());
    button.addEventListener('click', () => runCommand(button.dataset.cmd));
  });

  block.querySelector('[data-font-family]')?.addEventListener('change', (event) => {
    if (!event.target.value) return;
    runCommand('fontName', event.target.value);
    event.target.value = '';
  });

  block.querySelector('[data-font-size]')?.addEventListener('change', (event) => {
    if (!event.target.value) return;
    runCommand('fontSize', event.target.value);
    event.target.value = '';
  });

  block.querySelector('[data-text-color]')?.addEventListener('input', (event) => {
    runCommand('foreColor', event.target.value);
  });

  block.querySelector('[data-insert-image]')?.addEventListener('click', () => {
    saveSelection();
    ui.pendingInlineImageField = editor.dataset.field;
    inlineImagePicker.value = '';
    inlineImagePicker.click();
  });

  block.querySelector('[data-ocr-capture]')?.addEventListener('click', () => {
    if (!ocrPicker) {
      showToast('当前页面没有拍照入口，请刷新后重试', { type: 'error' });
      return;
    }
    ui.ocrTargetField = editor.dataset.field || 'excerpt';
    ocrPicker.value = '';
    ocrPicker.click();
  });

  block.querySelector('[data-clear-format]')?.addEventListener('click', () => {
    restoreSelection();
    runCommand('removeFormat');
    runCommand('unlink');
  });

  block.querySelector('[data-undo]')?.addEventListener('click', undo);
  block.querySelector('[data-redo]')?.addEventListener('click', redo);

  editor.addEventListener('focus', () => {
    mainEl.querySelectorAll('.editor-block.is-editing').forEach((other) => {
      if (other !== block) other.classList.remove('is-editing');
    });
    block.classList.add('is-editing');
    ui.activeEditorField = editor.dataset.field;
    saveSelection();
  });

  editor.addEventListener('blur', () => {
    setTimeout(() => {
      if (!block.contains(document.activeElement)) block.classList.remove('is-editing');
    }, 170);
  });

  ['keyup', 'mouseup', 'input'].forEach((eventName) => {
    editor.addEventListener(eventName, saveSelection);
  });

  editor.addEventListener('input', () => {
    updateCount();
    markRecordDirty();
    if (inputTimer) clearTimeout(inputTimer);
    inputTimer = setTimeout(() => {
      commit();
      inputTimer = null;
    }, 420);
  });

  editor.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      if (event.shiftKey) redo();
      else undo();
    } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y') {
      event.preventDefault();
      redo();
    } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'b') {
      event.preventDefault();
      runCommand('bold');
    } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'i') {
      event.preventDefault();
      runCommand('italic');
    }
  });

  editor.addEventListener('paste', (event) => {
    const files = [...(event.clipboardData?.files || [])].filter((f) => f.type.startsWith('image/'));
    if (files.length) {
      event.preventDefault();
      saveSelection();
      insertImageIntoEditor(editor, files[0]);
      return;
    }
    const text = event.clipboardData?.getData('text/plain');
    if (text) {
      event.preventDefault();
      flushPending();
      const safe = escapeHTML(text).replace(/\n/g, '<br>');
      document.execCommand('insertHTML', false, safe);
      commit();
      updateCount();
      markRecordDirty();
      saveSelection();
    }
  });

  editor.__historyFlush = flushPending;
  editor.__toolbarCommit = commit;
  editor.__updateCount = updateCount;
  editor.__undo = undo;
  editor.__redo = redo;
  updateButtons();
  updateCount();
}

function refreshEditorEmpty(editor) {
  const isEmpty = richTextIsEmpty(editor.innerHTML);
  editor.classList.toggle('is-empty', isEmpty);
}

async function insertImageIntoEditor(editor, file) {
  if (!editor) return;
  try {
    const src = await compressImage(file, 1200, 0.82);
    if (src.length > MAX_IMAGE_BYTES) throw new Error('图片过大，请换一张');
    editor.focus();
    if (editor.__savedRange) {
      const selection = window.getSelection();
      selection.removeAllRanges();
      try { selection.addRange(editor.__savedRange); } catch (_) {}
    }
    const safeAlt = escapeHTML(file.name || '插图');
    document.execCommand('insertHTML', false, `<img src="${src}" alt="${safeAlt}">`);
    editor.__toolbarCommit?.();
    editor.__updateCount?.();
    markRecordDirty();
    showToast('图片已插入');
  } catch (err) {
    showToast(err.message || '图片处理失败', { type: 'error' });
  }
}

inlineImagePicker.addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  const field = ui.pendingInlineImageField;
  const editor = mainEl.querySelector(`.rich-editor[data-field="${field}"]`);
  ui.pendingInlineImageField = null;
  if (editor) await insertImageIntoEditor(editor, file);
  inlineImagePicker.value = '';
});

function makeScanPreview(dataUrl) {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ratio = Math.min(1, 1600 / Math.max(image.width, image.height));
        canvas.width = Math.max(1, Math.round(image.width * ratio));
        canvas.height = Math.max(1, Math.round(image.height * ratio));
        const ctx = canvas.getContext('2d');
        ctx.filter = 'grayscale(1) contrast(1.12) brightness(1.03)';
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      } catch (_) {
        resolve(dataUrl);
      }
    };
    image.onerror = () => resolve(dataUrl);
    image.src = dataUrl;
  });
}

function insertOcrText(text) {
  const value = String(text || '').trim();
  if (!value) return;
  const field = ui.ocrTargetField || 'excerpt';
  const editor = mainEl.querySelector(`.rich-editor[data-field="${field}"]`);
  if (!editor) {
    showToast('找不到摘录编辑区，请重新打开记录页', { type: 'error' });
    return;
  }
  if (richTextIsEmpty(editor.innerHTML)) editor.innerHTML = '';
  value.split(/\n+/).map((line) => line.trim()).filter(Boolean).forEach((line) => {
    const paragraph = document.createElement('p');
    paragraph.textContent = line;
    editor.appendChild(paragraph);
  });
  refreshEditorEmpty(editor);
  editor.__toolbarCommit?.();
  editor.__updateCount?.();
  markRecordDirty();
  scheduleDraftSave();
  closeModal();
  showToast('识别文字已插入摘录，请校对后再保存', { type: 'success' });
  setTimeout(() => editor.focus({ preventScroll: true }), 120);
}

async function openOcrCapture(file) {
  if (!file || !String(file.type || '').startsWith('image/')) {
    showToast('请选择一张图片', { type: 'info' });
    return;
  }
  const field = ui.ocrTargetField || 'excerpt';
  let raw = '';
  try {
    raw = await compressImage(file, 1600, 0.9);
  } catch (err) {
    showToast(err.message || '图片读取失败', { type: 'error' });
    return;
  }
  const preview = await makeScanPreview(raw);
  openModal({
    eyebrow: 'CAMERA · OCR',
    title: '拍照识字',
    subtitle: '把纸页上的句子拍下来，识别结果会插入摘录；保存前可以修改。',
    body: `
      <div class="ocr-layout">
        <div class="ocr-photo">
          <img id="ocrPreview" src="${preview}" alt="待识别的书页预览">
          <span class="ocr-photo-badge">灰度 · 对比度预处理</span>
        </div>
        <div class="ocr-side">
          <div class="ocr-status" id="ocrStatus"><span class="spinner"></span> 正在准备识别…</div>
          <label class="ocr-label" for="ocrText">识别结果 <span class="pill pill-muted">演示</span></label>
          <textarea id="ocrText" rows="8" disabled placeholder="识别结果会出现在这里…"></textarea>
          <p class="ocr-help">当前使用本地演示识别；接入 AI OCR 后保持同一返回结构即可。识别文字一定要校对。</p>
        </div>
      </div>
    `,
    footer: `
      <button type="button" class="btn btn-ghost" data-close="modal">取消</button>
      <button type="button" class="btn btn-primary" id="ocrInsert" disabled>插入摘录</button>
    `,
    onOpen: async (root) => {
      const textarea = root.querySelector('#ocrText');
      const status = root.querySelector('#ocrStatus');
      const insert = root.querySelector('#ocrInsert');
      textarea.addEventListener('input', () => {
        insert.disabled = !textarea.value.trim();
      });
      insert.addEventListener('click', () => insertOcrText(textarea.value));
      try {
        const result = await OCR_ADAPTER.recognize({ imageDataUrl: preview, fileName: file.name, field });
        textarea.disabled = false;
        textarea.value = result.text || '';
        insert.disabled = !textarea.value.trim();
        status.className = 'ocr-status is-done';
        const engine = result.engine === 'ai' ? 'AI OCR' : '演示识别';
        status.innerHTML = `${icon('check', 14)} ${engine}完成${result.confidence ? ` · 置信度 ${Math.round(result.confidence * 100)}%` : ''} · 请校对`;
        textarea.focus({ preventScroll: true });
      } catch (err) {
        status.className = 'ocr-status is-error';
        status.textContent = err.message || '识别失败，请重试';
        textarea.disabled = false;
      }
    }
  });
}

ocrPicker?.addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  ocrPicker.value = '';
  if (!file) return;
  await openOcrCapture(file);
});

function renderTagChips(tags) {
  return (tags || []).map((tag) => `
    <span class="tag-chip" data-tag="${escapeHTML(tag)}">
      ${escapeHTML(tag)}
      <button type="button" data-remove-tag aria-label="移除标签 ${escapeHTML(tag)}">×</button>
    </span>
  `).join('');
}

function setupTagField(form, initialTags) {
  const tagField = form.querySelector('#tagField');
  const tagInput = form.querySelector('#tagInput');
  if (!tagField || !tagInput) return;
  let tags = [...initialTags];

  const rerender = () => {
    tagField.querySelectorAll('.tag-chip').forEach((chip) => chip.remove());
    tagInput.insertAdjacentHTML('beforebegin', renderTagChips(tags));
    tagInput.placeholder = tags.length ? '' : '输入后按回车';
    bindRemove();
  };

  const addTag = (value) => {
    const tag = String(value || '').trim().replace(/^#/, '').slice(0, 18);
    if (!tag) return;
    if (tags.includes(tag)) return;
    if (tags.length >= 12) {
      showToast('最多添加 12 个标签', { type: 'info' });
      return;
    }
    tags.push(tag);
    rerender();
    markRecordDirty();
  };

  const bindRemove = () => {
    tagField.querySelectorAll('[data-remove-tag]').forEach((button) => {
      button.addEventListener('click', (event) => {
        event.preventDefault();
        const chip = button.closest('.tag-chip');
        if (!chip) return;
        tags = tags.filter((tag) => tag !== chip.dataset.tag);
        rerender();
        markRecordDirty();
      });
    });
  };

  tagInput.addEventListener('keydown', (event) => {
    if (event.isComposing) return;
    if (event.key === 'Enter' || event.key === ',' || event.key === '，') {
      event.preventDefault();
      addTag(tagInput.value);
      tagInput.value = '';
    } else if (event.key === 'Backspace' && !tagInput.value && tags.length) {
      tags.pop();
      rerender();
      markRecordDirty();
    }
  });
  tagInput.addEventListener('blur', () => {
    if (tagInput.value.trim()) {
      addTag(tagInput.value);
      tagInput.value = '';
    }
  });
  tagField.__getTags = () => [...tags];
  bindRemove();
}

function bindRecordMeta(form) {
  ['#recordPage', '#recordChapter', '#recordDuration', '#recordCreatedAt', '#recordGroup'].forEach((selector) => {
    form.querySelector(selector)?.addEventListener('input', () => {
      markRecordDirty();
      scheduleDraftSave();
    });
    form.querySelector(selector)?.addEventListener('change', () => {
      markRecordDirty();
      scheduleDraftSave();
    });
  });
}

function bindRecordHeader(book) {
  mainEl.querySelector('[data-record-switch]')?.addEventListener('click', () => {
    flushRecordDraft();
    openRecordSourcePicker();
  });
  mainEl.querySelector('[data-record-clear]')?.addEventListener('click', async () => {
    const confirmed = await confirmDialog({
      title: '清空这一页',
      message: '摘录、心得以及下方信息都会被清空。已经保存到笔记本里的记录不会被删除。',
      confirmText: '清空',
      danger: true
    });
    if (!confirmed) return;
    if (!ui.editingNoteId && ui.recordContext) {
      delete state.drafts[draftKey(ui.recordContext.bookId)];
      persistState(true);
      syncNavDraftDot();
    }
    if (ui.editingNoteId) {
      showToast('编辑已有笔记时无法清空，可以删除这条笔记', { type: 'info' });
      return;
    }
    renderRecordPage();
    showToast('已清空，可以重新开始', { type: 'info' });
  });
  mainEl.querySelector('[data-record-cancel]')?.addEventListener('click', () => {
    flushRecordDraft();
    ui.recordContext = null;
    ui.editingNoteId = null;
    navigateTo('notes');
  });
}

function markRecordDirty() {
  ui.recordDirty = true;
  const text = mainEl.querySelector('#draftStateText');
  if (text && !ui.editingNoteId) text.textContent = '有未保存的修改';
  const footerState = mainEl.querySelector('#recordFooterState');
  if (footerState && !ui.editingNoteId) footerState.textContent = '正在保存草稿…';
  scheduleDraftSave();
}

function collectRecordData() {
  const excerptEl = mainEl.querySelector('.rich-editor[data-field="excerpt"]');
  const thoughtEl = mainEl.querySelector('.rich-editor[data-field="thought"]');
  const tagField = mainEl.querySelector('#tagField');
  const createdValue = mainEl.querySelector('#recordCreatedAt')?.value;
  const createdAt = createdValue ? new Date(createdValue).toISOString() : new Date().toISOString();
  return {
    bookId: ui.recordContext?.bookId || null,
    excerpt: sanitizeRichHTML(excerptEl?.innerHTML || ''),
    thought: sanitizeRichHTML(thoughtEl?.innerHTML || ''),
    page: mainEl.querySelector('#recordPage')?.value.trim() || '',
    chapter: mainEl.querySelector('#recordChapter')?.value.trim() || '',
    tags: tagField?.__getTags ? tagField.__getTags() : [],
    duration: clamp(Number(mainEl.querySelector('#recordDuration')?.value) || 0, 0, 1440),
    createdAt,
    groupId: mainEl.querySelector('#recordGroup')?.value || ''
  };
}

function scheduleDraftSave() {
  if (ui.editingNoteId || !ui.recordContext) return;
  if (draftTimer) clearTimeout(draftTimer);
  draftTimer = setTimeout(() => {
    saveRecordDraftNow();
    draftTimer = null;
  }, 650);
}

function saveRecordDraftNow() {
  if (ui.editingNoteId || !ui.recordContext) return;
  const data = collectRecordData();
  const key = draftKey(ui.recordContext.bookId);
  const meaningful = !richTextIsEmpty(data.excerpt) || !richTextIsEmpty(data.thought) || data.page || data.chapter || data.tags.length > 0 || data.duration > 0;
  if (!meaningful) {
    delete state.drafts[key];
  } else {
    state.drafts[key] = {
      ...data,
      updatedAt: new Date().toISOString()
    };
  }
  persistState();
  syncNavDraftDot();
  const draftText = mainEl.querySelector('#draftStateText');
  if (draftText) draftText.textContent = meaningful ? '草稿已自动保存' : '草稿自动保存';
  const footerState = mainEl.querySelector('#recordFooterState');
  if (footerState) footerState.textContent = meaningful ? `草稿已保存 · ${new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}` : '内容会自动保存到本地草稿';
}

function flushRecordDraft() {
  if (draftTimer) {
    clearTimeout(draftTimer);
    draftTimer = null;
  }
  if (ui.page === 'record') saveRecordDraftNow();
  mainEl.querySelectorAll('.rich-editor').forEach((editor) => {
    editor.__historyFlush?.();
  });
}

function saveRecordFromForm({ book, editingNote }) {
  const data = collectRecordData();
  if (richTextIsEmpty(data.excerpt) && richTextIsEmpty(data.thought)) {
    showToast('先写下一段摘录或心得吧', { type: 'error' });
    const excerpt = mainEl.querySelector('.rich-editor[data-field="excerpt"]');
    excerpt?.focus();
    excerpt?.closest('.editor-block')?.classList.add('is-editing');
    return;
  }

  const now = new Date().toISOString();
  if (editingNote) {
    Object.assign(editingNote, {
      excerpt: data.excerpt,
      thought: data.thought,
      page: data.page,
      chapter: data.chapter,
      tags: data.tags,
      duration: data.duration,
      groupId: data.groupId || null,
      createdAt: data.createdAt,
      updatedAt: now
    });
    persistState(true);
    ui.recordContext = null;
    ui.editingNoteId = null;
    navigateTo('notes');
    showToast('笔记已更新', {
      actionLabel: '查看笔记',
      action: () => openNoteDetail(editingNote.id)
    });
    return;
  }

  const note = {
    id: uid('note'),
    bookId: data.bookId,
    excerpt: data.excerpt,
    thought: data.thought,
    page: data.page,
    chapter: data.chapter,
    tags: data.tags,
    duration: data.duration,
    groupId: data.groupId || null,
    createdAt: data.createdAt,
    updatedAt: now
  };
  state.notes.unshift(note);
  if (ui.recordContext) delete state.drafts[draftKey(ui.recordContext.bookId)];
  persistState(true);
  syncNavDraftDot();
  renderRecordPage();
  const target = book ? `《${book.title}》` : '随笔';
  showToast(`已保存到笔记 · ${target}`, {
    actionLabel: '去笔记看看',
    action: () => navigateTo('notes'),
    duration: 4200
  });
}


// =========================================================
// 笔记
// =========================================================

function renderNotesPage() {
  const ungroupedCount = state.notes.filter((n) => !n.groupId || !getGroup(n.groupId)).length;
  const sentenceCount = sentenceNotes().length;
  const groupItems = `
    <button type="button" class="group-item ${ui.notesGroup === 'all' ? 'active' : ''}" data-notes-group="all">
      <span class="g-name">全部笔记</span><span class="g-count">${state.notes.length}</span>
    </button>
    <button type="button" class="group-item system-group ${ui.notesGroup === SENTENCE_GROUP_ID ? 'active' : ''}" data-notes-group="${SENTENCE_GROUP_ID}">
      <span class="g-name g-name-icon">${icon('quote', 11)}<span>句子库</span></span><span class="g-count">${sentenceCount}</span>
    </button>
    ${ungroupedCount ? `
      <button type="button" class="group-item ${ui.notesGroup === 'ungrouped' ? 'active' : ''}" data-notes-group="ungrouped">
        <span class="g-name">未分组</span><span class="g-count">${ungroupedCount}</span>
      </button>
    ` : ''}
    ${userGroups().map((group) => {
      const count = state.notes.filter((n) => n.groupId === group.id).length;
      return `
        <button type="button" class="group-item ${ui.notesGroup === group.id ? 'active' : ''}" data-notes-group="${escapeHTML(group.id)}">
          <span class="g-name">${escapeHTML(group.name)}</span><span class="g-count">${count}</span>
        </button>
      `;
    }).join('')}
  `;

  mainEl.innerHTML = `
    <div class="page notes-page">
      ${topbarMarkup(`<button type="button" class="btn btn-primary" data-new-note>${icon('pen', 16)}<span>记录一篇</span></button>`)}
      <div class="page-heading">
        <div>
          <p class="eyebrow">Your margins</p>
          <h1>笔记</h1>
          <p class="page-heading-sub">摘录与心得，在时间里慢慢长成你自己的阅读地图。</p>
        </div>
        <div class="page-heading-actions">
          <button type="button" class="btn btn-soft" data-manage-groups>${icon('group', 16)} 管理分组</button>
        </div>
      </div>

      <div class="notes-layout">
        <aside class="group-panel" aria-label="笔记分组">
          <div class="group-panel-head">
            <h2>Groups</h2>
            <button type="button" data-manage-groups aria-label="新建分组">${icon('plus', 14)}</button>
          </div>
          <div class="group-list">${groupItems}</div>
          <p class="group-tip">给笔记一个去处。句子库里的句子会出现在首页，成为每日句子。</p>
        </aside>

        <div class="notes-main">
          <div class="notes-toolbar">
            <label class="search-box">
              ${icon('search', 18)}
              <input id="noteSearch" type="search" autocomplete="off" placeholder="搜索摘录、心得、书名、标签…" value="${escapeHTML(ui.notesQuery)}" aria-label="搜索笔记">
            </label>
            <label class="date-filter">
              ${icon('calendar', 15)}
              <input id="noteDate" type="date" value="${escapeHTML(ui.notesDate)}" aria-label="按日期筛选笔记">
            </label>
            <button type="button" class="icon-btn" data-manage-groups aria-label="管理分组">${icon('group', 18)}</button>
          </div>
          <div class="notes-result-head" id="notesResultHead"></div>
          <div class="notes-grid" id="notesGrid"></div>
        </div>
      </div>
    </div>
  `;

  bindNotesPage();
  renderNoteResults();
}

function bindNotesPage() {
  mainEl.querySelectorAll('[data-new-note]').forEach((button) => {
    button.addEventListener('click', openRecordSourcePicker);
  });
  mainEl.querySelectorAll('[data-manage-groups]').forEach((button) => {
    button.addEventListener('click', openGroupManager);
  });
  mainEl.querySelectorAll('[data-notes-group]').forEach((button) => {
    button.addEventListener('click', () => {
      ui.notesGroup = button.dataset.notesGroup;
      renderNotesPage();
    });
  });

  const search = mainEl.querySelector('#noteSearch');
  search?.addEventListener('input', () => {
    ui.notesQuery = search.value;
    renderNoteResults();
  });
  search?.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      search.value = '';
      ui.notesQuery = '';
      renderNoteResults();
    }
  });

  const date = mainEl.querySelector('#noteDate');
  date?.addEventListener('change', () => {
    ui.notesDate = date.value;
    renderNoteResults();
  });
}

function renderNoteResults() {
  const grid = mainEl.querySelector('#notesGrid');
  const head = mainEl.querySelector('#notesResultHead');
  if (!grid || !head) return;
  const notes = filteredNotes();
  if (ui.batchMode) {
    const validIds = new Set(state.notes.map((note) => note.id));
    [...ui.batchSelected].forEach((id) => {
      if (!validIds.has(id)) ui.batchSelected.delete(id);
    });
  }
  const isSentenceGroup = ui.notesGroup === SENTENCE_GROUP_ID;
  const group = ui.notesGroup === 'all' ? null : ui.notesGroup === 'ungrouped' ? { name: '未分组' } : getGroup(ui.notesGroup);
  const activeFilters = [];
  if (ui.notesQuery.trim()) activeFilters.push({ type: 'query', label: `搜索：${ui.notesQuery.trim()}` });
  if (ui.notesDate) activeFilters.push({ type: 'date', label: `日期：${ui.notesDate}` });
  if (group && ui.notesGroup !== 'all') activeFilters.push({ type: 'group', label: `分组：${group.name}` });

  head.innerHTML = `
    <div class="notes-result-left">
      <div><strong>${notes.length}</strong> 条${isSentenceGroup ? '句子' : '笔记'}${group && ui.notesGroup !== 'all' ? ` · ${escapeHTML(group.name)}` : ''}${ui.notesDate ? ` · ${escapeHTML(ui.notesDate)}` : ''}</div>
      ${isSentenceGroup ? `
        <span class="sentence-group-hint">${icon('sparkles', 11)} 首页每日句子来源</span>
        <button type="button" class="btn btn-primary btn-sm" data-add-sentence>${icon('plus', 13)} 录入一句</button>
      ` : ''}
    </div>
    <div class="notes-result-actions">
      <div class="active-filters">
        ${activeFilters.map((filter) => `
          <span class="filter-chip">${escapeHTML(filter.label)}<button type="button" data-clear-filter="${filter.type}" aria-label="清除筛选">×</button></span>
        `).join('')}
        ${activeFilters.length ? `<button type="button" class="btn btn-ghost btn-sm" data-clear-all-filters style="min-height:24px;font-size:.62rem">清除全部</button>` : ''}
      </div>
      ${!ui.batchMode && notes.length ? `<button type="button" class="btn btn-soft btn-sm batch-enter-btn" data-batch-enter>${icon('listChecks', 14)} 批量管理</button>` : ''}
    </div>
  `;

  head.querySelector('[data-add-sentence]')?.addEventListener('click', () => openSentenceComposer());
  head.querySelector('[data-batch-enter]')?.addEventListener('click', enterBatchMode);

  head.querySelectorAll('[data-clear-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      const type = button.dataset.clearFilter;
      if (type === 'query') {
        ui.notesQuery = '';
        const search = mainEl.querySelector('#noteSearch');
        if (search) search.value = '';
      }
      if (type === 'date') {
        ui.notesDate = '';
        const date = mainEl.querySelector('#noteDate');
        if (date) date.value = '';
      }
      if (type === 'group') ui.notesGroup = 'all';
      renderNotesPage();
    });
  });
  head.querySelector('[data-clear-all-filters]')?.addEventListener('click', () => {
    ui.notesQuery = '';
    ui.notesDate = '';
    ui.notesGroup = 'all';
    renderNotesPage();
  });

  if (!notes.length) {
    const libraryCount = sentenceNotes().length;
    const emptyIsFiltered = isSentenceGroup ? libraryCount > 0 : state.notes.length > 0;
    grid.innerHTML = `
      <div class="empty-state notes-empty">
        <span class="empty-art">${icon(isSentenceGroup ? 'quote' : emptyIsFiltered ? 'search' : 'note', 30)}</span>
        <h3>${isSentenceGroup ? (libraryCount ? '没有找到相符的句子' : '句子库还是空的') : emptyIsFiltered ? '没有找到相符的笔记' : '第一页笔记，还在等你写下'}</h3>
        <p>${isSentenceGroup ? (libraryCount ? '换一个关键词或日期试试。' : '写下一句喜欢的话，它会成为首页每日句子的候选。') : emptyIsFiltered ? '换一个关键词、日期或分组试试。' : '从书架挑一本书，或记录一段随笔。摘录和心得都会被好好收在这里。'}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
          ${emptyIsFiltered ? `<button type="button" class="btn btn-soft" data-empty-clear>清除筛选</button>` : ''}
          ${isSentenceGroup
            ? `<button type="button" class="btn btn-primary" data-empty-add-sentence>${icon('plus', 15)} 录入一句</button>`
            : `<button type="button" class="btn btn-primary" data-empty-new>${icon('pen', 15)} 记录一篇</button>`}
        </div>
      </div>
    `;
    grid.querySelector('[data-empty-clear]')?.addEventListener('click', () => {
      ui.notesQuery = '';
      ui.notesDate = '';
      ui.notesGroup = 'all';
      renderNotesPage();
    });
    grid.querySelector('[data-empty-new]')?.addEventListener('click', openRecordSourcePicker);
    grid.querySelector('[data-empty-add-sentence]')?.addEventListener('click', () => openSentenceComposer());
    renderBatchBar();
    return;
  }

  grid.innerHTML = notes.map(noteCardMarkup).join('');
  grid.querySelectorAll('[data-note-id]').forEach((card) => {
    card.addEventListener('click', () => {
      if (ui.batchMode) {
        toggleBatchNote(card.dataset.noteId);
        return;
      }
      openNoteDetail(card.dataset.noteId);
    });
    card.addEventListener('keydown', (event) => {
      if (event.target.closest('button')) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (ui.batchMode) toggleBatchNote(card.dataset.noteId);
        else openNoteDetail(card.dataset.noteId);
      }
    });
  });
  grid.querySelectorAll('[data-select-note]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      toggleBatchNote(button.dataset.selectNote);
    });
  });
  grid.querySelectorAll('[data-delete-sentence]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      const note = state.notes.find((item) => item.id === button.dataset.deleteSentence);
      if (note) deleteSentenceWithConfirm(note);
    });
  });
  renderBatchBar();
}

function noteCardMarkup(note) {
  const source = noteSource(note);
  const excerpt = stripHTML(note.excerpt || '');
  const thought = stripHTML(note.thought || '');
  const group = note.groupId ? getGroup(note.groupId) : null;
  const isSentence = source.type === 'sentence';
  const sourceIcon = source.type === 'essay' ? 'pen' : isSentence ? 'quote' : 'book';
  const selected = ui.batchMode && ui.batchSelected.has(note.id);
  return `
    <article class="note-card ${isSentence ? 'is-sentence' : ''} ${ui.batchMode ? 'is-batch-mode' : ''} ${selected ? 'is-selected' : ''}" data-note-id="${escapeHTML(note.id)}" tabindex="0" role="button" aria-label="${ui.batchMode ? '选择' : '查看'}${source.label}${isSentence ? '句子' : '笔记'}">
      <div class="note-card-top">
        <span class="source-pill ${source.type === 'essay' ? 'essay' : ''} ${isSentence ? 'sentence' : ''}">${icon(sourceIcon, 11)} ${escapeHTML(source.label)}</span>
        <div class="note-card-top-right">
          <time class="note-date" datetime="${escapeHTML(note.createdAt)}">${fmtDate(note.createdAt)}</time>
          ${ui.batchMode ? `
            <button type="button" class="note-select ${selected ? 'is-checked' : ''}" data-select-note="${escapeHTML(note.id)}" role="checkbox" aria-checked="${selected}" aria-label="${selected ? '取消选择' : '选择'}这条${isSentence ? '句子' : '笔记'}">
              ${selected ? icon('check', 12) : ''}
            </button>
          ` : ''}
        </div>
      </div>
      <blockquote class="note-quote ${excerpt ? '' : 'is-thought'}">${excerpt ? escapeHTML(truncateText(excerpt, 96)) : '关于这一刻的随想'}</blockquote>
      ${excerpt && thought ? `<p class="note-thought-preview">${escapeHTML(truncateText(thought, 82))}</p>` : ''}
      ${note.tags?.length ? `<div class="note-card-tags">${note.tags.slice(0, 4).map((tag) => `<span class="note-tag">${escapeHTML(tag)}</span>`).join('')}</div>` : ''}
      <div class="note-card-foot">
        <span>
          ${note.page ? `${icon('page', 12)} p.${escapeHTML(note.page)}` : ''}
          ${note.chapter ? `<span style="margin-left:6px">${escapeHTML(note.chapter)}</span>` : ''}
          ${!note.page && !note.chapter ? `<span>${fmtDateTime(note.createdAt)}</span>` : ''}
        </span>
        <span class="note-foot-right">
          <span class="note-group-label">${group ? escapeHTML(group.name) : '未分组'}</span>
          ${isSentence && !ui.batchMode ? `<button type="button" class="sentence-delete" data-delete-sentence="${escapeHTML(note.id)}" aria-label="删除这句话" title="删除这句话">${icon('trash', 12)}</button>` : ''}
        </span>
      </div>
    </article>
  `;
}

function enterBatchMode() {
  if (ui.page !== 'notes') return;
  ui.batchMode = true;
  ui.batchSelected.clear();
  document.body.classList.add('notes-batch-active');
  renderNoteResults();
}

function exitBatchMode(shouldRender = true) {
  ui.batchMode = false;
  ui.batchSelected.clear();
  document.body.classList.remove('notes-batch-active');
  const bar = document.getElementById('batchBar');
  if (bar) bar.remove();
  if (shouldRender && ui.page === 'notes') renderNoteResults();
}

function toggleBatchNote(noteId) {
  if (!ui.batchMode) return;
  if (ui.batchSelected.has(noteId)) ui.batchSelected.delete(noteId);
  else ui.batchSelected.add(noteId);
  const card = [...mainEl.querySelectorAll('[data-note-id]')].find((el) => el.dataset.noteId === noteId);
  if (card) {
    const selected = ui.batchSelected.has(noteId);
    card.classList.toggle('is-selected', selected);
    const checkbox = card.querySelector('[data-select-note]');
    if (checkbox) {
      checkbox.classList.toggle('is-checked', selected);
      checkbox.setAttribute('aria-checked', String(selected));
      checkbox.setAttribute('aria-label', `${selected ? '取消选择' : '选择'}这条笔记`);
      checkbox.innerHTML = selected ? icon('check', 12) : '';
    }
  }
  renderBatchBar();
}

function renderBatchBar() {
  const existing = document.getElementById('batchBar');
  if (!ui.batchMode || ui.page !== 'notes') {
    if (existing) existing.remove();
    document.body.classList.remove('notes-batch-active');
    return;
  }
  const notes = filteredNotes();
  const currentIds = notes.map((note) => note.id);
  const allCurrentSelected = currentIds.length > 0 && currentIds.every((id) => ui.batchSelected.has(id));
  const selectedCount = ui.batchSelected.size;
  let bar = existing;
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'batchBar';
    bar.className = 'batch-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', '批量管理工具栏');
    document.body.appendChild(bar);
  }
  bar.innerHTML = `
    <div class="batch-summary">
      <span class="batch-count">${selectedCount}</span>
      <span>已选</span>
    </div>
    <button type="button" class="batch-text-btn" data-batch-select-all ${currentIds.length ? '' : 'disabled'}>
      ${allCurrentSelected ? '取消全选' : '全选当前'}
    </button>
    <span class="batch-spacer"></span>
    <button type="button" class="batch-action" data-batch-move ${selectedCount ? '' : 'disabled'}>
      ${icon('group', 14)} 移动分组
    </button>
    <button type="button" class="batch-action danger" data-batch-delete ${selectedCount ? '' : 'disabled'}>
      ${icon('trash', 14)} 删除
    </button>
    <button type="button" class="batch-exit" data-batch-exit aria-label="退出批量管理" title="退出批量管理">
      ${icon('close', 16)}
    </button>
  `;
  bar.querySelector('[data-batch-select-all]')?.addEventListener('click', () => {
    if (allCurrentSelected) currentIds.forEach((id) => ui.batchSelected.delete(id));
    else currentIds.forEach((id) => ui.batchSelected.add(id));
    renderNoteResults();
  });
  bar.querySelector('[data-batch-move]')?.addEventListener('click', openBatchMoveModal);
  bar.querySelector('[data-batch-delete]')?.addEventListener('click', openBatchDeleteConfirm);
  bar.querySelector('[data-batch-exit]')?.addEventListener('click', () => exitBatchMode(true));
}

function selectedBatchNotes() {
  return [...ui.batchSelected]
    .map((id) => state.notes.find((note) => note.id === id))
    .filter(Boolean);
}

function openBatchMoveModal() {
  const selected = selectedBatchNotes();
  if (!selected.length) {
    showToast('先选择要移动的笔记', { type: 'info' });
    return;
  }
  const groups = userGroups();
  const sentenceCount = selected.filter(isSentenceNote).length;
  const counts = (groupId) => state.notes.filter((note) => note.groupId === groupId).length;
  openModal({
    eyebrow: 'BATCH MOVE',
    title: '移动到分组',
    subtitle: `已选 ${selected.length} 条${sentenceCount ? `，其中 ${sentenceCount} 句来自句子库` : ''}。`,
    body: `
      <div class="batch-move-list">
        <button type="button" class="batch-move-target" data-move-target="">
          <span class="batch-move-icon">${icon('note', 15)}</span>
          <span class="batch-move-copy"><strong>未分组</strong><span>移出当前分组 · ${state.notes.filter((note) => !note.groupId).length} 条</span></span>
          ${icon('chevronRight', 14)}
        </button>
        ${groups.map((group) => `
          <button type="button" class="batch-move-target" data-move-target="${escapeHTML(group.id)}">
            <span class="batch-move-icon">${icon('group', 15)}</span>
            <span class="batch-move-copy"><strong>${escapeHTML(group.name)}</strong><span>已有 ${counts(group.id)} 条笔记</span></span>
            ${icon('chevronRight', 14)}
          </button>
        `).join('')}
      </div>
      ${sentenceCount ? `<p class="batch-warning">${icon('info', 14)} 句子库中的句子移出后，会变成普通笔记，不再参与首页每日句子。</p>` : ''}
      <p class="search-help">提示：需要新的分组，可以先到「管理分组」中创建。</p>
    `,
    footer: `<button type="button" class="btn btn-ghost" data-close="modal">取消</button>`,
    onOpen(root) {
      root.querySelectorAll('[data-move-target]').forEach((button) => {
        button.addEventListener('click', () => {
          moveBatchNotes(button.dataset.moveTarget || null);
        });
      });
    }
  });
}

function repairMottoAfterSentenceRemoval() {
  if (!state.motto?.noteId) return false;
  if (sentenceNotes().some((note) => note.id === state.motto.noteId)) return false;
  const previousId = state.motto.noteId;
  const replacement = pickRandomSentence(previousId);
  if (replacement) {
    state.motto = {
      text: sentenceText(replacement),
      noteId: replacement.id,
      dateKey: dayKey(new Date()),
      source: 'library'
    };
  } else {
    state.motto = {
      text: DEFAULT_HOME_SENTENCE,
      noteId: null,
      dateKey: dayKey(new Date()),
      source: 'default'
    };
  }
  return true;
}

function moveBatchNotes(targetGroupId) {
  const selected = selectedBatchNotes();
  if (!selected.length) return;
  const now = new Date().toISOString();
  selected.forEach((note) => {
    if (isSentenceNote(note)) {
      note.kind = 'note';
    }
    note.groupId = targetGroupId || null;
    note.updatedAt = now;
  });
  const mottoChanged = repairMottoAfterSentenceRemoval();
  persistState(true);
  closeModal({ dismiss: false });
  exitBatchMode(false);
  renderNotesPage();
  if (ui.page === 'shelf') updateHeroMotto();
  showToast(`已移动 ${selected.length} 条笔记${mottoChanged ? '，首页句子已更新' : ''}`);
}

async function openBatchDeleteConfirm() {
  const selected = selectedBatchNotes();
  if (!selected.length) {
    showToast('先选择要删除的笔记', { type: 'info' });
    return;
  }
  const sentenceCount = selected.filter(isSentenceNote).length;
  const confirmed = await confirmDialog({
    title: `删除 ${selected.length} 条笔记`,
    message: `确定删除已选的 ${selected.length} 条笔记吗？${sentenceCount ? `其中包含 ${sentenceCount} 句句子库内容。` : ''}删除后无法恢复。`,
    confirmText: '批量删除',
    danger: true
  });
  if (!confirmed) return;
  const removeIds = new Set(selected.map((note) => note.id));
  state.notes = state.notes.filter((note) => !removeIds.has(note.id));
  const mottoChanged = repairMottoAfterSentenceRemoval();
  persistState(true);
  exitBatchMode(false);
  renderNotesPage();
  showToast(`已删除 ${removeIds.size} 条笔记${mottoChanged ? '，首页句子已更新' : ''}`, { type: 'info' });
}

function openNoteDetail(noteId) {
  const note = state.notes.find((n) => n.id === noteId);
  if (!note) {
    showToast('笔记不存在或已被删除', { type: 'error' });
    return;
  }
  const source = noteSource(note);
  const isSentence = source.type === 'sentence';
  const group = note.groupId ? getGroup(note.groupId) : null;
  const groupOptions = `
    <option value="">未分组</option>
    ${userGroups().map((g) => `<option value="${escapeHTML(g.id)}" ${note.groupId === g.id ? 'selected' : ''}>${escapeHTML(g.name)}</option>`).join('')}
  `;
  const tags = note.tags || [];
  openModal({
    eyebrow: isSentence ? 'SENTENCE LIBRARY' : 'NOTE DETAIL',
    title: isSentence ? '句子库' : note.bookId ? '书摘与心得' : '随笔',
    subtitle: '写于 ' + fmtFullDateTime(note.createdAt),
    size: 'wide',
    body: `
      <div class="note-detail-source">
        ${source.book ? coverMarkup(source.book) : `<span class="empty-art" style="width:44px;height:58px;border-radius:9px;margin:0">${icon(isSentence ? 'quote' : 'pen', 19)}</span>`}
        <div class="note-detail-source-copy">
          <p class="eyebrow">${isSentence ? 'Daily sentence' : source.type === 'essay' ? 'Essay' : 'From the book'}</p>
          <h3>${escapeHTML(source.label)}</h3>
          <p>${isSentence ? '首页每日句子的候选，也可以说是一句留给自己的话' : source.book ? escapeHTML(source.book.author || '佚名') : '一段不归属于任何书的记录'}</p>
        </div>
        ${isSentence
          ? `<span class="group-select-inline static">${icon('quote', 13)} 句子库</span>`
          : `<label class="group-select-inline">
              ${icon('group', 13)} 分组
              <select id="noteDetailGroup" aria-label="修改笔记分组">${groupOptions}</select>
            </label>`}
      </div>
      ${hasExcerpt(note) ? `
        <div class="note-detail-section">
          <div class="note-detail-label">${isSentence ? 'Sentence · 句子' : 'Excerpt · 摘录'}</div>
          <div class="note-detail-quote">${sanitizeRichHTML(note.excerpt)}</div>
        </div>
      ` : ''}
      ${hasThought(note) ? `
        <div class="note-detail-section">
          <div class="note-detail-label">Thoughts · 心得</div>
          <div class="note-detail-thought">${sanitizeRichHTML(note.thought)}</div>
        </div>
      ` : ''}
      <div class="note-detail-meta">
        ${note.page ? `<span class="note-meta-chip">${icon('page', 11)} 第 ${escapeHTML(note.page)} 页</span>` : ''}
        ${note.chapter ? `<span class="note-meta-chip">${icon('hash', 11)} ${escapeHTML(note.chapter)}</span>` : ''}
        ${note.duration ? `<span class="note-meta-chip">${icon('clock', 11)} 阅读 ${formatDuration(note.duration)}</span>` : ''}
        <span class="note-meta-chip">${icon('calendar', 11)} ${fmtFullDateTime(note.createdAt)}</span>
        ${group && !isSentence ? `<span class="note-meta-chip">${icon('group', 11)} ${escapeHTML(group.name)}</span>` : ''}
      </div>
      ${tags.length ? `<div class="note-detail-tags">${tags.map((tag) => `<span>${escapeHTML(tag)}</span>`).join('')}</div>` : ''}
    `,
    footer: `
      <div class="note-detail-actions">
        <div class="left">
          <button type="button" class="btn btn-danger btn-sm" data-note-delete>${icon('trash', 14)} 删除</button>
        </div>
        <div class="right">
          <button type="button" class="btn btn-ghost" data-close="modal">关闭</button>
          <button type="button" class="btn btn-primary" data-note-edit>${icon('edit', 15)} ${isSentence ? '编辑句子' : '修改笔记'}</button>
        </div>
      </div>
    `,
    onOpen(root) {
      root.querySelector('#noteDetailGroup')?.addEventListener('change', (event) => {
        note.groupId = event.target.value || null;
        note.updatedAt = new Date().toISOString();
        persistState(true);
        showToast(event.target.value ? '已移动到新分组' : '已移动到未分组');
        if (ui.page === 'notes') renderNoteResults();
      });
      root.querySelector('[data-note-edit]')?.addEventListener('click', () => {
        if (isSentence) {
          closeModal({ dismiss: false });
          openSentenceComposer(note);
        } else {
          openEditRecord(note.id);
        }
      });
      root.querySelector('[data-note-delete]')?.addEventListener('click', async () => {
        closeModal({ dismiss: false });
        if (isSentence) {
          await deleteSentenceWithConfirm(note);
          return;
        }
        const confirmed = await confirmDialog({
          title: '删除这条笔记',
          message: `确定要删除 ${fmtDate(note.createdAt)} 的这条记录吗？删除后无法恢复。`,
          confirmText: '删除',
          danger: true
        });
        if (!confirmed) return;
        state.notes = state.notes.filter((n) => n.id !== note.id);
        persistState(true);
        renderNotesPage();
        showToast('笔记已删除', { type: 'info' });
      });
    }
  });
}

function openSentenceComposer(note = null) {
  const isEdit = Boolean(note);
  openModal({
    eyebrow: 'SENTENCE LIBRARY',
    title: isEdit ? '编辑这句话' : '录入一句',
    subtitle: '它会存入句子库，并成为首页每日句子的候选。',
    size: 'small',
    body: `
      <form id="sentenceComposerForm" class="sentence-composer">
        <label for="sentenceComposerText">句子</label>
        <textarea id="sentenceComposerText" maxlength="180" rows="4" placeholder="写下一句想留在句子库里的话…">${escapeHTML(sentenceText(note))}</textarea>
        <p class="field-hint">最多 180 字。保存后可在首页点击句子选用，也可用右侧小图标随机更换。</p>
      </form>
    `,
    footer: `
      <button type="button" class="btn btn-ghost" data-close="modal">取消</button>
      <button type="submit" form="sentenceComposerForm" class="btn btn-primary">${icon('check', 15)} ${isEdit ? '保存修改' : '存入句子库'}</button>
    `,
    onOpen(root) {
      const form = root.querySelector('#sentenceComposerForm');
      const textarea = root.querySelector('#sentenceComposerText');
      setTimeout(() => textarea.focus(), 60);
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const text = textarea.value.trim();
        if (!text) {
          textarea.focus();
          showToast('先写下一句话吧', { type: 'info' });
          return;
        }
        if (isEdit) {
          note.excerpt = `<p>${escapeHTML(text).replace(/\n/g, '<br>')}</p>`;
          note.kind = 'sentence';
          note.groupId = SENTENCE_GROUP_ID;
          note.updatedAt = new Date().toISOString();
          if (state.motto?.noteId === note.id) state.motto.text = text;
          persistState(true);
          closeModal({ dismiss: false });
          if (ui.page === 'notes') renderNotesPage();
          if (ui.page === 'shelf') updateHeroMotto();
          showToast('句子已更新');
        } else {
          const sentence = makeSentenceNote(text);
          state.notes.unshift(sentence);
          persistState(true);
          closeModal({ dismiss: false });
          if (ui.page === 'notes') renderNotesPage();
          showToast('已存入句子库');
        }
      });
    }
  });
}

async function deleteSentenceWithConfirm(note) {
  const confirmed = await confirmDialog({
    title: '删除这句话',
    message: '它会从句子库中移除，首页每日句子将不再从这句话中选取。删除后无法恢复。',
    confirmText: '删除',
    danger: true
  });
  if (!confirmed) return;
  const wasCurrent = state.motto?.noteId === note.id;
  state.notes = state.notes.filter((item) => item.id !== note.id);
  if (wasCurrent) {
    const replacement = pickRandomSentence(note.id);
    if (replacement) {
      state.motto = {
        text: sentenceText(replacement),
        noteId: replacement.id,
        dateKey: dayKey(new Date()),
        source: 'library'
      };
    } else {
      state.motto = {
        text: DEFAULT_HOME_SENTENCE,
        noteId: null,
        dateKey: dayKey(new Date()),
        source: 'default'
      };
    }
  }
  persistState(true);
  if (ui.page === 'notes') renderNotesPage();
  if (ui.page === 'shelf') updateHeroMotto(true);
  if (wasCurrent) showToast('句子已删除，首页已换上一句', { type: 'info' });
  else showToast('句子已删除', { type: 'info' });
}

function openGroupManager() {
  const counts = (groupId) => state.notes.filter((n) => n.groupId === groupId).length;
  const groups = userGroups();
  const body = `
    <form id="groupAddForm" class="group-manage-form">
      <input type="text" maxlength="20" placeholder="新分组名称，例如：写作素材" aria-label="新分组名称" autocomplete="off">
      <button type="submit" class="btn btn-primary btn-sm">${icon('plus', 14)} 新建</button>
    </form>
    <div class="group-manage-list">
      ${groups.length ? groups.map((group) => `
        <div class="group-manage-row" data-group-row="${escapeHTML(group.id)}">
          <input type="text" maxlength="20" value="${escapeHTML(group.name)}" data-group-name aria-label="分组名称">
          <span class="count">${counts(group.id)} 条</span>
          <button type="button" class="icon-btn danger" data-delete-group="${escapeHTML(group.id)}" aria-label="删除分组" title="删除分组">${icon('trash', 14)}</button>
        </div>
      `).join('') : `<p class="lookup-empty">还没有分组。新建一个，把散落的笔记收进去。</p>`}
    </div>
    <p class="search-help">删除分组不会删除笔记，组内笔记会自动回到「未分组」。<br>「句子库」是系统分组，在笔记侧栏中直接管理句子。</p>
  `;
  openModal({
    eyebrow: 'ORGANIZE',
    title: '管理笔记分组',
    subtitle: '按主题、项目，或任何你喜欢的方式整理笔记。',
    body,
    footer: `<span class="footer-note">修改名称后自动保存</span><button type="button" class="btn btn-primary" data-close="modal">完成</button>`,
    onOpen(root) {
      root.querySelector('#groupAddForm')?.addEventListener('submit', (event) => {
        event.preventDefault();
        const input = event.target.querySelector('input');
        const name = input.value.trim();
        if (!name) return;
        if (state.groups.some((g) => g.name === name)) {
          showToast('已经有同名分组了', { type: 'info' });
          return;
        }
        state.groups.push({ id: uid('grp'), name, createdAt: new Date().toISOString() });
        persistState(true);
        openGroupManager();
        showToast('分组已创建');
      });

      root.querySelectorAll('[data-group-name]').forEach((input) => {
        input.addEventListener('change', () => {
          const row = input.closest('[data-group-row]');
          const group = getGroup(row.dataset.groupRow);
          if (!group) return;
          const nextName = input.value.trim();
          if (!nextName) {
            input.value = group.name;
            return;
          }
          if (state.groups.some((g) => g.id !== group.id && g.name === nextName)) {
            input.value = group.name;
            showToast('已经有同名分组了', { type: 'info' });
            return;
          }
          group.name = nextName;
          persistState(true);
        });
      });

      root.querySelectorAll('[data-delete-group]').forEach((button) => {
        button.addEventListener('click', () => {
          if (button.dataset.confirm !== '1') {
            button.dataset.confirm = '1';
            button.style.width = 'auto';
            button.style.padding = '0 7px';
            button.style.background = 'var(--danger)';
            button.style.color = '#fff';
            button.innerHTML = '确认？';
            setTimeout(() => {
              if (!button.isConnected) return;
              button.dataset.confirm = '';
              button.style = '';
              button.innerHTML = icon('trash', 14);
            }, 3200);
            return;
          }
          const groupId = button.dataset.deleteGroup;
          state.notes.forEach((note) => {
            if (note.groupId === groupId) note.groupId = null;
          });
          state.groups = state.groups.filter((g) => g.id !== groupId);
          if (ui.notesGroup === groupId) ui.notesGroup = 'all';
          persistState(true);
          openGroupManager();
          showToast('分组已删除，笔记移到了未分组', { type: 'info' });
        });
      });
    },
    onDismiss() {
      if (ui.page === 'notes') renderNotesPage();
    }
  });
}


// =========================================================
// 统计
// =========================================================

function renderStatsPage() {
  if (!ui.statsRangeInitialized) {
    ui.statsRange = getStatConfig('reading-stats').defaultRange;
    ui.statsRangeInitialized = true;
  }
  const modules = state.settings.statsModules
    .map((id) => STAT_MODULES.find((m) => m.id === id))
    .filter(Boolean);

  const moduleHtml = modules.map((module) => {
    switch (module.id) {
      case 'reading-heatmap': return readingHeatmapCard();
      case 'excerpt-heatmap': return excerptHeatmapCard();
      case 'reading-stats': return readingStatsCard();
      case 'genre-stats': return genreStatsCard();
      case 'time-stats': return timeStatsCard();
      case 'thought-stats': return thoughtStatsCard();
      default: return '';
    }
  }).join('');

  mainEl.innerHTML = `
    <div class="page stats-page">
      ${topbarMarkup(`<button type="button" class="btn btn-soft" data-customize-stats>${icon('settings', 16)}<span>自定义</span></button>`)}
      <div class="page-heading">
        <div>
          <p class="eyebrow">Reading in numbers</p>
          <h1>统计</h1>
          <p class="page-heading-sub">不是为了比较，只是让那些安静的阅读时光，被看见一点。</p>
        </div>
        <div class="page-heading-actions">
          <button type="button" class="btn btn-primary" data-customize-stats>${icon('plus', 16)} 添加统计模块</button>
        </div>
      </div>
      <div class="stats-grid">
        ${moduleHtml || `
          <div class="stat-card span-2">
            <div class="empty-state">
              <span class="empty-art">${icon('chart', 30)}</span>
              <h3>${readingNotes().length ? '统计模块都收起来了' : '还没有可以统计的阅读'}</h3>
              <p>${readingNotes().length ? '从“自定义”里重新打开想看的模块，数据一直都在。' : '保存第一条记录之后，这里会长出你的阅读时间、书摘与偏好。'}</p>
              <button type="button" class="btn btn-primary" data-customize-stats>${icon('plus', 15)} 选择统计模块</button>
            </div>
          </div>
        `}
        <div class="more-modules">
          <span>${icon('sparkles', 16)} 更多统计模块正在整理中，之后可以继续添加</span>
          <button type="button" class="btn btn-ghost btn-sm" data-customize-stats>管理模块 ${icon('chevronRight', 13)}</button>
        </div>
      </div>
    </div>
  `;

  mainEl.querySelectorAll('[data-customize-stats]').forEach((button) => {
    button.addEventListener('click', openStatsCustomizer);
  });
  mainEl.querySelectorAll('[data-stats-range]').forEach((button) => {
    button.addEventListener('click', () => {
      ui.statsRange = button.dataset.statsRange;
      ui.statsBucketKey = null;
      renderStatsPage();
    });
  });
  mainEl.querySelectorAll('[data-stats-bucket]').forEach((button) => {
    button.addEventListener('click', () => {
      ui.statsBucketKey = button.dataset.statsBucket;
      renderStatsPage();
    });
  });
  mainEl.querySelectorAll('[data-heat-date]').forEach((button) => {
    button.addEventListener('click', () => openDayDetail(button.dataset.heatDate));
  });
  mainEl.querySelectorAll('[data-customize-stat]').forEach((button) => {
    button.addEventListener('click', () => openStatModuleCustomizer(button.dataset.customizeStat));
  });
}

function statCardHead(iconName, title, subtitle, right = '', moduleId = '') {
  const settingsButton = moduleId ? `
    <button type="button" class="stat-config-btn" data-customize-stat="${escapeHTML(moduleId)}" title="自定义这个模块" aria-label="自定义${escapeHTML(title)}">
      ${icon('settings', 14)}
    </button>
  ` : '';
  return `
    <div class="stat-card-head">
      <div class="stat-title">
        <span class="stat-icon">${icon(iconName, 17)}</span>
        <div><h2>${escapeHTML(title)}</h2>${subtitle ? `<p class="stat-card-sub">${escapeHTML(subtitle)}</p>` : ''}</div>
      </div>
      <div class="stat-card-head-right"><div class="stat-head-actions">${right}${settingsButton}</div></div>
    </div>
  `;
}

function notesByDayMap() {
  const map = new Map();
  readingNotes().forEach((note) => {
    const key = dayKey(note.createdAt);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(note);
  });
  return map;
}

function buildHeatmapMarkup({ type, days = 365 }) {
  const end = startOfDay(new Date());
  const start = addDays(end, -(days - 1));
  const offsetToMonday = (start.getDay() + 6) % 7;
  const gridStart = addDays(start, -offsetToMonday);
  const weeks = [];
  let cursor = new Date(gridStart);
  while (cursor <= end) {
    const week = [];
    for (let i = 0; i < 7; i += 1) {
      const date = addDays(cursor, i);
      week.push(date);
    }
    weeks.push(week);
    cursor = addDays(cursor, 7);
  }

  const noteMap = notesByDayMap();
  const getValue = (date) => {
    const notes = noteMap.get(dayKey(date)) || [];
    if (type === 'minutes') return notes.reduce((sum, note) => sum + noteMinutes(note), 0);
    return notes.filter(hasExcerpt).length;
  };
  const thresholds = type === 'minutes' ? [1, 20, 45, 80] : [1, 2, 3, 5];
  const levelFor = (value) => {
    if (!value) return 0;
    if (value >= thresholds[3]) return 4;
    if (value >= thresholds[2]) return 3;
    if (value >= thresholds[1]) return 2;
    return 1;
  };
  const rangeLabel = days >= 365 ? '近一年' : days >= 182 ? '近半年' : '近三个月';

  const monthLabels = [];
  let lastMonth = -1;
  let lastLabelX = -100;
  weeks.forEach((week, index) => {
    const monday = week[0];
    if (monday.getDate() <= 7 && monday.getMonth() !== lastMonth) {
      const x = index * 15;
      if (x - lastLabelX > 28) {
        monthLabels.push({ x, label: `${monday.getMonth() + 1}月` });
        lastLabelX = x;
        lastMonth = monday.getMonth();
      }
    }
  });

  const cells = weeks.map((week) => {
    const days = week.map((date) => {
      if (date > end) return `<span class="heat-cell is-future" aria-hidden="true"></span>`;
      const value = getValue(date);
      const level = levelFor(value);
      const label = `${fmtDate(date)} · ${type === 'minutes' ? formatDuration(value) : `${value} 条摘录`}`;
      return `<button type="button" class="heat-cell" data-level="${level}" data-heat-date="${dayKey(date)}" title="${escapeHTML(label)}" aria-label="${escapeHTML(label)}"></button>`;
    }).join('');
    return `<div class="heat-week">${days}</div>`;
  }).join('');

  const activeDays = [...noteMap.keys()].filter((key) => {
    const d = new Date(`${key}T12:00:00`);
    return d >= start && d <= end;
  }).length;
  const total = type === 'minutes'
    ? readingNotes().filter((n) => new Date(n.createdAt) >= start).reduce((sum, n) => sum + noteMinutes(n), 0)
    : readingNotes().filter((n) => new Date(n.createdAt) >= start && hasExcerpt(n)).length;

  return `
    <div class="heat-scroll">
      <div class="heatmap" style="min-width:${weeks.length * 15 + 36}px">
        <div class="heat-months">
          ${monthLabels.map((m) => `<span class="heat-month-label" style="left:${m.x}px">${m.label}</span>`).join('')}
        </div>
        <div class="heat-body">
          <div class="heat-weekdays">${['一', '', '三', '', '五', '', '日'].map((d) => `<span>${d}</span>`).join('')}</div>
          <div class="heat-weeks">${cells}</div>
        </div>
      </div>
    </div>
    <div class="heat-foot">
      <span>${rangeLabel}有 <strong>${activeDays}</strong> 天留下阅读 · 共 <strong>${type === 'minutes' ? formatDuration(total) : `${total} 条`}</strong></span>
      <span class="legend-scale">少 <i></i><i style="background:var(--heat-1)"></i><i style="background:var(--heat-2)"></i><i style="background:var(--heat-3)"></i><i style="background:var(--heat-4)"></i> 多</span>
    </div>
    <p class="heat-mobile-hint">← 左右滑动查看完整时间范围 →</p>
  `;
}

function readingHeatmapCard() {
  const config = getStatConfig('reading-heatmap');
  const rangeLabel = config.rangeDays >= 365 ? '近一年' : config.rangeDays >= 182 ? '近半年' : '近三个月';
  return `
    <article class="stat-card ${config.width === 'full' ? 'span-2' : ''}">
      ${statCardHead('clock', config.title, config.subtitle, `<span class="pill pill-muted">${rangeLabel}</span>`, 'reading-heatmap')}
      ${buildHeatmapMarkup({ type: 'minutes', days: config.rangeDays })}
    </article>
  `;
}

function excerptHeatmapCard() {
  const config = getStatConfig('excerpt-heatmap');
  const rangeLabel = config.rangeDays >= 365 ? '近一年' : config.rangeDays >= 182 ? '近半年' : '近三个月';
  return `
    <article class="stat-card ${config.width === 'full' ? 'span-2' : ''}">
      ${statCardHead('quote', config.title, config.subtitle, `<span class="pill pill-muted">${rangeLabel}</span>`, 'excerpt-heatmap')}
      ${buildHeatmapMarkup({ type: 'excerpts', days: config.rangeDays })}
    </article>
  `;
}

function buildPeriodSeries(range) {
  const today = startOfDay(new Date());
  const buckets = [];
  if (range === 'day') {
    for (let i = 13; i >= 0; i -= 1) {
      const start = addDays(today, -i);
      const end = addDays(start, 1);
      buckets.push({
        key: dayKey(start),
        label: `${start.getMonth() + 1}/${start.getDate()}`,
        fullLabel: `${fmtDateLong(start)} 这一天`,
        start,
        end
      });
    }
  } else if (range === 'week') {
    const thisWeek = startOfWeek(today);
    for (let i = 11; i >= 0; i -= 1) {
      const start = addDays(thisWeek, -7 * i);
      const end = addDays(start, 7);
      buckets.push({
        key: dayKey(start),
        label: `${start.getMonth() + 1}/${start.getDate()}`,
        fullLabel: `${fmtDate(start)} – ${fmtDate(addDays(end, -1))}`,
        start,
        end
      });
    }
  } else if (range === 'month') {
    const thisMonth = startOfMonth(today);
    for (let i = 11; i >= 0; i -= 1) {
      const start = addMonths(thisMonth, -i);
      const end = addMonths(start, 1);
      buckets.push({
        key: monthKey(start),
        label: `${start.getMonth() + 1}月`,
        fullLabel: `${start.getFullYear()}年${start.getMonth() + 1}月`,
        start,
        end
      });
    }
  } else if (range === 'year') {
    const currentYear = today.getFullYear();
    for (let i = 4; i >= 0; i -= 1) {
      const start = new Date(currentYear - i, 0, 1);
      const end = new Date(currentYear - i + 1, 0, 1);
      buckets.push({
        key: String(currentYear - i),
        label: String(currentYear - i),
        fullLabel: `${currentYear - i}年`,
        start,
        end
      });
    }
  } else {
    const dates = readingNotes().map((n) => new Date(n.createdAt)).filter((d) => !Number.isNaN(d.getTime()));
    const earliest = dates.length ? Math.min(...dates.map((d) => d.getFullYear())) : today.getFullYear();
    for (let year = earliest; year <= today.getFullYear(); year += 1) {
      buckets.push({
        key: String(year),
        label: String(year),
        fullLabel: `${year}年`,
        start: new Date(year, 0, 1),
        end: new Date(year + 1, 0, 1)
      });
    }
  }

  buckets.forEach((bucket) => {
    bucket.notes = readingNotes().filter((note) => {
      const date = new Date(note.createdAt);
      return date >= bucket.start && date < bucket.end;
    });
  });
  return buckets;
}

function getSelectedBucket(buckets, range) {
  if (range === 'all') return { key: 'all', notes: readingNotes(), fullLabel: '全部时间' };
  if (ui.statsBucketKey) {
    const found = buckets.find((b) => b.key === ui.statsBucketKey);
    if (found) return found;
  }
  const today = new Date();
  let key = '';
  if (range === 'day') key = dayKey(today);
  else if (range === 'week') key = dayKey(startOfWeek(today));
  else if (range === 'month') key = monthKey(today);
  else if (range === 'year') key = yearKey(today);
  const current = buckets.find((b) => b.key === key) || buckets[buckets.length - 1];
  if (current) ui.statsBucketKey = current.key;
  return current || { key: 'none', notes: [], fullLabel: '—' };
}

function readingStatsCard() {
  const config = getStatConfig('reading-stats');
  const range = ui.statsRange || 'month';
  const ranges = [
    { key: 'day', label: '日' },
    { key: 'week', label: '周' },
    { key: 'month', label: '月' },
    { key: 'year', label: '年' },
    { key: 'all', label: '全部' }
  ];
  const buckets = buildPeriodSeries(range);
  const selected = getSelectedBucket(buckets, range);
  const selectedNotes = selected.notes || [];
  const minutes = selectedNotes.reduce((sum, n) => sum + noteMinutes(n), 0);
  const bookIds = [...new Set(selectedNotes.filter((n) => n.bookId).map((n) => n.bookId))];
  const thoughts = selectedNotes.filter(hasThought).length;
  const maxMinutes = Math.max(...buckets.map((b) => b.notes.reduce((sum, n) => sum + noteMinutes(n), 0)), 1);

  const bars = buckets.map((bucket) => {
    const value = bucket.notes.reduce((sum, n) => sum + noteMinutes(n), 0);
    const height = Math.max(2, Math.round((value / maxMinutes) * 100));
    const isSelected = range !== 'all' && bucket.key === selected.key;
    const attrs = range === 'all'
      ? ''
      : `data-stats-bucket="${escapeHTML(bucket.key)}" role="button" tabindex="0" aria-label="${escapeHTML(bucket.fullLabel)}，${formatDuration(value)}"`;
    const tag = range === 'all' ? 'div' : 'button type="button"';
    return `
      <${tag} class="bar-col ${isSelected ? 'is-selected' : ''} ${value === 0 ? 'is-empty' : ''}" ${attrs} title="${escapeHTML(bucket.fullLabel)} · ${formatDuration(value)}">
        <span class="bar-track">
          <span class="bar-value">${value ? formatDuration(value, true) : ''}</span>
          <span class="bar-fill" style="--bar-height:${height}%"></span>
        </span>
        <span class="bar-label">${escapeHTML(bucket.label)}</span>
      </${range === 'all' ? 'div' : 'button'}>
    `;
  }).join('');

  const bookGroups = new Map();
  selectedNotes.forEach((note) => {
    const key = note.bookId || 'essay';
    if (!bookGroups.has(key)) {
      bookGroups.set(key, {
        title: note.bookId ? (getBook(note.bookId)?.title || '已移出书架') : '随笔',
        count: 0,
        minutes: 0
      });
    }
    const group = bookGroups.get(key);
    group.count += 1;
    group.minutes += noteMinutes(note);
  });
  const bookRows = [...bookGroups.values()].sort((a, b) => b.minutes - a.minutes).slice(0, 6);
  const excerpts = selectedNotes.filter(hasExcerpt).slice(0, 4);
  const fallbackThoughts = excerpts.length ? [] : selectedNotes.filter(hasThought).slice(0, 3);

  return `
    <article class="stat-card ${config.width === 'full' ? 'span-2' : ''}">
      ${statCardHead('chart', config.title, config.subtitle,
        `<div class="range-tabs" role="tablist" aria-label="统计范围">${ranges.map((item) => `<button type="button" data-stats-range="${item.key}" class="${range === item.key ? 'active' : ''}" role="tab" aria-selected="${range === item.key}">${item.label}</button>`).join('')}</div>`, 'reading-stats')}
      <div class="read-summary">
        <div class="read-kpi"><div class="read-kpi-label">阅读时间</div><div class="read-kpi-value">${minutes ? formatDuration(minutes) : '0<small>分钟</small>'}</div></div>
        <div class="read-kpi"><div class="read-kpi-label">记录条数</div><div class="read-kpi-value">${selectedNotes.length}<small>条</small></div></div>
        <div class="read-kpi"><div class="read-kpi-label">涉及书籍</div><div class="read-kpi-value">${bookIds.length}<small>本</small></div></div>
        <div class="read-kpi"><div class="read-kpi-label">写下心得</div><div class="read-kpi-value">${thoughts}<small>条</small></div></div>
      </div>
      <div class="read-chart-wrap">
        <div class="bar-chart" role="${range === 'all' ? 'img' : 'group'}" aria-label="阅读时间柱状图">${bars}</div>
      </div>
      <div class="read-detail">
        <div class="read-detail-head">
          <div>
            <h3>${escapeHTML(selected.fullLabel || '—')} · 读过</h3>
            <p>${range === 'all' ? '从第一笔记录到现在的全部阅读' : '点击上方柱形可以切换时间段'}</p>
          </div>
          <div class="read-detail-kpis">
            <span><strong>${selectedNotes.length}</strong> 条</span>
            <span><strong>${minutes}</strong> 分钟</span>
            ${excerpts.length ? `<span><strong>${excerpts.length}</strong> 条书摘</span>` : ''}
          </div>
        </div>
        ${bookRows.length ? `<div class="read-books">${bookRows.map((book) => `<span class="read-book-chip"><i class="mini-bar"></i><span>${escapeHTML(book.title)} <em>${book.count} 条 · ${book.minutes} 分</em></span></span>`).join('')}</div>` : ''}
        ${excerpts.length ? `
          <div class="read-excerpts">
            ${excerpts.map((note) => {
              const source = noteSource(note);
              return `<div class="read-excerpt-row"><span class="source">${escapeHTML(source.label)}</span><q>${escapeHTML(htmlToExcerpt(note.excerpt, 62))}</q></div>`;
            }).join('')}
          </div>
        ` : fallbackThoughts.length ? `
          <div class="read-excerpts">
            ${fallbackThoughts.map((note) => {
              const source = noteSource(note);
              return `<div class="read-excerpt-row"><span class="source">${escapeHTML(source.label)}</span><q>${escapeHTML(htmlToExcerpt(note.thought, 62))}</q></div>`;
            }).join('')}
          </div>
        ` : `<div class="read-empty">这段时间没有留下摘录，试着在读完一页后写一句心得。</div>`}
      </div>
    </article>
  `;
}

function genreStatsCard() {
  const config = getStatConfig('genre-stats');
  const groups = new Map();
  state.books.forEach((book) => {
    const genre = book.genre?.trim() || '未分类';
    if (!groups.has(genre)) groups.set(genre, { genre, count: 0, excerpts: 0, minutes: 0 });
    const item = groups.get(genre);
    item.count += 1;
    const notes = notesForBook(book.id);
    item.excerpts += notes.filter(hasExcerpt).length;
    item.minutes += notes.reduce((sum, n) => sum + noteMinutes(n), 0);
  });

  const metricMeta = {
    books: { unit: '本', center: '本书', label: '书籍数量' },
    excerpts: { unit: '条', center: '条摘录', label: '摘录数量' },
    minutes: { unit: '分', center: '分钟', label: '阅读时长' }
  }[config.genreMetric] || { unit: '本', center: '本书', label: '书籍数量' };
  const itemValue = (item) => {
    if (config.genreMetric === 'excerpts') return item.excerpts;
    if (config.genreMetric === 'minutes') return item.minutes;
    return item.count;
  };
  const items = [...groups.values()]
    .map((item) => ({ ...item, value: itemValue(item) }))
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value || b.minutes - a.minutes);
  const totalValue = items.reduce((sum, item) => sum + item.value, 0);
  const top = items[0];
  const colors = GENRE_COLORS;
  let acc = 0;
  const segments = items.map((item, index) => {
    const start = acc;
    const pct = totalValue ? (item.value / totalValue) * 100 : 0;
    acc += pct;
    return `${colors[index % colors.length]} ${start}% ${acc}%`;
  }).join(', ');
  const topLabel = top
    ? config.genreMetric === 'minutes'
      ? formatDuration(top.value)
      : `${top.value} ${metricMeta.unit}`
    : '';

  return `
    <article class="stat-card ${config.width === 'full' ? 'span-2' : ''}">
      ${statCardHead('book', config.title, config.subtitle, `<span class="pill pill-muted">${metricMeta.label}</span>`, 'genre-stats')}
      ${items.length && totalValue ? `
        <div class="genre-layout">
          <div class="donut-wrap">
            <div class="donut" style="--donut:conic-gradient(${segments})"></div>
            <div class="donut-center"><strong>${totalValue}</strong><span>${metricMeta.center}</span></div>
          </div>
          <div class="genre-legend">
            ${items.slice(0, 6).map((item, index) => `
              <div class="genre-row">
                <i class="genre-dot" style="--dot:${colors[index % colors.length]}"></i>
                <span class="genre-name">${escapeHTML(item.genre)}</span>
                <span class="genre-count">${item.value} ${metricMeta.unit}</span>
                <span class="genre-pct">${totalValue ? Math.round((item.value / totalValue) * 100) : 0}%</span>
              </div>
            `).join('')}
          </div>
        </div>
        <p class="genre-insight">${top ? `目前最多的是 <strong>${escapeHTML(top.genre)}</strong>，共 ${topLabel}，占 ${Math.round((top.value / totalValue) * 100)}%。` : ''}</p>
      ` : `<div class="empty-state" style="min-height:160px"><p>${state.books.length ? '当前统计口径下还没有足够的数据。' : '书架上还没有书，类型分布会出现在这里。'}</p></div>`}
    </article>
  `;
}

function timeStatsCard() {
  const config = getStatConfig('time-stats');
  const buckets = [
    { label: '清晨', range: '5–8', min: 5, max: 8 },
    { label: '上午', range: '8–12', min: 8, max: 12 },
    { label: '午后', range: '12–17', min: 12, max: 17 },
    { label: '傍晚', range: '17–20', min: 17, max: 20 },
    { label: '夜晚', range: '20–24', min: 20, max: 24 },
    { label: '深夜', range: '0–5', min: 0, max: 5 }
  ];
  buckets.forEach((bucket) => { bucket.minutes = 0; bucket.count = 0; });
  readingNotes().forEach((note) => {
    const hour = new Date(note.createdAt).getHours();
    const bucket = buckets.find((b) => b.min < b.max ? hour >= b.min && hour < b.max : hour >= b.min || hour < b.max);
    if (bucket) {
      bucket.minutes += noteMinutes(note);
      bucket.count += 1;
    }
  });
  buckets.forEach((bucket) => {
    bucket.value = config.timeMetric === 'notes' ? bucket.count : bucket.minutes;
  });
  const max = Math.max(...buckets.map((bucket) => bucket.value), 1);
  const peak = buckets.reduce((best, bucket) => bucket.value > best.value ? bucket : best, buckets[0]);
  const valueLabel = (value) => {
    if (!value) return '';
    return config.timeMetric === 'notes' ? `${value} 条` : `${value} 分`;
  };
  const peakLabel = config.timeMetric === 'notes'
    ? `记录最多，共 ${peak.count} 条`
    : `累计 ${formatDuration(peak.minutes)}`;
  return `
    <article class="stat-card ${config.width === 'full' ? 'span-2' : ''}">
      ${statCardHead('clock', config.title, config.subtitle, `<span class="pill pill-muted">${config.timeMetric === 'notes' ? '按记录' : '按时长'}</span>`, 'time-stats')}
      <div class="time-chart">
        ${buckets.map((bucket) => `
          <div class="time-col ${bucket.value && bucket === peak ? 'is-peak' : ''}">
            <span class="time-col-value">${valueLabel(bucket.value)}</span>
            <span class="time-bar-track"><span class="time-bar" style="--h:${Math.max(2, Math.round((bucket.value / max) * 100))}%"></span></span>
            <span class="time-col-label">${bucket.label}</span>
          </div>
        `).join('')}
      </div>
      <div class="time-insight">${icon('lightbulb', 15)} ${peak.value ? `你最常在<strong>${peak.label}</strong>阅读，${peakLabel}。` : '记录几次阅读之后，就能看见你的阅读时间偏好。'}</div>
    </article>
  `;
}

function thoughtStatsCard() {
  const config = getStatConfig('thought-stats');
  const thoughtNotes = readingNotes().filter(hasThought);
  const lengths = thoughtNotes.map((n) => stripHTML(n.thought).length);
  const totalChars = lengths.reduce((sum, n) => sum + n, 0);
  const avg = thoughtNotes.length ? Math.round(totalChars / thoughtNotes.length) : 0;
  const longest = Math.max(0, ...lengths);
  const groups = new Map();
  thoughtNotes.forEach((note) => {
    const key = note.bookId || 'essay';
    if (!groups.has(key)) {
      groups.set(key, {
        label: note.bookId ? (getBook(note.bookId)?.title || '已移出书架') : '随笔',
        count: 0
      });
    }
    groups.get(key).count += 1;
  });
  const rows = [...groups.values()].sort((a, b) => b.count - a.count).slice(0, 4);
  const max = rows.length ? rows[0].count : 1;
  return `
    <article class="stat-card ${config.width === 'full' ? 'span-2' : ''}">
      ${statCardHead('pen', config.title, config.subtitle, `<span class="pill pill-muted">${thoughtNotes.length} 条心得</span>`, 'thought-stats')}
      <div class="thought-layout ${config.showRanking ? '' : 'is-single'}">
        <div>
          <div class="thought-kpis">
            <div class="thought-kpi"><span>心得条数</span><strong>${thoughtNotes.length}<em>条</em></strong></div>
            <div class="thought-kpi"><span>平均篇幅</span><strong>${avg}<em>字</em></strong></div>
            <div class="thought-kpi"><span>最长篇幅</span><strong>${longest}<em>字</em></strong></div>
          </div>
          <p class="thought-insight">${thoughtNotes.length ? `你平均每次写下 <strong>${avg} 字</strong>的心得。${config.showRanking && rows[0] ? `在《${escapeHTML(rows[0].label)}》中留下的心得最多。` : ''}` : '还没有写下心得。读完后随手的一句话，也会成为以后回到这本书的入口。'}</p>
        </div>
        ${config.showRanking ? `
          <div class="thought-books">
            ${rows.length ? rows.map((row, index) => `
              <div class="thought-book-row">
                <span class="thought-rank">${String(index + 1).padStart(2, '0')}</span>
                <span class="thought-book-info">
                  <span class="thought-book-name">${escapeHTML(row.label)}</span>
                  <span class="thought-book-bar"><i style="--w:${Math.round((row.count / max) * 100)}%"></i></span>
                </span>
                <span class="thought-book-count">${row.count} 条</span>
              </div>
            `).join('') : `<p class="lookup-empty">心得会按书籍出现在这里。</p>`}
          </div>
        ` : ''}
      </div>
    </article>
  `;
}

function statModuleSpecificFields(moduleId, config) {
  if (moduleId === 'reading-heatmap' || moduleId === 'excerpt-heatmap') {
    return `
      <div class="field">
        <label for="statRangeDays">时间范围</label>
        <select id="statRangeDays" name="rangeDays">
          <option value="90" ${config.rangeDays === 90 ? 'selected' : ''}>近三个月</option>
          <option value="182" ${config.rangeDays === 182 ? 'selected' : ''}>近半年</option>
          <option value="365" ${config.rangeDays === 365 ? 'selected' : ''}>近一年</option>
        </select>
      </div>
    `;
  }
  if (moduleId === 'reading-stats') {
    return `
      <div class="field">
        <label for="statDefaultRange">默认统计范围</label>
        <select id="statDefaultRange" name="defaultRange">
          <option value="day" ${config.defaultRange === 'day' ? 'selected' : ''}>日</option>
          <option value="week" ${config.defaultRange === 'week' ? 'selected' : ''}>周</option>
          <option value="month" ${config.defaultRange === 'month' ? 'selected' : ''}>月</option>
          <option value="year" ${config.defaultRange === 'year' ? 'selected' : ''}>年</option>
          <option value="all" ${config.defaultRange === 'all' ? 'selected' : ''}>全部</option>
        </select>
      </div>
    `;
  }
  if (moduleId === 'genre-stats') {
    return `
      <div class="field full">
        <label for="statGenreMetric">统计方式</label>
        <select id="statGenreMetric" name="genreMetric">
          <option value="books" ${config.genreMetric === 'books' ? 'selected' : ''}>按书籍数量</option>
          <option value="excerpts" ${config.genreMetric === 'excerpts' ? 'selected' : ''}>按摘录数量</option>
          <option value="minutes" ${config.genreMetric === 'minutes' ? 'selected' : ''}>按阅读时长</option>
        </select>
        <p class="field-hint">环形图和类型排行会按这个口径重新计算。</p>
      </div>
    `;
  }
  if (moduleId === 'time-stats') {
    return `
      <div class="field full">
        <label for="statTimeMetric">统计方式</label>
        <select id="statTimeMetric" name="timeMetric">
          <option value="minutes" ${config.timeMetric === 'minutes' ? 'selected' : ''}>按阅读时长</option>
          <option value="notes" ${config.timeMetric === 'notes' ? 'selected' : ''}>按记录条数</option>
        </select>
        <p class="field-hint">切换后，时间段柱状图与洞察文字会同步变化。</p>
      </div>
    `;
  }
  if (moduleId === 'thought-stats') {
    return `
      <div class="field full">
        <label class="config-checkbox">
          <input type="checkbox" name="showRanking" ${config.showRanking ? 'checked' : ''}>
          <span>显示「心得最多的书」排行</span>
        </label>
        <p class="field-hint">关闭后，只保留心得数量、平均篇幅与最长篇幅。</p>
      </div>
    `;
  }
  return '';
}

function openStatModuleCustomizer(moduleId) {
  const module = STAT_MODULES.find((item) => item.id === moduleId);
  if (!module) return;
  const config = getStatConfig(moduleId);
  const defaultConfig = getDefaultStatConfig(moduleId);
  const body = `
    <form id="statConfigForm" class="form-grid">
      <div class="field">
        <label for="statTitle">模块标题</label>
        <input id="statTitle" name="title" type="text" maxlength="30" value="${escapeHTML(config.title)}" placeholder="${escapeHTML(defaultConfig.title)}">
      </div>
      <div class="field">
        <label for="statWidth">卡片宽度</label>
        <select id="statWidth" name="width">
          <option value="full" ${config.width === 'full' ? 'selected' : ''}>通栏</option>
          <option value="half" ${config.width === 'half' ? 'selected' : ''}>半宽</option>
        </select>
      </div>
      <div class="field full">
        <label for="statSubtitle">说明文字</label>
        <input id="statSubtitle" name="subtitle" type="text" maxlength="80" value="${escapeHTML(config.subtitle)}" placeholder="给这个模块写一句说明">
      </div>
      ${statModuleSpecificFields(moduleId, config)}
      <div class="field full">
        <p class="field-hint">这些设置只改变当前模块的显示方式，不会影响原始阅读数据。模块仍可在右上角「自定义」中隐藏或调整顺序。</p>
      </div>
    </form>
  `;
  openModal({
    eyebrow: 'CUSTOMIZE MODULE',
    title: `自定义 · ${config.title}`,
    subtitle: '让这一张统计卡片更贴近你想看的方式。',
    body,
    footer: `
      <button type="button" class="btn btn-ghost" data-reset-stat>恢复默认</button>
      <span style="flex:1"></span>
      <button type="button" class="btn btn-ghost" data-close="modal">取消</button>
      <button type="submit" form="statConfigForm" class="btn btn-primary">${icon('check', 15)} 保存设置</button>
    `,
    onOpen(root) {
      const form = root.querySelector('#statConfigForm');
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const data = {
          title: form.querySelector('[name="title"]').value.trim() || defaultConfig.title,
          subtitle: form.querySelector('[name="subtitle"]').value.trim(),
          width: form.querySelector('[name="width"]').value
        };
        if (moduleId === 'reading-heatmap' || moduleId === 'excerpt-heatmap') {
          data.rangeDays = Number(form.querySelector('[name="rangeDays"]').value);
        }
        if (moduleId === 'reading-stats') {
          data.defaultRange = form.querySelector('[name="defaultRange"]').value;
        }
        if (moduleId === 'genre-stats') data.genreMetric = form.querySelector('[name="genreMetric"]').value;
        if (moduleId === 'time-stats') data.timeMetric = form.querySelector('[name="timeMetric"]').value;
        if (moduleId === 'thought-stats') data.showRanking = form.querySelector('[name="showRanking"]').checked;
        state.settings.statModuleConfig = state.settings.statModuleConfig || normalizeStatModuleConfig();
        state.settings.statModuleConfig[moduleId] = {
          ...getDefaultStatConfig(moduleId),
          ...(state.settings.statModuleConfig[moduleId] || {}),
          ...data
        };
        if (moduleId === 'reading-stats') {
          ui.statsRange = data.defaultRange;
          ui.statsRangeInitialized = true;
          ui.statsBucketKey = null;
        }
        persistState(true);
        closeModal({ dismiss: false });
        renderStatsPage();
        showToast('统计模块已更新');
      });
      root.querySelector('[data-reset-stat]')?.addEventListener('click', () => {
        state.settings.statModuleConfig = state.settings.statModuleConfig || normalizeStatModuleConfig();
        state.settings.statModuleConfig[moduleId] = getDefaultStatConfig(moduleId);
        if (moduleId === 'reading-stats') {
          ui.statsRange = defaultConfig.defaultRange;
          ui.statsRangeInitialized = true;
          ui.statsBucketKey = null;
        }
        persistState(true);
        closeModal({ dismiss: false });
        renderStatsPage();
        showToast('已恢复默认设置');
      });
    }
  });
}

function openDayDetail(dateKeyValue) {
  const date = new Date(`${dateKeyValue}T12:00:00`);
  const notes = sortNotesDesc(readingNotes().filter((n) => dayKey(n.createdAt) === dateKeyValue));
  const minutes = notes.reduce((sum, n) => sum + noteMinutes(n), 0);
  openModal({
    eyebrow: 'A DAY IN READING',
    title: fmtDateLong(date),
    subtitle: '这一天的阅读与页边声音。',
    body: notes.length ? `
      <div class="read-summary" style="margin-bottom:16px">
        <div class="read-kpi"><div class="read-kpi-label">阅读时间</div><div class="read-kpi-value">${minutes}<small>分钟</small></div></div>
        <div class="read-kpi"><div class="read-kpi-label">记录条数</div><div class="read-kpi-value">${notes.length}<small>条</small></div></div>
        <div class="read-kpi"><div class="read-kpi-label">涉及书籍</div><div class="read-kpi-value">${new Set(notes.filter((n) => n.bookId).map((n) => n.bookId)).size}<small>本</small></div></div>
        <div class="read-kpi"><div class="read-kpi-label">书摘</div><div class="read-kpi-value">${notes.filter(hasExcerpt).length}<small>条</small></div></div>
      </div>
      <div class="day-note-list">
        ${notes.map((note) => {
          const source = noteSource(note);
          return `
            <button type="button" class="day-note-row" data-day-note="${escapeHTML(note.id)}">
              <span class="day-note-source">${escapeHTML(source.label)}</span>
              <span class="day-note-text">${escapeHTML(htmlToExcerpt(note.excerpt || note.thought, 82))}</span>
              <span class="day-note-time">${pad2(new Date(note.createdAt).getHours())}:${pad2(new Date(note.createdAt).getMinutes())}</span>
            </button>
          `;
        }).join('')}
      </div>
    ` : `<div class="empty-state" style="min-height:180px"><span class="empty-art">${icon('calendar', 27)}</span><h3>这一天没有阅读记录</h3><p>也许在休息，也许只是还没有遇到想停留的句子。</p></div>`,
    footer: `<button type="button" class="btn btn-ghost" data-close="modal">关闭</button>`,
    onOpen(root) {
      root.querySelectorAll('[data-day-note]').forEach((button) => {
        button.addEventListener('click', () => {
          closeModal({ dismiss: false });
          openNoteDetail(button.dataset.dayNote);
        });
      });
    }
  });
}

function openStatsCustomizer() {
  const render = () => {
    const enabled = state.settings.statsModules;
    const enabledRows = enabled.map((id) => STAT_MODULES.find((m) => m.id === id)).filter(Boolean);
    const hiddenRows = STAT_MODULES.filter((m) => !enabled.includes(m.id));
    const body = `
      <div class="stats-custom-list">
        ${enabledRows.map((module, index) => {
          const config = getStatConfig(module.id);
          return `
            <div class="stats-custom-row" data-module-row="${module.id}">
              <span class="drag-handle">${icon('filter', 15)}</span>
              <span class="stats-custom-copy"><strong>${escapeHTML(config.title)}</strong><span>${escapeHTML(config.subtitle || module.desc)}</span></span>
              <span class="custom-order">
                <button type="button" class="icon-btn" data-move-up="${module.id}" ${index === 0 ? 'disabled' : ''} aria-label="上移">${icon('chevronDown', 13, 'rotate-180')}</button>
                <button type="button" class="icon-btn" data-move-down="${module.id}" ${index === enabledRows.length - 1 ? 'disabled' : ''} aria-label="下移">${icon('chevronDown', 13)}</button>
              </span>
              <button type="button" class="switch active" data-toggle-module="${module.id}" aria-label="隐藏${escapeHTML(config.title)}" aria-pressed="true"></button>
            </div>
          `;
        }).join('')}
        ${hiddenRows.length ? `
          <div class="form-section-title" style="margin-top:18px">未显示</div>
          ${hiddenRows.map((module) => {
            const config = getStatConfig(module.id);
            return `
              <div class="stats-custom-row is-hidden" data-module-row="${module.id}">
                <span class="drag-handle">${icon('plus', 15)}</span>
                <span class="stats-custom-copy"><strong>${escapeHTML(config.title)}</strong><span>${escapeHTML(config.subtitle || module.desc)}</span></span>
                <button type="button" class="switch" data-toggle-module="${module.id}" aria-label="显示${escapeHTML(config.title)}" aria-pressed="false"></button>
              </div>
            `;
          }).join('')}
        ` : ''}
      </div>
      <p class="search-help" style="margin-top:15px">隐藏模块不会删除任何数据，只是暂时让它从统计页上消失。向上/向下调整显示顺序。</p>
    `;
    openModal({
      eyebrow: 'CUSTOMIZE',
      title: '自定义统计模块',
      subtitle: '留下你真正想看的数字，也可以随时改变顺序。',
      body,
      footer: `<span class="footer-note">${enabled.length} 个模块正在显示</span><button type="button" class="btn btn-primary" data-close="modal">完成</button>`,
      onOpen(root) {
        root.querySelectorAll('[data-toggle-module]').forEach((button) => {
          button.addEventListener('click', () => {
            const id = button.dataset.toggleModule;
            if (state.settings.statsModules.includes(id)) {
              state.settings.statsModules = state.settings.statsModules.filter((m) => m !== id);
            } else {
              state.settings.statsModules.push(id);
            }
            persistState(true);
            render();
          });
        });
        root.querySelectorAll('[data-move-up]').forEach((button) => {
          button.addEventListener('click', () => {
            const id = button.dataset.moveUp;
            const list = state.settings.statsModules;
            const index = list.indexOf(id);
            if (index > 0) {
              [list[index - 1], list[index]] = [list[index], list[index - 1]];
              persistState(true);
              render();
            }
          });
        });
        root.querySelectorAll('[data-move-down]').forEach((button) => {
          button.addEventListener('click', () => {
            const id = button.dataset.moveDown;
            const list = state.settings.statsModules;
            const index = list.indexOf(id);
            if (index >= 0 && index < list.length - 1) {
              [list[index + 1], list[index]] = [list[index], list[index + 1]];
              persistState(true);
              render();
            }
          });
        });
      },
      onDismiss() {
        if (ui.page === 'stats') renderStatsPage();
      }
    });
  };
  render();
}


// =========================================================
// 拓展
// =========================================================

let exploreRequestId = 0;

function exploreSearchLinks(query) {
  return [
    { label: '豆瓣读书', url: `https://search.douban.com/book/subject_search?search_text=${encodeURIComponent(query)}` },
    { label: '维基百科', url: `https://zh.wikipedia.org/w/index.php?search=${encodeURIComponent(query)}` },
    { label: 'Open Library', url: `https://openlibrary.org/search?q=${encodeURIComponent(query)}` },
    { label: 'Google Books', url: `https://www.google.com/search?tbm=bks&q=${encodeURIComponent(query)}` },
    { label: 'Internet Archive', url: `https://archive.org/search?query=${encodeURIComponent(query)}` },
    { label: '网络书评', url: `https://www.bing.com/search?q=${encodeURIComponent(`${query} 书评 解读`)}` }
  ];
}

function mmTruncate(value, max = 16) {
  const chars = Array.from(String(value || ''));
  return chars.length > max ? `${chars.slice(0, max).join('')}…` : chars.join('');
}

function mmSearchUrl(query, provider = 'bing') {
  const value = String(query || '').trim() || '阅读方法';
  if (provider === 'douban') {
    return `https://search.douban.com/book/subject_search?search_text=${encodeURIComponent(value)}`;
  }
  if (provider === 'wiki') {
    return `https://zh.wikipedia.org/w/index.php?search=${encodeURIComponent(value)}`;
  }
  if (provider === 'books') {
    return `https://www.google.com/search?tbm=bks&q=${encodeURIComponent(value)}`;
  }
  return `https://www.bing.com/search?q=${encodeURIComponent(value)}`;
}

function constellationData() {
  const books = state.books || [];
  const notes = readingNotes();
  const thoughts = notes.filter(hasThought);
  const minutes = totalReadingMinutes(notes);
  const activeDays = new Set(notes.map((note) => dayKey(note.createdAt))).size;
  const statusCounts = {
    reading: books.filter((book) => book.status === 'reading').length,
    wish: books.filter((book) => book.status === 'wish').length,
    done: books.filter((book) => book.status === 'done').length
  };

  const bookRows = books.map((book) => {
    const bookNotes = notes.filter((note) => note.bookId === book.id);
    return {
      book,
      notes: bookNotes.length,
      thoughts: bookNotes.filter(hasThought).length,
      minutes: bookNotes.reduce((sum, note) => sum + noteMinutes(note), 0)
    };
  });
  const topBooks = [...bookRows]
    .sort((a, b) => b.notes - a.notes || b.minutes - a.minutes || a.book.title.localeCompare(b.book.title, 'zh-CN'))
    .slice(0, 3);

  const tagMap = new Map();
  notes.forEach((note) => {
    (note.tags || []).forEach((tag) => {
      const value = String(tag || '').trim();
      if (value) tagMap.set(value, (tagMap.get(value) || 0) + 1);
    });
  });
  const topTags = [...tagMap.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-CN')).slice(0, 3);

  const genreMap = new Map();
  books.forEach((book) => {
    const genre = String(book.genre || '').trim() || '未分类';
    genreMap.set(genre, (genreMap.get(genre) || 0) + 1);
  });
  const topGenres = [...genreMap.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-CN')).slice(0, 3);

  const authorMap = new Map();
  books.forEach((book) => {
    const author = String(book.author || '').trim() || '佚名';
    if (!authorMap.has(author)) authorMap.set(author, { books: 0, notes: 0 });
    const item = authorMap.get(author);
    item.books += 1;
    item.notes += notes.filter((note) => note.bookId === book.id).length;
  });
  const topAuthors = [...authorMap.entries()]
    .sort((a, b) => b[1].notes - a[1].notes || b[1].books - a[1].books || a[0].localeCompare(b[0], 'zh-CN'))
    .slice(0, 3)
    .map(([author, item]) => [author, item.books, item.notes]);

  return {
    books,
    notes,
    thoughts,
    minutes,
    activeDays,
    statusCounts,
    topBooks,
    topTags,
    topGenres,
    topAuthors,
    topBook: topBooks[0]?.book || books[0] || null,
    topTag: topTags[0]?.[0] || '',
    topGenre: topGenres[0]?.[0] || '',
    topAuthor: topAuthors[0]?.[0] || '',
    genreCount: genreMap.size,
    authorCount: authorMap.size,
    thoughtRate: notes.length ? Math.round((thoughts.length / notes.length) * 100) : 0
  };
}

function constellationLeaves(data) {
  const leaves = [];
  const push = (label, query, provider = 'bing') => {
    if (!label || !query) return;
    leaves.push({ label, query, provider, url: mmSearchUrl(query, provider) });
  };

  if (data.topBook) {
    const title = data.topBook.title;
    push(`《${mmTruncate(title, 8)}》的背景`, `${title} 创作背景 解读`, 'bing');
    push(`《${mmTruncate(title, 8)}》的书评`, `${title} 书评`, 'douban');
  } else {
    push('书籍的背景', '书籍 创作背景 解读', 'bing');
    push('书评与解读', '书评 解读', 'bing');
  }

  if (data.topTag) {
    push(`#${mmTruncate(data.topTag, 8)} 主题书单`, `${data.topTag} 主题 书单`, 'bing');
    push(`#${mmTruncate(data.topTag, 8)} 延伸阅读`, `${data.topTag} 相关 书籍`, 'bing');
  } else {
    push('阅读方法', '如何做读书笔记 方法', 'bing');
    push('重读的方法', '如何重读一本书', 'bing');
  }

  if (data.topGenre) {
    push(`${mmTruncate(data.topGenre, 8)} 经典`, `${data.topGenre} 经典 作品`, 'bing');
    push(`${mmTruncate(data.topGenre, 8)} 入门`, `${data.topGenre} 入门 书籍`, 'bing');
  } else {
    push('经典书单', '经典 书单', 'douban');
    push('类型入门', '书籍 类型 入门', 'bing');
  }

  if (data.topAuthor) {
    push(`${mmTruncate(data.topAuthor, 8)} 其他作品`, `${data.topAuthor} 其他作品`, 'bing');
    push(`${mmTruncate(data.topAuthor, 8)} 访谈`, `${data.topAuthor} 访谈`, 'bing');
  } else {
    push('作者访谈', '作家 访谈', 'bing');
    push('阅读与写作', '阅读 写作 方法', 'bing');
  }

  const fallback = [
    ['主题阅读', '主题阅读 方法', 'bing'],
    ['人物与时代', '文学作品 人物 时代背景', 'bing'],
    ['阅读与写作', '阅读 写作 方法', 'bing'],
    ['书籍与电影', '书籍 改编 电影', 'bing']
  ];
  fallback.forEach(([label, query, provider]) => {
    if (leaves.length < 8) push(label, query, provider);
  });
  return leaves.slice(0, 8);
}

function mmCurve(x1, y1, x2, y2) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return `M${x1} ${y1} C${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
}

function constellationBranches(data) {
  const leaves = constellationLeaves(data);
  const status = data.statusCounts;
  const topGenre = data.topGenre || '待发现';
  const topAuthor = data.topAuthor || '待发现';
  return [
    {
      key: 'books', title: '书籍', tone: '#2f6fed',
      count: `${data.books.length} 本`,
      sub: `${status.reading} 在读 · ${status.wish} 想读 · ${status.done} 已读`,
      detail: { kicker: '记录最多的书', rows: data.topBooks.length ? data.topBooks.map((row, index) => `${index + 1} ${mmTruncate(row.book.title, 10)} · ${row.notes} 条`) : ['还没有留下记录'] },
      leaves: leaves.slice(0, 2)
    },
    {
      key: 'thoughts', title: '心得', tone: '#2d8f84',
      count: `${data.thoughts.length} 条`,
      sub: `${data.thoughtRate}% 的记录有心得`,
      detail: { kicker: '最常出现的标签', rows: data.topTags.length ? data.topTags.map(([tag, count]) => `#${mmTruncate(tag, 10)} · ${count}`) : ['还没有标签'] },
      leaves: leaves.slice(2, 4)
    },
    {
      key: 'genres', title: '类型', tone: '#b58945',
      count: `${data.genreCount} 类`,
      sub: `${mmTruncate(topGenre, 9)} 最多`,
      detail: { kicker: '书架类型分布', rows: data.topGenres.length ? data.topGenres.map(([genre, count]) => `${mmTruncate(genre, 11)} · ${count} 本`) : ['还没有分类'] },
      leaves: leaves.slice(4, 6)
    },
    {
      key: 'authors', title: '作者', tone: '#7b68b5',
      count: `${data.authorCount} 位`,
      sub: `${mmTruncate(topAuthor, 9)} 最多`,
      detail: { kicker: '作者记录分布', rows: data.topAuthors.length ? data.topAuthors.map(([author, count, notes]) => `${mmTruncate(author, 9)} · ${count} 本 · ${notes} 条`) : ['还没有作者'] },
      leaves: leaves.slice(6, 8)
    }
  ];
}

function constellationSvg(data) {
  const coords = {
    books: { cx: 300, cy: 225, detailX: 70, detailY: 90 },
    thoughts: { cx: 820, cy: 225, detailX: 830, detailY: 90 },
    genres: { cx: 300, cy: 450, detailX: 70, detailY: 505 },
    authors: { cx: 820, cy: 450, detailX: 830, detailY: 505 }
  };
  const clusters = constellationBranches(data).map((branch) => ({
    ...branch,
    ...coords[branch.key],
    detail: { ...branch.detail, x: coords[branch.key].detailX, y: coords[branch.key].detailY }
  }));

  const links = [];
  clusters.forEach((cluster) => {
    links.push(`<path class="mm-link" d="${mmCurve(560, 320, cluster.cx, cluster.cy)}"/>`);
    const detailCx = cluster.detail.x + 110;
    const detailCy = cluster.detail.y + 39;
    links.push(`<path class="mm-link" d="${mmCurve(cluster.cx, cluster.cy, detailCx, detailCy)}"/>`);
    cluster.leaves.forEach((leaf, index) => {
      const left = cluster.cx < 560;
      const top = cluster.cy < 320;
      const leafX = left ? 20 : 920;
      const leafY = top ? (index === 0 ? 14 : 54) : (index === 0 ? 590 : 628);
      links.push(`<path class="mm-link mm-link-soft" d="${mmCurve(detailCx, cluster.detail.y + (top ? 78 : 0), leafX + 90, leafY + 17)}"/>`);
    });
  });

  const clusterMarkup = clusters.map((cluster) => {
    const rows = cluster.detail.rows.slice(0, 3);
    return `
      <g class="mm-cluster" style="--mm-tone:${cluster.tone}">
        <rect class="mm-primary-box" x="${cluster.cx - 80}" y="${cluster.cy - 29}" width="160" height="58" rx="16"/>
        <circle class="mm-primary-dot" cx="${cluster.cx - 65}" cy="${cluster.cy - 10}" r="3.6"/>
        <text class="mm-primary-title" x="${cluster.cx - 55}" y="${cluster.cy - 5}">${escapeHTML(cluster.title)}</text>
        <text class="mm-primary-count" x="${cluster.cx + 67}" y="${cluster.cy - 5}" text-anchor="end">${escapeHTML(cluster.count)}</text>
        <text class="mm-primary-sub" x="${cluster.cx - 55}" y="${cluster.cy + 16}">${escapeHTML(cluster.sub)}</text>
      </g>
      <g class="mm-detail" style="--mm-tone:${cluster.tone}">
        <rect class="mm-detail-box" x="${cluster.detail.x}" y="${cluster.detail.y}" width="220" height="78" rx="13"/>
        <text class="mm-detail-kicker" x="${cluster.detail.x + 14}" y="${cluster.detail.y + 19}">${escapeHTML(cluster.detail.kicker)}</text>
        ${rows.map((row, index) => `
          <circle class="mm-detail-dot" cx="${cluster.detail.x + 16}" cy="${cluster.detail.y + 38 + index * 17}" r="2.1"/>
          <text class="mm-detail-row" x="${cluster.detail.x + 24}" y="${cluster.detail.y + 41 + index * 17}">${escapeHTML(mmTruncate(row, 21))}</text>
        `).join('')}
      </g>
      ${cluster.leaves.map((leaf, index) => {
        const left = cluster.cx < 560;
        const top = cluster.cy < 320;
        const leafX = left ? 20 : 920;
        const leafY = top ? (index === 0 ? 14 : 54) : (index === 0 ? 590 : 628);
        return `
          <a class="mm-outer" href="${escapeHTML(leaf.url)}" target="_blank" rel="noopener noreferrer" aria-label="联网查看：${escapeHTML(leaf.label)}" title="${escapeHTML(leaf.label)}">
            <rect class="mm-outer-box" x="${leafX}" y="${leafY}" width="180" height="34" rx="11"/>
            <text class="mm-outer-label" x="${leafX + 11}" y="${leafY + 14}">${escapeHTML(mmTruncate(leaf.label, 17))}</text>
            <text class="mm-outer-action" x="${leafX + 11}" y="${leafY + 27}">未发掘 · 联网 ↗</text>
          </a>
        `;
      }).join('')}
    `;
  }).join('');

  return `
    <svg class="mm-svg" viewBox="0 0 1120 680" role="group" aria-labelledby="mmTitle mmDesc">
      <title id="mmTitle">我的阅读星图：书籍、心得、类型、作者与尚未发掘的方向</title>
      <desc id="mmDesc">${escapeHTML(`由 ${data.books.length} 本书、${data.notes.length} 条记录、${data.thoughts.length} 条心得生成的发散图；最外圈虚线卡片可联网搜索。`)}</desc>
      <g class="mm-orbits" aria-hidden="true">
        <ellipse class="mm-orbit" cx="560" cy="320" rx="410" ry="255"/>
        <ellipse class="mm-orbit mm-orbit-soft" cx="560" cy="320" rx="285" ry="175"/>
      </g>
      <g class="mm-links" aria-hidden="true">${links.join('')}</g>
      <g class="mm-center">
        <rect class="mm-center-box" x="455" y="268" width="210" height="104" rx="28"/>
        <text class="mm-center-eyebrow" x="560" y="294" text-anchor="middle">READING CONSTELLATION</text>
        <text class="mm-center-title" x="560" y="318" text-anchor="middle">我的阅读星图</text>
        <text class="mm-center-sub" x="560" y="340" text-anchor="middle">${escapeHTML(`${data.books.length} 本书 · ${data.notes.length} 条记录`)}</text>
        <text class="mm-center-foot" x="560" y="357" text-anchor="middle">${escapeHTML(`${data.thoughts.length} 条心得 · ${formatDuration(data.minutes, true)}`)}</text>
      </g>
      ${clusterMarkup}
    </svg>
  `;
}

function constellationMobile(data) {
  const branches = constellationBranches(data);
  return `
    <div class="constellation-mobile">
      <div class="cm-center">
        <p class="cm-eyebrow">READING CONSTELLATION</p>
        <strong>我的阅读星图</strong>
        <span>${data.books.length} 本书 · ${data.notes.length} 条记录</span>
        <em>${data.thoughts.length} 条心得 · ${formatDuration(data.minutes, true)}</em>
      </div>
      <div class="cm-branches">
        ${branches.map((branch) => `
          <section class="cm-branch" style="--mm-tone:${branch.tone}">
            <div class="cm-branch-head">
              <span class="cm-dot"></span>
              <strong>${escapeHTML(branch.title)}</strong>
              <em>${escapeHTML(branch.count)}</em>
            </div>
            <p>${escapeHTML(branch.sub)}</p>
            <div class="cm-rows">
              ${branch.detail.rows.slice(0, 3).map((row) => `<span><i></i>${escapeHTML(mmTruncate(row, 23))}</span>`).join('')}
            </div>
            <div class="cm-leaves">
              ${branch.leaves.map((leaf) => `
                <a class="cm-leaf" href="${escapeHTML(leaf.url)}" target="_blank" rel="noopener noreferrer" aria-label="联网查看：${escapeHTML(leaf.label)}">
                  <span>${escapeHTML(mmTruncate(leaf.label, 18))}</span><em>联网 ↗</em>
                </a>
              `).join('')}
            </div>
          </section>
        `).join('')}
      </div>
      <p class="cm-hint">外圈虚线 = 尚未发掘；点击即可联网查看。</p>
    </div>
  `;
}

function constellationMarkup() {
  const data = constellationData();
  return `
    <section class="explore-constellation" aria-labelledby="constellationTitle">
      <div class="constellation-head">
        <div>
          <p class="eyebrow">Reading constellation</p>
          <h2 id="constellationTitle">你的阅读星图</h2>
          <p>把书架、心得和阅读时间摊开成一幅图。外圈的虚线，是你还没读到的方向。</p>
        </div>
        <div class="constellation-kpis" aria-label="阅读概览">
          <span><strong>${data.books.length}</strong>本书</span>
          <span><strong>${data.notes.length}</strong>条记录</span>
          <span><strong>${data.thoughts.length}</strong>条心得</span>
          <span><strong>${data.activeDays}</strong>个阅读日</span>
        </div>
      </div>
      <div class="constellation-scroll" tabindex="0" aria-label="阅读星图；外圈虚线卡片可联网查看">
        <div class="constellation-canvas">${constellationSvg(data)}</div>
      </div>
      ${constellationMobile(data)}
      <div class="constellation-foot">
        <span>外圈虚线：尚未发掘的相关方向</span>
        <span>点击任意虚线卡片，联网查看 ↗</span>
      </div>
    </section>
  `;
}

function renderExplorePage() {
  const readingBooks = state.books.filter((b) => b.status === 'reading');
  const resourceBooks = (readingBooks.length ? readingBooks : state.books).slice(0, 3);
  const leadBook = resourceBooks[0] || state.books[0];
  const leadTitle = leadBook ? `沿着《${leadBook.title}》继续走` : '从一本书，走向它的世界';
  const leadDescription = leadBook
    ? `读完一段文字之后，去认识它的作者、时代与其他读者的目光。资料是阅读的延长线，不是阅读的替代品。`
    : '在搜索框里输入一本书、一位作者，或者一个让你好奇的词。资料会带你去往更远的地方。';
  const suggestions = ['如何做读书笔记', '拉美文学', '地方政府与土地财政', '人类简史 作者访谈'];

  const featureLinks = leadBook
    ? [
        { label: `${leadBook.author || leadBook.title} 的资料`, url: `https://zh.wikipedia.org/w/index.php?search=${encodeURIComponent(leadBook.author || leadBook.title)}` },
        { label: '相关书评', url: `https://www.bing.com/search?q=${encodeURIComponent(`${leadBook.title} 书评 解读`)}` },
        { label: '豆瓣条目', url: `https://search.douban.com/book/subject_search?search_text=${encodeURIComponent(leadBook.title)}` },
        { label: 'Google Books', url: `https://www.google.com/search?tbm=bks&q=${encodeURIComponent(leadBook.title)}` }
      ]
    : [];

  const methodCards = [
    { kicker: 'READING METHOD', title: '怎样做一份真正会回看的读书笔记？', desc: '从“抄句子”到“提出问题”：让摘录成为思考的起点，而不是阅读的终点。', query: '如何做读书笔记 方法' },
    { kicker: 'DEEP READING', title: '重读：在熟悉的句子里遇见新的自己', desc: '同一本书在不同的人生阶段会打开不同的门。关于重读的几种方法。', query: '重读一本书 方法' },
    { kicker: 'AUTHOR & CONTEXT', title: '把书放回作者的时代里', desc: '理解一本书的背景、作者经历与时代问题，往往比记住情节更重要。', query: '文学作品 时代背景 作者 阅读方法' }
  ];

  const bookResources = resourceBooks.map((book) => ({
    book,
    links: [
      { label: '豆瓣', short: '豆', url: `https://search.douban.com/book/subject_search?search_text=${encodeURIComponent(book.title)}`, title: '豆瓣搜索' },
      { label: '维基百科', short: '维', url: `https://zh.wikipedia.org/w/index.php?search=${encodeURIComponent(book.title)}`, title: '维基百科搜索' },
      { label: 'Open Library', short: 'OL', url: `https://openlibrary.org/search?q=${encodeURIComponent(book.title)}`, title: 'Open Library 搜索' },
      { label: 'Google Books', short: 'G', url: `https://www.google.com/search?tbm=bks&q=${encodeURIComponent(book.title)}`, title: 'Google Books 搜索' },
      { label: 'Internet Archive', short: 'IA', url: `https://archive.org/search?query=${encodeURIComponent(book.title)}`, title: 'Internet Archive 搜索' }
    ]
  }));

  mainEl.innerHTML = `
    <div class="page explore-page">
      ${topbarMarkup()}
      <section class="explore-hero">
        <p class="eyebrow">Beyond the page</p>
        <h1>拓展</h1>
        <p>读到这里，不妨再往外走一点。搜索一本书、一个作者，或一个让你好奇的问题，让阅读拥有更远的回声。</p>
        <form class="explore-search" id="exploreSearchForm">
          ${icon('search', 19)}
          <input id="exploreSearchInput" type="search" autocomplete="off" placeholder="搜索书籍、作者、背景资料或读书方法…" value="${escapeHTML(ui.exploreQuery)}" aria-label="搜索拓展资料">
          <button type="submit" class="btn btn-primary">${icon('sparkles', 15)} 去拓展</button>
        </form>
        <div class="explore-suggests">
          <span class="small muted" style="font-size:.62rem">试试：</span>
          ${suggestions.map((suggestion) => `<button type="button" class="suggest-chip" data-explore-suggest="${escapeHTML(suggestion)}">${escapeHTML(suggestion)}</button>`).join('')}
        </div>
      </section>

      ${constellationMarkup()}

      <section class="explore-search-panel" id="exploreResultsPanel" ${ui.exploreSearched ? '' : 'hidden'}>
        <div class="explore-search-head">
          <div>
            <h2>${ui.exploreQuery ? `「${escapeHTML(ui.exploreQuery)}」的拓展结果` : '拓展搜索'}</h2>
            <p>书目资料来自 Open Library 与 Google Books，更多内容可前往外部资料站查看。</p>
          </div>
          <button type="button" class="icon-btn" data-close-explore-search aria-label="关闭搜索结果">${icon('close', 17)}</button>
        </div>
        <div id="exploreResultsBody">${exploreResultsMarkup()}</div>
      </section>

      <div class="explore-layout">
        <div class="explore-col">
          <div class="explore-section-head">
            <h2>为你推送</h2>
            <span>基于你的书架</span>
          </div>
          <div class="feature-resource">
            <span class="feature-kicker">${icon('sparkles', 13)} WEEKLY EXTENSION</span>
            <h2>${escapeHTML(leadTitle)}</h2>
            <p>${escapeHTML(leadDescription)}</p>
            <div class="feature-links">
              ${featureLinks.map((link) => `<a class="feature-link" href="${link.url}" target="_blank" rel="noopener noreferrer">${escapeHTML(link.label)} ${icon('external', 12)}</a>`).join('')}
            </div>
          </div>
          <div class="explore-section-head" style="margin-top:22px">
            <h2>从书架出发</h2>
            <span>作者、背景与更多目光</span>
          </div>
          <div class="book-resource-list">
            ${bookResources.length ? bookResources.map(({ book, links }) => `
              <div class="book-resource">
                ${coverMarkup(book)}
                <div class="book-resource-copy">
                  <strong>${escapeHTML(book.title)}</strong>
                  <span>${escapeHTML(book.author || '佚名')} · ${escapeHTML(book.genre || '未分类')}</span>
                </div>
                <div class="book-resource-links">
                  ${links.map((link) => `<a href="${link.url}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHTML(book.title)} ${link.title}" title="${link.title}">${link.short}</a>`).join('')}
                </div>
              </div>
            `).join('') : `<div class="empty-state" style="min-height:120px"><p>书架还空着，导入一本书后这里会出现相关入口。</p></div>`}
          </div>
        </div>

        <div class="explore-col">
          <div class="explore-section-head">
            <h2>阅读方法</h2>
            <span>慢慢读，也慢慢想</span>
          </div>
          <div class="resource-grid" style="grid-template-columns:1fr">
            ${methodCards.map((card) => `
              <div class="resource-card">
                <span class="r-kicker">${card.kicker}</span>
                <h3>${escapeHTML(card.title)}</h3>
                <p>${escapeHTML(card.desc)}</p>
                <div class="resource-links">
                  <a class="resource-link" href="https://www.bing.com/search?q=${encodeURIComponent(card.query)}" target="_blank" rel="noopener noreferrer">找找资料 ${icon('external', 10)}</a>
                  <a class="resource-link" href="https://zh.wikipedia.org/w/index.php?search=${encodeURIComponent(card.query)}" target="_blank" rel="noopener noreferrer">维基百科 ${icon('external', 10)}</a>
                </div>
              </div>
            `).join('')}
          </div>
          <div class="resource-card" style="margin-top:12px;background:linear-gradient(135deg,#f7fbff,#eef5ff)">
            <span class="r-kicker">A QUIET REMINDER</span>
            <h3>资料是桥，不是终点</h3>
            <p>拓展阅读的意义，不是为了收集更多知识，而是为了回到书中时，能看见更多层次。读完资料，记得回来写下自己的判断。</p>
          </div>
        </div>
      </div>
    </div>
  `;

  bindExplorePage();
}

function exploreResultsMarkup() {
  if (ui.exploreLoading) {
    return `<div class="search-loading"><span class="spinner"></span>正在 Open Library 与 Google Books 中寻找与「${escapeHTML(ui.exploreQuery)}」相关的资料…</div>`;
  }
  const query = ui.exploreQuery || '';
  const actions = `
    <div class="search-actions">
      ${exploreSearchLinks(query).map((link) => `<a class="search-action" href="${link.url}" target="_blank" rel="noopener noreferrer">${escapeHTML(link.label)} ${icon('external', 10)}</a>`).join('')}
    </div>
    <p class="search-help">如果网络资料无法载入，可以前往以上站点继续查找。搜索会打开新的标签页，不会离开深页。</p>
  `;
  if (ui.exploreError) {
    return `
      <p class="lookup-empty">联网检索暂时没有成功。${escapeHTML(ui.exploreError)}</p>
      ${actions}
    `;
  }
  if (!ui.exploreResults) {
    return `<p class="lookup-empty">输入关键词，寻找与阅读相关的资料。</p>${actions}`;
  }
  if (!ui.exploreResults.length) {
    return `<p class="lookup-empty">两个书库中暂时都没有找到匹配资料。你仍然可以通过外部搜索继续查找。</p>${actions}`;
  }
  return `
    <div class="ol-results">
      ${ui.exploreResults.map((doc) => {
        const cover = doc.coverUrl ? doc.coverUrl.replace(/-L\.jpg$/i, '-M.jpg') : '';
        const subjects = (doc.subjects || []).slice(0, 3);
        return `
          <div class="ol-result">
            ${cover ? `<img class="ol-cover" src="${escapeHTML(cover)}" alt="" loading="lazy" onerror="this.style.display='none'">` : `<span class="ol-cover-placeholder">书</span>`}
            <div class="ol-copy">
              <strong>${escapeHTML(doc.title || '未命名')}</strong>
              <span><em class="lookup-source">${escapeHTML(doc.source)}</em>${escapeHTML((doc.authors || []).slice(0, 2).join(' / ') || '作者未知')}${doc.year ? ` · ${doc.year}` : ''}${doc.pages ? ` · ${doc.pages} 页` : ''}</span>
              ${subjects.length ? `<div class="ol-subjects">${subjects.map((subject) => `<i>${escapeHTML(subject)}</i>`).join('')}</div>` : ''}
            </div>
            <div class="ol-links">
              <a href="${escapeHTML(doc.url || `https://openlibrary.org/search?q=${encodeURIComponent(doc.title || '')}`)}" target="_blank" rel="noopener noreferrer">${escapeHTML(doc.source)} ${icon('external', 10)}</a>
              <a href="https://search.douban.com/book/subject_search?search_text=${encodeURIComponent(doc.title || '')}" target="_blank" rel="noopener noreferrer">豆瓣搜索 ${icon('external', 10)}</a>
              <a href="https://archive.org/search?query=${encodeURIComponent(doc.title || '')}" target="_blank" rel="noopener noreferrer">Internet Archive ${icon('external', 10)}</a>
            </div>
          </div>
        `;
      }).join('')}
    </div>
    ${actions}
  `;
}

function bindExplorePage() {
  const form = mainEl.querySelector('#exploreSearchForm');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const query = mainEl.querySelector('#exploreSearchInput').value.trim();
    performExploreSearch(query);
  });
  mainEl.querySelectorAll('[data-explore-suggest]').forEach((button) => {
    button.addEventListener('click', () => {
      performExploreSearch(button.dataset.exploreSuggest);
    });
  });
  mainEl.querySelector('[data-close-explore-search]')?.addEventListener('click', () => {
    ui.exploreSearched = false;
    ui.exploreError = null;
    renderExplorePage();
  });
}

async function performExploreSearch(rawQuery) {
  const query = String(rawQuery || '').trim();
  if (!query) {
    showToast('先输入想了解的书或作者', { type: 'info' });
    mainEl.querySelector('#exploreSearchInput')?.focus();
    return;
  }
  ui.exploreQuery = query;
  ui.exploreSearched = true;
  ui.exploreLoading = true;
  ui.exploreResults = null;
  ui.exploreError = null;
  const requestId = ++exploreRequestId;
  renderExplorePage();
  setTimeout(() => {
    mainEl.querySelector('#exploreResultsPanel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
  try {
    const results = await searchOnlineBooks(query, '', 10);
    if (requestId !== exploreRequestId) return;
    ui.exploreResults = results;
  } catch (err) {
    console.warn('拓展搜索失败', err);
    if (requestId !== exploreRequestId) return;
    ui.exploreError = '请检查网络连接，或稍后再试。';
    ui.exploreResults = [];
  } finally {
    if (requestId !== exploreRequestId) return;
    ui.exploreLoading = false;
    if (ui.page === 'explore') {
      renderExplorePage();
      setTimeout(() => {
        mainEl.querySelector('#exploreResultsPanel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }
}

// =========================================================
// 个人主页与设置
// =========================================================

function storageSize() {
  try {
    const text = JSON.stringify(state);
    return new Blob([text]).size;
  } catch (_) {
    return 0;
  }
}

function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function ensurePeerLoaded() {
  if (window.Peer) return Promise.resolve();
  if (syncLoadPromise) return syncLoadPromise;
  syncLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
    script.async = true;
    script.onload = () => window.Peer ? resolve() : reject(new Error('同步组件加载失败'));
    script.onerror = () => reject(new Error('同步组件加载失败，请联网后重试'));
    document.head.appendChild(script);
  }).catch((err) => {
    syncLoadPromise = null;
    throw err;
  });
  return syncLoadPromise;
}

function normalizeSyncCode(value) {
  let code = String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.startsWith('SHENYE3')) code = code.slice(7);
  return code.slice(0, 6);
}

function randomSyncCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
}

function syncMobileUrl(code) {
  if (location.protocol === 'file:') return '';
  return `${new URL('mobile.html', location.href).href}?sync=${encodeURIComponent(code)}`;
}

function setSyncStatus(message, type = '') {
  const el = document.querySelector('#syncStatus');
  if (!el) return;
  el.className = `sync-status${type ? ` is-${type}` : ''}`;
  el.innerHTML = message;
}

function destroyDeviceSync() {
  try { syncConn?.close(); } catch (_) {}
  try { syncPeer?.destroy(); } catch (_) {}
  syncConn = null;
  syncPeer = null;
}

function deviceSyncMarkup() {
  return `
    <div class="device-sync">
      <p class="device-sync-intro">两台设备同时打开深页，用 6 位同步码点对点交换书架、笔记和句子库。数据由浏览器直接传输，不经过云端，也不会存放在第三方服务器。</p>
      <div class="sync-cards">
        <section class="sync-card">
          <span class="sync-card-kicker">COMPUTER</span>
          <h3>在电脑上生成同步码</h3>
          <p>点击生成后，把这 6 位码或手机链接交给手机端。</p>
          <button type="button" class="btn btn-primary btn-sm" data-sync-create>${icon('refresh', 14)} 生成同步码</button>
          <div class="sync-host-result" id="syncHostResult" hidden>
            <span class="sync-code-label">同步码</span>
            <strong class="sync-code" id="syncCodeValue">------</strong>
            <div class="sync-link-row" id="syncLinkRow" hidden>
              <input id="syncLinkInput" readonly aria-label="手机同步链接">
              <button type="button" class="btn btn-ghost btn-sm" data-sync-copy>复制链接</button>
            </div>
            <p class="sync-host-hint">手机端也可以打开 <code>mobile.html</code>，输入这 6 位码。</p>
          </div>
        </section>
        <section class="sync-card">
          <span class="sync-card-kicker">PHONE</span>
          <h3>在手机上连接</h3>
          <p>输入电脑上显示的 6 位同步码，双方会交换当前数据。</p>
          <div class="sync-join-row">
            <input id="syncCodeInput" type="text" maxlength="20" autocomplete="one-time-code" placeholder="ABC123" aria-label="输入同步码">
            <button type="button" class="btn btn-soft btn-sm" data-sync-join>连接</button>
          </div>
          <p class="sync-host-hint">首次连接建议两端各先备份一次。</p>
        </section>
      </div>
      <div class="sync-status" id="syncStatus">等待操作</div>
      <p class="sync-privacy">${icon('shield', 13)} 同步只在两台在线设备之间发生；关闭弹窗后连接会断开。</p>
      <p class="sync-privacy sync-demo-note">${icon('sparkles', 13)} 3.0 演示版：点对点同步依赖 PeerJS 公共信令服务；后续可替换为你的私有信令 / 云端账号同步。</p>
    </div>
  `;
}

function attachSyncConnection(conn) {
  syncConn = conn;
  conn.on('open', () => {
    setSyncStatus('已连接，正在交换书架与笔记…', 'working');
    try {
      const payload = { books: state.books, notes: state.notes, groups: state.groups, profile: state.profile };
      const text = JSON.stringify(payload);
      if (text.length > 4.5 * 1024 * 1024) throw new Error('数据太大，请先分别备份后改用 JSON 文件同步');
      conn.send({ type: 'snapshot', payload });
    } catch (err) {
      setSyncStatus(err.message || '发送失败', 'error');
    }
  });
  conn.on('data', (message) => {
    if (!message || typeof message !== 'object') return;
    if (message.type === 'snapshot') {
      try {
        const result = mergeSyncPayload(message.payload);
        setSyncStatus(`${icon('check', 14)} 已合并 ${result.books} 本书、${result.notes} 条笔记。可以关闭窗口。`, 'done');
        showToast('手机与电脑的数据已合并', { type: 'success' });
        conn.send({ type: 'ack' });
      } catch (err) {
        setSyncStatus(err.message || '数据合并失败', 'error');
      }
    } else if (message.type === 'ack') {
      setSyncStatus('同步完成，两端数据已合并。', 'done');
    }
  });
  conn.on('error', (err) => setSyncStatus(`连接出错：${err?.message || '请重试'}`, 'error'));
  conn.on('close', () => setSyncStatus('连接已断开', 'muted'));
}

async function createDeviceSyncHost() {
  try {
    await ensurePeerLoaded();
    destroyDeviceSync();
    const code = randomSyncCode();
    syncPeer = new window.Peer(`${SYNC_PREFIX}${code.toLowerCase()}`);
    setSyncStatus('正在建立同步房间…', 'working');
    syncPeer.on('open', () => {
      const hostResult = document.querySelector('#syncHostResult');
      const codeEl = document.querySelector('#syncCodeValue');
      const linkRow = document.querySelector('#syncLinkRow');
      const linkInput = document.querySelector('#syncLinkInput');
      if (codeEl) codeEl.textContent = code;
      if (hostResult) hostResult.hidden = false;
      const url = syncMobileUrl(code);
      if (url && linkRow && linkInput) {
        linkInput.value = url;
        linkRow.hidden = false;
      }
      setSyncStatus('房间已建立，等待手机连接…', 'working');
    });
    syncPeer.on('connection', attachSyncConnection);
    syncPeer.on('error', (err) => setSyncStatus(`同步房间出错：${err?.message || err?.type || '请重试'}`, 'error'));
  } catch (err) {
    setSyncStatus(err.message || '无法启动同步', 'error');
  }
}

async function joinDeviceSync(value) {
  const code = normalizeSyncCode(value || document.querySelector('#syncCodeInput')?.value);
  if (code.length !== 6) {
    setSyncStatus('请输入完整的 6 位同步码', 'error');
    return;
  }
  try {
    await ensurePeerLoaded();
    destroyDeviceSync();
    syncPeer = new window.Peer();
    setSyncStatus('正在连接电脑…', 'working');
    syncPeer.on('open', () => {
      const conn = syncPeer.connect(`${SYNC_PREFIX}${code.toLowerCase()}`, { reliable: true });
      attachSyncConnection(conn);
    });
    syncPeer.on('error', (err) => setSyncStatus(`连接失败：${err?.message || err?.type || '请检查同步码'}`, 'error'));
  } catch (err) {
    setSyncStatus(err.message || '无法启动同步', 'error');
  }
}

function mergeSyncPayload(remote) {
  if (!remote || !Array.isArray(remote.books) || !Array.isArray(remote.notes)) {
    throw new Error('同步数据格式不正确');
  }
  const books = state.books.slice();
  const bookIds = new Set(books.map((book) => book.id));
  remote.books.forEach((raw) => {
    if (!raw || !raw.id || bookIds.has(raw.id)) return;
    books.push(raw);
    bookIds.add(raw.id);
  });

  const notes = state.notes.slice();
  const noteIndex = new Map(notes.map((note, index) => [note.id, index]));
  remote.notes.forEach((raw) => {
    if (!raw || !raw.id) return;
    const index = noteIndex.get(raw.id);
    if (index === undefined) {
      noteIndex.set(raw.id, notes.length);
      notes.push(raw);
      return;
    }
    const local = notes[index];
    const localTime = new Date(local.updatedAt || local.createdAt || 0).getTime();
    const remoteTime = new Date(raw.updatedAt || raw.createdAt || 0).getTime();
    if (remoteTime > localTime) notes[index] = raw;
  });

  const groups = state.groups.slice();
  const groupIds = new Set(groups.map((group) => group.id));
  (Array.isArray(remote.groups) ? remote.groups : []).forEach((raw) => {
    if (raw && raw.id && !groupIds.has(raw.id)) {
      groups.push(raw);
      groupIds.add(raw.id);
    }
  });

  const merged = normalizeState({ ...state, books, notes, groups });
  merged.notes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  state = merged;
  persistState(true);
  renderCurrentPage();
  return { books: state.books.length, notes: state.notes.length };
}

function copySyncLink() {
  const input = document.querySelector('#syncLinkInput');
  const value = input?.value || '';
  if (!value) return;
  const done = () => showToast('手机链接已复制');
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(value).then(done).catch(() => {
      input.select();
      document.execCommand('copy');
      done();
    });
  } else {
    input.select();
    document.execCommand('copy');
    done();
  }
}

function openDeviceSyncModal(mode = 'host', prefill = '') {
  destroyDeviceSync();
  openModal({
    eyebrow: 'DEVICE SYNC',
    title: '手机 / 电脑同步',
    subtitle: '同一时间在线，两台设备直接交换书架与笔记。',
    body: deviceSyncMarkup(),
    footer: '<button type="button" class="btn btn-soft" data-close="modal">关闭</button>',
    size: 'wide',
    onOpen: (root) => {
      const input = root.querySelector('#syncCodeInput');
      if (prefill) input.value = normalizeSyncCode(prefill);
      root.querySelector('[data-sync-create]')?.addEventListener('click', createDeviceSyncHost);
      root.querySelector('[data-sync-join]')?.addEventListener('click', () => joinDeviceSync(input.value));
      root.querySelector('[data-sync-copy]')?.addEventListener('click', copySyncLink);
      input?.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') joinDeviceSync(input.value);
      });
      if (mode === 'join' && prefill) setTimeout(() => joinDeviceSync(prefill), 260);
    },
    onDismiss: destroyDeviceSync
  });
}

function renderProfilePage() {
  const totalMinutes = totalReadingMinutes();
  const booksRead = state.books.filter((b) => b.status === 'done').length;
  const bytes = storageSize();
  const storagePercent = clamp(Math.round((bytes / (4.8 * 1024 * 1024)) * 100), 1, 100);
  const name = state.profile?.name || '阿页';
  const bio = state.profile?.bio || '在字里行间，慢慢成为一个更宽阔的人。';
  const themes = [
    { key: 'blue', label: '晨蓝', color: '#2563eb' },
    { key: 'mist', label: '雾青', color: '#247b83' },
    { key: 'paper', label: '纸白', color: '#2c5f9e' }
  ];
  const fontPx = normalizeFontSizePx(state.settings.fontSizePx);

  mainEl.innerHTML = `
    <div class="page profile-page">
      ${topbarMarkup()}
      <section class="profile-banner">
        <div class="profile-main">
          <div class="avatar">${escapeHTML((name || '页').slice(0, 1))}</div>
          <div class="profile-copy">
            <p class="eyebrow">A reader's room</p>
            <div class="profile-name-wrap">
              <h1 class="profile-name">${escapeHTML(name)}</h1>
              <button type="button" data-edit-profile aria-label="编辑个人资料">${icon('edit', 13)}</button>
            </div>
            <p class="profile-bio">${escapeHTML(bio)}</p>
          </div>
        </div>
        <div class="profile-metrics">
          <div class="profile-metric"><strong>${state.books.length}</strong><span>本藏书</span></div>
          <div class="profile-metric"><strong>${state.notes.length}</strong><span>条笔记</span></div>
          <div class="profile-metric"><strong>${Math.round(totalMinutes / 60)}</strong><span>小时阅读</span></div>
        </div>
      </section>

      <div class="settings-grid">
        <section class="settings-card">
          <div class="settings-card-head">
            <div class="settings-title">
              <span class="settings-icon">${icon('palette', 18)}</span>
              <div><h2>外观设置</h2><p class="settings-card-sub">让这一间书房更像你</p></div>
            </div>
          </div>
          <div class="setting-row">
            <div class="setting-row-copy"><strong>主题色</strong><span>第一版以蓝白为主，也准备了更安静的变体</span></div>
            <div class="theme-swatches">
              ${themes.map((theme) => `<button type="button" class="theme-swatch ${state.settings.theme === theme.key ? 'active' : ''}" data-theme-key="${theme.key}"><i style="--swatch:${theme.color}"></i>${theme.label}</button>`).join('')}
            </div>
          </div>
          <div class="setting-row setting-row-stack">
            <div class="setting-row-copy">
              <strong>字号 <em class="setting-scope">全部文字</em></strong>
              <span>拖动滑杆微调，或点击小 / 中 / 大。</span>
            </div>
            <div class="font-size-control">
              <div class="font-size-line">
                <span class="font-size-aa" aria-hidden="true">A</span>
                <input id="fontSizeRange" class="font-size-range" type="range" min="${FONT_SIZE_MIN}" max="${FONT_SIZE_MAX}" step="${FONT_SIZE_STEP}" value="${fontPx}" style="--font-progress:${fontSizeProgress(fontPx)}%" aria-label="调整全部文字的字号" aria-valuetext="${formatFontSizePx(fontPx)} 像素">
                <span class="font-size-aa is-large" aria-hidden="true">A</span>
              </div>
              <div class="font-size-meta">
                <div class="font-size-presets" role="group" aria-label="字号快捷选择">
                  ${FONT_SIZE_PRESETS.map((item) => `<button type="button" class="font-size-preset ${Math.abs(fontPx - item.px) < 0.01 ? 'active' : ''}" data-font-px="${item.px}" aria-pressed="${Math.abs(fontPx - item.px) < 0.01}">${item.label}</button>`).join('')}
                </div>
                <span class="font-size-readout"><strong id="fontSizeReadout">${formatFontSizePx(fontPx)}</strong><span>px</span></span>
              </div>
            </div>
          </div>
          <div class="setting-row">
            <div class="setting-row-copy"><strong>减少动效</strong><span>关闭页面与卡片的大部分过渡动画</span></div>
            <button type="button" class="switch ${state.settings.reduceMotion ? 'active' : ''}" data-toggle-motion role="switch" aria-checked="${state.settings.reduceMotion}" aria-label="减少动效"></button>
          </div>
          <div class="setting-row">
            <div class="setting-row-copy"><strong>阅读偏好</strong><span>${booksRead} 本已读完 · ${readingNotes().filter(hasExcerpt).length} 条摘录</span></div>
            <span class="pill pill-muted">本地优先</span>
          </div>
        </section>

        <section class="settings-card">
          <div class="settings-card-head">
            <div class="settings-title">
              <span class="settings-icon">${icon('database', 18)}</span>
              <div><h2>数据备份与导出</h2><p class="settings-card-sub">把书房安全地留在自己手里</p></div>
            </div>
          </div>
          <div class="backup-stats">
            <div class="backup-stat"><strong>${state.books.length}</strong><span>本书</span></div>
            <div class="backup-stat"><strong>${state.notes.length}</strong><span>条笔记</span></div>
            <div class="backup-stat"><strong>${state.groups.length}</strong><span>个分组</span></div>
          </div>
          <div class="backup-actions">
            <button type="button" class="btn btn-primary btn-sm" data-export-json>${icon('download', 14)} 备份数据</button>
            <button type="button" class="btn btn-soft btn-sm" data-import-json>${icon('upload', 14)} 导入备份</button>
            <button type="button" class="btn btn-ghost btn-sm" data-export-md>${icon('note', 14)} 导出 Markdown</button>
          </div>
          <div class="storage-meter">
            <div class="storage-meter-label"><span>本地存储占用</span><span>${formatBytes(bytes)} / 约 5 MB</span></div>
            <div class="storage-meter-track"><i style="--storage:${storagePercent}%"></i></div>
          </div>
          <p class="privacy-line">${icon('shield', 13)} 深页不上传你的任何文字。图片会自动压缩；重要数据建议定期导出 JSON 备份。</p>
        </section>

        <section class="settings-card">
          <div class="settings-card-head">
            <div class="settings-title">
              <span class="settings-icon">${icon('refresh', 18)}</span>
              <div><h2>手机 / 电脑同步</h2><p class="settings-card-sub">让两台设备共享同一间书房</p></div>
            </div>
          </div>
          <p class="sync-card-copy">在同一时间打开电脑和手机，用 6 位同步码点对点交换书架与笔记；数据不经过云端，也不会留在第三方服务器。</p>
          <div class="sync-card-actions">
            <button type="button" class="btn btn-soft btn-sm" data-open-device-sync>${icon('refresh', 14)} 生成 / 输入同步码</button>
            <a class="btn btn-ghost btn-sm" href="mobile.html" target="_blank" rel="noopener">${icon('external', 14)} 打开手机版</a>
          </div>
          <p class="sync-card-note">手机版地址：同一站点的 <code>mobile.html</code>。首次同步前建议先备份数据。</p>
        </section>

        <section class="settings-card">
          <div class="settings-card-head">
            <div class="settings-title">
              <span class="settings-icon">${icon('manual', 18)}</span>
              <div><h2>使用手册</h2><p class="settings-card-sub">几分钟，学会在深页里安放阅读</p></div>
            </div>
          </div>
          <div class="manual-list">
            <button type="button" class="manual-item" data-open-manual>
              <span class="manual-index">01</span>
              <span class="manual-item-copy"><strong>从一本书开始</strong><span>导入书籍、自定义封面、关联资料</span></span>
              ${icon('chevronRight', 15, 'manual-arrow')}
            </button>
            <button type="button" class="manual-item" data-open-manual>
              <span class="manual-index">02</span>
              <span class="manual-item-copy"><strong>写下一段摘录</strong><span>富文本编辑、插图、撤回与自动草稿</span></span>
              ${icon('chevronRight', 15, 'manual-arrow')}
            </button>
            <button type="button" class="manual-item" data-open-manual>
              <span class="manual-index">03</span>
              <span class="manual-item-copy"><strong>让笔记有迹可循</strong><span>分组、搜索日期、查看与修改</span></span>
              ${icon('chevronRight', 15, 'manual-arrow')}
            </button>
          </div>
        </section>

        <section class="settings-card">
          <div class="settings-card-head">
            <div class="settings-title">
              <span class="settings-icon">${icon('info', 18)}</span>
              <div><h2>关于深页</h2><p class="settings-card-sub">一间不催促你的私人书房</p></div>
            </div>
            <span class="pill pill-muted">v${APP_VERSION}</span>
          </div>
          <div class="about-line">${icon('book', 15)} 为“读完一本书之后，还能留下什么”而做。</div>
          <div class="about-line">${icon('shield', 15)} 所有数据仅保存在当前浏览器的本地存储。</div>
          <div class="about-line">${icon('sparkles', 15)} 蓝白第一版 · 统计模块与资料检索持续生长中。</div>
          <div class="danger-zone">
            <div><p><strong>整理书房</strong>恢复示例数据或清空全部内容前，请先导出备份。</p></div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="btn btn-ghost btn-sm" data-reset-sample>示例数据</button>
              <button type="button" class="btn btn-danger btn-sm" data-clear-all>清空全部</button>
            </div>
          </div>
        </section>
      </div>
      <p class="profile-footer">深页 SHENYE · v${APP_VERSION} · 数据仅存于此浏览器 · 愿每一次阅读都有回声</p>
    </div>
  `;

  bindProfilePage();
}

function bindProfilePage() {
  mainEl.querySelector('[data-edit-profile]')?.addEventListener('click', openProfileEditor);
  mainEl.querySelector('[data-toggle-motion]')?.addEventListener('click', () => {
    state.settings.reduceMotion = !state.settings.reduceMotion;
    applyPreferences();
    persistState(true);
    renderProfilePage();
  });
  mainEl.querySelectorAll('[data-theme-key]').forEach((button) => {
    button.addEventListener('click', () => {
      state.settings.theme = button.dataset.themeKey;
      applyPreferences();
      persistState(true);
      renderProfilePage();
      showToast('外观已更新');
    });
  });
  const fontSizeRange = mainEl.querySelector('#fontSizeRange');
  const fontSizeReadout = mainEl.querySelector('#fontSizeReadout');
  const syncFontSizeControl = (value) => {
    const px = normalizeFontSizePx(value);
    fontSizeRange.value = px;
    fontSizeRange.style.setProperty('--font-progress', `${fontSizeProgress(px)}%`);
    fontSizeRange.setAttribute('aria-valuetext', `${formatFontSizePx(px)} 像素`);
    fontSizeReadout.textContent = formatFontSizePx(px);
    mainEl.querySelectorAll('[data-font-px]').forEach((button) => {
      const active = Math.abs(px - Number(button.dataset.fontPx)) < 0.01;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  };
  const setFontSize = (value, commit = false) => {
    state.settings.fontSizePx = normalizeFontSizePx(value);
    applyPreferences();
    syncFontSizeControl(state.settings.fontSizePx);
    if (commit) persistState(true);
    else persistState();
  };
  fontSizeRange?.addEventListener('input', () => setFontSize(fontSizeRange.value));
  fontSizeRange?.addEventListener('change', () => persistState(true));
  mainEl.querySelectorAll('[data-font-px]').forEach((button) => {
    button.addEventListener('click', () => setFontSize(button.dataset.fontPx, true));
  });
  mainEl.querySelectorAll('[data-open-manual]').forEach((button) => {
    button.addEventListener('click', openManual);
  });
  mainEl.querySelector('[data-export-json]')?.addEventListener('click', exportJSONBackup);
  mainEl.querySelector('[data-import-json]')?.addEventListener('click', () => {
    backupPicker.value = '';
    backupPicker.click();
  });
  mainEl.querySelector('[data-export-md]')?.addEventListener('click', exportMarkdown);
  mainEl.querySelector('[data-reset-sample]')?.addEventListener('click', resetToSample);
  mainEl.querySelector('[data-clear-all]')?.addEventListener('click', clearAllData);
}

function openProfileEditor() {
  openModal({
    eyebrow: 'YOUR NAME',
    title: '编辑个人资料',
    size: 'small',
    body: `
      <form id="profileForm" class="form-grid">
        <div class="field full">
          <label for="profileName">称呼</label>
          <input id="profileName" type="text" maxlength="16" value="${escapeHTML(state.profile?.name || '')}" placeholder="你希望被怎样称呼">
        </div>
        <div class="field full">
          <label for="profileBio">一句话</label>
          <textarea id="profileBio" maxlength="100" placeholder="写下一句关于阅读的话">${escapeHTML(state.profile?.bio || '')}</textarea>
        </div>
      </form>
    `,
    footer: `<button type="button" class="btn btn-ghost" data-close="modal">取消</button><button type="submit" form="profileForm" class="btn btn-primary">保存</button>`,
    onOpen(root) {
      root.querySelector('#profileForm').addEventListener('submit', (event) => {
        event.preventDefault();
        const name = root.querySelector('#profileName').value.trim() || '阿页';
        const bio = root.querySelector('#profileBio').value.trim();
        state.profile = { name, bio };
        persistState(true);
        closeModal({ dismiss: false });
        renderProfilePage();
        showToast('个人资料已更新');
      });
    }
  });
}

function exportJSONBackup() {
  const payload = {
    format: 'shenye-backup',
    version: APP_VERSION,
    exportedAt: new Date().toISOString(),
    data: state
  };
  const filename = `深页备份-${dayKey(new Date())}.json`;
  downloadBlob(filename, JSON.stringify(payload, null, 2));
  showToast('备份已导出，请妥善保存');
}

backupPicker.addEventListener('change', async () => {
  const file = backupPicker.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    let parsed;
    try { parsed = JSON.parse(text); } catch (_) { throw new Error('文件不是有效的 JSON'); }
    const rawState = parsed?.data || parsed;
    if (!rawState || !Array.isArray(rawState.books) || !Array.isArray(rawState.notes)) {
      throw new Error('这不是深页的备份文件');
    }
    const nextState = normalizeState(rawState);
    const confirmed = await confirmDialog({
      title: '导入备份',
      message: `将用备份中的 ${nextState.books.length} 本书、${nextState.notes.length} 条笔记替换当前数据。当前数据不会自动保留，建议先导出备份。`,
      confirmText: '确认导入',
      danger: true
    });
    if (!confirmed) return;
    state = nextState;
    ui.recordContext = null;
    ui.editingNoteId = null;
    ui.statsRangeInitialized = false;
    ui.statsBucketKey = null;
    applyPreferences();
    persistState(true);
    buildNav();
    syncNavDraftDot();
    renderProfilePage();
    showToast('备份已恢复');
  } catch (err) {
    showToast(err.message || '备份导入失败', { type: 'error', duration: 5000 });
  } finally {
    backupPicker.value = '';
  }
});

function htmlToPlainMarkdown(html = '') {
  const template = document.createElement('template');
  template.innerHTML = sanitizeRichHTML(html);
  const blockTags = new Set(['P', 'DIV', 'LI', 'BLOCKQUOTE', 'H1', 'H2', 'H3', 'H4']);
  let out = '';
  const walk = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      out += node.nodeValue;
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.tagName === 'BR') { out += '\n'; return; }
    if (node.tagName === 'IMG') { out += `\n（图片：${node.getAttribute('alt') || '插图'}）\n`; return; }
    if (blockTags.has(node.tagName) && out && !out.endsWith('\n')) out += '\n';
    [...node.childNodes].forEach(walk);
    if (blockTags.has(node.tagName) && !out.endsWith('\n\n')) out += '\n\n';
  };
  [...template.content.childNodes].forEach(walk);
  return out.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

function exportMarkdown() {
  const reading = readingNotes();
  const sentences = sortNotesDesc(sentenceNotes());
  const lines = [
    `# 深页阅读笔记`,
    '',
    `导出时间：${fmtFullDateTime(new Date())}`,
    `书籍：${state.books.length} 本 · 笔记：${reading.length} 条 · 句子：${sentences.length} 句`,
    '',
    '---',
    ''
  ];
  const notesByBook = new Map();
  reading.forEach((note) => {
    const key = note.bookId || 'essay';
    if (!notesByBook.has(key)) notesByBook.set(key, []);
    notesByBook.get(key).push(note);
  });
  state.books.forEach((book) => {
    const notes = sortNotesDesc(notesByBook.get(book.id) || []);
    if (!notes.length) return;
    lines.push(`## 《${book.title}》`, '', `${book.author || '佚名'} · ${STATUS_META[book.status].label} · ${excerptCount(book.id)} 条摘录`, '');
    notes.forEach((note) => {
      lines.push(`### ${fmtFullDateTime(note.createdAt)}`);
      const meta = [note.page ? `第 ${note.page} 页` : '', note.chapter || '', note.duration ? `阅读 ${formatDuration(note.duration)}` : '', note.tags?.length ? note.tags.map((t) => `#${t}`).join(' ') : ''].filter(Boolean).join(' · ');
      if (meta) lines.push('', `> ${meta}`);
      if (hasExcerpt(note)) {
        const excerpt = htmlToPlainMarkdown(note.excerpt).split('\n').map((line) => `> ${line}`).join('\n');
        lines.push('', '**摘录**', '', excerpt);
      }
      if (hasThought(note)) {
        lines.push('', '**心得**', '', htmlToPlainMarkdown(note.thought));
      }
      lines.push('', '---', '');
    });
  });
  const essays = sortNotesDesc(notesByBook.get('essay') || []);
  if (essays.length) {
    lines.push('## 随笔', '');
    essays.forEach((note) => {
      lines.push(`### ${fmtFullDateTime(note.createdAt)}`);
      if (hasExcerpt(note)) lines.push('', `> ${htmlToPlainMarkdown(note.excerpt).replace(/\n/g, '\n> ')}`);
      if (hasThought(note)) lines.push('', htmlToPlainMarkdown(note.thought));
      lines.push('', '---', '');
    });
  }
  if (sentences.length) {
    lines.push('## 句子库', '');
    sentences.forEach((note) => {
      lines.push(`- ${htmlToPlainMarkdown(note.excerpt).replace(/\n/g, ' ')}`);
    });
    lines.push('');
  }
  downloadBlob(`深页笔记-${dayKey(new Date())}.md`, lines.join('\n'), 'text/markdown;charset=utf-8');
  showToast('Markdown 已导出');
}

async function resetToSample() {
  const confirmed = await confirmDialog({
    title: '恢复示例数据',
    message: '当前的书架、笔记与设置会被示例数据替换。这个操作无法撤销，建议先导出一份备份。',
    confirmText: '恢复示例',
    danger: true
  });
  if (!confirmed) return;
  state = makeSeedState();
  ui.statsRangeInitialized = false;
  ui.statsBucketKey = null;
  applyPreferences();
  persistState(true);
  buildNav();
  ui.page = 'profile';
  renderProfilePage();
  showToast('示例数据已恢复');
}

async function clearAllData() {
  const confirmed = await confirmDialog({
    title: '清空全部数据',
    message: '所有书籍、笔记、分组和个人设置都会被删除。若还没有备份，请先取消并导出数据。',
    confirmText: '确认清空',
    danger: true
  });
  if (!confirmed) return;
  state = {
    version: 1,
    profile: { name: '阿页', bio: '' },
    books: [],
    notes: [],
    groups: [{
      id: SENTENCE_GROUP_ID,
      name: SENTENCE_GROUP_NAME,
      system: true,
      createdAt: new Date().toISOString()
    }],
    motto: { text: '', noteId: null, dateKey: '', source: 'default' },
    drafts: {},
    settings: {
      theme: state.settings.theme,
      fontSizePx: normalizeFontSizePx(state.settings.fontSizePx),
      reduceMotion: state.settings.reduceMotion,
      statsModules: STAT_MODULES.map((m) => m.id),
      statModuleConfig: normalizeStatModuleConfig()
    },
    meta: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
  };
  ui.statsRangeInitialized = false;
  ui.statsBucketKey = null;
  applyPreferences();
  persistState(true);
  syncNavDraftDot();
  renderProfilePage();
  showToast('数据已清空，可以从头开始', { type: 'info' });
}

function openManual() {
  const content = `
    <div class="manual-content">
      <section>
        <h3><span>01</span> 书架：把书放进来</h3>
        <p>在首页右上角点击 <strong>导入书籍</strong>，填写书名、作者、总章节，也可以联网从 Open Library 与 Google Books 带入资料和封面。导入后，直接点击书封右下角的图片按钮或书名旁的「换封面」，即可从系统图库选图、上传本地图片或联网查找封面。</p>
        <ul>
          <li>在 <strong>在读 / 想读 / 已读</strong> 之间切换，查看不同状态的书。</li>
          <li>每一行依次显示封面、书名、总章节、阅读进度与摘录条数。</li>
          <li>点击任意一本书，就会带这本书进入「记录」。</li>
          <li>封面支持系统图库、本地图库上传和联网封面，可调整缩放与取景位置。</li>
        </ul>
      </section>
      <section>
        <h3><span>02</span> 记录：写下页边的声音</h3>
        <p>记录页的上方是<strong>摘录</strong>，中部是<strong>心得</strong>，两处都可以独立填写。点击输入区，编辑栏会展开。</p>
        <ul>
          <li>支持加粗、斜体、下划线、字体、字号、文字颜色、插图。</li>
          <li>每次格式操作和输入都可以用 <kbd>Ctrl</kbd> + <kbd>Z</kbd> 撤回，<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Z</kbd> 重做，工具栏也有撤回按钮。</li>
          <li>下方可以补充页码、章节、标签、阅读时长和创建时间。</li>
          <li>内容会自动保存为本地草稿。点击右下角深色的 <strong>保存记录</strong>，这条记录才会进入「笔记」。</li>
        </ul>
        <div class="manual-callout">直接点击底部导航的「记录」时，会先询问这条记录属于哪本书，也可以选择「随笔」。</div>
      </section>
      <section>
        <h3><span>03</span> 笔记：让想法有迹可循</h3>
        <p>所有保存的记录都会收进「笔记」。你可以按关键字搜索摘录、心得、书名与标签，也可以用日期筛选。</p>
        <ul>
          <li>点击笔记卡片查看完整内容，并选择「修改笔记」重新编辑。</li>
          <li>点击「管理分组」可以创建、重命名或删除自定义分组；删除分组不会删除笔记。</li>
          <li>分组可以在笔记详情或记录页右上角修改。</li>
        </ul>
      </section>
      <section>
        <h3><span>04</span> 统计：看见阅读的形状</h3>
        <p>统计页目前包含阅读时间热力图、书摘数量热力图、读书统计、书籍类型统计、阅读时间段统计和心得统计。</p>
        <ul>
          <li>读书统计可以按日、周、月、年或全部查看，点击柱形切换时间段，查看对应的书籍与书摘。</li>
          <li>点击热力图上的某一天，可以看到当天的阅读与记录。</li>
          <li>点击右上角「自定义」可隐藏模块或调整顺序，数据不会因此丢失。</li>
        </ul>
      </section>
      <section>
        <h3><span>05</span> 拓展与数据安全</h3>
        <p>「拓展」可以搜索书籍、作者与资料，也提供关联书目和阅读方法的入口。书目检索同时来自 Open Library 与 Google Books，更多资料可前往豆瓣、维基百科、Internet Archive 等站点。</p>
        <p>在「我的 → 外观设置」里，可以拖动字号滑杆，或点击 <strong>小 / 中 / 大</strong>，整页文字会同步调整，并自动记住你的选择。</p>
        <p>深页的书籍、笔记、图片与设置都保存在当前浏览器的本地存储中，不上传服务器。请在个人主页定期使用 <strong>备份数据</strong> 导出 JSON 文件；换设备或清理浏览器前尤其需要备份。</p>
      </section>
    </div>
  `;
  openModal({
    eyebrow: 'A SMALL GUIDE',
    title: '使用手册',
    subtitle: '深页的六个角落，和它们各自能做的事。',
    body: content,
    footer: `<button type="button" class="btn btn-primary" data-close="modal">开始阅读</button>`,
    size: 'wide'
  });
}
