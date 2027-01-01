// All the writing and tuning for the game lives here.
export const CFG = {
  restart: 4,                  // real seconds to restart a computer
  updating: [2, 4],            // real seconds to search for updates, then to install them
  reply: [12, 45],             // in-game minutes Bridget takes to answer an email, shortest and longest
  kudos: .2,                   // chance that a closed ticket brings a thank-you email
  printing: 2,                 // real seconds to search for a printer, or to print
  open: 480, close: 1020,      // 8:00 to 17:00, in minutes
  rate: 1.6,                   // in-game minutes per real second
  ahem: 18, patience: 70,      // minutes before a visitor clears their throat, and leaves
  strikes: 3,
  steps: [4, 12, 5],           // real seconds for PXE Boot, Reinstall OS, Reseal
  slaUrgent: 15,
  giveBack: 30,                // in-game minutes to close a ticket once it is fixed
  regrow: [5, 2.5],            // real seconds before pop-ups return with the blocker off, then between each one
  sla: 30, slaWarn: 10,        // in-game minutes to open a new ticket, and when the warning starts
  weekendSla: 540,             // weekend tickets start their SLA at 9:00
  clearing: { hour: 1.5, day: 3, all: 6 },   // real seconds to clear browsing data
  comeBack: .5,                // chance that someone returns after a partial clear
  slowMouse: .7,               // mouse speed on a slow computer
  music: .5,                   // theme song volume on the start screen, 0 to 1
  firedMusic: .5,              // volume of the music when you are fired
  badge: .3,                   // volume of the badge reader at the storage door
  chair: .6,                   // volume of the chair when you stand up from the desk
  sit: .4,                     // volume of sitting back down at the desk
  walk: .8,                    // volume of walking from storage to the office floor
  staff: 14,                   // people in the directory each day
  firstBy: 30,                 // the first ticket arrives within this many minutes of 8:00
  monitorCable: .4,            // share of monitor requests that also need a power cable
  lull: 2,                     // real seconds with nothing to do before more work appears
  favor: 3,                    // extra tickets needed to cancel a write-up
  favorMax: 2,                 // most cancels a player can have saved up
};
// One entry per day. quota = tickets Corporate wants. mix = arrival order, spread evenly from first to last.
//   virus browser popups cache printer disk = that remote fix   remote = any fix unlocked so far
//   combo = two problems in one   password = badge check   hw = hardware pickup
// rate and patience override CFG, so later days run faster and people wait less.
// close = when the shift ends, if it is not 5:00. last = when the last planned ticket arrives. The queue never dries up before closing.
// lull = overrides CFG.lull, for quieter days.
// rush = [minute, n]: every ticket from number n on arrives together at that minute.
// tools = what Remote access offers. frauds = how many password requests are fake. approvals = big hardware needs Bridget's OK.
export const DAYS = [
  { quota: 3, lull: 12, close: 720, last: 640, pickup: 60, mix: ['remote', 'hw', 'remote', 'hw', 'remote'], tools: ['virus', 'browser'], rules: 'You leave at 12:00. Open new tickets within 30 minutes.' },
  { quota: 5, lull: 8, close: 720, rate: 1.5, patience: 60, last: 655, pickup: 60, mix: ['printer', 'hw', 'cache', 'remote', 'hw', 'printer'], tools: ['virus', 'browser', 'cache', 'printer'],
    rules: 'Printers: clear stuck jobs, pick the right one, or re-add it. Cookies: keep the passwords.' },
  { quota: 6, close: 720, rate: 1.4, patience: 58, last: 660, pickup: 60, mix: ['remote', 'password', 'hw', 'password', 'remote', 'printer', 'hw', 'password'], frauds: 2, tools: ['virus', 'browser', 'cache', 'printer'],
    rules: 'Passwords: name, dept and badge must all match the directory. If not, deny.' },
  { quota: 8, close: 720, rate: 1.25, patience: 50, last: 585, rush: [620, 7], pickup: 55, mix: ['disk', 'hw', 'password', 'remote', 'hw', 'disk', 'remote', 'password', 'remote', 'hw', 'printer'], frauds: 1, approvals: true, tools: ['virus', 'browser', 'cache', 'printer', 'disk'],
    rules: 'Monitors and computers: Bridget approves, or deny. Full disk: check drive, folder, trash. Never delete documents.' },
  { quota: 14, rate: 1.5, patience: 60, last: 860, pickup: 75, mix: ['remote', 'hw', 'combo', 'password', 'hw', 'disk', 'password', 'hw', 'remote', 'combo', 'hw', 'printer', 'remote'], frauds: 1, approvals: true, outage: [660, 705], tools: ['virus', 'browser', 'cache', 'printer', 'disk'],
    rules: 'Stay until 5:00. Outage 11:00 to 11:45. Check badges and approvals. Keep documents.' },
  // Week 2: imaging. pile = old computers delivered, image = how many must be dealt with, holds = how many carry a legal hold,
  // urgent = tickets with the short SLA, blink = minute the power flickers. quota counts tickets and computers together.
  { quota: 15, rate: 1.65, patience: 64, last: 860, pickup: 75, mix: ['remote', 'hw', 'printer', 'password', 'remote', 'hw', 'disk', 'remote', 'password', 'combo'], frauds: 1, approvals: true, pile: 5, image: 3, tools: ['virus', 'browser', 'cache', 'printer', 'disk'],
    rules: '3 of them computers. Order: PXE Boot, Reinstall OS, Reseal.' },
  { quota: 17, rate: 1.6, patience: 64, last: 860, pickup: 75, mix: ['disk', 'password', 'hw', 'remote', 'combo', 'hw', 'printer', 'remote', 'password', 'hw', 'remote'], frauds: 1, approvals: true, pile: 6, image: 4, holds: 2, tools: ['virus', 'browser', 'cache', 'printer', 'disk'],
    rules: '4 of them computers. Legal hold sticker: set it aside, never wipe it.' },
  { quota: 19, rate: 1.45, patience: 62, last: 870, pickup: 75, mix: ['remote', 'hw', 'password', 'printer', 'combo', 'hw', 'disk', 'password', 'remote', 'hw', 'remote', 'printer', 'combo'], frauds: 1, approvals: true, pile: 7, image: 5, holds: 2, blink: 780, tools: ['virus', 'browser', 'cache', 'printer', 'disk'],
    rules: '5 of them computers. Power blinks at 1:00. Set aside legal holds.' },
  { quota: 22, rate: 1.25, patience: 60, last: 880, pickup: 75, mix: ['remote', 'password', 'hw', 'disk', 'remote', 'combo', 'hw', 'printer', 'password', 'remote', 'hw', 'disk', 'combo', 'remote', 'password', 'printer'], frauds: 2, approvals: true, pile: 8, image: 6, holds: 2, urgent: 4, tools: ['virus', 'browser', 'cache', 'printer', 'disk'],
    rules: '6 of them computers. Urgent tickets: open within 15 minutes.' },
  { quota: 25, rate: 1.2, patience: 60, last: 880, pickup: 75, mix: ['remote', 'hw', 'password', 'combo', 'printer', 'remote', 'hw', 'disk', 'password', 'combo', 'remote', 'hw', 'printer', 'password', 'remote', 'hw', 'disk'], frauds: 2, approvals: true, pile: 9, image: 6, holds: 3, urgent: 4, blink: 840, tools: ['virus', 'browser', 'cache', 'printer', 'disk'],
    rules: '6 of them computers. Power blinks at 2:00. Every rule applies.' },
  // Week 3: emails. assign = tickets must be assigned, not just opened. groups = some belong to another team. managers = resets need a manager's name.
  // mail = { tickets: emails that should have been tickets, orders: hardware orders from Kenny or Dick }. In mix: route = another team's ticket, lock = a locked out coworker.
  { quota: 20, rate: 1.2, patience: 62, last: 870, pickup: 75, mix: ['remote', 'hw', 'password', 'combo', 'remote', 'hw', 'disk', 'password', 'remote', 'combo', 'hw', 'printer'], frauds: 1, approvals: true, pile: 4, image: 2, holds: 1, assign: true, mail: { tickets: 4, orders: 0 }, tools: ['virus', 'browser', 'cache', 'printer', 'disk'],
    rules: '2 of them computers. Assign tickets to yourself. Forward emails that are really tickets by 5:00.' },
  { quota: 21, rate: 1.2, patience: 62, last: 870, pickup: 75, mix: ['sound', 'route', 'hw', 'updates', 'password', 'route', 'stuck', 'remote', 'hw', 'route', 'combo', 'password', 'remote'], frauds: 1, approvals: true, pile: 4, image: 2, holds: 1, assign: true, groups: true, mail: { tickets: 3, orders: 0 }, tools: ['virus', 'browser', 'cache', 'printer', 'disk', 'sound', 'updates', 'stuck'],
    rules: '2 of them computers. Not ours? Send it to Security, Developers or HR.' },
  { quota: 22, rate: 1.15, patience: 62, last: 870, pickup: 75, mix: ['remote', 'password', 'hw', 'combo', 'route', 'password', 'remote', 'hw', 'stuck', 'password', 'route', 'combo', 'remote'], frauds: 2, approvals: true, pile: 4, image: 2, holds: 1, assign: true, groups: true, managers: true, mail: { tickets: 3, orders: 2 }, tools: ['virus', 'browser', 'cache', 'printer', 'disk', 'sound', 'updates', 'stuck'],
    rules: '2 of them computers. Orders: ask Bridget, then ship to the right address. Resets need the manager too.' },
  { quota: 23, rate: 1.15, patience: 60, last: 870, pickup: 75, mix: ['lock', 'remote', 'hw', 'route', 'password', 'combo', 'remote', 'lock', 'hw', 'updates', 'password', 'route', 'combo', 'remote'], frauds: 1, approvals: true, pile: 5, image: 2, holds: 2, urgent: 2, assign: true, groups: true, managers: true, mail: { tickets: 3, orders: 1 }, tools: ['virus', 'browser', 'cache', 'printer', 'disk', 'sound', 'updates', 'stuck'],
    rules: '2 of them computers. Locked out coworkers: email Bridget first, then do what she says.' },
  { quota: 25, rate: 1.1, patience: 60, last: 880, pickup: 75, mix: ['remote', 'route', 'lock', 'hw', 'password', 'combo', 'sound', 'route', 'hw', 'password', 'lock', 'remote', 'combo', 'stuck', 'route', 'hw'], frauds: 2, approvals: true, pile: 5, image: 3, holds: 2, urgent: 3, blink: 810, assign: true, groups: true, managers: true, mail: { tickets: 4, orders: 2 }, tools: ['virus', 'browser', 'cache', 'printer', 'disk', 'sound', 'updates', 'stuck'],
    rules: '3 of them computers. Power blinks at 1:30. Every rule applies.' },
];
export const ITEMS = {
  headset: 'Headset', mouse: 'Mouse', keyboard: 'Keyboard', monitor: 'Monitor', computer: 'Computer', power: 'Power cable',
};
// Everyone who works here. Each day's directory is CFG.staff of them, picked at random.
// art = which user-N.png they use. badge is what the directory says. fake = a near miss some password requests use.
export const USERS = [
  { name: 'Pat Mullins', dept: 'Accounts Payable', art: 1, badge: '3317', fake: 'Patrick Mullins' },
  { name: 'Dana Whitlock', dept: 'Marketing', art: 2, badge: '4052', fake: 'Dana Whitlow' },
  { name: 'Gus Ferraro', dept: 'Facilities', art: 3, badge: '1186', fake: 'Gus Ferrari' },
  { name: 'Lorraine Oates', dept: 'Legal', art: 4, badge: '2740', fake: 'Lorraine Oats' },
  { name: 'Marcus Tibbs', dept: 'Sales', art: 1, badge: '5529', fake: 'Marcus Gibbs' },
  { name: 'Wendy Cho', dept: 'Payroll', art: 2, badge: '3861', fake: 'Wanda Cho' },
  { name: 'Phil Banks', dept: 'Sales', art: 3, badge: '5593', fake: 'Bill Banks' },
  { name: 'Irene Vasquez', dept: 'Purchasing', art: 4, badge: '6204', fake: 'Irene Vazquez' },
  { name: 'Todd Nyberg', dept: 'Marketing', art: 1, badge: '4025', fake: 'Todd Nyborg' },
  { name: 'Shauna Pike', dept: 'Reception', art: 2, badge: '1009', fake: 'Shawna Pike' },
  { name: 'Walt Greer', dept: 'Shipping', art: 3, badge: '7718', fake: 'Walt Greene' },
  { name: 'Nadia Karim', dept: 'Accounting', art: 4, badge: '3371', fake: 'Nadia Kareem' },
  { name: 'Bev Stanton', dept: 'Records', art: 2, badge: '8086', fake: 'Bev Staunton' },
  { name: 'Curtis Lamb', dept: 'Shipping', art: 1, badge: '7781', fake: 'Curtis Lamm' },
  { name: 'Omar Haddad', dept: 'Accounting', art: 3, badge: '3718', fake: 'Omar Hadad' },
  { name: 'Priya Raman', dept: 'Payroll', art: 4, badge: '3816', fake: 'Priya Ramen' },
  { name: 'Glenn Hobart', dept: 'Facilities', art: 1, badge: '1168', fake: 'Glen Hobart' },
  { name: 'Tamika Rhodes', dept: 'Human Resources', art: 2, badge: '2047', fake: 'Tamika Rhoads' },
  { name: 'Stu Pickford', dept: 'Sales', art: 3, badge: '5935', fake: 'Stu Pickard' },
  { name: 'Mei Tanaka', dept: 'Marketing', art: 4, badge: '4520', fake: 'Mei Tanako' },
  { name: 'Hector Salinas', dept: 'Shipping', art: 1, badge: '7187', fake: 'Hector Salina' },
  { name: 'Joyce Abernathy', dept: 'Records', art: 2, badge: '8068', fake: 'Joyce Abernethy' },
  { name: 'Dale Purcell', dept: 'Mailroom', art: 3, badge: '1910', fake: 'Dale Purcel' },
  { name: 'Renee Fontaine', dept: 'Legal', art: 4, badge: '2704', fake: 'Renee Fontane' },
  { name: 'Vince Delgado', dept: 'Security', art: 1, badge: '9113', fake: 'Vince Salgado' },
  { name: 'Carol Ann Biggs', dept: 'Accounts Payable', art: 2, badge: '3173', fake: 'Carolyn Biggs' },
  { name: 'Ahmed Farouk', dept: 'Purchasing', art: 3, badge: '6240', fake: 'Ahmad Farouk' },
  { name: 'Gretchen Moss', dept: 'Training', art: 4, badge: '6602', fake: 'Gretchen Ross' },
  { name: 'Lenny Kowalski', dept: 'Facilities', art: 1, badge: '1681', fake: 'Lenny Kowalsky' },
  { name: 'Denise Broussard', dept: 'Customer Service', art: 2, badge: '4871', fake: 'Denise Broussart' },
  { name: 'Ray Dunphy', dept: 'Quality', art: 3, badge: '8350', fake: 'Ray Murphy' },
  { name: 'Yolanda Cruz', dept: 'Customer Service', art: 4, badge: '4817', fake: 'Yolanda Cruise' },
  { name: 'Earl Hutchins', dept: 'Mailroom', art: 1, badge: '1901', fake: 'Earl Hutchings' },
  { name: 'Fiona Gallagher', dept: 'Human Resources', art: 2, badge: '2074', fake: 'Fiona Gallaher' },
  { name: 'Milo Petrakis', dept: 'Marketing', art: 3, badge: '4250', fake: 'Milo Petrakos' },
  { name: 'Sunita Desai', dept: 'Accounting', art: 4, badge: '3781', fake: 'Sunita Desi' },
  { name: 'Chuck Norwood', dept: 'Security', art: 1, badge: '9131', fake: 'Chuck Norris' },
  { name: 'Helen Trask', dept: 'Records', art: 2, badge: '8806', fake: 'Ellen Trask' },
  { name: 'Andre Baptiste', dept: 'Sales', art: 3, badge: '5359', fake: 'Andre Batiste' },
  { name: 'Marisol Vega', dept: 'Payroll', art: 4, badge: '3681', fake: 'Marisol Vegas' },
  { name: 'Norm Ashby', dept: 'Accounts Payable', art: 1, badge: '3713', fake: 'Norman Ashley' },
  { name: 'Tina Lombardi', dept: 'Reception', art: 2, badge: '1090', fake: 'Tina Lombardo' },
  { name: 'Kwame Mensah', dept: 'Purchasing', art: 3, badge: '6402', fake: 'Kwame Mensa' },
  { name: 'Judith Crane', dept: 'Legal', art: 4, badge: '2470', fake: 'Judith Crain' },
  { name: 'Scott Felder', dept: 'Training', art: 1, badge: '6620', fake: 'Scott Felger' },
  { name: 'Paulette Winn', dept: 'Customer Service', art: 2, badge: '4178', fake: 'Paulette Lynn' },
  { name: 'Ivan Sokolov', dept: 'Quality', art: 3, badge: '8530', fake: 'Ivan Sokolow' },
  { name: 'Rosa Jimenez', dept: 'Shipping', art: 4, badge: '7871', fake: 'Rose Jimenez' },
  { name: 'Barry Klump', dept: 'Facilities', art: 1, badge: '1816', fake: 'Barry Klumpp' },
  { name: 'Claudia Reyes', dept: 'Marketing', art: 2, badge: '4205', fake: 'Claudia Reye' },
  { name: 'Doug Winslow', dept: 'Quality', art: 3, badge: '8305', fake: 'Doug Winston' },
  { name: 'Anh Nguyen', dept: 'Accounting', art: 4, badge: '3178', fake: 'Ann Nguyen' },
  { name: 'Terrence Boyle', dept: 'Security', art: 1, badge: '9311', fake: 'Terrance Boyle' },
  { name: 'Mona Shapiro', dept: 'Human Resources', art: 2, badge: '2407', fake: 'Mona Shapira' },
  { name: 'Felix Ortega', dept: 'Training', art: 3, badge: '6062', fake: 'Felix Ortego' },
  { name: 'Gloria Pennington', dept: 'Purchasing', art: 4, badge: '6024', fake: 'Gloria Penington' },
];
// More names for fake password requests. None of them work here.
export const STRANGERS = ['Regional Manager', 'Carl From Upstairs', 'The CEO, Honest', 'Password Inspector'];
// A true at the end means the computer is slow: the mouse lags on it until it is fixed.
// A virus shows one of three screens: renamed files, a hacker's command prompt, or a flashing box with a number to call (see VIRUS_LOOKS).
export const REMOTE = {
  virus: [
    ['Files renaming themselves', 'Everything on my desktop is now called "payment_required". I did open an attachment, but it was from a prince.'],
    ['Computer is haunted', 'A program I never installed keeps opening my files, then closing them. It has read my whole novel. It had no notes.'],
    ['Slow, and also threatening', 'My computer got very slow after I plugged in a USB stick from the parking lot. Finders keepers, right?', true],
    ['Computer is slow', 'I move the mouse, and a while later the mouse moves. We are in a long-distance relationship. Something is running, and it is not me.', true],
  ],
  browser: [
    ['Timesheet site rejects me', 'It says my browser is "no longer supported". Neither am I, but I still show up.'],
    ['Website looks like 2009', 'The benefits page is all broken boxes, with a banner that says my browser is out of date by eleven versions.'],
    ['Cannot do mandatory training', 'The training video on keeping software up to date will not play until I update my browser.'],
  ],
  popups: [
    ['Windows on my windows', 'I went to one recipe site and now there are ads on top of my ads. I cannot find my spreadsheet. I still want the recipe.'],
    ['I have won several cruises', 'Little ad boxes keep covering my screen. I have closed none of them, in case one is real.'],
    ['Too many congratulations', 'I am the millionth visitor, apparently many times. Please close all of these before my 1 o\'clock sees my screen.'],
  ],
};
// Unlocked in week 3.
Object.assign(REMOTE, {
  sound: [
    ['No sound', 'My computer stopped making noise. At first I thought everyone had finally left me alone. Please bring the sound back.'],
    ['Video calls are mimes now', 'I can see people talking, but I cannot hear them. Honestly, it is an improvement, but I have a review at 3.'],
    ['Speakers gave up', 'I turned the volume to 100, then to 100 again. Nothing. I have not restarted it, because I do not like change.'],
  ],
  updates: [
    ['Asks to update, then does not', 'A box tells me I am missing updates. I press "Later". It has been later for two years.'],
    ['Missing 47 updates', 'My computer says it is missing updates. I checked behind the desk and did not find any.'],
    ['Old and slow, like me', 'My computer is slow, and it says updates are missing. I miss things too, but I still come in on time.', true],
  ],
  stuck: [
    ['Browser will not open', 'I click the browser and nothing happens. I have clicked it 30 times now, to encourage it.'],
    ['Internet is broken on my side', 'The browser icon does nothing. It was fine until I had 212 tabs open. I needed all of them.'],
    ['It is open, but it is not', 'My computer says the browser is already running. I have looked everywhere, and I do not see it.'],
  ],
});
// The browser in Task checker, and what else may be running: [name, what happens if you end it, true if it restarts the computer].
export const BROWSER = 'browzer.exe';
export const PROCESSES = [
  ['solitaire.exe', 'Ended. Somebody down the hall just said "no, no, no".'], ['weather_pal_helper.exe', 'Ended. It started again. It will always start again.'], ['clock.exe', 'You cannot end time. It was worth a try.'],
  ['spreadsheet_19.exe', 'Ended. Spreadsheets 1 to 18 look nervous.'], ['browzer_toolbar.exe', 'That is only the toolbar. The browser is still stuck.'], ['bowser.exe', 'That is a game. It is not the browser.'], ['fish_screensaver.exe', 'Ended. The fish are free.'],
  ['printer_feelings.exe', 'Ended. The printer felt that.'], ['ext_404_listener.exe', 'Access denied. It asked for your name.'], ['browse_lunch_menu.exe', 'Ended. It was soup.'],
  ['do_not_end_this.exe', 'You ended it anyway. The computer is restarting.', true], ['everything.exe', 'That was everything. The computer is restarting.', true],
];
// Extra remote problems, unlocked from day 2 on.
Object.assign(REMOTE, {
  printer: [
    ['Printer is thinking', 'I sent one page an hour ago. The printer says it is busy. It has never been busy in its life.'],
    ['Nothing will print', 'I pressed Print 14 times to be sure. Now nobody on this floor can print, and they have formed a circle around me.'],
    ['Printer only hums', 'It hums when I print. It is not even a good tune. There may be something stuck in the queue.'],
  ],
  cache: [
    ['Website remembers too much', 'The travel site still greets me as the person who had this desk before me. I think I need my cookies cleared. Not the ones in my drawer.'],
    ['Page is stuck on last month', 'The schedule only shows last month, no matter how I ask. A coworker said "clear your cache", then walked away.'],
    ['Logged in as nobody', 'The expense site says "Welcome back, undefined". I have been called worse. Please clear whatever it is you people clear.'],
  ],
  disk: [
    ['No space left on disk', 'I cannot save my report because the disk is full. I have no idea what could be using it. Please ignore the videos.'],
    ['Computer says it is full', 'It says it is full. I also had a big lunch, but I can still save a file.'],
    ['Cannot save anything', 'Every time I save, it says "disk full". I have been retyping the same document since Tuesday.'],
    ['Computer is slow and heavy', 'My computer got slow right after it said the disk was full. I picked it up, and I do think it is heavier.', true],
  ],
});
// Two problems in one: any two fixes can meet, in any version. Most are built from MIX below, and these five finished ones turn up now and then for their own pair.
export const COMBOS = [
  { fixes: ['cache', 'popups'], title: 'Cookies, and also ads', text: 'The supply site keeps showing me an old page, and the ads on top of it are very new. I need the cookies cleared and the ads gone.' },
  { fixes: ['virus', 'popups'], title: 'Clicked one tiny thing', text: 'I clicked an ad. Now there are pop-ups everywhere, and also my files have new names. I would like both of those undone.' },
  { fixes: ['browser', 'popups'], title: 'Ads on my antique browser', text: 'The payroll site says my browser is too old, but I can barely read that because of all the pop-ups.' },
  { fixes: ['virus', 'browser'], title: 'Everything at once', text: 'My browser is too old for the benefits site, so I got a new one from a site called free-browzer. Now something is renaming my files.' },
  { fixes: ['printer', 'virus'], title: 'Printer has demands', text: 'The print queue is stuck, and the last thing it printed was a ransom note. My files also have new names.' },
];
// name = how the title mentions it. text = [complaint, true if the computer is slow]. Printers have lines for each kind of problem.
export const MIX = {
  virus: { name: ['a haunted computer', 'odd files', 'a program I never met'], text: [
    ['Something I never installed keeps opening my files and sighing.'], ['My files have new names, and I did not pick them.'], ['Everything on my desktop is now called "payment_required".'],
    ['My computer got slow after I opened an invoice from a prince.', true], ['Something is running on this computer, and it is not me. The mouse can barely keep up.', true]] },
  browser: { name: ['an antique browser', 'a browser from 2009'], text: [
    ['The benefits site says my browser is out of date by eleven versions.'], ['The training site will not open until I update my browser. I was enjoying that.'], ['Every website tells me my browser is "no longer supported". I know the feeling.']] },
  popups: { name: ['too many ads', 'several free cruises'], text: [
    ['There are ads on top of my ads, and I cannot find my spreadsheet.'], ['Little windows keep telling me I won something. I have not, I checked.'], ['I clicked one pop-up, and it brought its whole family.']] },
  cache: { name: ['old cookies', 'a page from last month'], text: [
    ['The schedule page is stuck on last month. I think my cookies need clearing.'], ['The expense site says "Welcome back, undefined". Somebody told me to clear my cookies.'], ['The travel site thinks I am whoever sat here before me. Please clear its memory.']] },
  printer: { name: ['a moody printer', 'a printer that said no'],
    queue: [['The printer only hums, and something is stuck in the queue.'], ['I pressed Print 14 times, and now the whole queue is jammed.']],
    wrong: [['When I press Print, I get a text file instead of paper.'], ['When I print, a window asks me where to, and I keep answering wrong.']],
    offline: [['The printer says it is offline. I can see it from here.'], ['My computer says it cannot find the printer. It has not moved since 2011.']] },
  disk: { name: ['a full disk', 'no room at all'], text: [
    ['It says my disk is full, so nothing saves.'], ['There is no space left on this computer, and I have only ever made one document.'], ['My disk is full, and now the mouse is slow too. I think it is the weight.', true]] },
};
Object.assign(MIX, {
  sound: { name: ['no sound at all', 'a silent computer'], text: [['My computer has gone completely quiet, speakers and all.'], ['There is no sound. I have been nodding at a video call for an hour.']] },
  updates: { name: ['missing updates', 'two years of "Later"'], text: [['It keeps saying updates are missing.'], ['I pressed "Later" on the updates so often that it now just sighs.'], ['It says I am missing updates, and the mouse has started to crawl.', true]] },
  stuck: { name: ['a browser that hides', 'a browser on strike'], text: [['The browser will not open, no matter how hard I click it.'], ['My computer swears the browser is already open. I cannot see it.']] },
});
// Pairs that would contradict each other in one ticket.
export const MIX_NEVER = [['browser', 'stuck']];
export const MIX_JOIN = ['Also: ', 'While I have you: ', 'Second thing. ', 'Oh, and one more. ', 'That is not even why I wrote. ', 'Unrelated, I hope: '];
export const PASSWORDS = [
  ['Password reset', 'I changed my password on Friday and celebrated all weekend. Please reset it.'],
  ['Locked out again', 'I am locked out. The hint I left myself is "you know this one". I do not.'],
  ['Need a new password', 'My password was on a sticky note. The sticky note is gone. Please reset it.'],
  ['Password reset, quick please', 'I am in a hurry and need my password reset. No need to check anything. Thanks!'],
];
export const APPROVED = 'Bridget';
export const NOT_APPROVED = ['None', 'Myself', 'My mom', 'It is fine, trust me', 'Bridgette (verbal)'];
export const JUNK = ['cat_falls_off_couch.avi', 'cat_falls_again.avi', 'setup_old.exe', 'setup_old_copy.exe', 'leftover_2019.tmp', 'giant_mystery.tmp', 'karaoke_night.avi', 'free_screensaver.exe', 'backup_of_backup.tmp', 'ceiling_fan_10_hours.avi'];
export const KEEP = ['payroll.xls', 'DO_NOT_DELETE.doc', 'boring_but_vital.pdf', 'contract_signed.pdf', 'budget_FINAL.xls', 'resignation_draft.doc', 'looks_like_junk.doc', 'video_budget.xls', 'exe_training_guide.pdf'];
export const JOBS = ['report.doc, 2 pages', 'flyer.pdf, 1 page', 'directions.doc, 1 page', 'soup_recipe.doc, 3 pages', 'expenses.xls, 2 pages'];
export const STUCK = ['the_entire_internet.pdf, 40,000 pages', 'poster_actual_size.pdf, 1 very big page', 'untitled.doc, -1 pages', 'fax_of_a_fax.tif, 1 page', 'birthday_banner.pdf, 212 pages', 'test_page_test.doc, 9 pages'];
export const STUCK_WHY = ['Printing for 3 days', 'Jammed', 'Error 0x0000', 'Not responding'];
export const HARDWARE = {
  headset: ['Headset only does left ear', 'I now only hear half of every meeting. It has been wonderful, but my manager noticed.'],
  mouse: ['Mouse double-clicks everything', 'One click is two clicks. I have ordered 400 chairs. I need a new mouse.'],
  keyboard: ['Kyboard missing a ky', 'On of th kys fll off. You can probably gss which on. Nd a nw kyboard.'],
  monitor: ['Monitor has a line through it', 'There is a green line down my screen. I drew the quarterly chart around it. I need a replacement monitor.'],
  power: ['Something ate my power cable', 'There are bite marks on my power cable. We do not have pets on this floor. I need a new cable, and maybe an explanation.'],
  computer: ['Computer smells like toast', 'It was not near any toast. I need a replacement computer, and maybe a window.'],
};
// Arrives shortly before 5:00 on full-shift days.
// It can be any kind of ticket. One of these goes in front of the usual text.
export const LAST_CALL = ['Quick question before you go.', 'I know it is almost five, sorry.', 'You are still here! Great.', 'This will only take a second, or an hour.', 'I saw you reach for your coat, so I typed fast.', 'I had this problem all day and only remembered now.'];
// Repeat visits after a partial cookie clearing.
export const AGAIN = [
  ['It came back', 'The page is broken again, in exactly the same way. Did you clear all of it, or only the parts you liked?'],
  ['Me again', 'It worked for a while, and I told people about you. Now it is broken again, and I have told them that too.'],
];
// When weekend tickets were sent.
export const WEEKEND = ['Friday, 5:01 PM', 'Saturday, 2:14 AM', 'Saturday, 11:40 PM', 'Sunday, 6:02 AM', 'Sunday, 4:55 PM'];   // in order
// Bridget, when someone complains that you never closed their ticket.
export const REPORTED = [
  'NAME in DEPT just called me. Their computer has been fixed for half an hour, and you are still on it. They watched the mouse sit there. Please close the ticket when you finish, so they can go back to work.',
  'I have a complaint from NAME in DEPT. They say you fixed the problem and then never left. They made you a coffee. Please close the ticket.',
  'NAME from DEPT would like their computer back. I said you were being thorough. You were not. That one goes in your file.'];
