// AXIOM native shell: hosts the game in a WebView and gives it storage, haptics, voice, sharing and purchases.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Platform, Share, StyleSheet, View } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import * as ScreenOrientation from 'expo-screen-orientation';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import Purchases, { PurchasesPackage } from 'react-native-purchases';
import { GAME_HTML } from './src/gameHtml';

SplashScreen.preventAutoHideAsync().catch(() => {});

const SAVE_KEY = 'axiom-save-v1';
const products = ['axiom_full_constitution','axiom_prism','axiom_supporter'];
const owns = (active:Record<string,unknown>) => ({
  full: !!active.full || !!active.supporter, prism: !!active.prism || !!active.supporter
});
const env = {
  onlineUrl: process.env.EXPO_PUBLIC_ONLINE_URL ?? '',
  compileUrl: process.env.EXPO_PUBLIC_COMPILE_URL ?? '',
  anonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
  rcIos: process.env.EXPO_PUBLIC_RC_IOS_KEY ?? '',
  rcAndroid: process.env.EXPO_PUBLIC_RC_ANDROID_KEY ?? '',
  devUnlock: process.env.EXPO_PUBLIC_DEV_UNLOCK === '1'
};
const rcKey = Platform.OS === 'ios' ? env.rcIos : env.rcAndroid;

export default function App() {
  const web = useRef<{ injectJavaScript(js: string): void } | null>(null);
  const [boot, setBoot] = useState<string | null>(null);
  const packages = useRef<Record<string,PurchasesPackage>>({});

  const post = useCallback((msg: object) => {
    web.current?.injectJavaScript(`window.__axiomNative && window.__axiomNative(${JSON.stringify(msg)}); true;`);
  }, []);

  // Boot: load the save, configure purchases, then build the page's boot script.
  useEffect(() => {
    (async () => {
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
      let saved: string | null = null;
      try { saved = await AsyncStorage.getItem(SAVE_KEY); } catch { /* first run */ }
      let price = '', full = false, prism=false, checked=false;
      const prices:Record<string,string>={};
      if (rcKey) {
        try {
          Purchases.configure({ apiKey: rcKey });
          const info = await Purchases.getCustomerInfo();
          ({full,prism}=owns(info.entitlements.active));checked=true;
          const offerings = await Purchases.getOfferings();
          for(const item of offerings.current?.availablePackages||[]){
            const sku=item.product.identifier.split(':')[0];
            if(products.includes(sku)){packages.current[sku]=item;prices[sku]=item.product.priceString}
          }
          price=prices.axiom_full_constitution||'';
        } catch { /* store unavailable: keep defaults */ }
      }
      if (checked || env.devUnlock===false && !rcKey) {
        try {
          const s = saved ? JSON.parse(saved) : {v:1};
          s.full=checked && full;s.prism=checked && prism; saved=JSON.stringify(s);
        } catch { saved=JSON.stringify({v:1,full,prism}) }
      }
      const boot = {
        save: saved ?? undefined,
        config: {
          onlineUrl:env.onlineUrl, compileUrl: env.compileUrl, anonKey: env.anonKey, platform: Platform.OS, version: '2.1.0',
          prices,priceLabel: price || (env.devUnlock&&!rcKey?'Test':'in store'), devUnlock: env.devUnlock && !rcKey
        }
      };
      setBoot(`window.AXIOM_BOOT = ${JSON.stringify(boot).replace(/</g, '\\u003c')}; true;`);
      // Entitlement is part of boot so it survives slow WebView startup.
    })();
  }, [post]);

  // Android back button: let the game decide (pause, or go back a screen).
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { post({ type: 'back' }); return true; });
    return () => sub.remove();
  }, [post]);

  // Voice input
  useSpeechRecognitionEvent('result', e => post({ type: 'speech', event: 'result', text: e.results[0]?.transcript ?? '', final: e.isFinal }));
  useSpeechRecognitionEvent('end', () => post({ type: 'speech', event: 'end' }));
  useSpeechRecognitionEvent('error', () => post({ type: 'speech', event: 'end' }));

  const onMessage = useCallback(async (e: WebViewMessageEvent) => {
    let m: any; try { m = JSON.parse(e.nativeEvent.data); } catch { return; }
    const reply = (data: object) => post({ id: m.id, ...data });
    switch (m.type) {
      case 'save':
        AsyncStorage.setItem(SAVE_KEY, String(m.data)).catch(() => {});
        break;
      case 'haptic': {
        const k = m.kind;
        if (k === 'success' || k === 'error') Haptics.notificationAsync(k === 'success' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});
        else Haptics.impactAsync(k === 'heavy' ? Haptics.ImpactFeedbackStyle.Heavy : k === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        break;
      }
      case 'share':
        try { const r = await Share.share({ message: String(m.text) }); reply({ ok: r.action !== Share.dismissedAction }); } catch { reply({ ok: false }); }
        break;
      case 'purchase':
        const item=packages.current[products.includes(m.product)?m.product:'axiom_full_constitution'];
        if (!rcKey || !item) { reply(env.devUnlock ? { ok: false, error: 'dev' } : { ok: false, error: 'unavailable' }); break; }
        try {
          const r = await Purchases.purchasePackage(item);
          reply({ ok: true, ...owns(r.customerInfo.entitlements.active) });
        } catch (err: any) { reply({ ok: false, error: err?.userCancelled ? 'cancelled' : 'failed' }); }
        break;
      case 'restore':
        if (!rcKey) { reply({ ok: false, error: env.devUnlock ? 'dev' : 'unavailable' }); break; }
        try { const info = await Purchases.restorePurchases(); reply({ ok: true, ...owns(info.entitlements.active) }); }
        catch { reply({ ok: false, error: 'failed' }); }
        break;
      case 'speech':
        if (m.action === 'stop') { ExpoSpeechRecognitionModule.stop(); break; }
        try {
          const perm = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
          if (!perm.granted) { post({ type: 'speech', event: 'end' }); break; }
          ExpoSpeechRecognitionModule.start({ lang: 'en-US', interimResults: true, continuous: false });
        } catch { post({ type: 'speech', event: 'end' }); }
        break;
    }
  }, [post]);

  if (!boot) return <View style={styles.root} />;
  return (
    <View style={styles.root}>
      <StatusBar hidden />
      <WebView
        ref={web as any}
        style={styles.root}
        originWhitelist={['*']}
        source={{ html: GAME_HTML.replace('<head>',()=>'<head><script>'+boot+'</script>'), baseUrl: 'https://axiom.app/' }}
        onMessage={onMessage}
        onLoadEnd={() => SplashScreen.hideAsync().catch(() => {})}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        keyboardDisplayRequiresUserAction={false}
        hideKeyboardAccessoryView
        bounces={false}
        scrollEnabled={false}
        overScrollMode="never"
        setSupportMultipleWindows={false}
        allowsBackForwardNavigationGestures={false}
        textZoom={100}
        automaticallyAdjustContentInsets={false}
        contentInsetAdjustmentBehavior="never"
        onShouldStartLoadWithRequest={(r: { url: string }) => r.url.startsWith('https://axiom.app/') || r.url === 'about:blank'}
      />
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: '#110329' } });
