// Builds dishes.json. Usage: node build.js <outPath>
const fs = require('fs');
const KEYS = ['pork','beef','lamb','chicken','fish','shellfish','egg','dairy','peanut','treenut','sesame','soy','gluten','alcohol'];
const V = { y: 'yes', o: 'often', n: 'no' };
function c(spec) {
  const out = {}; KEYS.forEach(k => out[k] = 'no');
  spec.trim().split(/\s+/).filter(Boolean).forEach(p => {
    const [k, v] = p.split(':');
    if (!KEYS.includes(k) || !V[v]) throw new Error('bad contains ' + p);
    out[k] = V[v];
  });
  return out;
}
const D = [];
function d(id, zh, pinyin, en, category, desc, main, spice, numbing, contains, note, sichuan, common) {
  const o = { id, zh, pinyin, en, category, desc, main, spice, numbing, contains: c(contains) };
  if (note) o.note = note;
  o.sichuan = sichuan; o.common = common;
  D.push(o);
}

// ---------- stir-fry (hot mains) ----------
d('huiguorou','回锅肉','huíguōròu','Twice-cooked pork','stir-fry',
 'Boiled pork belly sliced thin and stir-fried with garlic sprouts, chilli bean paste and fermented black beans.',
 ['pork belly','garlic sprouts','chilli bean paste','fermented black beans'],2,false,
 'pork:y soy:y gluten:y alcohol:o',null,true,3);
d('yuxiang-rousi','鱼香肉丝','yúxiāng ròusī','Fish-fragrant shredded pork','stir-fry',
 'Shredded pork with wood ear and carrot in a sweet, sour, garlicky pickled-chilli sauce; it contains no fish.',
 ['pork','wood ear mushroom','carrot','pickled chilli','garlic','ginger'],1,false,
 'pork:y egg:o soy:y gluten:o alcohol:o',null,true,3);
d('gongbao-jiding','宫保鸡丁','gōngbǎo jīdīng','Kung Pao chicken','stir-fry',
 'Diced chicken stir-fried with peanuts, dried chillies and Sichuan pepper in a slightly sweet and sour sauce.',
 ['chicken','peanuts','dried chilli','sichuan pepper','scallion'],2,true,
 'chicken:y egg:o peanut:y soy:y gluten:o alcohol:o',null,true,3);
d('mapo-doufu','麻婆豆腐','mápó dòufu','Mapo tofu','stir-fry',
 'Soft tofu simmered in a red, numbing sauce of chilli bean paste and fermented black beans with minced meat.',
 ['tofu','minced beef or pork','chilli bean paste','fermented black beans','sichuan pepper'],2,true,
 'pork:o beef:o soy:y gluten:y','Traditionally beef mince, but canteens often use pork mince.',true,3);
d('shuizhu-roupian','水煮肉片','shuǐzhǔ ròupiàn','Sichuan boiled pork slices','stir-fry',
 'Tender pork slices poached in a fiery chilli broth over vegetables, topped with chillies and Sichuan pepper in hot oil.',
 ['pork','bean sprouts','cabbage','chilli bean paste','dried chilli','sichuan pepper'],3,true,
 'pork:y egg:o soy:y gluten:y alcohol:o',null,true,3);
d('shuizhu-niurou','水煮牛肉','shuǐzhǔ niúròu','Sichuan boiled beef','stir-fry',
 'Sliced beef poached in a hot chilli broth over vegetables, finished with dried chillies and Sichuan pepper in oil.',
 ['beef','bean sprouts','lettuce stem','chilli bean paste','dried chilli','sichuan pepper'],3,true,
 'beef:y egg:o soy:y gluten:y alcohol:o',null,true,2);
d('laziji','辣子鸡','làzǐjī','Chongqing chilli chicken','stir-fry',
 'Small pieces of fried chicken tossed with a large pile of dried chillies and Sichuan pepper.',
 ['chicken','dried chilli','sichuan pepper','garlic','ginger'],3,true,
 'chicken:y sesame:o soy:y gluten:o alcohol:o',null,true,3);
d('qingjiao-rousi','青椒肉丝','qīngjiāo ròusī','Shredded pork with green peppers','stir-fry',
 'Thin strips of pork stir-fried with green chilli peppers.',
 ['pork','green chilli pepper','garlic'],1,false,
 'pork:y egg:o soy:y gluten:o alcohol:o',null,false,3);
d('fanqie-chaodan','番茄炒蛋','fānqié chǎo dàn','Tomato and egg stir-fry','stir-fry',
 'Scrambled eggs stir-fried with tomatoes, slightly sweet.',
 ['egg','tomato','scallion'],0,false,
 'egg:y',null,false,3);
d('jiachang-doufu','家常豆腐','jiācháng dòufu','Home-style tofu','stir-fry',
 'Pan-fried tofu slices braised with chilli bean paste, wood ear, peppers and usually sliced pork.',
 ['tofu','pork slices','wood ear mushroom','green pepper','chilli bean paste'],1,false,
 'pork:y soy:y gluten:y alcohol:o','Usually cooked with pork slices; ask if you need it meat-free.',true,2);
d('mayi-shangshu','蚂蚁上树','mǎyǐ shàng shù','Ants climbing a tree','stir-fry',
 'Glass noodles stir-fried with minced pork and chilli bean paste.',
 ['glass noodles','minced pork','chilli bean paste','scallion'],1,false,
 'pork:y soy:y gluten:y','The "ants" are bits of minced pork.',true,2);
