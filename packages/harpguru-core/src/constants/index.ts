export const tapAnimationDuration = 100

// Touch feedback, the same small shrink everywhere: a tab or a close cross
// shrinks to this while touched, and a cell drops to it and grows back.
export const pressedScale = 0.9

// How long a tap may be held and still count: in practice, no limit, so slow
// taps count. Sliding the finger off cancels one instead, as on a phone's own
// buttons. An hour, as Android reads it as a 32-bit integer of milliseconds.
export const tapMaxDuration = 60 * 60 * 1000

// How long the zoom slider takes to slide into place at a hole.
export const slideSnapDuration = 150

// How opaque an open menu's ground and a notification's flash are, so the harp
// face shows through them. A menu's own parts are drawn solid over its ground.
export const overlayOpacity = 0.85

// Five tabs, each this share of the screen's height (0.5 would have two tabs
// fill it). The offset puts each tab a little more than its own height below
// the last, so the five stand evenly with a small gap between them.
export const menuStashedScale = 0.18
export const menuStashedYOffsetFactor = 0.45

// An open menu's left column, its title and value, takes this share of the
// screen's width; its list takes the rest.
export const leftColumnShare = 0.38
// The drawer's title is one short word, and its rows need the room
export const drawerLeftColumnShare = 0.3

// How long a menu takes to grow from its tab, or shrink back into it.
export const menuAnimationDuration = 300
export const menuScaleTranslationFactor = (1 - menuStashedScale) / 2

// harpguru.com's privacy notice, which covers what the site logs. The app and
// the pages point people to it where they send them to the site, as the ICO
// expects. Only this exact path is mapped to the notice.
export const privacyNoticeUrl = 'https://harpguru.com/privacy'
