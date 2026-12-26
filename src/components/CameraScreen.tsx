import Ionicons from '@expo/vector-icons/Ionicons';
import { CameraView, type CameraType } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { router, useFocusEffect, useIsFocused } from 'expo-router';
import * as Speech from 'expo-speech';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Image, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GuideOverlay } from '@/components/GuideOverlay';
import { LevelLine } from '@/components/LevelLine';
import { OutlineGestures } from '@/components/OutlineGestures';
import { OutlineSheet } from '@/components/OutlineSheet';
import { PoseOutline } from '@/components/PoseOutline';
import { TipsSheet } from '@/components/TipsSheet';
import { Button, IconButton, type IconName } from '@/components/ui';
import { getPose, POSES } from '@/data/poses';
import { notify } from '@/lib/dialogs';
import { keepPhoto, photoUri, type Photo } from '@/lib/photos';
import { useSpots } from '@/lib/spots';
import { useStore, type FlashSetting, type TimerSeconds } from '@/lib/store';
import { L, useT } from '@/lib/text';
import { colors } from '@/lib/theme';
import { useBackAction } from '@/lib/useBackAction';
import { usePhotoActions } from '@/lib/usePhotoActions';
import { useTilt } from '@/lib/useTilt';

const TIMER_STEPS: TimerSeconds[] = [0, 3, 5, 10];
const FLASH_STEPS: FlashSetting[] = ['off', 'auto', 'on'];
const FLASH_ICONS: Record<FlashSetting, IconName> = { off: 'flash-off-outline', auto: 'flash-outline', on: 'flash' };
const FLASH_NAMES = { off: L('Off', 'Off'), auto: L('Auto', 'Auto'), on: L('On', 'On') };
const BURST_SHOTS = 5;
/** New photos stop being saved under a spot this long after it was chosen. */
const SPOT_VISIT = 12 * 3600000;
const TOP_BAR = 52;
const CONTROLS = 172;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const next = <T,>(steps: T[], now: T) => steps[(steps.indexOf(now) + 1) % steps.length];

