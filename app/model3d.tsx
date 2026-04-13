import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { SafeAreaView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;');
}

function buildModelViewerHtml(modelUrl: string): string {
  const safeSrc = escapeHtmlAttr(modelUrl);
  return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <script type="module" src="https://ajax.googleapis.com/ajax/libs/model-viewer/3.3.0/model-viewer.min.js"></script>
  <style>
    body { margin: 0; background: #000; }
    model-viewer {
      width: 100vw;
      height: 100vh;
      background-color: #111;
    }
  </style>
</head>
<body>
  <model-viewer
    src="${safeSrc}"
    auto-rotate
    camera-controls
    shadow-intensity="1"
    exposure="1"
    ar
  ></model-viewer>
</body>
</html>`;
}

export default function Model3dScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    productId?: string;
    modelUrl?: string;
    productName?: string;
  }>();

  const modelUrl = typeof params.modelUrl === 'string' ? params.modelUrl : '';
  const productName = typeof params.productName === 'string' ? params.productName : 'Товар';

  const html = useMemo(() => buildModelViewerHtml(modelUrl || 'about:blank'), [modelUrl]);

  return (
    <View style={s.root}>
      <WebView
        style={s.webview}
        source={{ html, baseUrl: 'https://ajax.googleapis.com/' }}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        setSupportMultipleWindows={false}
      />

      <SafeAreaView style={s.topBar} pointerEvents="box-none">
        <View style={s.topRow}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={12} accessibilityRole="button">
            <Text style={s.back}>←</Text>
          </TouchableOpacity>
          <Text style={s.title} numberOfLines={1}>
            {productName}
          </Text>
          <View style={s.topSpacer} />
        </View>
      </SafeAreaView>

      <SafeAreaView style={s.bottomBar} pointerEvents="box-none">
        <View style={s.bottomRow}>
          <TouchableOpacity style={s.btn} onPress={() => router.back()} activeOpacity={0.9}>
            <Text style={s.btnT}>🛍️ Купить</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.btn}
            onPress={() => void Share.share({ url: modelUrl, message: productName })}
            activeOpacity={0.9}
          >
            <Text style={s.btnT}>📤 Поделиться</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000000',
  },
  webview: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 2,
    backgroundColor: 'transparent',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  back: {
    fontSize: 26,
    color: '#fff',
    minWidth: 36,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
  },
  topSpacer: {
    minWidth: 36,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 2,
    backgroundColor: 'transparent',
  },
  bottomRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
  },
  btn: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnT: {
    fontSize: 15,
    fontWeight: '700',
    color: '#000',
  },
});
