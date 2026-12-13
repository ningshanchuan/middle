(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const pair = (en, zh) => ({en, zh});
  const say = (en, zh) => Lab.lang === 'zh' ? zh : en;
  const words = [];
  const phrase = (en, zh) => {
    const item = pair(en,zh);
    words.push(item);
    return item;
  };
  const put = (id, item) => {
    if ($(id).dataset.last !== Lab.L(item)) {
      $(id).dataset.last = $(id).textContent = Lab.L(item);
    }
  };
  const pressed = (button, on) => button.setAttribute('aria-pressed', String(on));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Natural Earth 1:10m vectors, projected to the same Web Mercator grid as relief.jpg.
  const {river, lakes} = {"river":["M145,473 153,473 168,468 194,464 199,465 205,468 210,469 222,468 229,470 238,473 241,476 244,477 253,475 258,475 259,476 263,477 265,478 267,478 273,476 310,483 319,483 326,480 330,481 331,485 332,489 334,492 341,496 353,506 360,510 367,510 370,509 370,508 375,500 376,498 382,496 385,493 388,490 391,487 394,486 399,485 403,485 407,486 423,487 457,493 466,493 471,493 474,495 479,501 481,504 481,509 482,511 488,517 496,520 512,522 517,521 525,519 545,518 548,516 550,512 551,508 552,504 556,502 559,500 567,492 570,490 577,488 610,489 612,489 616,491 617,492 622,491 629,489 633,489 637,489 645,491 667,493 673,492 682,488 690,484 694,480 694,476 693,472 694,470 699,469 701,468 703,464 705,458 709,453 710,451 711,442 713,440 719,436 723,436 728,431 739,418 741,416 743,415 750,414 756,411 759,410 766,410 771,411 776,411 780,407 782,403 783,400 784,398 787,398 790,396 791,393 792,392 794,395 797,390 800,389 807,389 810,388 815,386 819,384 820,382 823,375 830,371 838,370 844,374 847,376 889,385 895,388 900,393 904,392 906,396 907,402 908,405 910,406 911,410 913,411 917,412 919,412 920,413 921,415 921,420 923,422 925,423 929,422 931,423 939,431 941,433 943,432 945,431 946,430 949,430 950,431 952,436 953,437 955,437 959,436 961,436 963,436 966,439 967,439 968,438 968,436 968,434 970,433 972,433 973,434 974,435 974,438 975,438 985,448 991,456 995,460 1000,463 1011,467 1015,471 1014,478 1015,479 1017,483 1016,484 1015,486 1014,487 1015,489 1017,490 1019,490 1023,488 1025,489 1026,491 1028,492 1032,493 1034,495 1035,500 1036,504 1037,508 1039,511 1054,526 1055,528 1061,528 1065,536 1068,546 1070,550 1072,551 1073,552 1073,553 1074,558 1074,559 1076,558 1077,559 1080,563 1083,565 1087,567 1091,568 1090,574 1094,576 1099,577 1101,580 1104,581 1111,582 1114,584 1110,588 1116,591 1119,592 1122,590 1123,590 1124,590 1125,590 1126,589 1127,587 1128,587 1130,586 1132,586 1131,588 1131,589 1132,589 1134,590 1134,592 1134,594 1128,595 1130,598 1134,597 1134,599 1135,601 1136,601 1138,599 1139,598 1146,597 1148,597 1149,598 1150,598 1152,597 1156,592 1158,591 1160,592 1164,595 1165,595 1166,597 1165,605 1166,609 1171,607 1175,610 1183,618 1181,619 1178,621 1178,622 1187,623 1197,625 1205,630 1206,639 1208,638 1211,637 1216,637 1220,639 1221,642 1221,645 1219,646 1218,648 1219,651 1221,655 1221,657 1221,659 1224,662 1224,663 1223,664 1221,664 1221,666 1222,667 1224,668 1225,670 1226,672 1226,670 1226,669 1228,669 1229,669 1228,672 1232,671 1233,673 1233,677 1233,681 1235,679 1236,674 1238,673 1237,676 1238,678 1243,690 1244,688 1245,687 1247,685 1248,687 1249,688 1250,687 1251,686 1253,686 1259,687 1263,685 1265,683 1268,682 1271,684 1270,685 1271,687 1272,685 1273,684 1276,684 1275,685 1274,690 1278,688 1278,693 1277,699 1277,702 1278,705 1278,709 1279,711 1283,718 1290,724 1293,726 1296,727 1299,729 1306,743 1307,746 1308,748 1310,749 1314,751 1316,753 1318,757 1319,765 1320,770 1323,773 1327,775 1331,776 1335,776 1337,777 1340,780 1342,784 1343,788 1344,806 1346,810 1352,818 1352,819 1352,821 1353,823 1355,823 1356,824 1359,828 1376,838 1377,839 1379,840 1383,839 1384,840 1385,841 1387,846 1387,847 1395,853 1423,863 1427,864 1430,862 1436,867 1459,874 1469,883 1470,885 1471,887 1473,887 1477,887 1479,888 1480,889 1481,890 1483,892 1490,895 1494,897 1495,901 1495,910 1495,915 1496,920 1506,933 1513,946 1525,956 1526,960 1528,965 1536,973 1539,977 1539,982 1539,988 1537,993 1536,997 1533,999 1533,1000 1536,1008 1535,1011 1534,1014 1537,1016 1542,1024 1548,1027 1555,1040","M1122,290 1134,294 1138,294 1180,295 1190,297 1211,308 1221,308 1228,307 1240,305 1243,307 1250,315 1254,317 1265,319 1270,321 1272,324 1273,330 1277,333 1282,334 1287,334 1290,333 1292,333 1294,332 1297,331 1302,333 1317,339 1321,346 1326,353 1327,355 1329,359 1332,359 1339,358 1348,359 1352,358 1354,357 1363,347 1366,346 1374,346 1379,346 1387,344 1401,336 1404,329 1406,319 1408,306 1410,301 1413,299 1419,294 1429,294 1448,297 1455,301 1460,308 1464,316 1470,323 1476,329 1479,333 1480,336 1480,339 1480,341 1481,342 1483,343 1486,343 1491,346 1504,350 1506,351 1508,354 1512,355 1520,357 1525,360 1528,364 1528,369 1528,375 1528,381 1530,393 1529,396 1528,400 1526,403 1522,405 1518,406 1516,408 1516,413 1519,415 1528,419 1530,421 1532,424 1539,429 1541,431 1541,432 1541,435 1541,436 1542,436 1543,438 1544,439 1546,446 1547,448 1550,451 1571,461 1573,461 1586,461 1588,458 1588,452 1588,444 1588,439 1590,439 1599,440 1602,439 1609,434 1614,434 1625,440 1630,439 1633,441 1635,443 1636,445 1639,443 1641,444 1646,449 1647,449 1648,449 1649,449 1649,450 1649,452 1650,454 1651,460 1647,469 1645,473 1645,480 1645,484 1646,486 1649,490 1650,493 1651,494 1651,497 1651,501 1651,502 1652,504 1652,506 1652,507 1650,510 1650,512 1649,515 1648,521 1647,524 1647,529 1648,532 1649,535 1651,540 1651,542 1650,546 1653,547 1656,551 1658,555 1659,559 1660,560 1670,567 1684,587 1690,592 1694,595 1697,596 1704,595 1706,595 1707,594 1708,592 1708,590 1709,589 1709,588 1710,587 1708,585 1708,583 1707,581 1707,580 1710,577 1715,577 1726,579 1730,581 1734,583 1735,585 1736,587 1737,589 1742,591 1745,590 1756,591 1758,590 1764,584 1765,583 1765,582 1766,582 1771,582 1779,583 1783,585 1787,588 1791,589 1793,590 1795,592 1798,594 1800,595 1801,597 1803,600 1803,601 1805,602 1807,603 1808,603","M743,724 745,724 749,721 753,720 758,718 760,718 769,719 784,725 792,725 810,722 811,721 813,719 814,716 815,714 816,713 819,712 821,711 824,711 834,712 836,713 838,714 840,716 843,717 857,719 860,719 868,716 872,717 885,721 888,723 888,726 891,728 895,731 901,737 903,739 904,736 906,737 909,739 912,740 915,741 919,742 923,744 925,746 926,749 926,750 925,752 925,754 925,757 927,761 927,763 927,765 927,766 927,767 927,769 929,771 931,772 933,771 935,770 947,777 950,780 953,778 956,778 963,782 974,784 983,790 990,791 1006,789 1012,791 1017,795 1022,800 1025,806 1028,817 1029,820 1030,820 1041,825 1044,824 1052,831 1057,831 1059,834 1069,845 1080,854 1085,856 1090,858 1093,857 1096,854 1100,853 1122,850 1125,851 1126,852 1128,855 1129,857 1130,858 1134,859 1136,861 1137,862 1139,865 1140,867 1142,867 1147,867 1149,869 1154,877 1158,880 1159,880 1160,879 1161,878 1164,880 1168,884 1170,887 1169,889 1168,891 1170,896 1173,905 1175,910 1176,912 1177,914 1181,917 1182,919 1183,923 1186,931 1187,934 1189,938 1192,940 1196,941 1200,942 1202,942 1204,944 1206,945 1207,945 1209,947 1210,948 1211,947 1212,947 1213,946 1214,946 1216,947 1217,948 1219,949 1221,949 1222,949 1226,948 1227,948 1230,950 1232,960 1234,964 1237,964 1242,963 1244,964 1246,966 1247,968 1246,970 1246,973 1247,979 1251,981 1256,982 1259,983 1264,981"],"lakes":"M1432,347 1438,356 1438,358 1435,358 1429,357 1430,361 1428,362 1421,358 1416,357 1414,355 1413,352 1412,359 1408,361 1404,359 1401,354 1398,359 1398,360 1398,361 1401,363 1401,364 1400,366 1397,367 1394,367 1384,366 1380,364 1377,360 1374,347 1374,343 1375,339 1382,331 1386,328 1390,327 1397,326 1394,326 1392,326 1390,325 1388,322 1389,319 1390,317 1392,316 1390,313 1393,309 1398,306 1400,303 1407,300 1410,299 1414,299 1414,301 1413,303 1415,307 1421,314 1421,316 1421,319 1419,321 1418,323 1418,325 1418,327 1419,329 1419,335 1420,338 1421,340 1430,344 1431,345 1432,347ZM1354,320 1359,320 1363,322 1363,326 1360,328 1357,326 1355,333 1346,339 1344,344 1343,347 1341,349 1337,351 1332,355 1330,357 1327,355 1320,355 1294,337 1290,335 1287,333 1286,330 1286,325 1285,321 1284,319 1286,317 1288,316 1290,317 1291,318 1292,322 1294,319 1295,315 1297,312 1304,316 1320,316 1322,315 1327,312 1329,311 1332,311 1335,312 1350,319 1354,320ZM234,178 236,183 244,189 238,192 235,193 231,193 236,199 237,201 232,202 224,201 222,200 219,198 211,196 195,194 189,191 186,187 183,185 179,184 175,183 171,182 170,178 170,174 174,173 176,173 181,175 182,176 182,177 183,178 184,179 185,178 185,176 186,175 187,174 199,174 203,175 207,178 209,179 223,177 222,176 222,174 222,173 223,171 226,174 230,176 234,178ZM57,688 53,690 43,684 39,682 35,679 29,673 23,680 16,679 -1,670 3,665 3,663 3,661 1,660 0,659 -1,658 -1,654 1,655 4,657 10,659 17,663 22,668 25,670 29,671 33,672 36,671 38,670 51,659 54,658 55,653 53,643 49,627 51,627 52,627 53,624 54,620 54,600 58,608 58,610 61,612 62,613 59,615 61,622 63,625 65,627 66,629 69,637 71,639 73,642 74,651 74,667 73,666 66,668 64,669 63,671 62,675 62,676 57,679 57,682 57,686 57,688ZM-8,646 -5,651 -4,652 -5,655 -6,656 -8,657 -9,658 -10,663 -9,669 -10,674 -12,676 -15,677 -18,680 -20,683 -21,686 -21,691 -24,694 -27,697 -31,699 -28,701 -29,704 -32,705 -36,702 -38,700 -37,699 -35,699 -34,697 -35,696 -38,692 -39,690 -40,682 -41,674 -38,668 -33,666 -35,664 -45,664 -49,663 -59,654 -62,651 -61,649 -56,653 -47,657 -38,659 -32,657 -31,656 -29,656 -28,654 -28,652 -28,649 -28,647 -27,645 -25,645 -13,644 -9,645 -8,646ZM278,948 279,954 279,959 279,964 276,974 275,980 276,984 274,986 266,989 267,986 266,984 265,983 263,981 261,978 259,971 259,964 259,958 261,953 265,948 270,945 275,945 278,948ZM376,270 371,272 357,269 352,270 354,267 358,264 363,263 371,258 382,258 386,257 394,261 399,262 403,261 407,260 411,262 415,266 418,269 414,274 407,278 399,279 394,276 393,280 393,281 394,283 392,283 390,279 384,274 379,270 376,270ZM541,155 545,158 553,162 551,167 547,169 543,170 531,170 528,168 515,154 514,150 511,146 508,144 493,138 490,136 487,134 478,132 475,130 477,127 487,126 505,129 505,128 507,127 512,133 514,136 517,138 526,141 528,142 538,149 540,152 541,155ZM371,190 375,192 382,193 382,195 380,196 374,201 373,200 371,197 370,196 365,200 359,203 352,205 347,206 344,203 342,202 341,202 337,203 335,202 332,201 325,192 327,190 329,189 330,186 330,182 339,176 342,175 347,175 354,177 358,178 371,190ZM39,162 23,158 15,154 11,150 11,143 18,141 34,143 41,139 45,139 49,141 52,141 60,136 63,137 63,139 63,141 62,144 59,153 54,159 47,162 39,162ZM73,282 65,285 44,283 37,287 36,285 35,284 33,284 32,285 30,283 27,279 24,276 22,275 20,274 18,273 17,270 20,270 21,268 22,265 23,262 26,261 28,263 30,264 33,265 39,267 39,269 34,271 28,272 28,273 31,274 36,276 41,276 42,276 43,276 45,278 46,279 48,279 49,278 49,276 48,276 47,276 46,275 47,272 48,267 50,264 53,265 53,263 54,260 55,257 57,256 59,256 61,255 62,255 63,255 64,257 65,258 66,260 70,271 73,273 71,266 70,262 69,261 68,259 69,257 71,256 72,261 73,260 74,260 76,260 85,268 88,270 90,270 95,270 96,270 98,272 100,275 101,272 102,270 103,271 105,272 107,273 109,272 111,271 113,270 115,270 117,271 118,273 117,275 105,277 94,281 91,280 88,278 85,274 83,270 80,282 77,286 73,282ZM135,354 133,355 127,355 125,355 121,352 119,351 114,351 106,354 101,355 89,355 87,355 87,354 87,353 87,352 84,353 83,355 82,357 80,360 77,361 70,362 67,364 67,366 69,367 77,367 78,368 79,370 82,370 85,370 88,370 91,372 91,374 90,377 89,380 88,382 82,383 79,384 84,387 84,389 81,389 75,386 62,373 59,375 56,375 54,372 53,368 54,365 57,363 64,363 62,360 47,355 48,353 48,351 48,347 49,345 51,345 53,346 55,345 58,342 62,340 66,339 71,339 73,339 73,340 74,342 75,343 78,345 79,345 86,344 87,345 89,347 91,349 92,347 93,343 97,342 101,342 118,345 120,346 122,347 123,348 125,348 129,347 130,348 132,349 134,352 135,354ZM71,339 72,339 71,339ZM-116,261 -114,260 -112,264 -112,269 -114,271 -118,270 -121,268 -124,266 -127,265 -129,263 -127,259 -130,258 -139,257 -145,253 -149,252 -153,252 -157,253 -157,251 -157,249 -154,245 -153,245 -150,245 -149,245 -149,244 -149,243 -149,242 -150,243 -150,241 -151,239 -150,238 -150,237 -148,236 -146,235 -131,233 -127,234 -126,237 -125,240 -121,247 -120,251 -119,256 -119,260 -118,263 -116,261ZM-77,29 -72,33 -71,38 -75,40 -78,41 -79,42 -81,43 -84,41 -85,40 -86,39 -87,38 -87,36 -87,35 -91,35 -94,34 -99,33 -100,31 -101,30 -117,19 -122,17 -128,17 -128,13 -128,9 -129,5 -131,3 -131,0 -132,-5 -131,-8 -127,-7 -120,-1 -114,3 -100,7 -94,11 -89,16 -85,22 -82,29 -77,29ZM222,552 225,554 226,557 226,560 226,564 224,567 222,571 219,573 216,574 213,576 209,576 206,572 208,567 212,563 215,561 215,559 211,559 211,557 212,554 215,552 218,552 222,552ZM9,868 11,871 12,877 10,883 7,883 4,886 3,886 2,887 1,887 -2,884 -11,886 -22,885 -23,885 -23,879 -22,876 -21,875 -19,875 -18,874 -18,873 -16,871 -13,870 -8,868 -6,867 -2,863 0,861 3,861 4,862 7,867 9,868ZM168,945 170,950 172,966 171,969 168,970 166,970 163,969 162,968 160,967 160,968 155,964 139,963 133,959 135,957 141,954 143,952 144,949 145,947 151,945 152,944 153,942 155,940 158,940 162,943 165,943 168,945Z"};
  const places = [
    [phrase('West · Yangtze', '西部 · 长江'),
     phrase('Follow the Tuotuo River east from the Tanggula Mountains. Its water enters the Tongtian, a reach of the upper Yangtze.', '从唐古拉山向东，顺着沱沱河走。河水汇入通天河，通天河是长江上游的一段。')],
    [phrase('Northeast · Yellow River', '东北部 · 黄河'),
     phrase('In this close-up, follow the Yellow River from left to right. It flows through Gyaring Lake, then Ngoring Lake.', '在放大图上，从左向右看。黄河先流经扎陵湖，再流经鄂陵湖。两湖都在黄河水系中。')],
    [phrase('South · Lancang', '南部 · 澜沧江'),
     phrase('Follow the Za River southeast. It feeds the Lancang. Farther downstream, outside China, the river is called the Mekong.', '沿扎曲向东南走。扎曲的水汇入澜沧江。澜沧江流出中国后，称为湄公河。')],
    [phrase('Three sets of headwaters', '三片江河源区'),
     phrase('The Yangtze rises in the west. The Yellow River starts in the northeast. The Lancang begins farther south. High ridges separate their valleys.', '长江源在西部，黄河源在东北部，澜沧江源偏南。山脊把河谷隔开，水便沿着不同的河谷流走。')]
  ];
  const pause = phrase('Pause','暂停'), resume = phrase('Resume','继续'), start = phrase('Play','播放');
  const replay = phrase('Play again','再播放一次');
  const markers = [phrase('Mark the tips','标出尖角'),phrase('Join the tips','连接尖角'),phrase('Hide divide','隐藏分水岭')];
  const rivers = [...document.querySelectorAll('[data-river]')];
  const sources = [[145,473],[1122,290],[743,724]];
  let focus = 3, stopped = reduced.matches;
  $('lakePaths').innerHTML = `<path d="${lakes}" fill="#7ce5fd" stroke="#123e50" stroke-width="2"/>
    <path d="${river[1]}" stroke="#15384b" stroke-width="6" fill="none"/>
    <path d="${river[1]}" stroke="#ffe17a" stroke-width="3" fill="none"/>`;
  function mapLabels() {
    $('lakeDetail').hidden = focus !== 1;
    $('sourceNote').hidden = focus === 1;
    put('place',places[focus][0]);
    put('course',places[focus][1]);
    put('flow',stopped ? resume : pause);
    $('flow').hidden = reduced.matches;
    $('again').hidden = reduced.matches;
    pressed($('all'),focus === 3);
    rivers.forEach((b,i) => pressed(b,focus === i));
    $('land').classList.toggle('still',stopped);
  }
  function trace(index) {
    focus = index;
    $('rivers').innerHTML = '<path fill="#6fcadd" stroke="#144f65" stroke-width=".8" d="'+lakes+'"/>' +
      river.map((d,i) => {
        const color = getComputedStyle(rivers[i]).getPropertyValue('--river');
        const [x,y] = sources[i];
        const active = i === focus || focus === 3;
        return `<g fill="none" stroke="${color}" opacity="${active ? 1 : .24}">
          <path d="${d}" stroke="#092938" stroke-width="7"/>
          <path d="${d}" stroke-width="2" opacity=".65"/>
          ${active ? `<path d="${d}" class="${stopped ? '' : 'trace'}" stroke-width="4.5" pathLength="1" stroke-dasharray="1 1"/>
          <path d="${d}" class="flecks" stroke="white" stroke-width="2.6" stroke-dasharray="8 64"/>
          <circle class="pulse" cx="${x}" cy="${y}" r="25" stroke-width="5"/>` : ''}
          <circle cx="${x}" cy="${y}" r="25" fill="#102b33" stroke-width="7"/>
          <circle cx="${x}" cy="${y}" r="10" fill="white" stroke="none"/>
        </g>`;
      }).join('');
    mapLabels();
  }
  rivers.forEach((b,i) => b.onclick = () => trace(focus === i ? 3 : i));
  $('all').onclick = () => trace(3);
  $('again').onclick = () => { stopped = false; trace(focus); };
  $('flow').onclick = () => { stopped = !stopped; mapLabels(); };

  // z = 4800 - y/2 - |x-300| between the streams. The steepest descent
  // is (+/-1, 0.5), perpendicular to the contour segments.
  let marking = 0, wet = false;
  const markNotes = [
    null,
    phrase('Four dots mark the high points between the channels. Join them to trace the ridge.', '四个圆点标出两条河道之间的高点。把它们连起来，就能看出山脊的走向。'),
    phrase('The dashed line marks the divide. Move A across it to switch outlets.', '竖向虚线标出分水岭。让 A 越过这条线，看看出口的变化。')
  ];
  const outcomes = [
    phrase('The drops reach different outlets. They start on opposite slopes.', '两滴水从不同出口流走，因为落在山脊两侧。'),
    phrase('Both reach the west outlet. Both start on the west slope.', '两滴水都落在西坡，都从西出口流走。'),
    phrase('Both reach the east outlet. Both start on the east slope.', '两滴水都落在东坡，都从东出口流走。')
  ];
  const marshNotes = [
    phrase('The marsh is on the east channel. Both drops bypass it.', '湿地在东侧河道上。两滴水都没经过湿地。'),
    phrase('One route crosses the marsh. The marsh can hold some water before it reaches the east outlet.', '一条水路经过湿地。部分水可以先在这里暂存，再由东出口流出。'),
    phrase('Both routes cross the marsh. Water can collect there before it reaches the east outlet.', '两条水路都经过湿地。水可以先在湿地暂存，再流到东出口。')
  ];
  $('contours').innerHTML = Array.from({length:9},(_,i) => {
    const y = (i+1)*100;
    return `<path d="M0 ${y-320}L70 ${y-460} 300 ${y} 530 ${y-460} 600 ${y-320}" fill="none" stroke="#fff5d7" stroke-width="2.4"/>`;
  }).join('');
  function drop(name,y) {
    const el = $('rain'+name), x = 105+10*el.value, east = x>300;
    const stream = east ? 530 : 70, h = 4800-y/2-Math.abs(x-300);
    const d = 'M'+x+' '+y+'L'+stream+' '+(y+Math.abs(stream-x)/2)+'V470';
    $('dot'+name).style.left = x/6+'%';
    const color = name === 'A' ? '#ffe290' : '#8ceaff';
    const trail = $('run'+name);
    if (trail.dataset.path !== d) {
      trail.dataset.path = d;
      trail.innerHTML = `<path d="${d}" fill="none" stroke="#0b3647" stroke-width="7"/>
      <path d="${d}" fill="none" stroke="${color}" stroke-width="4"/>
      <path class="ripple" d="${d}" fill="none" stroke="#103947" stroke-dasharray="3 21" stroke-width="2"/>`;
    }
    el.setAttribute('aria-valuetext', $(name.toLowerCase()+'Val').textContent =
      say(h+' m · '+(east?'East':'West'), h+' 米 · '+(east?'东出口':'西出口')));
    return Number(east);
  }
  function runoff() {
    const east = drop('A',120)+drop('B',220);
    $('crest').innerHTML = (marking === 2 ? '<path d="M300 0V480" stroke-dasharray="12 6"/>' : '') +
      (marking ? [100,200,300,400].map(y => '<circle cx="300" cy="'+y+'" r="9"/>').join('') : '');
    $('marsh').style.display = wet ? '' : 'none';
    put('mark',markers[marking]);
    $('markText').hidden = !marking;
    if (marking) put('markText',markNotes[marking]);
    pressed($('wet'),wet);
    put('result',outcomes[[1,0,2][east]]);
    put('marshText',marshNotes[east]);
    $('marshText').hidden = !wet;
  }
  $('mark').onclick = () => { marking = (marking+1)%3; runoff(); };
  function setWet(next) {
    wet = next;
    runoff();
    budget();
  }
  $('wet').onclick = () => setWet(!wet);
  $('directKey').onclick = () => setWet(false);
  $('wetKey').onclick = () => setWet(true);
  $('reset').onclick = () => {
    $('rainA').value = 15; $('rainB').value = 24;
    marking = 0; setWet(false);
  };
  for (const name of ['A','B']) {
    const dot = $('dot'+name), input = $('rain'+name);
    input.oninput = runoff;
    let drag;
    dot.onpointerdown = e => {
      if (!e.isPrimary || e.button !== 0) return;
      dot.setPointerCapture(e.pointerId);
      drag = {x:e.clientX,value:+input.value,id:e.pointerId};
    };
    dot.onpointermove = e => {
      if (drag?.id !== e.pointerId) return;
      const change = Math.round((e.clientX-drag.x)*60/$('slope').clientWidth);
      const value = Math.max(0,Math.min(39,drag.value+change));
      if (+input.value !== value) { input.value = value; runoff(); }
    };
    dot.onpointerup = e => { if (drag?.id === e.pointerId) drag = null; };
    dot.onpointercancel = dot.onlostpointercapture = e => {
      if (drag?.id !== e.pointerId) return;
      input.value = drag.value; drag = null; runoff();
    };
  }
  $('hearDrops').onclick = () => Lab.speak(say('Drop A, ','雨滴 A，')+$('rainA').getAttribute('aria-valuetext')+
    say('. Drop B, ', '。雨滴 B，')+$('rainB').getAttribute('aria-valuetext'));

  // A finite five-hour budget. Each incoming parcel is partitioned once,
  // so both branches release the full 100 cubic meters by hour five.
  const input = [20,60,20,0,0];
  const sum = a => a.reduce((s,v)=>s+v,0);
  const messages = [
    phrase('The channels are empty. Start the inflow or move the time slider.', '河道中还没有来水。点播放或移动时间滑块。'),
    phrase('At 0% storage the points coincide. Both outlets release all incoming water immediately.', '暂存比例为 0%，两组数据点重合。每小时来多少水，就流出多少水。'),
    phrase('Some water is still in the wetland. Less has reached its outlet so far.', '湿地里还有水暂存，所以累计流出的水量较少。'),
    phrase('Both outlets released 100 m³. Storage lowered the peak, but both peaks still came in hour two.', '两个出口都已流出 100 立方米。湿地降低了峰值，但峰值仍出现在第 2 小时。'),
    phrase('Both outlets released 100 m³. The wetland lowered the peak and shifted it to hour three.', '两个出口都已流出 100 立方米。湿地降低了峰值，峰值从第 2 小时推迟到第 3 小时。'),
    phrase('Both outlets released 100 m³. At 100% storage, hours three and four share the same lower peak.', '两个出口都已流出 100 立方米。全部来水先暂存，峰值降低。第 3、4 小时的流量并列最高。')
  ];
  let timer = 0, previewPending = !reduced.matches;
  for (const event of ['pointerdown','focusin','input','click']) {
    $('timing').addEventListener(event,() => { previewPending = false; },true);
  }
  let seriesToPlot;
  function plot(data) {
    seriesToPlot = data;
    const width = $('chart').clientWidth || 500, height = $('chart').clientHeight || 250;
    $('lines').setAttribute('viewBox',`0 0 ${width} ${height}`);
    const y = q => height*(1-q/60);
    let svg = [0,20,40,60].map(q => `<path d="M0 ${y(q)}h${width}" stroke="var(--line)" stroke-width="2"/>`).join('');
    data.forEach((flow,i) => {
      const points = flow.map((q,j)=>[j*width/4,y(q)]);
      const color = i ? 'var(--jade)' : 'var(--blue)';
      const selected = Boolean(i) === wet;
      svg += `<g fill="${color}"><polyline points="${points.join(' ')}" fill="none" stroke="${color}" stroke-width="${selected ? 4.5 : 2.5}" stroke-dasharray="${i?'8 5':'none'}" vector-effect="non-scaling-stroke"/>`;
      if (selected && points.length) {
        const [x,h] = points.at(-1);
        svg += `<circle cx="${x}" cy="${h}" r="10" fill="none" stroke="${color}" stroke-width="2"/>`;
      }
      for (const [x,h] of points) {
        svg += i ? `<path d="M${x} ${h-5}l5 5 -5 5 -5 -5Z" stroke="var(--surface)" stroke-width="1.5"/>`
                 : `<circle cx="${x}" cy="${h}" r="6.5"/>`;
      }
      svg += '</g>';
    });
    $('lines').innerHTML = svg;
  }
  if ('ResizeObserver' in window) new ResizeObserver(() => {
    if (seriesToPlot) plot(seriesToPlot);
  }).observe($('chart'));
  function budget() {
    const t = +$('time').value, f = +$('fraction').value;
    const direct = input.slice(0,t);
    const delay = direct.map((v,i) => (v*(100-f)+((input[i-1]||0)+(input[i-2]||0))*f/2)/100);
    const total = sum(direct);
    pressed($('directKey'),!wet);
    pressed($('wetKey'),wet);
    $('timing').classList.toggle('with-marsh',wet);
    const current = wet ? delay : direct;
    const route = wet ? say('Wetland','经过湿地') : say('Direct','直接流出');
    const rate = current.at(-1) || 0;
    const heldNow = total-sum(current);
    $('selectedFlow').textContent = t ? say(
      `${route} · Hour ${t} · ${rate} m³/h · ${heldNow} m³ stored`,
      `${route} · 第 ${t} 小时 · 每小时 ${rate} 立方米 · 暂存 ${heldNow} 立方米`
    ) : Lab.L(messages[0]);
    $('pct').textContent = f+'%';
    $('elapsed').textContent = say(t+' h',t+' 小时');
    $('time').setAttribute('aria-valuetext',$('elapsed').textContent);
    $('fraction').setAttribute('aria-valuetext',f+'%');
    [direct,delay].forEach((series,i) => {
      const out = sum(series), held = total-out;
      $('bar'+i).innerHTML = '<b style="width:'+out+'%"></b><i style="width:'+held+'%"></i>';
      const values = [total,out,held,series.at(-1) || 0,Math.max(0,...series)];
      document.querySelectorAll('#timing tbody tr').forEach((tr,j) => tr.cells[i+1].textContent = values[j]);
    });
    plot([direct,delay]);
    let note = !t ? 0 : !f ? 1 : 2;
    if (t === input.length && f) {
      const peak = Math.max(...delay);
      note = delay.indexOf(peak) !== delay.lastIndexOf(peak) ? 5 :
        delay.indexOf(peak) === direct.indexOf(Math.max(...direct)) ? 3 : 4;
    }
    put('compare',messages[note]);
    put('play',timer ? pause : t===5 ? replay : t ? resume : start);
    $('restart').hidden = t===5 && !timer;
  }
  function stop() { clearInterval(timer); timer = 0; }
  function run() {
    stop();
    timer = setInterval(() => {
      $('time').stepUp();
      if ($('time').value === '5') stop();
      budget();
    },1600);
    budget();
  }
  $('time').oninput = $('fraction').oninput = () => { stop(); budget(); };
  $('restore').onclick = () => { stop(); $('time').value = 3; $('fraction').value = 80; setWet(false); };
  $('restart').onclick = () => { $('time').value = 0; run(); };
  $('play').onclick = () => {
    if (timer) { stop(); budget(); return; }
    if ($('time').value === '5') $('time').value = 0;
    run();
  };
  document.addEventListener('visibilitychange',() => {
    if (document.hidden && timer) { stop(); budget(); }
  });
  // Native ranges can emit input before a touch becomes a scroll.
  // Keep the pre-gesture value until release, including for the clock.
  for (const slider of document.querySelectorAll('main input[type=range]')) {
    let gesture;
    slider.addEventListener('pointerdown',e => {
      if (!e.isPrimary || e.button !== 0) return;
      gesture = {id:e.pointerId,value:slider.value};
      if (timer && slider.closest('#timing')) { stop(); budget(); }
    });
    window.addEventListener('pointerup',e => {
      if (gesture?.id === e.pointerId) gesture = null;
    },true);
    function cancel(e) {
      if (!gesture || (e.pointerId != null && gesture.id !== e.pointerId)) return;
      slider.value = gesture.value;
      gesture = null;
      slider.oninput();
    }
    window.addEventListener('pointercancel',cancel,true);
    slider.addEventListener('lostpointercapture',cancel);
    window.addEventListener('blur',cancel);
  }
  $('hearBudget').onclick = () => {
    if (timer) { stop(); budget(); }
    const data = Array.from(document.querySelectorAll('#timing tbody tr'),r => [+r.cells[1].textContent,+r.cells[2].textContent]);
    const [inflow,out,held,rate,peak] = data;
    Lab.speak(say(
      `After ${$('time').value} ${$('time').value==='1'?'hour':'hours'}, ${$('fraction').value} percent held back. Inflow ${inflow[0]} cubic meters. Direct then wetland. Released ${out.join(' and ')} cubic meters. Stored ${held.join(' and ')}. Flow ${rate.join(' and ')} cubic meters per hour. Peaks so far ${peak.join(' and ')}.`,
      `已过${$('time').value}小时，暂存比例百分之${$('fraction').value}。共流入${inflow[0]}立方米。依次比较直接流出和经过湿地。已流出${out.join('和')}立方米。暂存${held.join('和')}立方米。每小时流出${rate.join('和')}立方米。到目前为止，峰值分别是每小时${peak.join('和')}立方米。`
    ));
  };
  $('spot').onclick = () => {
    const ring = document.querySelector('#scene i');
    ring.hidden = !ring.hidden;
    pressed($('spot'),!ring.hidden);
  };

  const questions = [
    {
      q:pair('Which three rivers have headwaters in Sanjiangyuan?', '三江源是哪三条大河的发源地？'),
      options:[pair('Yangtze, Yellow and Lancang','长江、黄河、澜沧江'),pair('Yangtze, Yellow and Pearl','长江、黄河、珠江'),pair('Lancang, Mekong and Yellow','澜沧江、湄公河、黄河')],
      answer:0, explain:pair('All three begin on the high plateau. Lancang and Mekong are names for the same river.', '这三条大河都发源于青藏高原。澜沧江和湄公河是同一条河不同河段的名称。')
    },
    {
      q:pair('On the north-up map, which headwaters lie farthest east?', '在上北下南的图中，哪片源区最靠东？'),
      options:[pair('Lancang','澜沧江源'),pair('Yellow River','黄河源'),pair('Yangtze','长江源')],
      answer:1,explain:pair('The Yellow River passes through two large lakes in the northeast of the map.', '黄河在图的东北部流经扎陵湖和鄂陵湖。')
    },
    {
      q:pair('Which line separates the two basins in the slope model?', '坡面模型中，哪条线把两个流域分开？'),
      options:[pair('The line along a stream','沿着河道的线'),pair('Any one contour','任意一条等高线'),pair('The line joining high points between valleys','连接两谷之间高点的线')],
      answer:2,explain:pair('Water runs away from the crest on both sides. Tracing that crest marks the divide.', '山脊两边的水向两侧流走。沿脊顶连线，就能画出分水岭。')
    },
    {
      q:pair('A drop lands on the 4650 m contour. Which route follows the steepest slope?', '雨滴落在 4650 米等高线上。沿最陡的下坡方向，它怎样流？'),
      options:[pair('Along the 4650 m line','沿着 4650 米等高线走'),pair('Across contours toward 4600 m','垂直穿过等高线，流向 4600 米处'),pair('Across contours toward 4700 m','穿过等高线，流向 4700 米处')],
      answer:1,explain:pair('A contour stays level. The steepest downhill route crosses it at a right angle toward lower numbers.', '沿等高线走，海拔不变。最陡的下坡方向垂直于等高线，指向较低处。')
    },
    {
      q:pair('Two nearby drops reach different streams. What would show that they share a larger watershed?', '附近两滴雨流进了不同的小溪。什么能说明它们同属一个更大的流域？'),
      options:[pair('Both streams reach the same downstream outlet','两条溪流最终流向同一个下游出口'),pair('Both streams are equally wide','两条小溪一样宽'),pair('The drops start at the same height','两滴雨起点一样高')],
      answer:0,explain:pair('Small basins can fit inside a larger one. Follow the streams to a shared outlet to find the larger basin.', '大流域可以包含多个小流域。沿小溪向下游追踪，就能找到共同的出口。')
    },
    {
      q:pair('An empty marsh receives 100 m³ and releases 60 m³. With no other losses, how much remains?', '一片湿地起初没有积水。流入 100 立方米，流出 60 立方米。没有其他损失，还存着多少水？'),
      options:[pair('20 m³','20 立方米'),pair('60 m³','60 立方米'),pair('40 m³','40 立方米')],
      answer:2,explain:pair('The model starts empty. Subtract 60 from 100 to find that 40 m³ remain in the marsh.', '模型开始时没有积水。100 减 60 得 40，还有 40 立方米没流出去。')
    },
    {
      q:pair('How can the two runs have different peaks but equal final volumes?', '两次模拟流出的总水量相同，峰值为什么不同？'),
      options:[pair('The wetland creates extra water','湿地增加了水量'),pair('Storage spreads the release across more hours','湿地暂存了水，使水分散在更多时段流出'),pair('The divide moves during rain','下雨时分水岭移动了')],
      answer:1,explain:pair('At 80% storage, the largest hourly flow falls from 60 to 36 m³/h. Both outlets pass 100 m³ by hour five.', '暂存比例为 80% 时，峰值从每小时 60 降到 36 立方米。到第 5 小时末，两边都流出 100 立方米。')
    },
    {
      q:pair('What else would help predict the peak at a distant town?', '想预测远处城镇的洪峰，还需要哪些资料？'),
      options:[pair('Flow and timing in other tributaries','其他支流的流量和涨水时间'),pair('Only the height of one peak in the mountains','只需要一座山峰的海拔'),pair('The color of a lake in one photo','一张照片里湖水的颜色')],
      answer:0,explain:pair('The local model covers one outlet. Farther downstream, several flood peaks can overlap.', '局部模型只看一个出口。到了下游，不同支流的洪峰可能相遇。')
    }
  ];
  const planAlt = phrase('Three park areas outlined in red on a shaded relief map of southern Qinghai.', '青海省南部地形图，红线标出三个园区。');
  const iceAlt = phrase('Sunlit glacier ice beside a dark hill and a winding stream on a grassy plain.', '阳光照亮冰川，山丘旁的小溪蜿蜒流过草地。');
  const footer = phrase('Geography · Grade 8 · Sanjiangyuan', '人教版地理八年级下册 · 三江源地区');
  Lab.ready(() => {
    trace(3);
    if ('IntersectionObserver' in window) {
      // Start each view where the learner can see it. Never override a manual edit.
      const visible = new IntersectionObserver(entries => {
        for (const {target,isIntersecting,intersectionRatio} of entries) {
          if (target === $('timing')) {
            if (!isIntersecting && timer) { stop(); budget(); }
          } else if (target === $('chart')) {
            if (previewPending && intersectionRatio >= .6 && !document.hidden && !reduced.matches) {
              previewPending = false;
              $('time').value = 1;
              run();
            }
          } else target.classList.toggle('offscreen',!isIntersecting);
        }
      },{threshold:[0,.6]});
      for (const id of ['land','slope','chart','timing']) visible.observe($(id));
    }
    Lab.quiz($('quiz'),questions,{count:8});
    const quiz = $('quiz'), question = quiz.querySelector('.qtext');
    question.tabIndex = -1;
    quiz.querySelector('.feedback').setAttribute('role','status');
    quiz.querySelector('.explain').setAttribute('aria-live','polite');
    quiz.addEventListener('click',e => {
      if (e.target.closest('.qnext')) question.focus();
      if (e.target.closest('.opt') && !e.detail) quiz.querySelector('.qnext').focus();
    });
    Lab.onLang(() => {
      mapLabels(); runoff(); budget();
      if (!Lab.topic) document.title = say('Sanjiangyuan Headwaters and Divides on the Qinghai–Tibet Plateau','青藏高原上的三江源与分水岭')+' · '+Lab.L(Lab.UI.home);
      $('plan').alt = Lab.L(planAlt);
      $('ice').alt = Lab.L(iceAlt);
      // Keep pronunciation guides out of accessible control names.
      document.querySelectorAll('main button[data-zh],main label[data-zh]').forEach(el => {
        const control = el.control || el;
        control.setAttribute('aria-label',say(el.dataset.en || el.textContent,el.dataset.zh));
      });
      const standard = document.querySelector('.lab-footer p');
      if (standard) standard.textContent = Lab.L(footer);
    });
    reduced.addEventListener('change', () => {
      stopped = reduced.matches;
      trace(focus);
      if (stopped) { previewPending = false; stop(); budget(); }
    });
    // Live measurements are spoken on demand. Only stable phrases enter the recording pool.
    const staticRows = [...document.querySelectorAll('main [data-zh],.hero [data-zh],.lab-nav [data-zh],.lab-footer [data-zh]')]
      .map(el => pair(el.dataset.en || el.textContent, el.dataset.zh));
    const {right,wrong,nextQ,again} = Lab.UI;
    const feedback = questions.map(q => pair(wrong.en+q.options[q.answer].en,wrong.zh+q.options[q.answer].zh));
    const rows = items => items.flatMap(t => [[t.en,'en'],[t.zh,'zh']]);
    Lab.readAll(() => rows([...staticRows,...words,right,nextQ,again,...feedback]));
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(rows(questions.flatMap(q => [q.q,...q.options,q.explain])));
    }
  });
})();