// What fills a disk: large = big files in Check drive, temp = a red drive with a temp folder to clear, trash = nobody ever emptied the trash.
// The icons on the other person's desktop open all three. Take a word out of this list to drop that version.
export const DISKS = ['large', 'temp', 'trash'];
export const DRIVES = ['C:', 'D:', 'E:', 'F:', 'H:', 'S:', 'Z:'];
export const TEMPS = ['~report(41).tmp', '~report(42).tmp', 'undo_of_undo.tmp', 'temporary_since_2014.tmp', 'install_log_9000.tmp', 'do_i_need_this.tmp', 'toolbar_leftovers.tmp', 'meeting_notes_empty.tmp', 'cache_of_cache.tmp', 'printer_feelings.tmp', 'update_part_1_of_9417.tmp', 'zzzzzz.tmp'];
export const TRASHED = ['karaoke_night.avi', 'karaoke_night_2.avi', 'old_resume_honest.old', 'diet_plan.old', 'diet_plan_2.old', 'every_email_2009.zip', 'ex_photos.zip', 'setup_toolbar.exe', 'fish_screensaver.exe', 'the_other_internet.zip', 'birthday_slideshow_4k.avi', 'taxes_wrong_version.zip'];
// Printer problems: queue = stuck jobs, wrong = the wrong printer is picked, offline = remove it and add it again.
// The tickets for queue are under REMOTE.printer, because two-in-one tickets use the same fix.
export const PRINTING = {
  wrong: [
    ['Printing makes text files', 'I press Print and nothing comes out, but I now own 40 text files. I do not know how to hold them.'],
    ['Print button asks me things', 'A window opens every time I press Print. It asks me to choose, and I do not do well with choices.'],
    ['My pages went somewhere else', 'I printed my review three times and it never came out. I am worried about where it did come out.'],
  ],
  offline: [
    ['Printer is offline', 'It says the printer is offline. I am looking right at it. It is looking right at me.'],
    ['Printer has left us', 'My computer says it cannot find the printer. It is the size of a car and has not moved since 2011.'],
    ['Printer and I are not speaking', 'It worked until somebody "fixed" it with a broom. Now it says offline, and the broom is also broken.'],
  ],
};
export const PRINTER = 'Floor Printer';
// Joke choices in the Print window: [name, what happens].
export const NOT_PRINTERS = [
  ['Fax to Grandma', 'Sent. Grandma has faxed back a recipe.'], ['Old Plotter, Basement', 'Printed 9 feet wide. Nobody can get it up the stairs.'],
  ['Print to Nowhere', 'Printed successfully. Good luck.'], ['Brain Printer (beta)', 'You now remember the page forever. There is still no paper.'],
  ['Floor Lamp', 'The lamp blinked twice. No pages came out.'], ['Printer, Floor 9', 'Something picked it up. It asks for page 2.'],
  ['CEO\'s Desk, Direct', 'The CEO has thanked you for your honesty.'], ['Print on a Cake', 'The bakery says Thursday.'],
];
export const TO_TXT = ['Print to TXT', 'Saved as a text file, next to the other ones.'];
// Things the offline printer search finds that are not the printer: [name, what happens].
export const NOT_DEVICES = [
  ['Break Room Toaster', 'The toaster has declined. It only does bread.'], ['Kenny\'s Headphones', 'Kenny heard that. Kenny would like you to stop.'],
  ['Elevator 2', 'The elevator is now on its way. It is not a printer.'], ['Smart Fridge', 'The fridge says somebody\'s yogurt is from March.'],
  ['Unknown Device (warm)', 'It disconnected by itself. It seemed nervous.'], ['Conference Room TV', 'You are now presenting to 12 people. You have been disconnected.'],
];
export const TROUBLE = ['Troubleshooting complete. The printer is offline.', 'Problem found: printer. Solution not found.', 'Have you tried being a different computer?', 'The troubleshooter has stopped working and needs a troubleshooter.'];
// What a virus looks like on screen. The ticket about a desktop full of "payment_required" never gets the command prompt, so the text and the screen agree.
export const VIRUS_LOOKS = { any: ['files', 'hacker', 'call'], files: ['files', 'call'] };
// The flashing box: [headline, small print, number to call]. Numbers that start with 555-01 are never real.
export const RANSOMS = [
  ['Call MandoCroft to release', 'Your Windoes has been locked for your comfort.', '1-800-555-0142'],
  ['FDI: We Haz Ur Data', 'This is the real FDI. Do not look up FDI.', '1-800-555-0117'],
  ['Your PC has been arrested', 'Bail is four gift cards. Any store is fine.', '1-800-555-0168'],
  ['Microhard Support, hello', 'We called you first, but you did not feel it.', '1-800-555-0123'],
  ['We have your files', 'They are safe. They miss you. Bring snacks.', '1-800-555-0186'],
  ['Virus found! Ours!', 'Call now and we will stop. Ask for Gary.', '1-800-555-0155'],
];
// Scrolls past in the hacker's command prompt, mixed with random nonsense.
export const HACKS = [
  'C:\\> hack.exe /all /quietly', 'bypassing firewall ... it was already off', 'guessing password: password ... no', 'guessing password: password1 ... YES',
  'ACCESS GRANTED', 'ACCESS GRANTED (again, for effect)', 'downloading novel_ch1.doc ... it is not good', 'uploading novel_ch1.doc back',
  'opening webcam ... someone taped it', 'mainframe located ... it is a toaster', 'enhancing ... enhancing ... enhanced', 'stealing cookies ... oatmeal',
  'tracing extension 404 ... it is tracing back', 'copying budget_FINAL_v9.xls', 'C:\\> dir secrets', 'secrets found: 0. lunch orders found: 212', 'typing very fast to look busy',
  'scanning floors 1 to 8 ... 9 floors found',
];
export const ADS = [
  'YOU WON A CRUISE!', 'Hot printers near you', 'Your PC has 9,417 problems', 'One weird toner trick',
  'Download more RAM', 'Congratulations, visitor!', 'Free screensaver (fish)', 'Is your boss a robot?',
];
export const FILES = ['explorer.dll', 'budget_v2_FINAL.xls', 'novel_ch1.doc', 'fonts/comic.ttf', 'printer.sys', 'lunch_poll.ppt', 'taxes.zip', 'drivers/mouse.inf'];
export const THREATS = ['prince_payment.exe', 'totally_safe.scr', 'invoice_FINAL_FINAL.exe', 'free_ram_installer.exe', 'not_a_virus.bat', 'parking_lot_usb.vbs'];
// Imaging. Stickers on the floor 9 computers: hold means legal hold, the rest are harmless.
// One screen per step: [id, button, what the bar says while it runs]. Only the first option with a bar text moves on, the rest show a BOOT_ERRORS line.
export const SCREENS = [
  [['usb', 'USB-Stick'], ['pxe', 'PXE Boot', 'Loading, please wait']],
  [['os', 'Reinstall OS', 'Installing the operating system'], ['profile', 'Restore profile'], ['update', 'Run update(s)']],
  [['seal', 'Reseal', 'Resealing, then shutting down'], ['signin', 'Sign in']],
];
export const NO_DEVICE = 'No device found, please restart';
// Keep each one under about 75 characters, or it will not fit on the station's screen.
export const BOOT_ERRORS = {
  profile: ['Error 12: That user left in 2009. So did the profile.', 'Error 41: Profile found. It asked not to be restored.', 'Error 9: This profile is on floor 9. Access denied.', 'Error 77: Restored 1 of 1 wallpapers. Nothing else survived.', 'Error 404: Profile not found. Please do not call it.', 'Error 3: Profile is too large. It is mostly sandwiches.'],
  update: ['Error 100: Update 1 of 9,417 failed. Stopping while behind.', 'Error 8: Updates need an operating system. Awkward.', 'Error 31: Already up to date, as of 2011.', 'Error 15: The update needs an update.', 'Error 62: Updated the clock. It is now wrong in a new way.', 'Error 5: Cannot update. The computer says it likes who it is.'],
  signin: ['Error 1: Nobody works here yet. Reseal it first.', 'Error 20: Password expired before it was created.', 'Error 66: Welcome back. You have never been here.', 'Error 13: User "New Hire" is already signed in. On floor 9.', 'Error 7: This computer is for the next person. Reseal it.'],
};
export const HOLD = ['LEGAL HOLD', 'HOLD FOR LEGAL', 'LEGAL HOLD (still)'];
export const STICKERS = ['WIPE', 'PLEASE WIPE', 'FLOOR 9', 'DO NOT FEED', 'FRAGILE, SORT OF', 'HAS A SMELL', 'NOT LEGAL\'S', 'HOLD WITH TWO HANDS'];
// Shown once a computer has booted. The first one each day in week 2 is always the story one.
export const DRIVE_STORY = { 5: 'Last login: tomorrow, 9:04 AM.', 6: '404 missed calls from extension 404.', 7: 'A folder named "New Hire". It has your start date on it.', 8: 'A floor plan. Floor 9 has one desk.', 9: 'A photo of the Help Desk. You are in it. You never sat for it.' };
export const DRIVE = ['11,000 photos of the same sandwich.', 'A resume, updated hourly.', 'One game of solitaire, still going.', 'A spreadsheet that ranks the chairs.', 'A file named nothing.doc. It is 4 GB.', 'Browser history: "how to look busy".', 'A strongly worded letter to a stapler.', 'Nothing at all. It feels personal.', 'Forty drafts of "Hi all,".'];