d('fenzhengrou','粉蒸肉','fěnzhēngròu','Steamed pork with rice flour','stir-fry',
 'Marinated pork belly coated in spiced ground rice and steamed, often over sweet potato or peas.',
 ['pork belly','ground rice','chilli bean paste','sweet potato'],1,true,
 'pork:y soy:y gluten:y alcohol:o',null,true,2);
d('hongshaorou','红烧肉','hóngshāoròu','Red-braised pork belly','stir-fry',
 'Cubes of pork belly braised in soy sauce, sugar and spices until soft.',
 ['pork belly','soy sauce','sugar','star anise','ginger'],0,false,
 'pork:y soy:y gluten:o alcohol:o',null,false,3);
d('tangcu-liji','糖醋里脊','tángcù lǐji','Sweet and sour pork','stir-fry',
 'Battered and fried pork tenderloin strips coated in a sweet and sour sauce.',
 ['pork tenderloin','starch batter','sugar','vinegar','tomato ketchup'],0,false,
 'pork:y egg:o soy:o gluten:o alcohol:o',null,false,2);
d('tangcu-paigu','糖醋排骨','tángcù páigǔ','Sweet and sour pork ribs','stir-fry',
 'Pork rib pieces fried and glazed in a sweet and sour sauce, often sprinkled with sesame seeds.',
 ['pork ribs','sugar','vinegar','soy sauce'],0,false,
 'pork:y sesame:o soy:y gluten:o alcohol:o',null,false,2);
d('kele-jichi','可乐鸡翅','kělè jīchì','Cola chicken wings','stir-fry',
 'Chicken wings braised in cola and soy sauce until sticky.',
 ['chicken wings','cola','soy sauce','ginger'],0,false,
 'chicken:y soy:y gluten:o alcohol:o',null,false,2);
d('tudou-shaoji','土豆烧鸡','tǔdòu shāo jī','Braised chicken with potatoes','stir-fry',
 'Chunks of chicken on the bone braised with potatoes in a soy and chilli bean sauce.',
 ['chicken','potato','chilli bean paste','soy sauce'],1,false,
 'chicken:y soy:y gluten:o alcohol:o',null,false,3);
d('tudou-shao-niurou','土豆烧牛肉','tǔdòu shāo niúròu','Braised beef with potatoes','stir-fry',
 'Beef chunks braised slowly with potatoes in soy sauce and spices.',
 ['beef','potato','soy sauce','star anise'],1,false,
 'beef:y soy:y gluten:o alcohol:o',null,false,2);
d('nongjia-xiaochaorou','农家小炒肉','nóngjiā xiǎochǎoròu','Hunan-style pork with chillies','stir-fry',
 'Thin slices of pork belly stir-fried with fresh hot green chillies and garlic.',
 ['pork belly','green chilli','garlic','fermented black beans'],2,false,
 'pork:y soy:y gluten:o alcohol:o',null,false,2);
d('jingjiang-rousi','京酱肉丝','jīngjiàng ròusī','Shredded pork in sweet bean sauce','stir-fry',
 'Shredded pork stir-fried in sweet bean sauce, served with raw scallion and sometimes tofu skin.',
 ['pork','sweet bean sauce','scallion','tofu skin'],0,false,
 'pork:y egg:o soy:y gluten:y alcohol:o',null,false,2);
d('muxurou','木须肉','mùxūròu','Moo shu pork','stir-fry',
 'Sliced pork stir-fried with scrambled egg, wood ear mushroom and cucumber or day lily.',
 ['pork','egg','wood ear mushroom','cucumber'],0,false,
 'pork:y egg:y soy:y gluten:o alcohol:o',null,false,2);
d('yanjianrou','盐煎肉','yánjiānròu','Salt-fried pork','stir-fry',
 'Raw pork slices fried until crisp-edged, then stir-fried with chilli bean paste, black beans and garlic sprouts.',
 ['pork','garlic sprouts','chilli bean paste','fermented black beans'],1,false,
 'pork:y soy:y gluten:y alcohol:o',null,true,2);
d('suantai-chaorou','蒜薹炒肉','suàntái chǎo ròu','Garlic scapes with pork','stir-fry',
 'Garlic scapes stir-fried with strips or slices of pork.',
 ['garlic scapes','pork','chilli'],1,false,
 'pork:y soy:y gluten:o alcohol:o',null,false,2);
d('suancaiyu','酸菜鱼','suāncàiyú','Fish with pickled mustard greens','stir-fry',
 'Fish fillets poached in a sour broth of pickled mustard greens with chillies.',
 ['fish','pickled mustard greens','chilli','sichuan pepper'],2,false,
 'fish:y egg:o alcohol:o',null,true,3);
d('shuizhuyu','水煮鱼','shuǐzhǔyú','Sichuan boiled fish','stir-fry',
 'Fish fillets poached in a chilli broth and covered in hot oil with dried chillies and Sichuan pepper.',
 ['fish','bean sprouts','chilli bean paste','dried chilli','sichuan pepper'],3,true,
 'fish:y egg:o soy:o gluten:y alcohol:o',null,true,2);
