
export const PAL: Record<string, string> = {
    '#': '#736A5F', w: '#FFFFFF', r: '#FF8AA3', d: '#D33D67', p: '#7FB0F0', q: '#3D6FD1',
    y: '#FFD15C', o: '#FFA95C', g: '#6FD79A', k: '#3A342D', b: '#C58A5C', s: '#D2C5AA',
    c: '#27C36A', l: '#5B8DEF', h: '#E8192C', B: '#FF9DBA',
};

export type PixelMap = string[];

export const ICONS: Record<string, PixelMap> = {
    flag: ['..#.....', '..#kwkw.', '..#wkwk.', '..#kwkw.', '..#wkwk.', '..#.....', '..#.....', '..#.....'],
    robot: ['....pp....', '....##....', '.########.', '#wwwwwwww#', '#wkkwwkkw#', '#wwwwwwww#', '#wBwppwBw#', '#wwwwwwww#', '.########.', '..#....#..'],
    aiBuddy: ['....pp....', '....##....', '.########.', '#wwwwwwww#', '#wkkwwkkw#', '#wwwwwwww#', '#wBwppwBw#', '#wwwwwwww#', '.########.', '..#....#..'],
    home: ['.....d.....', '....ddd....', '...ddddd...', '..ddddddd..', '.ddddddddd.', 'ddddddddddd', '.wwwwwwwww.', '.ww.ppp.ww.', '.ww.ppp.ww.', '.ww.ppp.ww.'],
    people: ['..rr....pp..', '.rkrr..pkpp.', '.rrrr..pppp.', '..rr....pp..', '.rrrr..pppp.', 'rrrrrrpppppp', 'rrrrrrpppppp', '.rrrrr.pppp.'],
    profile: ['...###...', '..#ppp#..', '..#pkp#..', '...###...', '.#######.', '#ppppppp#', '#ppppppp#', '#ppppppp#'],
    car: ['...#####...', '..#rrrrr#..', '.#rwwwwwr#.', '#rrwkkwBrr#', '#rrwwwwwrr#', '#rrrrrrrrr#', '.#k#...#k#.', '..kk...kk..'],
    fire: ['....d....', '...dd....', '...dr....', '..drro...', '.dwkwko..', '.drwBwy..', '.drooyy..', '.dooyy...', '..doy....'],
    trophy: ['.#yyyyy#.', 'y#yyyyy#y', 'y#ykyky#y', 'y#yyyyy#y', '.#yyyyy#.', '..#yyy#..', '...#y#...', '..#yyy#..', '.#bbbbb#.'],
    star: ['....y....', '....y....', '...yyy...', 'yykyyykyy', '.yyyyyyy.', '..yByBy..', '..yyyyy..', '..yy.yy..', '.yy...yy.'],
    timer: ['....k....', '...###...', '.#######.', '#sssssss#', '#sss#sss#', '#ssss#ss#', '#sssssss#', '.#######.', '..#####..'],
    bell: ['...##...', '..#pp#..', '.#pppp#.', '.#pppp#.', '#pppppp#', '#pppppp#', '########', '...##...'],
    chart: ['.........', '.......l.', '.....l.l.', '.....l.l.', '...l.l.l.', '...l.l.l.', '.l.l.l.l.', 'lllllllll'],
    bolt: ['...yy..', '..yy...', '.yy....', 'yyyyy..', '..yy...', '.yy....', 'yy.....'],
    heart: ['.hh..hh..', 'hhhhhhhh.', 'hkhhhkhh.', 'hhhhhhhh.', '.hBhhBh..', '..hhhhh..', '...hhh...', '....h....'],
    pause: ['.pp..pp.', '.pp..pp.', '.pp..pp.', '.pp..pp.', '.pp..pp.', '.pp..pp.', '.pp..pp.'],
    play: ['.q....', '.qq...', '.qqq..', '.qqqq.', '.qqq..', '.qq...', '.q....'],
    bgm: ['..#####..', '.#.....#.', '#.......#', '##.....##', 'pp.....pp', 'pp.....pp', 'pp.....pp', 'pp.....pp'],
    bulb: ['..yyy..', '.yyyyy.', 'yyyyyyy', 'yyyyyyy', '.yyyyy.', '..y#y..', '..###..', '..###..'],
    plus: ['...ww...', '...ww...', '...ww...', 'wwwwwww', 'wwwwwww', '...ww...', '...ww...'],
    cal: ['..#....#..', '.########.', '#dddddddd#', '#wwwwwwww#', '#w#w#w#ww#', '#wwwwwwww#', '#w#w#w#ww#', '.########.'],
    lock: ['..###..', '.#...#.', '.#...#.', 'yyyyyyy', 'yyy#yyy', 'yyy#yyy', 'yyyyyyy', 'yyyyyyy'],
    key: ['.yy....', 'y..y...', 'y..y...', '.yy....', '..y....', '..y....', '..yy...', '..y....', '..yy...'],
    mail: ['lllllllll', 'l.......l', 'lw.....wl', 'l.w...w.l', 'l..w.w..l', 'l...w...l', 'lllllllll'],
    chick: ['..yyy..', '.yyyyy.', 'yyyyyyy', 'ykyyyky', 'yyyoyyy', '.yyyyy.', '.o...o.'],
    check: ['.......c', '.....cc.', '....cc..', 'c..cc...', 'cc.cc...', '.ccc....', '..c.....'],
    target: ['..ddddd..', '.d#####d.', 'd#wwwww#d', 'd#wdddw#d', 'd#wd#dw#d', 'd#wdddw#d', 'd#wwwww#d', '.d#####d.', '..ddddd..'],
    coach: ['...kwkw...', '...wkwk...', '.########.', '#wwwwwwww#', '#wkkwwkkw#', '#wwwwwwww#', '#wBwqqwBw#', '#wwwwwwww#', '.########.', '..#....#..'],
    comment: ['.######.', '#pppppp#', '#pwpwpw#', '#pppppp#', '#pppppp#', '########', '..##....', '.#......'],
    gift: ['.y#..#y.', '..####..', '#dddddd#', '#hhddhh#', '#hhddhh#', '#hhddhh#', '#hhddhh#', '.######.'],
    mega: ['......#.', '.....##.', '..####o#', '.#ooooo#', '#yooooo#', '.#ooooo#', '..####o#', '.....##.'],
    alarmbell: ['..y..y..', '...##...', '..####..', '.#yyyy#.', '#yyyyyy#', '#yyyyyy#', '########', '...##...'],
    sprout: ['....c...', '.c..c..c', '.cc.c.cc', '..ccccc.', '....c...', '...ggg..', '...ggg..', '..#####.'],
    // ── 차량 레벨 — 차량 진화 시스템용 ──────────────────────
    carLv1: ['..#####....', '.#sssss#...', '#swwwwws#..', '#sswkkwss#.', '#ssssssss#.', '.#######...', '.#k#..#k#..', '..kk..kk...'],
    carLv2: ['...#####...', '..#rrrrr#..', '.#rwwwwwr#.', '#rrwkkwBrr#', '#rrwwwwwrr#', '#rrrrrrrrr#', '.#k#...#k#.', '..kk...kk..'],
    carLv3: ['....#####....', '...#rrrrr#...', '.##rwwwwwr##.', '#rrrwkkwBrrr#', '#rrrrrrrrrrr#', '#yyyyyyyyyyy#', '.#k#.....#k#.', '..kk.....kk..'],
    carLv4: ['.....#####...', '....#rrrrr#..', 'o.##rwwwwwr##', 'oo#rrrwkkwBrr', 'ooo#rrrrrrrrr', 'oo#ddddddddd#', 'o..#k#....#k#', '....kk....kk.'],

    // ── 목표 카테고리 ──────────────────────────────────────
    catStudy: ['.qqqq.qqqq.', 'q#wwwqwww#q', 'qw###q###wq', 'qwwwwqwwwwq', 'qw###q###wq', 'qwwwwqwwwwq', 'qw###q###wq', '.qqqqqqqqq.'],
    catExercise: ['..........', 'kk......kk', 'kkk....kkk', 'kkkrrrrkkk', 'kkkrrrrkkk', 'kkk....kkk', 'kk......kk', '..........'],
    catHobby: ['..sssss..', '.sssssss.', 'ssrsssyss', 'sssssssss', 'sgsss.qss', '.sssssss.', '..sssss..'],
    catMoney: ['..yyyyy..', '.yy###yy.', 'yy#yyy#yy', 'y#yyyyy#y', 'yy#yyy#yy', '.yy###yy.', '..yyyyy..'],
    catEtc: ['..........', '..........', 'kk..kk..kk', 'kk..kk..kk', '..........', '..........'],

    // ── 레이스 상태 ────────────────────────────────────────
    raceStart: ['#ggggg..', '#ggggg..', '#ggg....', '#.......', '#.......', '#.......', '#.......', 'kkk.....'],
    raceFinish: ['#kwkwk..', '#wkwkw..', '#kwkwk..', '#.......', '#.......', '#.......', '#.......', 'kkk.....'],
    raceDone: ['..ccccc..', '.ccccccc.', 'cccccccwc', 'ccccccwcc', 'ccwccwccc', 'cccwwcccc', 'ccccccccc', '.ccccccc.', '..ccccc..'],
    raceTodo: ['..#####..', '.#.....#.', '#.......#', '#.......#', '#.......#', '#.......#', '.#.....#.', '..#####..'],

    // ── 크루 상태 — 색만이 아니라 모양으로도 구분한다 ───────
    crewOpen: ['..rr....pp....', '.rkrr..pkpp...', '.rrrr..pppp...', '..rr....pp....', '.rrrr..pppp...', 'rrrrrrpppppp..', 'rrrrrrpppppp.c', '.rrrrr.pppp.cc'],
    crewFull: ['..rr....pp....', '.rkrr..pkpp...', '.rrrr..pppp...', '..rr....pp....', '.rrrr..pppp...', 'rrrrrrpppppp..', 'rrrrrrpppppp.o', '.rrrrr.pppp.oo'],
    crewRacing: ['..rr....pp....', '.rkrr..pkpp...', '.rrrr..pppp...', '..rr....pp....', '.rrrr..pppp...', 'rrrrrrpppppp..', 'rrrrrrpppppp.h', '.rrrrr.pppp.hh'],
};
