// Utanabi's front door, as utanabi.com has it (frontend/src/lib/frontPage.ts and downloads.ts in the app): the
// greeting, the line its stage sings, and where each app downloads from. The line is written for the page, never a
// real song's.

export const webApp = 'https://utanabi.com';
export const downloadPage = 'https://utanabi.com/download';
export const releases = 'https://github.com/JasonPKnoll/utanabi-releases/releases/latest';

// A file of the latest release, by the name without its version that every release also publishes it under.
export const latestFile = (name: string) => `${releases}/download/${name}`;

export type DownloadFile = { label: string; file: string };
export type PlatformId = 'mac' | 'windows' | 'linux' | 'android';
export type Platform = {
	id: PlatformId;
	name: string;
	runsOn: string;
	file: DownloadFile;
	// Other packages, as small links under the button.
	also: DownloadFile[];
};

// One download each. Homebrew, the install script, and the rest are on utanabi.com/download.
export const platforms: Platform[] = [
	{
		id: 'mac',
		name: 'Mac',
		runsOn: 'macOS 12 or later',
		file: { label: '.zip', file: 'Utanabi-macos.zip' },
		also: []
	},
	{
		id: 'windows',
		name: 'Windows',
		runsOn: 'Windows 10 or 11',
		file: { label: '.exe', file: 'Utanabi-windows-x64-setup.exe' },
		also: []
	},
	{
		id: 'linux',
		name: 'Linux',
		runsOn: '64-bit, GTK 4',
		file: { label: 'AppImage', file: 'Utanabi-linux-x86_64.AppImage' },
		also: [
			{ label: '.deb', file: 'utanabi_amd64.deb' },
			{ label: '.rpm', file: 'utanabi.x86_64.rpm' }
		]
	},
	{
		id: 'android',
		name: 'Android',
		runsOn: 'Android 5 or later',
		file: { label: '.apk', file: 'Utanabi-android.apk' },
		also: []
	}
];

// The visitor's own device, for the one big button: an iPhone or iPad (iPadOS reports a Mac, with a touch screen),
// one of the platforms, or null for one that has no app (a Chromebook) or can't be told.
export function visitorPlatform(userAgent: string, touchPoints: number): PlatformId | 'iphone' | null {
	if (/iPhone|iPad|iPod/.test(userAgent) || (userAgent.includes('Macintosh') && touchPoints > 1)) return 'iphone';
	if (/Android/.test(userAgent)) return 'android';
	if (/CrOS/.test(userAgent)) return null;
	if (/Macintosh|Mac OS X/.test(userAgent)) return 'mac';
	if (/Windows/.test(userAgent)) return 'windows';
	if (/Linux|X11/.test(userAgent)) return 'linux';
	return null;
}

export type Greeting = { ja: string; en: string };

// Good morning from 5, good afternoon from 11, good evening from 5 in the afternoon; New Year's from the 1st to the
// 3rd of January, whatever the hour.
export function greeting(at: Date): Greeting {
	if (at.getMonth() === 0 && at.getDate() <= 3) return { ja: '明けまして​おめでとう', en: 'Happy New Year' };
	const hour = at.getHours();
	if (hour >= 5 && hour < 11) return { ja: 'おはよう', en: 'Good morning' };
	if (hour >= 11 && hour < 17) return { ja: 'こんにちは', en: 'Good afternoon' };
	return { ja: 'こんばんは', en: 'Good evening' };
}

export type Ruby = { text: string; reading: string };
export type StageWord = { ruby: Ruby[]; text: string; kind: string; meaning: string; from?: string };
export type StagePiece = { word?: StageWord; start: number; end: number };

function word(text: string, reading: string, rest: string, kind: string, meaning: string, from?: string): StageWord {
	const ruby: Ruby[] = [{ text, reading }];
	if (rest) ruby.push({ text: rest, reading: '' });
	return { ruby, text: text + rest, kind, meaning, from };
}

