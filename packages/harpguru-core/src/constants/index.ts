export const tapAnimationDuration = 100

// Touch feedback, the same small shrink everywhere: a tab or a close cross
// shrinks to this while touched, and a cell drops to it and grows back.
export const pressedScale = 0.9

// How long a tap may be held and still count. The gesture library's default
// is half a second, which ignored slow taps; sliding the finger off still
// cancels one, as it does a phone's own buttons. An hour is, in practice, no
// limit, and stays within the 32-bit integer Android reads it as.
export const tapMaxDuration = 60 * 60 * 1000

// How long the zoom slider takes to slide into place at a hole.
export const slideSnapDuration = 150

export const overlayOpacity = 0.85

export const menuStashedScale = 0.14 // 0.5 would have both tabs fill exactly half the screen height
export const menuStashedYOffsetFactor = 0.335
export const menuScaleTranslationFactor = (1 - menuStashedScale) / 2

// harpguru.com's privacy notice, which covers what the site logs. The app and
// the pages point people to it where they send them to the site, as the ICO
// expects. Only this exact path is mapped to the notice.
export const privacyNoticeUrl = 'https://harpguru.com/privacy'
