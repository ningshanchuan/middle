(() => {
  'use strict';
  const words = (en, zh) => ({ en, zh });
  const publicDomain = words('Public domain', '公有领域');
  const photo = (file, author, license) => ({
    url: 'https://commons.wikimedia.org/wiki/File:' + file,
    credit: typeof license === 'string'
      ? words(author + ' · ' + license, author + ' · ' + license)
      : words(author + ' · ' + license.en, author + ' · ' + license.zh)
  });

  const specimens = {
    moss: {
      name: words('Moss capsule', '苔藓的孢蒴'),
      group: words('Moss', '苔藓植物'),
      alt: words('Small brown capsules on stalks rise above a green moss mat.', '细柄上的褐色孢蒴高出绿色的苔藓。'),
      photo: photo('Moss_plants_with_sporangia.(capsules).jpg', 'Krishna satya 333', 'CC0'),
      focus: [.47, .56],
      labels: [words('Spore capsule', '孢蒴'), words('Rhizoids', '假根')],
      text: words(
        'Brown capsules on stalks hold spores. Mosses lack xylem, phloem and true roots. Rootlike strands called rhizoids anchor the moss.',
        '细柄顶端的褐色孢蒴里有孢子。苔藓没有木质部、韧皮部和真正的根。细细的假根能把苔藓固定在地面上。'),
      evidence: words('Capsules on stalks · no vascular tissue', '孢蒴长在细柄上 · 无输导组织'),
      conclusion: words('Capsules hold spores. Without vascular tissue, this specimen takes the moss branch.', '孢蒴里有孢子。它没有输导组织，因此沿着苔藓植物的分支走。')
    },
    fern: {
      name: words('Fern underside', '蕨叶背面'),
      group: words('Fern', '蕨类植物'),
      alt: words('Rows of round, rust-colored dots beneath a fern leaf.', '蕨叶背面排列着一行行铁锈色的圆点。'),
      photo: photo('Large_Sori_(fern).JPG', 'JP Smith', publicDomain),
      focus: [.41, .48],
      labels: [words('Sori', '孢子囊群'), words('Xylem in a stem bundle', '茎内维管束的木质部'), words('Phloem around the xylem', '木质部周围的韧皮部')],
      text: words(
        'Each dot is a sorus, a cluster of spore cases. A cut through the stem reveals bundles of tissue that carry water and sugars. Ferns have true roots, stems and leaves.',
        '每个褐色圆点里有许多孢子囊，合称孢子囊群。切开茎，能看到一束束输送水分和糖的组织。蕨类有真正的根、茎和叶。'),
      evidence: words('Sori under a leaf · vascular tissue', '叶背有孢子囊群 · 有输导组织'),
      conclusion: words('This plant releases spores and has vascular tissue. Both clues lead to the fern branch.', '它能释放孢子，而且有输导组织。这两条线索指向蕨类植物。')
    },
    pine: {
      name: words('Pine cone', '松的球果'),
      group: words('Gymnosperm', '裸子植物'),
      alt: words('An open piñon pine cone with brown seeds among its woody scales.', '一枚张开的松球果，木质鳞片间露出褐色种子。'),
      photo: photo('Pinus_edulis_cone_NPS.jpg', 'S. King, US NPS', publicDomain),
      focus: [.53, .48],
      labels: [words('Exposed seeds', '裸露的种子'), words('Cone scale', '球果鳞片')],
      text: words(
        'This cone comes from Bandelier National Monument in New Mexico. Slide to see a scale by itself. Its seeds sit on the surface, without a fruit around them. This pine is a gymnosperm.',
        '照片中的球果来自美国新墨西哥州班德利尔国家纪念地。拉动滑杆，单独看看一片鳞片。种子长在鳞片表面，外面没有果实包被。这种松属于裸子植物。'),
      evidence: words('Seeds on a cone scale', '种子长在球果鳞片上'),
      conclusion: words('The pine makes seeds. Its seeds develop on cone scales without a fruit around them.', '松能产生种子。种子在球果鳞片上发育，外面没有果实包着。')
    },
    apple: {
      name: words('Cut apple', '苹果剖面'),
      group: words('Flowering plant (angiosperm)', '被子植物'),
      alt: words('A Red Delicious apple cut open through the core.', '沿果核切开的红蛇果。'),
      photo: photo('Apple_red_delicius_cross-cut.jpg', 'Glenn', 'CC BY-SA 3.0'),
      focus: [.50, .48],
      labels: [words('Seed inside the core', '果核里的种子'), words('Flesh surrounding the core', '果核外的果肉')],
      text: words(
        'The seeds sit in chambers in the core. A fruit forms from a flower and encloses the developing seeds. The apple tree is an angiosperm, or flowering plant.',
        '种子藏在果核的小室里。果实由花的一部分发育而来，包着正在发育的种子。苹果树属于被子植物，也叫开花植物。'),
      evidence: words('Seeds enclosed by fruit', '种子包在果实里'),
      conclusion: words('The apple has seeds inside a fruit. This evidence leads to the flowering plant branch.', '苹果的种子包在果实里。这条线索指向被子植物。')
    },
    algae: {
      name: words('Spirogyra', '水绵'),
      group: words('Green alga · comparison', '绿藻 · 对照'),
      alt: words('Green Spirogyra filaments crossing under a microscope.', '显微镜下，绿色的水绵丝相互交叉。'),
      photo: photo('Spirogyra_under_the_microscope.jpg', 'Nbnidhi', 'CC BY 4.0'),
      focus: [.50, .48],
      labels: [words('Filament of joined cells', '细胞相连形成的丝'), words('Spiral chloroplast', '螺旋形叶绿体')],
      text: words(
        'This freshwater green alga grows in threads of joined cells. The green spirals are chloroplasts, where cells use light to make sugars. Spirogyra has no true roots, stems, leaves or vascular tissue.',
        '水绵是淡水绿藻，许多细胞连成一条丝。绿色的螺旋是叶绿体，细胞在这里利用光制造糖。水绵没有真正的根、茎和叶，也没有输导组织。'),
      evidence: words('Threads of cells · spiral chloroplasts', '细胞连成丝 · 有螺旋形叶绿体'),
      conclusion: words('Spirogyra is a green alga. Keep its cell threads beside the land plant key for comparison.', '水绵是绿藻。把水绵的细胞丝放在陆生植物检索表旁作对照。')
    }
  };

  const views = [
    {
      id: 'whole', photo: photo('Male_Fern_Dryopteris_filix-mas.jpg', 'Daniel Cady Eaton', publicDomain),
      title: words('Whole fern', '整株蕨'),
      alt: words('Botanical drawing of a fern with fronds, a thick stem at the base and fine roots.', '蕨类植物绘图，画有叶片、基部粗壮的茎和细根。'),
      caption: words('Follow the fern’s leaves, or fronds, down to the rhizome. This stem has roots growing from it.', '沿蕨叶往下看，找到根状茎。细根就从这段茎上长出来。')
    },
    {
      id: 'rhizome', photo: photo('Polarized_light_micrograph_of_a_fern_rhizome.jpg', 'Micromural123', 'CC BY-SA 4.0'),
      title: words('Rhizome slice', '根状茎切片'),
      alt: words('A fern stem cross-section with bright cell walls against a dark background.', '蕨类茎的横切面，明亮的细胞壁衬在深色背景上。'),
      caption: words('This fern rhizome is sliced across. Under polarized light, the thick walls of water-carrying xylem cells stand out.', '这是蕨类根状茎的横切面。偏振光下，木质部中负责输水的细胞显出厚厚的细胞壁。')
    },
    {
      id: 'sporangia', photo: photo('Fern_sporangia.jpg', 'Korporal', 'CC BY-SA 3.0'),
      title: words('Spore cases', '孢子囊'),
      alt: words('Electron micrograph of fern spore cases, some closed and others open with their bands curled back.', '电子显微照片中，有的蕨类孢子囊闭合，有的已张开，环带向后卷曲。'),
      caption: words('Find a curled band of cells on a spore case. The scale bar is 100 micrometers, one tenth of a millimeter.', '找一找孢子囊上卷曲的环带。标尺长 100 微米，也就是十分之一毫米。')
    },
    {
      id: 'cone', photo: photo('Pinus_x_schwerinii_open_cone_2004-12.jpg', 'Agnieszka Kwiecień (Nova)', 'CC BY-SA 3.0'),
      title: words('Winged seeds', '带翅种子'),
      alt: words('Open pine cone beside two loose seeds with thin wings.', '张开的松球果旁，有两粒带薄翅的种子。'),
      caption: words('This pine cone is from Wrocław, Poland. Find two seeds with thin wings. Wings help these seeds travel in the wind.', '这枚松球果来自波兰弗罗茨瓦夫。找一找旁边两粒带薄翅的种子。种翅能帮助它们随风传播。')
    }
  ];

  const field = {
    maidenhair: {
      title: words('Maidenhair fern', '铁线蕨'),
      target: 'fern',
      clue: words('Look along the fan-shaped leaflets. Their folded edges cover clusters of spore cases. Veins carry water through the leaf.', '看看扇形小叶的边缘。向下折的叶缘盖着孢子囊群，叶脉把水输送到叶片各处。')
    },
    tomato: {
      title: words('Tomato plant', '番茄'),
      target: 'apple',
      clue: words('The cut fruit reveals pale seeds inside. A tomato follows the same branch as an apple.', '切开的番茄里有浅色种子。番茄和苹果走的是同一条分支。')
    }
  };

  window.PlantNotes = { words, specimens, views, field };
})();