export function CameraScreen() {
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  const t = useT();
  const { poseId, favorites, timer, flash, grid, burst, voice, tips, photos, guide, spotId, spotSince, shotList, shotDone, outlineColor, flipPose, blinkLight, update, toggleFavorite } = useStore();
  const { saveAll } = usePhotoActions();
  const spot = useSpots().find((s) => s.id === spotId);
  const pose = getPose(poseId);

  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const focused = useIsFocused();

  const camera = useRef<CameraView>(null);
  const [appActive, setAppActive] = useState(true);
  const [ready, setReady] = useState(false);
  const [facing, setFacing] = useState<CameraType>('back');
  const [cameraError, setCameraError] = useState(false);
  const [showOutline, setShowOutline] = useState(true);
  const [showPoseBig, setShowPoseBig] = useState(false);
  const [showTips, setShowTips] = useState(false);
  const [showLook, setShowLook] = useState(false);
  const [light, setLight] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [burstShot, setBurstShot] = useState(0);
  const [swiped, setSwiped] = useState(false);
  const busy = useRef(false);
  const countdownRun = useRef(0);
  const blink = useSharedValue(0);

  // The preview keeps the same 3:4 shape as the photo, so what you see is what you get.
  const room = window.height - insets.top - insets.bottom - TOP_BAR - CONTROLS;
  const previewHeight = Math.max(200, Math.min((window.width * 4) / 3, room));
  const previewWidth = (previewHeight * 3) / 4;

  const { turn, tilt } = useTilt(focused && appActive);
  // How big the picture is for the person, who may be holding the phone sideways.
  const [viewWidth, viewHeight] = turn === 0 ? [previewWidth, previewHeight] : [previewHeight, previewWidth];

  const cancelCountdown = useCallback(() => {
    countdownRun.current += 1;
    setCount(null);
    setLight(false);
    Speech.stop().catch(() => {});
  }, []);

  useFocusEffect(
    useCallback(
      () => () => {
        cancelCountdown();
        setReady(false);
        setCameraError(false);
      },
      [cancelCountdown, setReady, setCameraError],
    ),
  );

  const closeBig = useCallback(() => setShowPoseBig(false), [setShowPoseBig]);
  useBackAction(count !== null, cancelCountdown);
  useBackAction(showPoseBig, closeBig);

  // Photos taken at home the next day should not be filed under yesterday's spot.
  useEffect(() => {
    if (appActive && spotId && Date.now() - spotSince > SPOT_VISIT) update({ spotId: null });
  }, [appActive, spotId, spotSince, update]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') {
        cancelCountdown();
        setReady(false);
        setAppActive(false);
      } else if (state === 'active') {
        setAppActive(true);
        setCameraError(false);
      }
    });
    return () => sub.remove();
  }, [cancelCountdown]);

  // Only one camera can run at a time, so it is switched off on other screens.
  const cameraOn = focused && appActive;

  const takePhotos = async () => {
    if (busy.current || !camera.current) return;
    busy.current = true;
    const taken: Photo[] = [];
    try {
      for (let i = 0; i < (burst ? BURST_SHOTS : 1); i++) {
        if (burst) setBurstShot(i + 1);
        const picture = await camera.current?.takePictureAsync({ quality: 0.9 });
        if (!picture) break; // The person left the camera during a burst.
        blink.set(0.8);
        blink.set(withTiming(0, { duration: 200 }));
        if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
        taken.push(await keepPhoto(picture.uri, { poseId: guide ? undefined : poseId, spotId: spot?.id }));
      }
    } catch (error) {
      console.warn('Photo failed', error);
      if (taken.length === 0) {
        notify(t(L('Photo not saved', 'Hindi na-save ang photo')), t(L('Check that your phone has free storage, then try again.', 'I-check kung may space pa ang phone, tapos subukan ulit.')));
      }
    } finally {
      busy.current = false;
      setBurstShot(0);
    }
    if (taken.length === 0) return;
    const saving = saveAll(taken);
    if (taken.length > 1) router.push({ pathname: '/pick', params: { ids: taken.map((p) => p.id).join(',') } });
    await saving;
  };

  const pressShutter = async () => {
    if (count !== null) {
      cancelCountdown();
      return;
    }
    if (timer > 0) {
      const run = ++countdownRun.current;
      for (let n: number = timer; n > 0; n--) {
        setCount(n);
        if (voice) Speech.speak(String(n), { language: 'en-US' });
        const blink = blinkLight && facing === 'back';
        if (blink) {
          setLight(true);
          await wait(300);
          if (countdownRun.current !== run) return;
          setLight(false);
        }
        await wait(blink ? 700 : 1000);
        if (countdownRun.current !== run) return;
      }
      setCount(null);
    }
    await takePhotos();
  };

  // With a shot list, swiping goes only through the poses on the list, until all are done.
  const listDone = shotList.filter((id) => shotDone.includes(id)).length;
  const pool = listDone < shotList.length ? shotList : POSES.map((p) => p.id);
  const changePose = (by: 1 | -1) => {
    const index = pool.indexOf(poseId);
    const to = index < 0 ? 0 : (index + by + pool.length) % pool.length;
    update({ poseId: pool[to], guide: null });
    setSwiped(true);
  };

  const isFavorite = favorites.includes(pose.id);
  const lastPhoto = photos[0];
  const front = facing === 'front';
  const mirrored = front !== flipPose;
  const poseDone = !guide && shotDone.includes(poseId) && shotList.includes(poseId);

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.topBar}>
        <IconButton
          icon="timer-outline"
          label={t(L('Timer', 'Timer'))}
          value={timer ? `${timer}s` : undefined}
          showLabel
          active={timer > 0}
          onPress={() => {
            cancelCountdown();
            update({ timer: next(TIMER_STEPS, timer) });
          }}
        />
        <IconButton
          icon={FLASH_ICONS[flash]}
          label="Flash"
          value={flash === 'off' ? undefined : t(FLASH_NAMES[flash])}
          showLabel
          active={flash !== 'off'}
          onPress={() => update({ flash: next(FLASH_STEPS, flash) })}
        />
        <IconButton icon="copy-outline" label="Burst" value={burst ? `x${BURST_SHOTS}` : undefined} showLabel active={burst} onPress={() => update({ burst: !burst })} />
        <IconButton icon="grid-outline" label="Grid" showLabel active={grid} onPress={() => update({ grid: !grid })} />
        <IconButton icon="sunny-outline" label="Tips" showLabel onPress={() => setShowTips(true)} />
        <IconButton icon="menu-outline" label={t(L('More', 'Iba pa'))} showLabel onPress={() => router.push('/more')} />
      </View>

      <View style={styles.previewArea}>
        <OutlineGestures
          width={previewWidth}
          height={previewHeight}
          turn={turn}
          onSwipe={changePose}
          onHold={() => setShowPoseBig(!guide)}
          behind={
            <>
              {cameraOn && !cameraError ? (
                <CameraView
                  ref={camera}
                  style={StyleSheet.absoluteFill}
                  facing={facing}
                  mirror={front}
                  flash={flash}
                  enableTorch={light}
                  ratio="4:3"
                  onCameraReady={() => setReady(true)}
                  onMountError={() => setCameraError(true)}
                />
              ) : null}
              {cameraError ? (
                <View style={styles.center}>
                  <Text style={styles.errorText}>
                    {t(L('The camera could not start. Close other camera apps, then open Stancy again.', 'Hindi nagbukas ang camera. Isara ang ibang camera app, tapos buksan ulit ang Stancy.'))}
                  </Text>
                  <Button title={t(L('Try again', 'Subukan ulit'))} secondary onPress={() => setCameraError(false)} />
                </View>
              ) : null}
              {grid ? <Grid /> : null}
            </>
          }
          outline={
            !showOutline ? null : guide ? (
              <View style={flipPose ? styles.mirrored : undefined}>
                <GuideOverlay guide={guide} width={viewWidth} height={viewHeight} color={outlineColor} />
              </View>
            ) : (
              <View style={[styles.aboveTips, mirrored && styles.mirrored]}>
                <PoseOutline pose={pose} width={viewWidth * 0.9} height={viewHeight * 0.76} color={outlineColor} edge flipped={mirrored} />
              </View>
            )
          }
          front={
            <>
              {grid && cameraOn && !cameraError ? <LevelLine tilt={tilt} turn={turn} /> : null}
              {spot && count === null ? (
                <View style={styles.spotRow}>
                  <Pressable
                    style={styles.spot}
                    onPress={() => update({ spotId: null })}
                    accessibilityRole="button"
                    accessibilityLabel={t(L('Leave spot: {name}', 'Umalis sa spot: {name}'), { name: spot.name })}
                  >
                    <Ionicons name="location" size={15} color={colors.accent} />
                    <Text style={styles.spotText} numberOfLines={1}>
                      {spot.name}
                    </Text>
                    <Ionicons name="close" size={16} color={colors.text} />
                  </Pressable>
                </View>
              ) : null}
              {tips && !guide && count === null && burstShot === 0 ? (
                <View style={styles.tips}>
                  <Tip label={t(L('Pose', 'Pose'))} text={t(pose.poseTip)} />
                  {front ? null : <Tip label={t(L('Photo', 'Photo'))} text={t(pose.photoTip)} />}
                </View>
              ) : null}
              {count !== null || burstShot > 0 ? (
                <View style={[styles.center, styles.noTouch]}>
                  <Text style={count !== null ? styles.count : styles.burst} accessibilityLiveRegion="assertive">
                    {count ?? `${burstShot} / ${BURST_SHOTS}`}
                  </Text>
                </View>
              ) : null}
              <Blink value={blink} />
            </>
          }
        />
      </View>

      <View style={styles.controls}>
        <View style={styles.poseRow}>
          <IconButton
            icon={showOutline ? 'eye-outline' : 'eye-off-outline'}
            label={t(L('Outline options', 'Outline options'))}
            onPress={() => setShowLook(true)}
          />
          <IconButton icon="chevron-back" label={t(L('Previous pose', 'Nakaraang pose'))} onPress={() => changePose(-1)} />
          <View style={styles.poseName}>
            <View style={styles.titleRow}>
              {poseDone ? <Ionicons name="checkmark-circle" size={17} color={colors.accent} /> : null}
              <Text style={styles.poseTitle} numberOfLines={1}>
                {guide ? t(L('Your photo', 'Photo mo')) : pose.name}
              </Text>
            </View>
            <Text style={styles.hint} numberOfLines={1}>
              {guide
                ? t(L('Swipe to go back to poses', 'Swipe para bumalik sa poses'))
                : listDone < shotList.length
                  ? t(L('Shot list: {done} of {all} done', 'Shot list: {done} sa {all} tapos na'), { done: listDone, all: shotList.length })
                  : shotList.length > 0 && !swiped
                  ? t(L('Shot list done!', 'Tapos na ang shot list!'))
                  : swiped
                    ? t(L('Hold to show the pose big', 'I-hold para lumaki'))
                    : t(L('Swipe for more poses', 'Swipe para sa ibang pose'))}
            </Text>
          </View>
          <IconButton icon="chevron-forward" label={t(L('Next pose', 'Susunod na pose'))} onPress={() => changePose(1)} />
          {guide ? (
            <IconButton
              icon={guide.mode === 'lines' ? 'image-outline' : 'pencil-outline'}
              label={guide.mode === 'lines' ? t(L('Show as photo', 'Ipakita bilang photo')) : t(L('Show as lines', 'Ipakita bilang linya'))}
              onPress={() => update({ guide: { ...guide, mode: guide.mode === 'lines' ? 'photo' : 'lines' } })}
            />
          ) : (
            <IconButton
              icon={isFavorite ? 'heart' : 'heart-outline'}
              label={isFavorite ? t(L('Remove from favorites', 'Alisin sa favorites')) : t(L('Add to favorites', 'Idagdag sa favorites'))}
              active={isFavorite}
              onPress={() => toggleFavorite(pose.id)}
            />
          )}
        </View>

        <View style={styles.shutterRow}>
          <View style={styles.side}>
            <IconButton icon="body-outline" label="Poses" showLabel onPress={() => router.push('/poses')} />
            <IconButton icon="location-outline" label="Spots" showLabel onPress={() => router.push('/spots')} />
          </View>
          <Pressable
            onPress={pressShutter}
            disabled={!ready || burstShot > 0}
            accessibilityRole="button"
            accessibilityLabel={count === null ? t(L('Take photo', 'Kumuha ng photo')) : t(L('Cancel timer', 'I-cancel ang timer'))}
            style={({ pressed }) => [styles.shutter, pressed && styles.shutterPressed, !ready && styles.shutterOff]}
          >
            {count === null ? <View style={styles.shutterInner} /> : <Ionicons name="close" size={34} color={colors.text} />}
          </Pressable>
          <View style={styles.side}>
            <Pressable
              onPress={() => router.push('/photos')}
              disabled={!lastPhoto}
              accessibilityRole="button"
              accessibilityLabel={t(L('See your photos', 'Tingnan ang photos mo'))}
              style={styles.lastPhoto}
            >
              {lastPhoto ? (
                <Image source={{ uri: photoUri(lastPhoto) }} style={styles.lastPhotoImage} resizeMethod="resize" />
              ) : (
                <Ionicons name="image-outline" size={22} color={colors.muted} />
              )}
            </Pressable>
            <IconButton
              icon="camera-reverse-outline"
              label="Flip"
              showLabel
              onPress={() => {
                cancelCountdown();
                // The other camera needs a moment. It says when it is ready.
                if (Platform.OS !== 'web') setReady(false);
                setCameraError(false);
                setFacing(front ? 'back' : 'front');
              }}
            />
          </View>
        </View>
      </View>

      {showPoseBig ? (
        <Pressable
          style={[StyleSheet.absoluteFill, styles.big, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}
          onPress={() => setShowPoseBig(false)}
          accessibilityLabel={t(L('Close big pose', 'Isara ang malaking pose'))}
        >
          <PoseOutline pose={pose} width={window.width - 40} height={window.height * 0.6} color={colors.accent} />
          <Text style={styles.bigTip}>{t(pose.poseTip)}</Text>
          <Text style={styles.hint}>{t(L('Turn the phone around to show them. Tap to close.', 'Iharap sa kanila ang phone. Tap para isara.'))}</Text>
        </Pressable>
      ) : null}

      <OutlineSheet visible={showLook} onClose={() => setShowLook(false)} shown={showOutline} onShown={setShowOutline} />
      <TipsSheet visible={showTips} onClose={() => setShowTips(false)} />
    </View>
  );
}

