// All the writing and tuning for the game lives here.
export const CFG = {
  open: 480, close: 1020,      // 8:00 to 17:00, in minutes
  rate: 1.6,                   // in-game minutes per real second
  ahem: 18, patience: 70,      // minutes before a visitor clears their throat, and leaves
  strikes: 3,
  steps: [4, 12, 5],           // real seconds for PXE Boot, Modern Image, Reseal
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
  firstBy: 30,                 // the first ticket arrives within this many minutes of 8:00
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
    rules: 'Printers: cancel stuck jobs, restart. Cookies: keep the passwords.' },
  { quota: 6, close: 720, rate: 1.4, patience: 58, last: 660, pickup: 60, mix: ['remote', 'password', 'hw', 'password', 'remote', 'printer', 'hw', 'password'], frauds: 2, tools: ['virus', 'browser', 'cache', 'printer'],
    rules: 'Passwords: name, dept and badge must all match the directory. If not, deny.' },
  { quota: 8, close: 720, rate: 1.25, patience: 50, last: 585, rush: [620, 7], pickup: 55, mix: ['disk', 'hw', 'password', 'remote', 'hw', 'disk', 'remote', 'password', 'remote', 'hw', 'printer'], frauds: 1, approvals: true, tools: ['virus', 'browser', 'cache', 'printer', 'disk'],
    rules: 'Monitors and computers: Bridget approves, or deny. Disks: delete .avi .exe .tmp only.' },
  { quota: 14, rate: 1.5, patience: 60, last: 860, pickup: 75, mix: ['remote', 'hw', 'combo', 'password', 'hw', 'disk', 'password', 'hw', 'remote', 'combo', 'hw', 'printer', 'remote'], frauds: 1, approvals: true, outage: [660, 705], tools: ['virus', 'browser', 'cache', 'printer', 'disk'],
    rules: 'Stay until 5:00. Outage 11:00 to 11:45. Check badges and approvals. Keep documents.' },
  // Week 2: imaging. pile = old computers delivered, image = how many must be dealt with, holds = how many carry a legal hold,
  // urgent = tickets with the short SLA, blink = minute the power flickers. quota counts tickets and computers together.
  { quota: 15, rate: 1.65, patience: 64, last: 860, pickup: 75, mix: ['remote', 'hw', 'printer', 'password', 'remote', 'hw', 'disk', 'remote', 'password', 'combo'], frauds: 1, approvals: true, pile: 5, image: 3, tools: ['virus', 'browser', 'cache', 'printer', 'disk'],
    rules: '3 of them computers. Order: PXE Boot, Modern Image, Reseal.' },
  { quota: 17, rate: 1.6, patience: 64, last: 860, pickup: 75, mix: ['disk', 'password', 'hw', 'remote', 'combo', 'hw', 'printer', 'remote', 'password', 'hw', 'remote'], frauds: 1, approvals: true, pile: 6, image: 4, holds: 2, tools: ['virus', 'browser', 'cache', 'printer', 'disk'],
    rules: '4 of them computers. Legal hold sticker: set it aside, never wipe it.' },
  { quota: 19, rate: 1.45, patience: 62, last: 870, pickup: 75, mix: ['remote', 'hw', 'password', 'printer', 'combo', 'hw', 'disk', 'password', 'remote', 'hw', 'remote', 'printer', 'combo'], frauds: 1, approvals: true, pile: 7, image: 5, holds: 2, blink: 780, tools: ['virus', 'browser', 'cache', 'printer', 'disk'],
    rules: '5 of them computers. Power blinks at 1:00. Set aside legal holds.' },
  { quota: 22, rate: 1.25, patience: 60, last: 880, pickup: 75, mix: ['remote', 'password', 'hw', 'disk', 'remote', 'combo', 'hw', 'printer', 'password', 'remote', 'hw', 'disk', 'combo', 'remote', 'password', 'printer'], frauds: 2, approvals: true, pile: 8, image: 6, holds: 2, urgent: 4, tools: ['virus', 'browser', 'cache', 'printer', 'disk'],
    rules: '6 of them computers. Urgent tickets: open within 15 minutes.' },
  { quota: 25, rate: 1.2, patience: 60, last: 880, pickup: 75, mix: ['remote', 'hw', 'password', 'combo', 'printer', 'remote', 'hw', 'disk', 'password', 'combo', 'remote', 'hw', 'printer', 'password', 'remote', 'hw', 'disk'], frauds: 2, approvals: true, pile: 9, image: 6, holds: 3, urgent: 4, blink: 840, tools: ['virus', 'browser', 'cache', 'printer', 'disk'],
    rules: '6 of them computers. Power blinks at 2:00. Every rule applies.' },
];
export const ITEMS = {
  headset: 'Headset', mouse: 'Mouse', keyboard: 'Keyboard', monitor: 'Monitor', computer: 'Computer', power: 'Power cable',
};
// art = which user-N.png they use. badge is what the directory says.
export const USERS = [
  { name: 'Pat Mullins', dept: 'Accounts Payable', art: 1, badge: '3317' },
  { name: 'Dana Whitlock', dept: 'Marketing', art: 2, badge: '4052' },
  { name: 'Gus Ferraro', dept: 'Facilities', art: 3, badge: '1186' },
  { name: 'Lorraine Oates', dept: 'Legal', art: 4, badge: '2740' },
  { name: 'Marcus Tibbs', dept: 'Sales', art: 1, badge: '5529' },
  { name: 'Wendy Cho', dept: 'Payroll', art: 2, badge: '3861' },
  { name: 'Phil Banks', dept: 'Sales', art: 3, badge: '5593' },
  { name: 'Irene Vasquez', dept: 'Purchasing', art: 4, badge: '6204' },
  { name: 'Todd Nyberg', dept: 'Marketing', art: 1, badge: '4025' },
  { name: 'Shauna Pike', dept: 'Reception', art: 2, badge: '1009' },
  { name: 'Walt Greer', dept: 'Shipping', art: 3, badge: '7718' },
  { name: 'Nadia Karim', dept: 'Accounting', art: 4, badge: '3371' },
  { name: 'Bev Stanton', dept: 'Records', art: 2, badge: '8086' },
  { name: 'Curtis Lamb', dept: 'Shipping', art: 1, badge: '7781' },
];
// Names used by some fake password requests. None of them are in the directory.
export const STRANGERS = ['Todd Nyborg', 'Patrick Mullins', 'Wanda Cho', 'Regional Manager', 'Carl From Upstairs'];
// A true at the end means the computer is slow: the mouse lags on it until it is fixed.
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
export const COMBOS = [
  { fixes: ['cache', 'popups'], title: 'Cookies, and also ads', text: 'The supply site keeps showing me an old page, and the ads on top of it are very new. I need the cookies cleared and the ads gone.' },
  { fixes: ['virus', 'popups'], title: 'Clicked one tiny thing', text: 'I clicked an ad. Now there are pop-ups everywhere, and also my files have new names. I would like both of those undone.' },
  { fixes: ['browser', 'popups'], title: 'Ads on my antique browser', text: 'The payroll site says my browser is too old, but I can barely read that because of all the pop-ups.' },
  { fixes: ['virus', 'browser'], title: 'Everything at once', text: 'My browser is too old for the benefits site, so I got a new one from a site called free-browzer. Now something is renaming my files.' },
  { fixes: ['printer', 'virus'], title: 'Printer has demands', text: 'The print queue is stuck, and the last thing it printed was a ransom note. My files also have new names.' },
];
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
export const LAST_CALL = ['Quick question before you go', 'I know it is almost five. It is only a small thing. It is several small things, and they are all on my screen.'];
// Repeat visits after a partial cookie clearing.
export const AGAIN = [
  ['It came back', 'The page is broken again, in exactly the same way. Did you clear all of it, or only the parts you liked?'],
  ['Me again', 'It worked for a while, and I told people about you. Now it is broken again, and I have told them that too.'],
];
// When weekend tickets were sent.
export const WEEKEND = ['Saturday, 2:14 AM', 'Saturday, 11:40 PM', 'Sunday, 6:02 AM', 'Sunday, 4:55 PM', 'Friday, 5:01 PM'];
// Bridget, when someone complains that you never closed their ticket.
export const REPORTED = [
  'NAME in DEPT just called me. Their computer has been fixed for half an hour, and you are still on it. They watched the mouse sit there. Please close the ticket when you finish, so they can go back to work.',
  'I have a complaint from NAME in DEPT. They say you fixed the problem and then never left. They made you a coffee. Please close the ticket.',
  'NAME from DEPT would like their computer back. I said you were being thorough. You were not. That one goes in your file.'];