d('douban-yu','豆瓣鱼','dòubànyú','Fish in chilli bean sauce','stir-fry',
 'Whole fish or fish pieces fried and braised in chilli bean paste with ginger, garlic and scallion.',
 ['fish','chilli bean paste','ginger','garlic','scallion'],2,false,
 'fish:y soy:y gluten:y alcohol:o',null,true,1);
d('ziran-yangrou','孜然羊肉','zīrán yángròu','Cumin lamb','stir-fry',
 'Sliced lamb stir-fried with cumin, chilli flakes and onion.',
 ['lamb','cumin','chilli flakes','onion','cilantro'],1,false,
 'lamb:y sesame:o soy:y gluten:o alcohol:o','Halal only when bought from the halal (清真) window.',false,2);
d('dapanji','大盘鸡','dàpánjī','Big plate chicken','stir-fry',
 'Xinjiang-style chicken stew with potatoes and peppers in a spicy sauce, often served over wide wheat noodles.',
 ['chicken','potato','green pepper','dried chilli','wide wheat noodles'],2,false,
 'chicken:y soy:y gluten:o alcohol:o',null,false,2);
d('jiucai-chaodan','韭菜炒蛋','jiǔcài chǎo dàn','Chinese chives with egg','stir-fry',
 'Scrambled eggs stir-fried with Chinese garlic chives.',
 ['egg','garlic chives'],0,false,
 'egg:y',null,false,2);

// ---------- vegetable dishes ----------
d('suanla-tudousi','酸辣土豆丝','suānlà tǔdòusī','Hot and sour shredded potato','vegetable',
 'Finely shredded potato stir-fried briefly with vinegar and dried chillies so it stays crunchy.',
 ['potato','vinegar','dried chilli','garlic'],1,false,
 '',null,false,3);
d('shousi-baocai','手撕包菜','shǒusī bāocài','Hand-torn cabbage stir-fry','vegetable',
 'Hand-torn cabbage leaves stir-fried over high heat with dried chillies, garlic and soy sauce.',
 ['cabbage','dried chilli','garlic','soy sauce'],1,false,
 'pork:o shellfish:o soy:y gluten:o','Often stir-fried with pork belly slices or pork fat.',false,3);
d('disanxian','地三鲜','dìsānxiān','Eggplant, potato and pepper stir-fry','vegetable',
 'Fried eggplant, potato and green pepper tossed in a savoury soy and garlic sauce.',
 ['eggplant','potato','green pepper','garlic','soy sauce'],0,false,
 'shellfish:o soy:y gluten:o',null,false,3);
d('ganbian-sijidou','干煸四季豆','gānbiān sìjìdòu','Dry-fried green beans','vegetable',
 'Green beans fried until blistered, then tossed with dried chillies, Sichuan pepper and preserved mustard greens.',
 ['green beans','dried chilli','sichuan pepper','preserved mustard greens'],2,true,
 'pork:o soy:o gluten:o','Minced pork is often added.',true,3);
d('yuxiang-qiezi','鱼香茄子','yúxiāng qiézi','Fish-fragrant eggplant','vegetable',
 'Soft eggplant in a sweet, sour and garlicky pickled-chilli sauce; it contains no fish.',
 ['eggplant','pickled chilli','garlic','ginger','vinegar'],1,false,
 'pork:o soy:y gluten:o','Minced pork is often added.',true,3);
d('ganguo-huacai','干锅花菜','gānguō huācài','Dry-pot cauliflower','vegetable',
 'Cauliflower stir-fried until charred at the edges with dried chillies, usually with fatty pork belly slices.',
 ['cauliflower','pork belly','dried chilli','garlic'],2,false,
 'pork:y soy:y gluten:o','Normally cooked with pork belly slices.',false,2);
d('hupi-qingjiao','虎皮青椒','hǔpí qīngjiāo','Tiger-skin peppers','vegetable',
 'Green chilli peppers pan-fried until blistered, then glazed with soy sauce and vinegar.',
 ['green chilli pepper','soy sauce','vinegar','garlic'],1,false,
 'soy:y gluten:o',null,true,2);
d('suanrong-xilanhua','蒜蓉西兰花','suànróng xīlánhuā','Garlic broccoli','vegetable',
 'Broccoli florets blanched and stir-fried with garlic.',
 ['broccoli','garlic'],0,false,
 '',null,false,2);
d('haoyou-shengcai','蚝油生菜','háoyóu shēngcài','Lettuce with oyster sauce','vegetable',
 'Blanched lettuce dressed with oyster sauce and garlic.',
 ['lettuce','oyster sauce','garlic'],0,false,
 'shellfish:y soy:y gluten:o',null,false,2);
d('culiu-baicai','醋溜白菜','cùliū báicài','Vinegar-glazed cabbage','vegetable',
 'Napa or white cabbage stir-fried with vinegar, dried chillies and a little sugar.',
 ['cabbage','vinegar','dried chilli','garlic'],1,false,
 'soy:o gluten:o',null,false,2);
d('xianggu-qingcai','香菇青菜','xiānggū qīngcài','Bok choy with shiitake','vegetable',
 'Bok choy and shiitake mushrooms stir-fried in a light savoury sauce.',
 ['bok choy','shiitake mushroom','garlic'],0,false,
 'shellfish:o soy:y gluten:o',null,false,2);

