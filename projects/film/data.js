const D='2026-11-23 至 11-29';
const NET='https://www.netflix.com/tudum/articles/top-10-november-23-2026';
const J='https://www.justwatch.com/us/streaming-charts';
const CN='https://zgdypf.zgdypw.cn/box?dt_dapp=1';
const sources={
 netflix:{label:'Netflix 全球周榜',desc:`全球 · ${D} · 播放时长 ÷ 片长，并非人数或评分；各类别独立排名。`,url:NET},
 justwatch:{label:'JustWatch 美国热度',desc:'美国 · 截至 2026-12-05 的过去 7 天 · 按平台用户点击、收藏及标记等互动；不是观看量。',url:J},
 china:{label:'中国院线当日票房',desc:'中国内地 · 2026-12-05 23:58（北京）· 当日票房，含服务费；不是累计票房。',url:CN}
};
const art={
 'green-book':['#3d9171','#0e271d'], 'forest':['#718f54','#233322'],fireflies:['#c18466','#332126'],
 netflix:['#91352f','#321d27'],justwatch:['#6954a6','#262141'],china:['#ac7051','#311f24'],archive:['#477889','#152b38']
};
const seeded=[
 ['green-book','绿皮书','Green Book','电影','范例',2018,'https://www.universalpicturesathome.com/movies/green-book','1962 年，钢琴家唐·雪利聘请托尼·瓦莱隆加担任司机，前往实行种族隔离的美国南部巡演。旅途中，两人不同的背景和身处的社会环境影响了他们的选择。'],
 ['forest','小森林 夏秋篇','Little Forest: Summer/Autumn','电影','个人选片',2014,'https://jfdb.jp/en/title/4303','市子回到乡村生活。影片按夏、秋的变化，通过耕作和做饭呈现她的生活。'],
 ['fireflies','萤火之森','Into the Forest of Fireflies’ Light','电影','个人选片',2011,'https://jfdb.jp/en/title/2931','一位女孩在森林里遇到一个不能被人类触碰的少年，两人约定在夏天再见。'],
 ['budapest','布达佩斯大饭店','The Grand Budapest Hotel','电影','个人选片',2014,'https://www.berlinale.de/en/2017/programme/201702902.html'],
 ['harry-sally','当哈利遇见莎莉','When Harry Met Sally','电影','个人选片',1989,'https://www.bfi.org.uk/film/1c30c07a-cd08-51e4-b349-24a039159aca/when-harry-met-sally'],
 ['about-time','时空恋旅人','About Time','电影','个人选片',2013,'https://www.bfi.org.uk/film/65f1516e-a85c-5331-89f3-1bcf197d38da/about-time'],
 ['cinema-paradiso','天堂电影院','Cinema Paradiso','电影','个人选片',1988,'https://player.bfi.org.uk/subscription/film/watch-cinema-paradiso-1988-online']
].map(([id,title,en,type,group,year,url,brief])=>({id,title,en,type,group,year,url,brief,image:id==='green-book'?'':id+'.webp',palette:art[id]||art.archive}));
const hot=[
 ['steps','Steps','电影','netflix','英语电影',1,'2,050 万次'],
 ['guarding-stars','Guarding Stars','电影','netflix','英语电影',2,'1,770 万次'],
 ['mosquito-bowl','The Mosquito Bowl','电影','netflix','英语电影',3,'1,370 万次'],
 ['grinch','Dr. Seuss’ The Grinch','电影','netflix','英语电影',5,'700 万次'],
 ['hunchback','The Hunchback, Soul of Paris','电影','netflix','非英语电影',1,'960 万次'],
 ['drishyam','Drishyam: The Conclusion','电影','netflix','非英语电影',2,'490 万次'],
 ['pacifico','Pacífico','电影','netflix','非英语电影',4,'340 万次'],
 ['karen-read','The Trials of Karen Read · S1','剧集','netflix','英语剧集',1,'1,300 万次'],
 ['the-body','The Body · S1','剧集','netflix','英语剧集',2,'570 万次'],
 ['from','FROM · S1','剧集','netflix','英语剧集',3,'440 万次'],
 ['hunting-wives','The Hunting Wives · S2','剧集','netflix','英语剧集',4,'420 万次'],
 ['blue-road','The Blue Road · 限定剧','剧集','netflix','非英语剧集',1,'360 万次'],
 ['law-of-beasts','The Law of Beasts · S1','剧集','netflix','非英语剧集',2,'250 万次'],
 ['the-empress','The Empress · S3','剧集','netflix','非英语剧集',3,'220 万次'],
 ['violent-night','Violent Night','电影','justwatch','电影',1],
 ['elf','Elf','电影','justwatch','电影',3],
 ['blade-runner','Blade Runner 2099','剧集','justwatch','剧集',1],
 ['dig','DIG','剧集','justwatch','剧集',3],
 ['mud-face','泥面人','电影','china','日票房',1,'¥669.53 万'],
 ['youth','喜欢了你一整个青春','电影','china','日票房',2,'¥660.33 万'],
 ['magic','魔法秘境','电影','china','日票房',3,'¥577.47 万'],
 ['monkey-king','西游记之真假美猴王','电影','china','日票房',4,'¥573.74 万']
].map(([id,title,type,source,category,rank,metric])=>({id,title,type,source,category,rank,metric,palette:art[source],url:source==='justwatch'&&type==='剧集'?J+'?t=shows':sources[source].url}));
const readyBriefs={
 from:{brief:'旅客进入一座无法离开的小镇。被困的人白天寻找出路，同时必须在夜间面对来自林中的威胁。',briefSource:'https://paramountglobalcontent.com/title/from'},
 'the-empress':{brief:'战争归来的皇帝因战场上的损失而痛苦。皇后努力维系两人的关系，也试图为帝国的未来发声；宫廷的压力、她的健康与婚姻中的裂痕让她不得不离开维也纳休养。',briefSource:'https://about.netflix.com/en/news/the-empress-date-announcement-of-the-final-and-third-season'}
};
const titles=[...seeded,...hot.map(f=>({...f,...readyBriefs[f.id]}))];
const arena=['Gemini 4 Carbon · High','Gemini 4 Argon · High','Gemini 4 Neon · xHigh','Muse Wonder · Max','Claude Opus 5.5 · High','Claude Fable 5 · High','Claude Opus 4.6 · High','Claude Fable 5.2 · Max','Claude Fable 5.1 · Max','Claude Opus 4.7 · High'];
const panel=[
 ['claude','Claude Fable 5.2 Max','海外'],['gpt','GPT-6.2 Astra Max','海外'],['gemini','Gemini 4 Neon xHigh','海外'],['muse','Muse Wonder Full Max','海外'],['grok','Grok 4.7 xHigh','海外'],
 ['minimax','MiniMax-M4','国内'],['kimi','Kimi K3.1 Pro','国内'],['qwen','Qwen4 Max','国内'],['glm','GLM-5.4 Max','国内'],['deepseek','DeepSeek V4.1 Flash 1017 Max','国内']
];
const observed={
 ownCriterion:'只评价梗概能看出的叙事吸引力：人物的目标是否明确，处境是否让人想知道他们会如何选择。',ownScore:null,
 story:{score:8,reason:'南部巡演给了故事明确目标，两人的背景差异和种族隔离环境也让他们的选择值得追问。'},
 visual:{score:null,reason:'梗概交代了年代和地点，但无法据此判断画面表现。'},
 feeling:{score:7,reason:'两人在种族隔离环境中同行的设定让人感到紧张，也让人好奇他们会怎样理解彼此。'}
};
