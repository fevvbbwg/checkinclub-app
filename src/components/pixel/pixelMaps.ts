
export const PAL: Record<string, string> = {
    '#': '#736A5F', w: '#FFFFFF', r: '#FF8AA3', d: '#D33D67', p: '#7FB0F0', q: '#3D6FD1',
    y: '#FFD15C', o: '#FFA95C', g: '#6FD79A', k: '#3A342D', b: '#C58A5C', s: '#D2C5AA',
    c: '#27C36A', l: '#5B8DEF', h: '#FF3048', B: '#FF9DBA',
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
    coach: ['..kwkw..', '..wkwk..', '.########.', '#wwwwwwww#', '#wkkwwkkw#', '#wwwwwwww#', '#wBwqqwBw#', '#wwwwwwww#', '.########.', '..#....#..'],
    comment: ['.######.', '#pppppp#', '#pwpwpw#', '#pppppp#', '#pppppp#', '########', '..##....', '.#......'],
    gift: ['.y#..#y.', '..####..', '#dddddd#', '#hhddhh#', '#hhddhh#', '#hhddhh#', '#hhddhh#', '.######.'],
    mega: ['......#.', '.....##.', '..####o#', '.#ooooo#', '#yooooo#', '.#ooooo#', '..####o#', '.....##.'],
    alarmbell: ['..y..y..', '...##...', '..####..', '.#yyyy#.', '#yyyyyy#', '#yyyyyy#', '########', '...##...'],
    sprout: ['....c...', '.c..c..c', '.cc.c.cc', '..ccccc.', '....c...', '...ggg..', '...ggg..', '..#####.'],
};