// ---------- cold dishes ----------
d('koushuiji','口水鸡','kǒushuǐjī','Mouth-watering chicken','cold-dish',
 'Cold poached chicken in chilli oil with Sichuan pepper, garlic, peanuts and sesame.',
 ['chicken','chilli oil','sichuan pepper','peanuts','sesame seeds'],2,true,
 'chicken:y peanut:y sesame:y soy:y gluten:o',null,true,2);
d('fuqi-feipian','夫妻肺片','fūqī fèipiàn','Sliced beef and offal in chilli oil','cold-dish',
 'Thin slices of braised beef, tripe and tongue dressed in chilli oil with peanuts and sesame.',
 ['beef','beef tripe','beef tongue','chilli oil','peanuts','sesame seeds'],2,true,
 'beef:y pork:o peanut:y sesame:y soy:y gluten:o alcohol:o','Mostly beef offal; cheaper versions sometimes use pork offal.',true,2);
d('pai-huanggua','拍黄瓜','pāi huángguā','Smashed cucumber salad','cold-dish',
 'Smashed cucumber dressed with garlic, vinegar and usually chilli oil.',
 ['cucumber','garlic','vinegar','chilli oil'],1,false,
 'sesame:o soy:o gluten:o',null,false,3);
d('liangban-muer','凉拌木耳','liángbàn mù’ěr','Wood ear mushroom salad','cold-dish',
 'Blanched wood ear mushrooms dressed with vinegar, garlic, chilli and cilantro.',
 ['wood ear mushroom','vinegar','garlic','chilli','cilantro'],1,false,
 'sesame:o soy:o gluten:o',null,false,2);
d('pidan-doufu','皮蛋豆腐','pídàn dòufu','Century egg with tofu','cold-dish',
 'Cold silken tofu topped with chopped century egg, soy sauce and often chilli oil.',
 ['silken tofu','century egg','soy sauce','scallion'],1,false,
 'egg:y sesame:o soy:y gluten:o',null,false,2);
d('suanni-bairou','蒜泥白肉','suànní báiròu','Sliced pork with garlic sauce','cold-dish',
 'Thin slices of boiled pork belly under a sauce of garlic, sweet soy and chilli oil.',
 ['pork belly','garlic','sweet soy sauce','chilli oil'],2,false,
 'pork:y sesame:o soy:y gluten:o',null,true,2);
d('chuanbei-liangfen','川北凉粉','chuānběi liángfěn','North Sichuan cold jelly noodles','cold-dish',
 'Strips of pea-starch jelly in chilli oil, garlic, vinegar and fermented black bean sauce.',
 ['pea starch jelly','chilli oil','garlic','fermented black beans','vinegar'],2,true,
 'sesame:o soy:y gluten:o',null,true,2);

// ---------- noodles ----------
d('dandanmian','担担面','dàndànmiàn','Dan dan noodles','noodles',
 'Wheat noodles with crispy minced pork, preserved mustard greens, chilli oil, Sichuan pepper and sesame paste.',
 ['wheat noodles','minced pork','preserved mustard greens','chilli oil','sesame paste'],2,true,
 'pork:y peanut:o sesame:y soy:y gluten:y',null,true,3);
d('feichangfen','肥肠粉','féichángfěn','Pork intestine noodle soup','noodles',
 'Sweet potato noodles in a spicy broth topped with braised pork intestine and soft peas.',
 ['sweet potato noodles','pork intestine','peas','chilli oil'],2,true,
 'pork:y soy:o gluten:o','Fei chang is pork intestine, served in pork-bone broth.',true,3);
d('suanlafen','酸辣粉','suānlàfěn','Hot and sour sweet potato noodles','noodles',
 'Chewy sweet potato noodles in a sour, spicy broth with peanuts, pickled vegetables and cilantro.',
 ['sweet potato noodles','vinegar','chilli oil','peanuts','cilantro'],2,true,
 'pork:o peanut:y sesame:o soy:y gluten:o','Often topped with minced pork or made with pork-bone broth.',true,3);
d('liangmian','凉面','liángmiàn','Sichuan cold noodles','noodles',
 'Cold wheat noodles over bean sprouts, dressed with chilli oil, garlic, vinegar and sweet soy.',
 ['wheat noodles','bean sprouts','chilli oil','garlic','vinegar'],2,true,
 'chicken:o peanut:o sesame:o soy:y gluten:y',null,true,3);
d('lanzhou-lamian','兰州牛肉拉面','lánzhōu niúròu lāmiàn','Lanzhou beef noodle soup','noodles',
 'Hand-pulled noodles in clear beef broth with beef slices, radish, cilantro and chilli oil.',
 ['hand-pulled noodles','beef','beef broth','radish','cilantro','chilli oil'],1,false,
 'beef:y gluten:y',null,false,3);
d('hongshao-niuroumian','红烧牛肉面','hóngshāo niúròumiàn','Braised beef noodle soup','noodles',
 'Wheat noodles in a spicy red broth with chunks of braised beef.',
 ['wheat noodles','beef','chilli bean paste','soy sauce'],2,false,
 'beef:y pork:o soy:y gluten:y alcohol:o','Outside the halal window, the broth may contain pork bones.',false,2);
d('zajiangmian','杂酱面','zájiàngmiàn','Noodles with pork sauce','noodles',
 'Wheat noodles topped with a savoury minced pork sauce, chilli oil and greens.',
 ['wheat noodles','minced pork','soy sauce','greens'],1,false,
 'pork:y soy:y gluten:y alcohol:o',null,true,3);
