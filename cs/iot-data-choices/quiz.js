(() => {
  const t = (en, zh) => ({ en, zh });
  window.iotDataQuiz = [
    {
      q: t('The chart shows one average temperature per day. Which saved fields meet that goal?', '图表每天显示一个平均温度。保存哪些字段就能满足这个要求？'),
      options: [
        t('Date and average temperature', '日期和平均温度'),
        t('Date, average temperature and badge code', '日期、平均温度和门禁卡代号'),
        t('Timestamp of every reading and a doorway photo', '每次测量的准确时间和入口照片'),
        t('Average temperature alone', '只保留平均温度')
      ],
      answer: 0,
      explain: t('The date puts each average in order. Once the average is calculated, this chart can use the date and average alone.', '日期用来排列每天的平均值。算出日均值后，这张图只需要日期和平均温度。')
    },
    {
      q: t('A log uses badge codes instead of names. Why can it still reveal personal information?', '日志用门禁卡代号代替姓名，为什么仍有可能泄露个人信息？'),
      options: [
        t('A code can never be linked to a person.', '代号永远无法对应到具体的人。'),
        t('Codes encrypt the other fields.', '代号会给其他字段加密。'),
        t('Someone may match a code to a person using another record.', '有人可能利用另一份记录，把代号和具体的人对应起来。'),
        t('Only photos can identify people.', '只有照片才能识别出具体的人。')
      ],
      answer: 2,
      explain: t('Removing names can help, but a code and other details can still identify somebody when combined with information elsewhere.', '去掉姓名有帮助，但把代号和其他细节与别处的信息对照，仍有可能认出一个人。')
    },
    {
      q: t('Only authorized facilities staff need remote access. Which sharing rule fits?', '只有获准的设施维护人员需要远程查看。哪条共享规则合适？'),
      options: [
        t('Anyone who gets the link can open it.', '拿到链接的人都能打开。'),
        t('Staff sign in and the dashboard checks their permission.', '维护人员登录后，图表系统检查他们的权限。'),
        t('Every account can open it after signing in.', '任何账号登录后都能打开。'),
        t('Access is possible at the greenhouse only.', '只能在温室现场查看。')
      ],
      answer: 1,
      explain: t('Sign-in verifies identity. A separate permission check allows only the accounts that need remote access.', '登录用于核实身份。权限检查只允许确有需要且已经获准的账号远程查看。')
    },
    {
      q: t('A week-long limit changes to one day. What happens to a two-day-old record in the model?', '模型里的保留期从一周改为一天。保存了两天的记录会怎样？'),
      options: [
        t('It stays on every device for six more days.', '它会在所有设备上再保存六天。'),
        t('It becomes public so it can still be found.', '它会变成公开记录，以便今后找到。'),
        t('It can still be seen at the greenhouse, but nowhere else.', '只有在温室现场仍能看到。'),
        t('It has expired both on the device and in cloud storage.', '它在设备和云端都已过期。')
      ],
      answer: 3,
      explain: t('The model applies the new time limit to both stored copies. A copy someone downloaded earlier is outside that rule.', '模型对设备和云端的副本都应用新的保留期。别人之前下载的副本不受这条规则控制。')
    },
    {
      q: t('The stored history stays on the device, but the fan rule runs in the cloud. What still goes to the cloud while it is reachable?', '历史记录只保存在设备上，但风扇规则在云端运行。云服务可用时，系统仍会发送什么？'),
      options: [
        t('The current temperature, so the cloud can apply the fan rule', '当前温度，云端要用它来执行风扇控制规则'),
        t('Every reading in the stored history', '历史记录里的每一条读数'),
        t('The door-entry badge codes', '门禁卡代号'),
        t('Only last week’s average', '只有上周的平均温度')
      ],
      answer: 0,
      explain: t('History sharing and live control are separate choices. The cloud needs a fresh reading to decide whether to start the fan.', '历史记录共享和实时控制是两种设置。云端需要收到新读数，才能判断是否该开启风扇。')
    },
    {
      q: t('Two loggers can do the same job. Which detail is useful when comparing security update support?', '两款记录器都能完成同一项任务。比较安全更新支持时，哪项信息有用？'),
      options: [
        t('Which one has a brighter logo', '哪一款的标志更醒目'),
        t('Which one stores more old measurements', '哪一款能保存更多旧读数'),
        t('How long each maker promises to supply security updates', '各厂商承诺提供安全更新的期限'),
        t('Which one has the longer power cable', '哪一款的电源线更长')
      ],
      answer: 2,
      explain: t('Security updates can fix known weaknesses. An enabled update setting helps only while updates are available for that model.', '安全更新能修补已发现的弱点。设备型号仍有更新可用时，开启更新才有帮助。')
    },
    {
      q: t('Which result is evidence of interoperability between a logger and a second chart app?', '哪项结果能证明记录器与另一款图表程序可以互操作？'),
      options: [
        t('The machines are the same color.', '两台设备颜色相同。'),
        t('The app imports a CSV export and correctly reads the dates, columns and units.', '图表程序能导入 CSV 文件，并正确识别日期、列含义和单位。'),
        t('Both devices connect to the same power strip.', '两台设备插在同一个插线板上。'),
        t('The logger shows a chart only in the maker’s app.', '记录器的图表只能在厂商的应用中查看。')
      ],
      answer: 1,
      explain: t('Interoperability means systems can exchange and use data. Matching the file format and the meanings of the fields lets the second app use the readings correctly.', '互操作性指不同系统能交换并使用数据。文件格式和字段含义一致，第二款程序才能正确使用读数。')
    },
    {
      q: t('A sensor reads 28°C, but a report shows 82°C after a mistaken edit. Which security goal failed?', '传感器测得 28°C，但报表被误改成 82°C。哪项数据安全目标受到了影响？'),
      options: [
        t('Confidentiality', '保密性'),
        t('Availability', '可用性'),
        t('Retention', '保留期'),
        t('Integrity', '完整性')
      ],
      answer: 3,
      explain: t('Data integrity means keeping records accurate and protecting them from unwanted changes. The report is still available, but its value is wrong.', '数据完整性要求记录准确，并防止不当更改。报表仍能打开，但数值已经错了。')
    }
  ];
})();