function Blink({ value }: { value: { get: () => number } }) {
  const style = useAnimatedStyle(() => ({ opacity: value.get() }));
  return <Animated.View style={[StyleSheet.absoluteFill, styles.blink, styles.noTouch, style]} />;
}

function Tip({ label, text }: { label: string; text: string }) {
  return (
    <Text style={styles.tip}>
      <Text style={styles.tipLabel}>{label}: </Text>
      {text}
    </Text>
  );
}

function Grid() {
  return (
    <View style={[StyleSheet.absoluteFill, styles.noTouch]}>
      <View style={[styles.gridV, { left: '33.33%' }]} />
      <View style={[styles.gridV, { left: '66.67%' }]} />
      <View style={[styles.gridH, { top: '33.33%' }]} />
      <View style={[styles.gridH, { top: '66.67%' }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  noTouch: { pointerEvents: 'none' },
  topBar: { height: TOP_BAR, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  previewArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  aboveTips: { marginBottom: '6%' },
  mirrored: { transform: [{ scaleX: -1 }] },
  errorText: { color: colors.text, fontSize: 16, lineHeight: 23, textAlign: 'center', padding: 28 },
  spotRow: { position: 'absolute', top: 6, left: 10, right: 10, alignItems: 'center', pointerEvents: 'box-none' },
  spot: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 40, maxWidth: '100%', paddingHorizontal: 12, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.6)' },
  spotText: { color: colors.text, fontSize: 14, fontWeight: '600', flexShrink: 1 },
  tips: { position: 'absolute', left: 10, right: 10, bottom: 10, alignItems: 'center', gap: 5, pointerEvents: 'none' },
  tip: { color: colors.text, fontSize: 14, lineHeight: 19, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 11, paddingVertical: 5, borderRadius: 10, overflow: 'hidden' },
  tipLabel: { color: colors.accent, fontWeight: '700' },
  count: { color: colors.text, fontSize: 140, fontWeight: '800', textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 16 },
  burst: { color: colors.text, fontSize: 44, fontWeight: '800', textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 12 },
  blink: { backgroundColor: '#FFFFFF' },
  gridV: { position: 'absolute', top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(255,255,255,0.45)' },
  gridH: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: 'rgba(255,255,255,0.45)' },
  controls: { height: CONTROLS, justifyContent: 'space-evenly' },
  poseRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6 },
  poseName: { flex: 1, alignItems: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  poseTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
  hint: { color: colors.muted, fontSize: 13, textAlign: 'center' },
  shutterRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 },
  side: { flex: 1, flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center' },
  shutter: { width: 76, height: 76, borderRadius: 38, borderWidth: 4, borderColor: colors.text, alignItems: 'center', justifyContent: 'center' },
  shutterInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: colors.text },
  shutterPressed: { transform: [{ scale: 0.93 }] },
  shutterOff: { opacity: 0.4 },
  lastPhoto: { width: 48, height: 48, borderRadius: 12, overflow: 'hidden', backgroundColor: colors.surfaceHigh, alignItems: 'center', justifyContent: 'center' },
  lastPhotoImage: { width: 48, height: 48 },
  big: { backgroundColor: colors.background, alignItems: 'center', justifyContent: 'space-evenly', paddingHorizontal: 20 },
  bigTip: { color: colors.text, fontSize: 24, lineHeight: 31, fontWeight: '700', textAlign: 'center' },
});