d('tianshuimian','甜水面','tiánshuǐmiàn','Sweet water noodles','noodles',
 'Thick chewy wheat noodles in sweet soy, chilli oil, garlic and sesame paste.',
 ['thick wheat noodles','sweet soy sauce','chilli oil','garlic','sesame paste'],2,true,
 'peanut:o sesame:y soy:y gluten:y',null,true,2);
d('yibin-ranmian','宜宾燃面','yíbīn ránmiàn','Yibin burning noodles','noodles',
 'Dry oily noodles tossed with preserved mustard greens, chilli oil, crushed peanuts and sesame.',
 ['wheat noodles','preserved mustard greens','chilli oil','peanuts','sesame seeds'],2,true,
 'pork:o peanut:y treenut:o sesame:y soy:y gluten:y','Often topped with minced pork; some versions add walnuts.',true,2);
d('wanzamian','豌杂面','wānzámiàn','Noodles with peas and pork sauce','noodles',
 'Wheat noodles topped with soft yellow peas and minced pork sauce.',
 ['wheat noodles','yellow peas','minced pork','chilli oil'],1,false,
 'pork:y soy:y gluten:y',null,true,2);
d('fanqie-jidanmian','番茄鸡蛋面','fānqié jīdàn miàn','Tomato and egg noodles','noodles',
 'Wheat noodles in soup topped with tomato and scrambled egg.',
 ['wheat noodles','tomato','egg'],0,false,
 'pork:o egg:y gluten:y','Soup noodles may use a pork-bone stock base.',false,2);
d('suancai-rousi-mian','酸菜肉丝面','suāncài ròusī miàn','Pickled greens and pork noodle soup','noodles',
 'Noodle soup topped with shredded pork and sour pickled mustard greens.',
 ['wheat noodles','pork','pickled mustard greens'],1,false,
 'pork:y soy:y gluten:y alcohol:o',null,false,2);
d('xinjiang-banmian','新疆拌面','xīnjiāng bànmiàn','Xinjiang pulled noodles with stir-fry','noodles',
 'Thick hand-pulled noodles topped with lamb or beef stir-fried with peppers, tomato and onion.',
 ['hand-pulled noodles','lamb or beef','green pepper','tomato','onion'],1,false,
 'lamb:o beef:o soy:y gluten:y',null,false,2);

// ---------- dumplings ----------
d('hongyou-chaoshou','红油抄手','hóngyóu chāoshǒu','Wontons in chilli oil','dumplings',
 'Pork-filled wontons served in chilli oil with soy sauce and garlic.',
 ['wonton wrappers','minced pork','chilli oil','soy sauce','garlic'],2,false,
 'pork:y egg:o sesame:o soy:y gluten:y alcohol:o',null,true,3);
d('qingtang-chaoshou','清汤抄手','qīngtāng chāoshǒu','Wontons in clear soup','dumplings',
 'Pork-filled wontons in a light clear broth with scallion.',
 ['wonton wrappers','minced pork','broth','scallion'],0,false,
 'pork:y egg:o soy:o gluten:y alcohol:o',null,true,2);
d('zhong-shuijiao','钟水饺','zhōng shuǐjiǎo','Zhong dumplings','dumplings',
 'Pork dumplings served in sweet soy sauce, chilli oil and garlic.',
 ['dumpling wrappers','minced pork','sweet soy sauce','chilli oil','garlic'],1,false,
 'pork:y sesame:o soy:y gluten:y',null,true,2);
d('zhurou-baicai-jiaozi','猪肉白菜饺子','zhūròu báicài jiǎozi','Pork and cabbage dumplings','dumplings',
 'Boiled dumplings filled with minced pork and napa cabbage.',
 ['dumpling wrappers','minced pork','napa cabbage','ginger'],0,false,
 'pork:y sesame:o soy:y gluten:y alcohol:o',null,false,3);
d('jiucai-jidan-jiaozi','韭菜鸡蛋饺子','jiǔcài jīdàn jiǎozi','Chive and egg dumplings','dumplings',
 'Boiled dumplings filled with garlic chives and scrambled egg.',
 ['dumpling wrappers','garlic chives','egg'],0,false,
 'egg:y shellfish:o sesame:o gluten:y','Tiny dried shrimp are often mixed into the filling.',false,2);
d('xiaolongbao','小笼包','xiǎolóngbāo','Soup dumplings','dumplings',
 'Small steamed buns with a pork filling and hot savoury juice inside.',
 ['wheat dough','minced pork','pork skin jelly','ginger'],0,false,
 'pork:y sesame:o soy:y gluten:y alcohol:o','The juice inside comes from pork-skin jelly.',false,2);
d('jianjiao','煎饺','jiānjiǎo','Pan-fried dumplings','dumplings',
 'Dumplings pan-fried until crisp on the bottom, usually with a pork filling.',
 ['dumpling wrappers','minced pork','cabbage or chives'],0,false,
 'pork:y sesame:o soy:y gluten:y',null,false,2);
d('shaomai','烧麦','shāomài','Shaomai','dumplings',
 'Open-topped steamed dumplings filled with soy-seasoned glutinous rice and mushroom.',
 ['wheat wrappers','glutinous rice','shiitake mushroom','soy sauce'],0,false,
 'pork:o soy:y gluten:y','The rice filling is usually cooked with diced pork or pork fat.',false,2);