export const stageLine: { before: Ruby[]; pieces: StagePiece[]; english: string } = {
	before: [
		{ text: '遠', reading: 'とお' },
		{ text: 'くで', reading: '' },
		{ text: '鳴', reading: 'な' },
		{ text: 'る　', reading: '' },
		{ text: '祭', reading: 'まつ' },
		{ text: 'りの', reading: '' },
		{ text: '音', reading: 'おと' }
	],
	pieces: [
		{ word: word('夜空', 'よぞら', '', 'Noun', 'night sky'), start: 0, end: 700 },
		{ word: word('に', '', '', 'Particle', 'in, on, at'), start: 700, end: 950 },
		{ word: word('咲', 'さ', 'いた', 'Verb, past', 'bloomed', '咲く, to bloom'), start: 950, end: 1800 },
		{ start: 1800, end: 2200 },
		{ word: word('光', 'ひかり', '', 'Noun', 'light'), start: 2200, end: 2900 },
		{ word: word('の', '', '', 'Particle', 'of, ’s'), start: 2900, end: 3150 },
		{ word: word('歌', 'うた', '', 'Noun', 'song'), start: 3150, end: 4000 }
	],
	english: 'The song of light that bloomed in the night sky'
};

export const stageLength = stageLine.pieces.reduce((end, piece) => Math.max(end, piece.end), 0);

// How far each piece of the line is sung at elapsed milliseconds, from 0 to 1.
export function stageSung(elapsed: number): number[] {
	return stageLine.pieces.map((piece) => {
		if (elapsed <= piece.start) return 0;
		if (elapsed >= piece.end) return 1;
		return (elapsed - piece.start) / (piece.end - piece.start);
	});
}

// The show's words: the line's as the sweep reaches them, then the festival's between.
export type ShowWord = { text: string; reading: string; meaning: string };
export const lineWords: { at: number; word: ShowWord }[] = [
	{ at: 0, word: { text: '夜空', reading: 'よぞら', meaning: 'night sky' } },
	{ at: 950, word: { text: '咲いた', reading: 'さいた', meaning: 'bloomed' } },
	{ at: 2200, word: { text: '光', reading: 'ひかり', meaning: 'light' } },
	{ at: 3150, word: { text: '歌', reading: 'うた', meaning: 'song' } }
];
export const festivalWords: ShowWord[] = [
	{ text: '花火', reading: 'はなび', meaning: 'fireworks' },
	{ text: '星', reading: 'ほし', meaning: 'star' },
	{ text: '祭り', reading: 'まつり', meaning: 'festival' },
	{ text: '音', reading: 'おと', meaning: 'sound' },
	{ text: '夜', reading: 'よる', meaning: 'night' }
];

const showKey = 'utanabi.fireworks';

export function loadShowPaused(): boolean {
	try {
		return localStorage.getItem(showKey) === 'paused';
	} catch {
		return false;
	}
}

export function saveShowPaused(paused: boolean) {
	try {
		localStorage.setItem(showKey, paused ? 'paused' : 'playing');
	} catch {
		// The choice lasts only while the page is open.
	}
}

// Which browser an iPhone or iPad visitor is in, as utanabi.com reads it (iosBrowser in the app's lib/install.ts), for
// Add to Home Screen, which is Safari's: another browser has its own way or none, and an app's own browser (a link
// opened in Instagram, TikTok) has none at all. Brave and Safari's own view in an app say nothing, so they're Safari.
// Null off an iPhone or iPad; iPadOS reports a Mac, with a touch screen.
export type IosBrowser = { kind: 'safari' } | { kind: 'browser' | 'app'; name: string };

const iosApps: [RegExp, string][] = [
	[/Instagram/, 'Instagram'],
	[/FBAN|FBAV|FB_IAB|FBIOS/, 'Facebook'],
	[/musical_ly|BytedanceWebview|TikTok/i, 'TikTok'],
	[/\bLine\//, 'LINE'],
	[/LinkedInApp/, 'LinkedIn'],
	[/Snapchat/, 'Snapchat'],
	[/Pinterest/, 'Pinterest'],
	[/Twitter/, 'X'],
	[/\bGSA\//, 'Google']
];

const iosBrowsers: [RegExp, string][] = [
	[/CriOS\//, 'Chrome'],
	[/FxiOS\//, 'Firefox'],
	[/EdgiOS\//, 'Edge'],
	[/OPiOS\/|OPT\//, 'Opera'],
	[/DuckDuckGo\/|Ddg\//, 'DuckDuckGo'],
	[/YaBrowser\//, 'Yandex']
];

export function iosBrowser(userAgent: string, touchPoints: number): IosBrowser | null {
	const ios = /iPhone|iPad|iPod/.test(userAgent) || (userAgent.includes('Macintosh') && touchPoints > 1);
	if (!ios) return null;
	for (const [pattern, name] of iosApps) if (pattern.test(userAgent)) return { kind: 'app', name };
	for (const [pattern, name] of iosBrowsers) if (pattern.test(userAgent)) return { kind: 'browser', name };
	return { kind: 'safari' };
}
