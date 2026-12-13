window.SupplyChain = (() => {
  const pair = (en, zh) => ({en, zh});
  const parts = [
    {
      title: pair('Screen', '屏幕'),
      route: pair('Asan, South Korea + Kentucky, U.S. → Zhengzhou, China', '韩国牙山、美国肯塔基州 → 中国郑州'),
      detail: pair('Each tiny dot of an OLED panel makes its own light. Asan makes OLED panels. Kentucky makes protective cover glass.', 'OLED 面板上的每个像素能自己发光。韩国牙山有工厂生产这种面板。美国肯塔基州有工厂生产屏幕盖板玻璃。'),
      routes: [[[127, 36.8]], [[-84.85, 37.76]]], spread: [-120, -75], color: '#8ceee4'
    },
    {
      title: pair('Chip', '芯片'),
      route: pair('Hsinchu, Taiwan → Zhengzhou, China', '中国台湾新竹 → 郑州'),
      detail: pair('Tiny circuits on silicon process information. Factories in Hsinchu make circuits on thin discs of silicon called wafers.', '硅片上的微小电路负责处理信息。新竹的工厂把电路做在薄圆片上，这种薄片叫硅晶圆。'),
      routes: [[[121, 24.8]]], spread: [-115, 72], color: '#a6e5a0'
    },
    {
      title: pair('Battery', '电池'),
      route: pair('Australia → Zhuhai, China → Zhengzhou', '澳大利亚 → 中国珠海 → 郑州'),
      detail: pair('Australia mines lithium ore. Battery makers in places such as Zhuhai use refined lithium materials to make rechargeable cells.', '澳大利亚出产含锂矿石。珠海等地的电池厂用提炼过的锂材料制造可充电的电芯。'),
      routes: [[[119.5, -21], [113.6, 22.3]]], spread: [9, -12], color: '#ffd092'
    },
    {
      title: pair('Camera', '摄像头'),
      route: pair('Nagasaki, Japan → Zhengzhou, China', '日本长崎 → 中国郑州'),
      detail: pair('A lens focuses light onto a silicon image sensor. Sony makes sensors for smartphone cameras in Nagasaki, Japan.', '镜头把光聚在硅制图像传感器上。索尼在日本长崎生产手机摄像头用的传感器。'),
      routes: [[[129.9, 32.9]]], spread: [58, -104], color: '#e3c8fb'
    },
    {
      title: pair('Case', '外壳'),
      route: pair('Hunan, China → Zhengzhou, China', '中国湖南 → 郑州'),
      detail: pair('A frame holds the parts in place. In Hunan, companies such as Lens Technology can shape alloys into phone frames.', '边框把零件固定在一起。在湖南，蓝思科技等企业能把铝合金等材料加工成手机边框。'),
      routes: [[[113.6, 28.2]]], spread: [111, 51], color: '#c6dfeb'
    }
  ];

  const stops = [
    {
      name: pair('Cotton', '棉花'),
      place: pair('United States · Cotton', '美国 · 棉花'),
      story: pair('Farmers grow and harvest cotton. Machines separate the seeds from the fibers and press the fibers into bales.', '农民种植、收获棉花。机器把棉籽和纤维分开，再把纤维压成棉包。'),
      next: pair('Spin the cotton', '把棉花纺成纱')
    },
    {
      name: pair('Yarn', '纱线'),
      place: pair('Indonesia · Yarn', '印度尼西亚 · 纱线'),
      story: pair('A spinning mill draws the cotton fibers out and twists them together. The yarn goes to Bangladesh.', '纺纱厂把棉纤维拉细，再捻成纱线。纱线接着运往孟加拉国。'),
      next: pair('Knit, cut and sew', '织布、裁剪、缝制')
    },
    {
      name: pair('Shirt', '成衣'),
      place: pair('Bangladesh · Shirt', '孟加拉国 · 成衣'),
      story: pair('Workers knit the yarn into fabric. They cut the fabric and sew the pieces into a T-shirt.', '工人把纱线织成针织布，再按样式裁剪，把布片缝成T恤。'),
      next: pair('Box and ship the shirt', '把T恤装箱运走')
    },
    {
      name: pair('Delivery', '交付'),
      place: pair('United States · Delivery', '美国 · 交付'),
      story: pair('The packed shirts cross the ocean. In the United States, workers send them on to customers.', '装好箱的T恤坐船越洋。抵达美国后，工作人员再把它们寄给顾客。'),
      next: pair('Stamp the journey', '盖上旅行印章')
    }
  ];

  const metrics = [
    {
      name: pair('By weight', '按货物重量'), share: 80,
      detail: pair('About 80 out of every 100 tonnes of traded goods travel by sea. Oil carried in tankers counts toward that weight.', '每 100 吨跨境贸易货物中，约有 80 吨走海运。油轮装运的石油也计入这个重量。')
    },
    {
      name: pair('By export value', '按出口金额'), share: 46.3,
      detail: pair('About $46.30 of every $100 in world exports was linked to global value chains in 2024. A shirt’s fabric can cross one border and the sewn shirt another.', '2024 年，全球每 100 美元出口额中，约有 46.30 美元与全球价值链有关。布料可能先过一次国境，缝成衣服后又运往别国。')
    }
  ];

  const quiz = [
    {
      q: pair('Which list traces a supply chain in order?', '哪一组按顺序列出了供应链的环节？'),
      options: [pair('Cotton → yarn → shirt → customer', '棉花 → 纱线 → T恤 → 顾客'), pair('Customer → yarn → cotton → shirt', '顾客 → 纱线 → 棉花 → T恤'), pair('Yarn → shirt → cotton → customer', '纱线 → T恤 → 棉花 → 顾客')],
      answer: 0,
      explain: pair('A supply chain links materials, processing, transport and delivery. Cotton is the raw material in this example.', '供应链把原料、加工、运输和交付连起来。这里的原料是棉花。')
    },
    {
      q: pair('One factory focuses on chips. Another makes screens. What does this show?', '一家工厂专做芯片，另一家专做屏幕。这说明了什么？'),
      options: [pair('Inventory', '库存'), pair('Specialization', '专业化分工'), pair('A chokepoint', '咽喉要道')],
      answer: 1,
      explain: pair('Specialization means focusing on particular tasks. Factories can develop skills and buy tools for those tasks.', '专业化分工就是专注某些工序。工厂可以围绕这些工序积累技术、购置设备。')
    },
    {
      q: pair('A ship carries grain loose in its hold. Which category can include this shipment?', '一艘船把散装粮食装在货舱里。这批货属于哪一类？'),
      options: [pair('Air freight', '航空货运'), pair('Container traffic', '集装箱运输'), pair('Seaborne trade', '海运贸易')],
      answer: 2,
      explain: pair('Seaborne trade includes bulk cargo such as loose grain, as well as oil and goods packed in containers.', '海运贸易包括散装粮食等散货，也包括石油和装在集装箱里的货物。')
    },
    {
      q: pair('Why do standard container sizes help when a box changes vehicles?', '集装箱换用交通工具时，统一尺寸有什么好处？'),
      options: [pair('Cranes and vehicles can handle the same sealed box.', '吊车和车辆可以接运同一个封好的箱子。'), pair('Ships can skip ports.', '货船可以不用进港。'), pair('Boxes always carry the same goods.', '每个箱子总是装同一种货物。')],
      answer: 0,
      explain: pair('Compatible equipment moves the whole container between trains, trucks and ships. This saves unpacking and repacking at each transfer.', '配套设备可以把整个集装箱在火车、卡车和船之间换运，省去反复开箱、装箱。')
    },
    {
      q: pair('Why did one grounded ship delay so many others in 2021?', '2021 年，一艘船搁浅，为什么耽误了这么多船？'),
      options: [pair('Every ship was delivering the same product.', '所有船都在运同一种商品。'), pair('The ship blocked a narrow route that many vessels used.', '它堵住了一条许多船都要走的狭窄水道。'), pair('The Cape of Good Hope was closed.', '好望角封航了。')],
      answer: 1,
      explain: pair('The Suez Canal is a chokepoint. A blockage there can interrupt trips between distant regions.', '苏伊士运河是咽喉要道。这里一堵，相距很远的地区之间的运输也会受影响。')
    },
    {
      q: pair('The delivery is six days late. The shop has four days of stock. How long is the shelf empty?', '到货晚了 6 天，商店的备货够卖 4 天。货架会空几天？'),
      options: [pair('10 days', '10 天'), pair('4 days', '4 天'), pair('2 days', '2 天')],
      answer: 2,
      explain: pair('Stock covers the first four days of the delay. The remaining two days are a stockout in this model.', '备货撑过了前 4 天。按这个模型，还会断货 2 天。')
    },
    {
      q: pair('Which change would help a phone factory keep working during a screen supplier’s shutdown?', '一家屏幕供应商停工时，哪种办法能帮手机厂继续生产？'),
      options: [pair('Arrange for a second supplier that makes compatible screens.', '事先找好一家能生产兼容屏幕的备用供应商。'), pair('Send more orders to the closed factory.', '给停工的工厂追加订单。'), pair('Order extra phone cases.', '多订一些手机外壳。')],
      answer: 0,
      explain: pair('A backup supplier can keep sending the screens the factory needs. Setting up and checking a second supplier takes time and money.', '备用供应商可以继续提供手机厂需要的屏幕。寻找和检验合格的备用供应商也要花时间和钱。')
    },
    {
      q: pair('Why might cotton growing and yarn spinning happen in different places?', '种棉花和纺纱为什么可能在不同地方进行？'),
      options: [pair('Spinning machines only work where cotton grows.', '纺纱机只能在棉区工作。'), pair('Cotton can cross borders only after it becomes cloth.', '棉花必须织成布才能跨国运输。'), pair('One place has suitable growing conditions. Another has spinning mills.', '一处适合种棉花，另一处有纺纱厂。')],
      answer: 2,
      explain: pair('Climate and soil shape farming. Machines and skills shape processing. Trade links the places that do those different jobs.', '气候和土壤影响种植，设备和技术影响加工。贸易把承担不同工序的地方连起来。')
    }
  ];
  return {pair, parts, stops, metrics, quiz};
})();