// ---------- rice ----------
d('huangmenji-mifan','黄焖鸡米饭','huángmènjī mǐfàn','Braised chicken rice','rice',
 'Chicken braised in a dark soy-based sauce with shiitake, green pepper and potato, served with rice.',
 ['chicken','shiitake mushroom','green pepper','potato','soy sauce','rice'],1,false,
 'chicken:y soy:y gluten:o alcohol:o',null,false,3);
d('lurou-fan','卤肉饭','lǔròufàn','Braised pork rice','rice',
 'Diced fatty pork braised in soy sauce and spices, spooned over rice, often with a braised egg.',
 ['pork belly','soy sauce','rice','braised egg'],0,false,
 'pork:y egg:o soy:y gluten:o alcohol:o',null,false,2);
d('gaijiao-fan','盖浇饭','gàijiāofàn','Rice with a topping','rice',
 'A plate of rice topped with one stir-fried dish of your choice and its sauce.',
 ['rice','stir-fry topping'],1,false,
 'pork:o beef:o chicken:o egg:o soy:y gluten:o alcohol:o','The topping varies; ask what it is before ordering.',false,3);
d('danchaofan','蛋炒饭','dànchǎofàn','Egg fried rice','rice',
 'Rice stir-fried with egg and scallion, often with diced vegetables.',
 ['rice','egg','scallion','peas','carrot'],0,false,
 'pork:o egg:y soy:o gluten:o','Diced ham or sausage, usually pork, is often mixed in.',false,3);
d('gali-jifan','咖喱鸡饭','gālí jī fàn','Chicken curry rice','rice',
 'Chicken, potato and carrot in a thick mild curry sauce over rice.',
 ['chicken','potato','carrot','curry sauce','rice'],0,false,
 'chicken:y pork:o dairy:o soy:o gluten:y','Curry blocks often contain pork fat and milk powder.',false,2);
d('jitui-fan','鸡腿饭','jītuǐ fàn','Chicken leg rice','rice',
 'A whole chicken leg, fried or braised, served on rice with a vegetable side.',
 ['chicken leg','rice','vegetables'],0,false,
 'chicken:y egg:o soy:y gluten:o alcohol:o',null,false,2);
d('shiguo-banfan','石锅拌饭','shíguō bànfàn','Stone-pot bibimbap','rice',
 'Rice in a hot stone bowl topped with vegetables, a fried egg and Korean chilli paste.',
 ['rice','egg','bean sprouts','spinach','carrot','korean chilli paste'],1,false,
 'pork:o beef:o egg:y sesame:y soy:y gluten:y','Often topped with minced pork or beef.',false,2);
d('baozaifan','煲仔饭','bāozǎifàn','Claypot rice','rice',
 'Rice cooked in a clay pot with Cantonese sausage and greens, served with sweet soy sauce.',
 ['rice','cantonese sausage','greens','soy sauce'],0,false,
 'pork:y egg:o soy:y gluten:o alcohol:y',null,false,1);
d('shouzhuafan','新疆手抓饭','xīnjiāng shǒuzhuāfàn','Xinjiang lamb pilaf','rice',
 'Rice cooked with lamb, yellow carrots and onion in lamb fat.',
 ['rice','lamb','carrot','onion'],0,false,
 'lamb:y',null,false,1);
d('mifan','米饭','mǐfàn','Steamed rice','rice',
 'Plain steamed white rice.',
 ['rice'],0,false,
 '',null,false,3);

// ---------- soups ----------
d('fanqie-dantang','番茄蛋汤','fānqié dàn tāng','Tomato and egg soup','soup',
 'Light soup of tomato with ribbons of egg.',
 ['tomato','egg','scallion'],0,false,
 'egg:y',null,false,3);
d('zicai-danhuatang','紫菜蛋花汤','zǐcài dànhuā tāng','Seaweed and egg soup','soup',
 'Light soup of dried seaweed with ribbons of egg and scallion.',
 ['seaweed','egg','scallion'],0,false,
 'egg:y shellfish:o sesame:o','Often contains tiny dried shrimp.',false,3);
d('donggua-paigu-tang','冬瓜排骨汤','dōngguā páigǔ tāng','Winter melon and pork rib soup','soup',
 'Clear soup of pork ribs simmered with winter melon.',
 ['pork ribs','winter melon','ginger'],0,false,
 'pork:y',null,false,2);
d('suanla-tang','酸辣汤','suānlàtāng','Hot and sour soup','soup',
 'Thick soup of tofu, wood ear and egg, made sour with vinegar and hot with white pepper.',
 ['tofu','wood ear mushroom','egg','vinegar','white pepper'],1,false,
 'pork:o egg:y soy:y gluten:o','Often contains shredded pork or ham.',false,1);
d('yangrou-tang','羊肉汤','yángròu tāng','Lamb soup','soup',
 'Milky-white lamb bone soup with sliced lamb, eaten with a chilli dip.',
 ['lamb','lamb bone broth','scallion'],0,false,
 'lamb:y',null,true,1);
d('qingcai-doufu-tang','青菜豆腐汤','qīngcài dòufu tāng','Greens and tofu soup','soup',
 'Light soup of leafy greens and soft tofu.',
 ['leafy greens','tofu'],0,false,
 'pork:o soy:y','The broth may be pork-bone stock.',false,2);