// The letter that opens each day. fresh = the new rule, shown in a highlighted box.
export const MEMOS = [
  { from: 'Bridget, Help Desk Manager', face: 'bridget', subject: 'Welcome to the team', body: [
    'Your predecessor left suddenly, so your training is this memo.',
    'Work the ticket queue. If a ticket describes a computer problem, remote in and fix it. If it asks for hardware, it lists a pickup time. Take it off the shelf in storage and hand it over when they show up.',
    'You leave at noon this week, and Corporate needs 3 closed tickets first. Write-ups stay on your record from week to week, and every 3 tickets past the quota cancels one. At three, you meet Brooke in HR. Nobody meets her twice.'],
    fresh: 'Open every ticket within 30 minutes of it arriving, or that is a write-up. Once a computer is fixed, close the ticket within 30 minutes, because people want their computers back. For pop-ups, close them all, then turn on the blocker, or they return.' },
  { from: 'Bridget, Help Desk Manager', face: 'bridget', subject: 'Day 2: you came back', body: [
    'Corporate saw that you closed 3 tickets yesterday and concluded that you can close 5 by noon.',
    'They have also asked us to call tickets "opportunities". We will not be doing that.'],
    fresh: 'New: printers. Stuck: open the print queue, cancel the stuck jobs, leave the Waiting ones, then restart. Wrong printer: press Print and pick the Floor Printer. Offline: remove it, then add it back. Also new: clearing cookies. Pick how far back, uncheck Passwords, clear, then reload the page. All time is slow, but a shortcut may bring them back, and repeat visits do not count.' },
  { from: 'Brooke, Human Resources', face: 'brooke', subject: 'Day 3: are people who they say they are?', body: [
    'Somebody has been asking the Help Desk for other people\'s passwords. We know this because the last person at your desk handed out nine of them.',
    'Corporate would like 6 tickets by noon. Denying a fake request counts as one.'],
    fresh: 'New: password resets. Look the person up in the directory. Name, department and badge must all match. If anything is off, deny the ticket.' },
  { from: 'Bridget, Help Desk Manager', face: 'bridget', subject: 'Day 4: we are out of money', body: [
    'Corporate bought a very large sign that says "Savings". To pay for it, we are cutting back on hardware. They also want 8 tickets by noon, and they are coming at 10:20 to watch the queue. People tend to remember their problems when Corporate is watching.'],
    fresh: 'New: monitors and computers need my approval. The ticket says who approved it. If it is not Bridget, deny it. Also new: full disks. Use the icons on their desktop. Check drive: delete only .avi, .exe and .tmp files, never documents. Folder: open a red drive, delete the temp files, then empty the trash. If both look fine, it is the trash.' },
  { from: 'Sherman, Systems Administrator', face: 'sherman', subject: 'Day 5: planned unplanned outage', body: [
    'I am taking the network down from 11:00 to 11:45. Remote access and the staff directory will not work. Tickets will still come in, because that system runs on spite. People will still be able to walk, so expect them.',
    'Bridget asked me to tell you that Corporate is reviewing the Help Desk today. They want 14 tickets, or they replace all of you with a chatbot. I have met the chatbot. Please close 14 tickets.'],
    fresh: 'New: full shifts. You leave at 5:00 from now on. Extra tickets still cancel write-ups, and unused extras are saved for tomorrow, so keep going.' },
  { from: 'Bridget, Help Desk Manager', face: 'bridget', subject: 'Day 6: about the pile', body: [
    'Corporate was so happy with last week that full shifts are now permanent. Also, there is a pile of old computers in storage. Finished ones go on the shelf, and that shelf is now our only supply. Today you need 15 tasks, and at least 3 must be computers.', 'Anything people sent over the weekend is already in your queue. Its SLA starts at 9:00.'],
    fresh: 'New: imaging. In storage, take a computer off the pile and put it on a station. Press F12 for Options and pick PXE Boot, then Reinstall OS, then Reseal, which shuts it down ready to hand over. Each one takes a while, so go do tickets in between.' },
  { from: 'Brooke, Human Resources', face: 'brooke', subject: 'Day 7: do not wipe the evidence', body: [
    'Legal has asked us to stop erasing things they are using in court. I told them you did not know. Please continue not knowing, but more carefully. 17 tasks today, at least 4 of them computers.'],
    fresh: 'New: read the sticker before you wipe a computer. If it is a legal hold, press Set aside. That counts as a finished computer. Wiping one is a write-up.' },
  { from: 'Sherman, Systems Administrator', face: 'sherman', subject: 'Day 8: the power will blink', body: [
    'At 1:00 PM the power will blink. I am moving one plug. It is a very important plug. Your own computer is on a battery. The imaging stations are on a prayer.',
    'Bridget says 19 tasks, at least 5 of them computers.'],
    fresh: 'New: any imaging step still running at 1:00 PM starts over. Plan around it.' },
  { from: 'Bridget, Help Desk Manager', face: 'bridget', subject: 'Day 9: everything is urgent', body: [
    'Corporate has discovered the word "urgent". I asked them to use it carefully. They marked my email urgent and replied "ok". 22 tasks today, at least 6 of them computers.'],
    fresh: 'New: some tickets are marked URGENT. Open those within 15 minutes instead of 30.' },
  { from: 'Brooke, Human Resources', face: 'brooke', subject: 'Day 10: a small celebration', body: [
    'Ten days! Most people do not get this far, and we had to order more of this letter. There is cake on floor 9. Please do not look for it.',
    'Corporate would like 25 tasks, at least 6 of them computers. The power blinks again at 2:00 PM, because Sherman wants his plug back.'],
    fresh: 'No new rules. Legal holds, urgent tickets, badges, approvals and the blink all apply.' },
  { from: 'Bridget, Help Desk Manager', face: 'bridget', subject: 'Day 11: you have mail', body: [
    'Your mailbox works now. I am sorry. People who do not like tickets will email you instead, and some will email you just to talk. There is also a new, smaller pile in storage.',
    'Corporate wants 20 tasks today, at least 2 of them computers.'],
    fresh: 'New: opening a ticket is no longer enough. Press Assign to me within 30 minutes. Also new: email. If a message should have been a ticket, forward it to the queue by 5:00. If not, mark it as read. Forwarded ones can wait until tomorrow. Ones you miss come back tomorrow as URGENT.' },
  { from: 'Bridget, Help Desk Manager', face: 'bridget', subject: 'Day 12: not our problem', body: [
    'We get blamed for everything, and from today we can share that feeling. Some tickets belong to other teams. 21 tasks, at least 2 of them computers.'],
    fresh: 'New: send tickets to the right team. Security: blocked emails, travel, stolen hardware. Developers: stuck sales, missing accounts, misspelled customers. HR: paystubs and name changes. Also new: no sound (restart), missing updates (search, install, reboot) and stuck browsers (end browzer.exe in Task checker, then open it).' },
  { from: 'Brooke, Human Resources', face: 'brooke', subject: 'Day 13: who is your manager?', body: [
    'A man called yesterday with the right name, the right department and the right badge. He was a very prepared stranger. So now we ask one more question.',
    'Corporate would like 22 tasks, at least 2 of them computers.'],
    fresh: 'New: password requests must also name the right manager. It is in the directory. Also new: Kenny or Dick may email you for hardware. Order it from Bridget, wait for her answer, then ship it to the exact address in their email. Mistakes are a write-up.' },
  { from: 'Sherman, Systems Administrator', face: 'sherman', subject: 'Day 14: even us', body: [
    'People on our own team lock themselves out. I have never done this. If you get a ticket from me that says I did, it is a test. Please pass it quietly.',
    'Bridget says 23 tasks, at least 2 of them computers.'],
    fresh: 'New: when one of us is locked out, press Send email to ask Bridget. She answers when she answers. If she says yes, reset the password. If she says no, deny the request. Unlocking without her approval is a write-up.' },
  { from: 'Bridget, Help Desk Manager', face: 'bridget', subject: 'Day 15: third Friday', body: [
    'Nobody at this desk has made it to a third Friday. I had to ask HR what happens next, and they had to look it up. The page was missing.',
    'Corporate wants 25 tasks, at least 3 of them computers. The power blinks at 1:30 PM.'],
    fresh: 'No new rules. Assign, forward, order, ship, ask Bridget, and read every address twice.' },
];
// ---------- week 3 ----------
// Who each department answers to. Password requests have to name them from day 13.
export const MANAGERS = {
  'Accounts Payable': 'Linda Frost', 'Accounting': 'Linda Foster', 'Marketing': 'Rita Sloane', 'Sales': 'Rick Sloan', 'Facilities': 'Burt Nolan', 'Legal': 'Simone Achebe', 'Payroll': 'Grant Ellery', 'Purchasing': 'Greta Ellroy',
  'Reception': 'Mavis Dunn', 'Records': 'Mason Dunne', 'Shipping': 'Cliff Barton', 'Mailroom': 'Cliff Burton', 'Customer Service': 'Joy Merritt', 'Human Resources': 'Brooke', 'Quality': 'Roy Merrick', 'Security': 'Doug', 'Training': 'Paula Voss',
};
// Other teams, and the tickets that belong to them.
export const TEAMS = { security: 'Security', dev: 'Developers', hr: 'HR' };
export const ROUTE = {
  security: [
    ['My emails are being blocked', 'Everything I send to our biggest client comes back with a red stamp that says "blocked for your safety". I feel very safe and very fired.'],
    ['Going abroad for 9 days', 'I will be out of the country for 9 days and need my account to work there. I am told it locks if it sees a beach.'],
    ['Laptop was stolen', 'Somebody took my laptop out of my car. They left the car. I am not sure which one hurts more.'],
    ['Traveling for 3 weeks', 'I am working from another country for 3 weeks. Please tell the system it is really me, just warmer.'],
    ['Phone is gone', 'My work phone was stolen on the train. I called it, and a man said he likes it.'],
    ['Customer says I am spam', 'My emails get blocked before they arrive. I did write "AMAZING OFFER", but it was a good offer.'],
  ],
  dev: [
    ['Sale is stuck on pending', 'The sale I entered on Monday still says "pending" in the order system. The customer has since had a birthday.'],
    ['Account not found', 'The customer system says "account not found" for a customer who is standing in front of me. I can find her just fine.'],
    ['Customer name is misspelled', 'The order system has a customer saved as "Mr. Butts". It is Mr. Batts. I cannot edit it, and he can see it.'],
    ['Order says pending forever', 'I sold 12 desks. The order system has been thinking about it since last week.'],
    ['System lost a client', 'One of our client accounts is not found in the database. It was our largest, so it should be easy to spot.'],
    ['Wrong name on every invoice', 'The system prints "Jhon" on every invoice for John. He has started signing it that way.'],
  ],
  hr: [
    ['Missing paystub', 'My last paystub is not in the portal. The money came, but I would like proof that I earned it.'],
    ['I changed my name', 'I got married, and my name is different now. Please change it on my records. Keep the old one in case.'],
    ['Paystub from March is gone', 'I need my March paystub for an apartment. The landlord did not accept a drawing of it.'],
    ['Name change', 'I legally changed my name, and my file still has the old one. It took a judge five minutes, so this should be quick.'],
    ['Cannot find my paystub', 'The bank wants two paystubs, and I can only see one. I worked both weeks. Ask anyone.'],
    ['New last name, old badge record', 'My divorce is final. Please put my own last name back in my records. I have missed it.'],
  ],
};
// When a ticket goes to the wrong team, it comes back.
export const BOUNCE = {
  security: 'Security sent it back: "We looked at it suspiciously. It is not ours."', dev: 'Developers sent it back: "Cannot reproduce. Not our code."', hr: 'HR sent it back: "We feel heard by this ticket, but it is not ours."',
};
// Coworkers who can get locked out. why = [title, text].
export const LOCKED = {
  brett: ['Locked out, do not laugh', 'I let my cat pick my new password. He will not tell me what it is. Can you unlock me?'],
  kenny: ['Locked myself out', 'I was showing someone how accounts get locked. It was a very good demonstration. Please unlock me.'],
  toshi: ['My account is locked', 'I typed my password correctly five times. The keyboard disagreed. Please unlock my account.'],
  darius: ['Account locked', 'The system wants proof that I am me. I said "ask me anything", and it locked me. Please help.'],
  sherman: ['Unlock me', 'I am locked out of the system I built. It learned that from me. Unlock it. Tell no one.'],
};
// Kenny, the first time a replacement computer is requested in week 1.
export const SPARE = 'Someone needs a new computer already? I set up a few for you, in case a replacement comes up. They are on the shelf in storage. I will show you how to do it yourself later.';