export const ADS = [
  'YOU WON A CRUISE!', 'Hot printers near you', 'Your PC has 9,417 problems', 'One weird toner trick',
  'Download more RAM', 'Congratulations, visitor!', 'Free screensaver (fish)', 'Is your boss a robot?',
];
export const FILES = ['explorer.dll', 'budget_v2_FINAL.xls', 'novel_ch1.doc', 'fonts/comic.ttf', 'printer.sys', 'lunch_poll.ppt', 'taxes.zip', 'drivers/mouse.inf'];
export const THREATS = ['prince_payment.exe', 'totally_safe.scr', 'invoice_FINAL_FINAL.exe', 'free_ram_installer.exe', 'not_a_virus.bat', 'parking_lot_usb.vbs'];
// Imaging. Stickers on the floor 9 computers: hold means legal hold, the rest are harmless.
export const STEPS = ['PXE Boot', 'Modern Image', 'Reseal'];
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
    fresh: 'New: printers. Remote in, open the print queue, cancel every job that is stuck, then restart the printer. Leave the ones that say Waiting. Also new: clearing cookies. Pick how far back, uncheck Passwords, clear, then reload the page. All time is slow, but a shortcut may bring them back, and repeat visits do not count.' },
  { from: 'Brooke, Human Resources', face: 'brooke', subject: 'Day 3: are people who they say they are?', body: [
    'Somebody has been asking the Help Desk for other people\'s passwords. We know this because the last person at your desk handed out nine of them.',
    'Corporate would like 6 tickets by noon. Denying a fake request counts as one.'],
    fresh: 'New: password resets. Look the person up in the directory. Name, department and badge must all match. If anything is off, deny the ticket.' },
  { from: 'Bridget, Help Desk Manager', face: 'bridget', subject: 'Day 4: we are out of money', body: [
    'Corporate bought a very large sign that says "Savings". To pay for it, we are cutting back on hardware. They also want 8 tickets by noon, and they are coming at 10:20 to watch the queue. People tend to remember their problems when Corporate is watching.'],
    fresh: 'New: monitors and computers need my approval. The ticket says who approved it. If it is not Bridget, deny it. Also new: full disks. Delete .avi, .exe and .tmp files, and never touch documents.' },
  { from: 'Sherman, Systems Administrator', face: 'sherman', subject: 'Day 5: planned unplanned outage', body: [
    'I am taking the network down from 11:00 to 11:45. Remote access and the staff directory will not work. Tickets will still come in, because that system runs on spite. People will still be able to walk, so expect them.',
    'Bridget asked me to tell you that Corporate is reviewing the Help Desk today. They want 14 tickets, or they replace all of you with a chatbot. I have met the chatbot. Please close 14 tickets.'],
    fresh: 'New: full shifts. You leave at 5:00 from now on. Extra tickets still cancel write-ups, and unused extras are saved for tomorrow, so keep going.' },
  { from: 'Bridget, Help Desk Manager', face: 'bridget', subject: 'Day 6: about the pile', body: [
    'Corporate was so happy with last week that full shifts are now permanent. Also, there is a pile of old computers in storage. Finished ones go on the shelf, and that shelf is now our only supply. Today you need 15 tasks, and at least 3 must be computers.', 'Anything people sent over the weekend is already in your queue. Its SLA starts at 9:00.'],
    fresh: 'New: imaging. In storage, take a computer off the pile and put it on a station. Plug in the USB stick, then run PXE Boot, Modern Image and Reseal, in that order. Each one takes a while, so go do tickets in between.' },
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
];
// Notes from whoever had the desk before. They show up on the left sticky from day 2.
export const FOUND = [null, 'Found under the keyboard: "If you can read this, do not answer extension 404."', 'Found in the drawer: "I counted the badges. There is one extra."', 'Found behind the monitor: "Approvals print on floor 9. We have 8 floors."', 'Found taped under the desk: "Ask Sherman what is in rack 13. Ask once."', 'Found in the pile: "Do not wipe the one that hums."', 'Found in a floor 9 box: a badge, number 9999. The photo is of your desk.', 'Found inside the USB cap: "It copies both ways."', 'Found in the printer: "I did not leave. I am still in the queue."', 'Found on your monitor, in your handwriting: "Welcome to floor 9."'];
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
];