d('laoya-tang','酸萝卜老鸭汤','suān luóbo lǎoyā tāng','Old duck soup with pickled radish','soup',
 'Duck pieces simmered for hours with sour pickled radish.',
 ['duck','pickled radish','ginger'],0,false,
 '',null,true,1);

// ---------- breakfast ----------
d('xianrou-baozi','鲜肉包子','xiānròu bāozi','Steamed pork bun','breakfast',
 'Fluffy steamed wheat bun filled with seasoned minced pork.',
 ['wheat dough','minced pork','scallion','ginger'],0,false,
 'pork:y sesame:o soy:y gluten:y',null,false,3);
d('sucai-baozi','素菜包子','sùcài bāozi','Steamed vegetable bun','breakfast',
 'Steamed wheat bun filled with chopped greens, mushroom, tofu or glass noodles.',
 ['wheat dough','greens','shiitake mushroom','tofu'],0,false,
 'pork:o egg:o sesame:o soy:o gluten:y','Usually meat-free, but some fillings use pork fat or a little pork.',false,3);
d('mantou','馒头','mántou','Steamed bun','breakfast',
 'Plain steamed wheat bun with no filling.',
 ['wheat flour','yeast'],0,false,
 'gluten:y',null,false,3);
d('huajuan','花卷','huājuǎn','Steamed flower roll','breakfast',
 'Twisted steamed wheat roll brushed with oil, salt and scallion.',
 ['wheat flour','scallion','oil'],0,false,
 'gluten:y',null,false,2);
d('doujiang','豆浆','dòujiāng','Soy milk','breakfast',
 'Hot fresh soy milk, usually sweetened.',
 ['soybeans','sugar'],0,false,
 'soy:y',null,false,3);
d('youtiao','油条','yóutiáo','Fried dough stick','breakfast',
 'Long golden stick of deep-fried wheat dough, often dipped in soy milk.',
 ['wheat flour','oil','baking soda'],0,false,
 'egg:o gluten:y',null,false,3);
d('jidan-guanbing','鸡蛋灌饼','jīdàn guànbǐng','Egg-filled pancake','breakfast',
 'Pan-fried wheat pancake with egg poured inside, brushed with sauce and rolled with lettuce.',
 ['wheat flour','egg','lettuce','sweet bean sauce'],0,false,
 'pork:o egg:y soy:o gluten:y','The ham sausage add-on usually contains pork.',false,2);
d('chayedan','茶叶蛋','cháyèdàn','Tea egg','breakfast',
 'Hard-boiled egg simmered in tea, soy sauce and spices.',
 ['egg','tea','soy sauce','star anise'],0,false,
 'egg:y soy:y gluten:o',null,false,3);
d('douhua','豆花','dòuhuā','Savoury tofu pudding','breakfast',
 'Soft tofu pudding topped with chilli oil, soy sauce, pickled vegetables, scallion and crispy soybeans.',
 ['soft tofu','chilli oil','pickled mustard greens','fried soybeans','scallion'],2,true,
 'pork:o beef:o peanut:o sesame:o soy:y gluten:o','Some versions are topped with beef or pork intestine.',true,2);
d('baizhou','白粥','báizhōu','Plain rice porridge','breakfast',
 'Plain rice porridge, eaten with pickles or eggs.',
 ['rice','water'],0,false,
 '',null,false,3);
d('xiaomizhou','小米粥','xiǎomǐzhōu','Millet porridge','breakfast',
 'Thin porridge of yellow millet.',
 ['millet','water'],0,false,
 '',null,false,2);

// ---------- snacks ----------
d('bobo-ji','钵钵鸡','bōbōjī','Bobo chicken skewers','snack',
 'Cold skewers of chicken, offal and vegetables soaked in a chilli oil or green Sichuan pepper sauce.',
 ['chicken','chicken gizzard','lotus root','potato','chilli oil','sesame seeds'],2,true,
 'chicken:y pork:o beef:o peanut:o sesame:y soy:o gluten:o alcohol:o','Some skewers are pork or beef items; check each skewer.',true,2);
d('danhonggao','蛋烘糕','dànhōnggāo','Chengdu egg pancake','snack',
 'Small folded pancake of egg and wheat batter with sweet or savoury fillings.',
 ['wheat flour','egg','sugar','filling'],0,false,
 'pork:o egg:y dairy:o gluten:y','Popular fillings include pork floss and cream.',true,1);
d('juntun-guokui','军屯锅盔','jūntún guōkuī','Juntun meat flatbread','snack',
 'Crispy layered flatbread filled with spiced minced meat and Sichuan pepper.',
 ['wheat flour','minced pork or beef','sichuan pepper','scallion'],1,true,
 'pork:o beef:o sesame:o soy:o gluten:y','Filled with pork or beef; ask which.',true,2);
d('yeerba','叶儿粑','yè’erbā','Leaf-wrapped sticky rice cake','snack',
 'Steamed glutinous rice dumpling wrapped in a leaf, with a savoury pork or sweet filling.',
 ['glutinous rice','minced pork','preserved mustard greens','leaf wrapper'],0,false,
 'pork:y peanut:o treenut:o sesame:o soy:o','Savoury filling is pork; sweet filling usually contains lard.',true,1);