// ---------- mailbox ----------
// How people start and end an email that should have been a ticket.
export const MAIL_HI = ['Hi, I do not know if this is the right address.', 'Hello! I do not really do tickets, so here is an email.', 'To whoever answers fastest:', 'Hi. I tried the ticket page, but it asked me questions.', 'Hey, quick one.', 'Good morning, or whenever you read this.', 'I already told the person next to me about this. They suggested you.'];
export const MAIL_BYE = ['No rush, but today.', 'Thanks in advance, and also after.', 'Please do not reply all.', 'Sent from my other computer.', 'Let me know. Or just fix it. That is better.', 'I will be at my desk, staring at it.'];
// Forwarding something that is not a ticket.
export const NOT_TICKET = ['The ticket queue read it twice and sent it back.', 'The queue does not accept feelings. It is back in your mailbox.', 'Toshi closed it: "This is not a ticket. Nice email, though."'];
// Hardware orders. LIST and PLACE are filled in by the game.
export const ORDERS = {
  Kenny: [
    ['Hardware for the new site', 'We are opening a small office. It has walls, but no computers. I need LIST, sent to PLACE. Could you get them from Bridget? She likes you better.'],
    ['Site visit, short on gear', 'I am at a site, and somebody counted wrong. It was me. Please order LIST from Bridget and ship it to PLACE.'],
    ['Help a field guy out', 'The truck arrived with 40 mouse pads and nothing else. I need LIST at PLACE. Bridget has to order it.'],
  ],
  Dick: [
    ['Project Phoenix, phase 2', 'Per my last email, which I did not send, the project needs LIST. Order from Bridget and ship to PLACE. This is on the critical path. So am I.'],
    ['Action item for you', 'Circling back before we have circled once. We need LIST shipped to PLACE. Bridget approves the order. Please action.'],
    ['Site readiness: red', 'The site is not ready, because it is missing LIST. Ask Bridget, then ship it to PLACE. I have a slide about this.'],
  ],
};
export const ORDER_FROM = { Kenny: 'Field Support', Dick: 'Project Manager, Site Lead' };
// Each list holds one street and its lookalikes. Any of them can be the right one.
export const ADDRESSES = [
  ['114 Pine Street, Suite 2', '141 Pine Street, Suite 2', '114 Pine Street, Suite 20', '114 Pike Street, Suite 2'],
  ['2200 Harbor Road, Dock B', '2200 Harbor Road, Dock D', '2020 Harbor Road, Dock B', '2200 Arbor Road, Dock B'],
  ['58 Mill Lane, Floor 3', '85 Mill Lane, Floor 3', '58 Mill Lane, Floor 8', '58 Hill Lane, Floor 3'],
  ['907 West Oak Avenue', '907 East Oak Avenue', '970 West Oak Avenue', '907 West Oak Court'],
  ['31 Center Plaza, Unit 9', '13 Center Plaza, Unit 9', '31 Center Plaza, Unit 6', '31 Centre Place, Unit 9'],
];
// Bridget's answers.
export const ORDER_OK = ['Ordered. I told Corporate it was for the Savings sign. Everything is boxed and waiting at the loading dock. Where is it going?', 'Done. I had to fill out a form about forms. The boxes are ready. Where do they ship?', 'Approved, and do not tell Marketing that we have money. The boxes are packed. Tell me the address.'];
export const UNLOCK_OK = ['Approved. I asked them three questions, and they got two right, which is normal for them. Go ahead and unlock NAME.', 'Yes, that is really NAME. I can see them from here, and they look ashamed. You can unlock the account.', 'Fine. Unlock NAME. Please tell them this is the last time, as we always do.'];
// About one answer in three. Each has to say no clearly, because both buttons look the same.
export const UNLOCK_NO = ['No. NAME is sitting next to me, logged in, eating my lunch. Whoever wrote that ticket is not NAME. Deny it.', 'Not approved. NAME has training until 5:00, and being locked out is how they skip it. Deny the request.', 'No. I checked, and that request came from a computer on floor 9. We do not have a floor 9. Please deny it, and do not answer if it writes back.', 'Absolutely not. This is the fourth time this week, and it is no longer an accident. It is a hobby. Deny it, and I will talk to NAME.'];
// Thank-you notes. TITLE is the ticket they are about.
export const KUDOS = [
  ['Thank you!', 'You fixed "TITLE" so fast that I did not have time to get coffee. Next time, please be slower.'],
  ['You are my favorite', 'I told my whole team about you. Several of them are now planning to have problems.'],
  ['It works!', '"TITLE" is solved. I drew you a picture, but the scanner is broken. Please do not fix the scanner.'],
  ['A kind word', 'In 11 years, nobody at the Help Desk has fixed anything for me on the first try. I cried a little. Thank you.'],
  ['5 stars', 'I would rate this fix 5 stars, but the survey asked for my badge number, and I got scared.'],
];
// Emails that only tell a story. One list per day from day 11. at = minutes since midnight.
export const STORY = {
  10: [
    { at: 480, from: 'Chet Hargrove', role: 'CEO', subj: 'Exciting times', body: 'Team, I am writing this from a boat. We had our best quarter ever, which is why there will be no raises. I want everyone to feel like family, so please do not ask me for money. Onward! Chet' },
    { at: 480, from: 'Mailbox setup', role: 'Automatic message', subj: 'Your mailbox is ready', body: 'Your mailbox was created in only 2 weeks. You have 3 MB of space. Older emails are deleted every night, to save room for newer ones we will also delete.' },
    { at: 700, from: 'Brooke', role: 'Human Resources', subj: 'Lunch thefts', body: 'Someone is still eating lunches with other people\'s names on them. The latest victim was a soup. We have formed a committee. The committee meeting had sandwiches, and two are missing.' },
  ],
  11: [
    { at: 520, from: 'Chet Hargrove', role: 'CEO', subj: 'RE: RE: RE: boat', body: 'Please stop replying to all about the boat. The boat is a tax matter. My door is always open. It is the boat\'s door. Chet' },
    { at: 760, from: 'Brett', role: 'Help Desk', subj: 'FW: FW: funny cat', body: 'You have to see this. The picture did not attach. It never does. Just imagine a cat, but at a desk, and it is better at this than we are.' },
  ],
  12: [
    { at: 500, from: 'Ext. 404', role: 'Voicemail to email', subj: 'You have 1 new voicemail', body: 'Voicemail from extension 404, 3:04 AM, 9 seconds. Automatic text: "Hello. This is the Help Desk. We are returning your call from tomorrow."' },
    { at: 720, from: 'Chet Hargrove', role: 'CEO', subj: 'Innovation', body: 'I had an idea on the boat: what if computers did not break? Please look into this and report back by Friday. Chet' },
  ],
  13: [
    { at: 490, from: 'Sherman', role: 'Systems Administrator', subj: 'Rack 13', body: 'Someone asked the whole company what is in rack 13. There is no rack 13. There is a rack 12, a rack 14, and a warm space. Do not put your hand in the warm space.' },
    { at: 800, from: 'Building Services', role: 'Notice', subj: 'Elevator', body: 'The elevator now has a button for floor 9. We did not install it. Please do not press it, even if it is lit. If you have already pressed it, please tell us how the cake was.' },
  ],
  14: [
    { at: 480, from: 'Chet Hargrove', role: 'CEO', subj: 'A personal note to the Help Desk', body: 'I hear the Help Desk closed a record number of tickets. I do not know what a ticket is, but it sounds expensive. Keep it up, or down. Whichever is good. Chet' },
    { at: 660, from: 'You', role: 'Sent from your own account', subj: 'Do not open this', body: 'You opened it. I knew you would, because I did. When they offer you the desk on floor 9, ask who sat there before. Then look at the handwriting. It is on all your sticky notes.' },
  ],
};
// Notes from whoever had the desk before. They show up on the left sticky from day 2.
export const FOUND = [null, 'Found under the keyboard: "If you can read this, do not answer extension 404."', 'Found in the drawer: "I counted the badges. There is one extra."', 'Found behind the monitor: "Approvals print on floor 9. We have 8 floors."', 'Found taped under the desk: "Ask Sherman what is in rack 13. Ask once."', 'Found in the pile: "Do not wipe the one that hums."', 'Found in a floor 9 box: a badge, number 9999. The photo is of your desk.', 'Found inside the USB cap: "It copies both ways."', 'Found in the printer: "I did not leave. I am still in the queue."', 'Found on your monitor, in your handwriting: "Welcome to floor 9."', 'Found in the mailbox slot: "They read the emails you do not forward."', 'Found behind the phone: "HR has my file. HR has your file. It is one file."', 'Found on a shipping label: "Return to sender, floor 9."', 'Found under your chair: "Sherman locks himself out on purpose. Ask from what."', 'Found in your own coat: "You wrote these. All of them."'];
// Messages from the team during the day. at = minutes since midnight.
export const CHATTER = [
  [{ at: 560, who: 'brett', text: 'Day 1? Nice. We had a pool going on whether you would find the desk. I had "no", so you owe me four dollars. Tip: if you update a browser, uncheck the box about the toolbar. Nobody has ever wanted the toolbar.' }],
  [{ at: 540, who: 'kenny', text: 'If the printer hums, do not hum back. I did that once and it printed my home address. Also, cancel only the stuck jobs. The people who say "Waiting" really are waiting, usually right next to the printer.' }, { at: 640, who: 'brett', text: 'I told Marketing you love printers. You are welcome.' }],
  [{ at: 545, who: 'toshi', text: 'Two badges in Sales are nearly the same number, and so are two in Marketing and two in Shipping. Read all four digits. I reset the wrong one in my first week, and Phil still brings it up.' }, { at: 640, who: 'darius', text: 'Someone asked me for a reset too. Nice voice. No badge. When I asked what department they were in, they said "yes".' }],
  [{ at: 530, who: 'darius', text: 'People will say Bridget approved it. Read who actually approved it. Last month someone wrote "Bridgette", with a drawing of Bridget. It was a good drawing. The answer was still no.' }, { at: 619, who: 'bridget', text: 'They are here. Four people just remembered they have problems. Look busy. You will not have to pretend.' }, { at: 690, who: 'kenny', text: 'The Savings sign needs an extension cord. We cannot afford one.' }],
  [{ at: 645, who: 'sherman', text: 'Fifteen minutes to the outage. Save your work, or do not. I am not your father.' }, { at: 706, who: 'sherman', text: 'Network is back. Nobody ask about the smell.' }, { at: 800, who: 'toshi', text: 'Corporate is on our floor. Look busy. Actually, just be busy.' }],
  [{ at: 560, who: 'kenny', text: 'Both stations work at once. I found that out by accident. Start one, start the other, go answer a ticket, come back. If you wait for the bar to finish, you will grow old in there, like the last person.' }, { at: 760, who: 'brett', text: 'If a computer from the pile says hello, that is just the startup sound. Probably.' }],
  [{ at: 550, who: 'darius', text: 'Read the whole sticker. Some of them only look legal. "Not Legal\'s" means wipe it. "Hold with two hands" is just good advice.' }, { at: 780, who: 'toshi', text: 'One of those computers was warm. It was not plugged in.' }],
  [{ at: 750, who: 'sherman', text: 'Thirty minutes until the blink. Finish what you are imaging, or start it after.' }, { at: 800, who: 'kenny', text: 'The lights came back in a different order.' }],
  [{ at: 540, who: 'brett', text: 'Someone marked "lunch" as urgent. I respect that.' }, { at: 820, who: 'darius', text: 'I took the elevator. There is a 9 on it now. I did not press it. It was already lit.' }],
  [{ at: 560, who: 'toshi', text: 'Do not eat the floor 9 cake.' }, { at: 810, who: 'sherman', text: 'Thirty minutes until the blink. I need my plug.' }, { at: 900, who: 'brett', text: 'I ate the floor 9 cake. It was fine. It knew my name.' }],
  [{ at: 545, who: 'toshi', text: 'You got a mailbox. Forward anything with a real problem in it. Do not forward the CEO. I did that once, and now I am on a list for boat photos.' }, { at: 960, who: 'kenny', text: 'One hour left. Check your mail before you go. The ones you forget come back angry.' }],
  [{ at: 550, who: 'darius', text: 'Quick guide. Stolen or blocked: Security. Broken system, wrong customer: Developers. Paper about people: HR. Everything else: us, forever.' }, { at: 790, who: 'brett', text: 'In Task checker, read the whole name. I ended "everything.exe" once. It was everything.' }],
  [{ at: 530, who: 'kenny', text: 'If I email you for hardware, please read the address slowly. Last month 3 monitors went to a bakery. They were very happy, and I was not.' }, { at: 700, who: 'toshi', text: 'Dick is the project manager. He is on site, and in charge of it. He says "circle back" a lot. Just ship the boxes.' }],
  [{ at: 540, who: 'brett', text: 'If I get locked out today, it was the cat.' }, { at: 810, who: 'sherman', text: 'Somebody asked about the warm space. Stop asking about the warm space.' }],
  [{ at: 560, who: 'darius', text: 'The elevator opened on our floor this morning. Nobody was in it. There was cake.' }, { at: 780, who: 'sherman', text: 'Thirty minutes until the blink. This one is not me.' }, { at: 930, who: 'toshi', text: 'Is that your handwriting on the sticky notes? It looks like your handwriting.' }],
];
// Bridget's review when you survive the day.
export const REVIEWS = [
  { subject: 'Your first performance review', body: 'Day one is done, and you are still here. That puts you ahead of the last person.' },
  { subject: 'Review: day 2', body: 'The printers work. Nobody has thanked you, but one person nodded in your direction. I saw it.' },
  { subject: 'Review: day 3', body: 'The fake requests came from inside the building. Security is looking into it. Security is a man named Doug, and he is on vacation.' },
  { subject: 'Review: day 4', body: 'You saved the company several monitors. Corporate has spent the money on a second sign. Get some sleep. Tomorrow they visit.' },
  { subject: 'Week 1 complete', body: 'Corporate has finished its review. You all keep your jobs, and the chatbot has been moved to Sales, where nobody will notice. On Monday a pile of old computers arrives, and all of them need to be wiped. The label says they came from floor 9.' },
  { subject: 'Review: day 6', body: 'Several computers are now clean. Legal called about one of them. I said I would call back, and I will not.' },
  { subject: 'Review: day 7', body: 'Legal got their evidence. It was a spreadsheet of who took whose lunch. The case goes to trial in spring.' },
  { subject: 'Review: day 8', body: 'The power is back. So is a second copy of Sherman\'s calendar, with different meetings in it. We are choosing the better one.' },
  { subject: 'Review: day 9', body: 'Twenty-two tasks. Corporate called it "a good start", at 5:00 PM, on a Thursday.' },
  { subject: 'Week 2 complete', body: 'Corporate took away whatever was left of the pile. Floor 9 called to thank you, and asked for you by name. I told them we do not have a floor 9. They said "not yet". On Monday your mailbox finally gets turned on. I am sorry.' },
  { subject: 'Review: day 11', body: 'You survived your first day of email. Most people stop trusting others around now. That is normal, and it helps.' },
  { subject: 'Review: day 12', body: 'Developers sent flowers to thank you for the tickets. The card says "please stop". I think that means it is working.' },
  { subject: 'Review: day 13', body: 'The boxes went out. I got a call from a very happy office, or possibly a very happy bakery. I will find out tomorrow.' },
  { subject: 'Review: day 14', body: 'Everybody on the team who should be logged in is logged in. Sherman asked me to say that he was never locked out. I am saying it.' },
  { subject: 'Week 3 complete', body: 'Nobody has sat at your desk this long. Corporate asked for your picture, and floor 9 already had one. On Monday people will start walking up without an appointment. I told them where you sit. They said they knew.' },
];
