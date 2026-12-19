import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { GestureDetector } from 'react-native-gesture-handler'
import { StyleSheet, View } from 'react-native'
import React from 'react'
import {
  Feather,
  FontAwesome,
  MaterialCommunityIcons,
  MaterialIcons,
} from '@expo/vector-icons'

import { DrawerChoice } from '../drawer-choice'
import { TextWithoutOSScale } from '../../text-without-os-scale'
import { OptionLabel } from '../../option-label'
import { getColors } from '../../../utils'
import { DisplayModes, ExperienceModes } from '../../../types'
import { useHarpGuruStoreInstance } from '../../../store'
import { getWindowDimensions } from '../../../packages/get-window-dimensions'
import {
  useMenuStore,
  useOptionSizes,
  useScaleAndCallbackOnTap,
} from '../../../hooks'
import { drawerLeftColumnShare } from '../../../constants'

type Choice = {
  readonly text: string
  readonly isChosen: boolean
  readonly choose: () => void
}

type DisplayDrawerProps = {
  readonly openShareSheet: () => void
}

// The drawer's contents: three pairs of choices, for what the face shows, and
// a way to share it. Choosing leaves the drawer open, so the face can be seen
// changing behind it.
export const DisplayDrawer = ({
  openShareSheet,
}: DisplayDrawerProps): React.ReactElement => {
  const store = useHarpGuruStoreInstance()
  const activeDisplayMode = useMenuStore(
    (state) => state.activeDisplayMode
  )
  const fragmentHarpFaceByOctaves = useMenuStore(
    (state) => state.fragmentHarpFaceByOctaves
  )
  const setFragmentHarpFaceByOctaves = useMenuStore(
    (state) => state.setFragmentHarpFaceByOctaves
  )
  const activeExperienceMode = useMenuStore(
    (state) => state.activeExperienceMode
  )

  const colors = getColors()
  const sizes = useOptionSizes()
  const { longEdge } = getWindowDimensions()
  const iconProps = { size: sizes.glyphSize, color: colors.harpguruGold }

  const chooseDisplayMode = (mode: DisplayModes) => () => {
    if (activeDisplayMode !== mode) store.setState({ activeDisplayMode: mode })
  }
  const chooseFragmentation = (isFragmented: boolean) => () => {
    if (fragmentHarpFaceByOctaves !== isFragmented)
      setFragmentHarpFaceByOctaves(isFragmented)
  }
  const chooseExperienceMode = (mode: ExperienceModes) => () => {
    if (activeExperienceMode !== mode)
      store.setState({ activeExperienceMode: mode })
  }

  const rows: ReadonlyArray<{
    readonly label: string
    readonly icon: React.ReactElement
    readonly choices: readonly [Choice, Choice]
  }> = [
    {
      label: 'Notes as',
      icon: <MaterialIcons name="music-note" {...iconProps} />,
      choices: [
        {
          text: 'Degrees',
          isChosen: activeDisplayMode === DisplayModes.Degree,
          choose: chooseDisplayMode(DisplayModes.Degree),
        },
        {
          text: 'Pitches',
          isChosen: activeDisplayMode === DisplayModes.Pitch,
          choose: chooseDisplayMode(DisplayModes.Pitch),
        },
      ],
    },
    {
      label: 'Octaves',
      icon: fragmentHarpFaceByOctaves ? (
        <MaterialIcons name="view-column" {...iconProps} />
      ) : (
        <FontAwesome name="square" {...iconProps} />
      ),
      choices: [
        {
          text: 'Split',
          isChosen: fragmentHarpFaceByOctaves,
          choose: chooseFragmentation(true),
        },
        {
          text: 'Joined',
          isChosen: !fragmentHarpFaceByOctaves,
          choose: chooseFragmentation(false),
        },
      ],
    },
    {
      label: 'Mode',
      icon:
        activeExperienceMode === ExperienceModes.Explore ? (
          <MaterialCommunityIcons name="moon-full" {...iconProps} />
        ) : (
          <FontAwesome name="question-circle" {...iconProps} />
        ),
      choices: [
        {
          text: 'Explore',
          isChosen: activeExperienceMode === ExperienceModes.Explore,
          choose: chooseExperienceMode(ExperienceModes.Explore),
        },
        {
          text: 'Quiz',
          isChosen: activeExperienceMode === ExperienceModes.Quiz,
          choose: chooseExperienceMode(ExperienceModes.Quiz),
        },
      ],
    },
  ]

  const [shareTapValue, shareTapGesture] =
    useScaleAndCallbackOnTap(openShareSheet)
  const shareAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: shareTapValue.value }],
  }))

  const styles = StyleSheet.create({
    titleColumn: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: sizes.smallGutter,
      width: longEdge * drawerLeftColumnShare - sizes.smallGutter,
      justifyContent: 'center',
    },
    rowsColumn: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: longEdge * drawerLeftColumnShare,
      right: sizes.listGutter,
      justifyContent: 'center',
      gap: sizes.itemGap * 2,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: sizes.itemPadding,
      minHeight: sizes.tapSize,
    },
    iconTile: {
      width: sizes.iconTileSize,
      height: sizes.iconTileSize,
      borderRadius: sizes.cornerRadius,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.inertOutline,
    },
    rowLabel: {
      flex: 1,
      fontSize: sizes.itemFont,
      color: colors.menuStrongText,
    },
    choices: {
      flexDirection: 'row',
      gap: sizes.itemGap * 2,
    },
    rule: {
      height: 1,
      marginVertical: sizes.itemGap,
      backgroundColor: colors.menuRule,
    },
    share: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: sizes.itemPadding,
      height: sizes.tapSize,
      borderRadius: sizes.cornerRadius,
      borderWidth: 2,
      borderColor: colors.menuStrongText,
      backgroundColor: colors.harpguruPink,
    },
    shareText: {
      fontSize: sizes.itemFont,
      fontWeight: '600',
      color: colors.menuStrongText,
    },
  })

  return (
    <>
      <View style={styles.titleColumn}>
        <OptionLabel title="Display" />
      </View>
      <View style={styles.rowsColumn}>
        {rows.map(({ label, icon, choices }) => (
          <View key={label} style={styles.row}>
            <View style={styles.iconTile}>{icon}</View>
            <TextWithoutOSScale style={styles.rowLabel}>{label}</TextWithoutOSScale>
            <View
              accessibilityRole="radiogroup"
              accessibilityLabel={label}
              style={styles.choices}
            >
              {choices.map(({ text, isChosen, choose }) => (
                <DrawerChoice
                  key={text}
                  text={text}
                  isChosen={isChosen}
                  onTap={choose}
                />
              ))}
            </View>
          </View>
        ))}
        <View style={styles.rule} />
        <GestureDetector gesture={shareTapGesture}>
          <Animated.View
            accessibilityRole="button"
            style={[styles.share, shareAnimatedStyle]}
          >
            <Feather
              name="share-2"
              size={sizes.headingFont}
              color={colors.menuStrongText}
            />
            <TextWithoutOSScale style={styles.shareText}>
              Share this setup
            </TextWithoutOSScale>
          </Animated.View>
        </GestureDetector>
      </View>
    </>
  )
}