d('roujiamo','肉夹馍','ròujiāmó','Chinese meat burger','snack',
 'Flatbread stuffed with chopped braised meat.',
 ['flatbread','braised pork','green pepper'],0,false,
 'pork:o beef:o soy:y gluten:y alcohol:o','Usually braised pork; the halal window version uses beef.',false,2);

// ---------- hotpot-style ----------
d('maocai','冒菜','màocài','Mao cai','hotpot-style',
 'A bowl of meats, tofu and vegetables you choose, cooked in spicy numbing broth and eaten with rice.',
 ['chosen meats','tofu','vegetables','chilli','sichuan pepper'],3,true,
 'pork:o beef:o soy:y sesame:o gluten:o alcohol:o','Broth is usually pork-bone stock; the spice base often uses beef tallow.',true,3);
d('malatang','麻辣烫','málàtàng','Malatang','hotpot-style',
 'Skewers or loose items you pick, boiled in spicy broth and served in a bowl.',
 ['chosen meats','tofu','vegetables','noodles','chilli'],2,true,
 'pork:o beef:o soy:y sesame:o gluten:o','Broth is commonly pork-bone stock, even if you choose only vegetables.',true,3);
d('mala-xiangguo','麻辣香锅','málà xiāngguō','Spicy dry pot','hotpot-style',
 'Meats and vegetables you choose, stir-fried in a spicy numbing sauce base.',
 ['chosen meats','vegetables','dried chilli','sichuan pepper','peanuts'],3,true,
 'pork:o beef:o shellfish:o peanut:o sesame:o soy:y gluten:o alcohol:o','The sauce base often contains beef tallow.',true,2);
d('maoxuewang','毛血旺','máoxuèwàng','Duck blood in chilli broth','hotpot-style',
 'Duck blood, tripe, luncheon meat and bean sprouts in a fiery red broth topped with chillies.',
 ['duck blood','beef tripe','luncheon meat','bean sprouts','dried chilli','sichuan pepper'],3,true,
 'pork:y beef:y fish:o shellfish:o soy:y gluten:y alcohol:o','Contains luncheon meat (pork) and beef tripe.',true,2);

// ---------- desserts ----------
d('bingfen','冰粉','bīngfěn','Ice jelly','dessert',
 'Clear chilled plant jelly in brown sugar syrup, topped with raisins, hawthorn and nuts.',
 ['plant jelly','brown sugar syrup','raisins','hawthorn','peanuts'],0,false,
 'peanut:o sesame:o alcohol:o','Sometimes topped with fermented rice wine (醪糟).',true,2);
d('hongtang-ciba','红糖糍粑','hóngtáng cíbā','Brown sugar rice cakes','dessert',
 'Fried glutinous rice cakes drizzled with brown sugar syrup and dusted with soybean flour.',
 ['glutinous rice','brown sugar syrup','soybean flour'],0,false,
 'soy:y',null,true,2);
d('laozao-tangyuan','醪糟汤圆','láozāo tāngyuán','Rice balls in sweet rice wine','dessert',
 'Small glutinous rice balls in warm sweet fermented rice wine, often with egg.',
 ['glutinous rice balls','fermented rice wine','egg','goji berries'],0,false,
 'egg:o alcohol:y','The fermented rice wine contains some alcohol.',true,2);
d('heizhima-tangyuan','黑芝麻汤圆','hēizhīma tāngyuán','Black sesame rice balls','dessert',
 'Boiled glutinous rice balls with a sweet black sesame filling.',
 ['glutinous rice','black sesame','sugar'],0,false,
 'pork:o peanut:o sesame:y','The sesame filling is traditionally made with lard.',false,2);
d('lvdou-tang','绿豆汤','lǜdòu tāng','Mung bean soup','dessert',
 'Sweet soup of mung beans, served warm or cold.',
 ['mung beans','sugar'],0,false,
 '',null,false,2);
d('yiner-tang','银耳汤','yín’ěr tāng','Snow fungus soup','dessert',
 'Sweet soup of snow fungus with red dates, goji berries and rock sugar.',
 ['snow fungus','red dates','goji berries','rock sugar'],0,false,
 '',null,false,2);

// ---------- validation ----------
const CATS = ['stir-fry','noodles','rice','soup','dumplings','snack','breakfast','vegetable','cold-dish','dessert','hotpot-style'];
const words = s => s.trim().split(/\s+/).length;
const ids = new Set(); const errs = [];
for (const o of D) {
  if (ids.has(o.id)) errs.push('dup id ' + o.id); ids.add(o.id);
  if (!/^[a-z]+(-[a-z]+)*$/.test(o.id)) errs.push('bad id ' + o.id);
  if (!CATS.includes(o.category)) errs.push('bad cat ' + o.id);
  if (words(o.desc) > 22) errs.push('desc ' + words(o.desc) + ' ' + o.id);
  if (o.note && words(o.note) > 16) errs.push('note ' + words(o.note) + ' ' + o.id);
  if (![0,1,2,3].includes(o.spice) || ![1,2,3].includes(o.common)) errs.push('enum ' + o.id);
  if (o.main.some(m => m !== m.toLowerCase())) errs.push('main case ' + o.id);
}
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
fs.writeFileSync(process.argv[2], JSON.stringify(D, null, 2) + '\n', 'utf8');
const per = {}; D.forEach(o => per[o.category] = (per[o.category] || 0) + 1);
console.log('count', D.length, per);
