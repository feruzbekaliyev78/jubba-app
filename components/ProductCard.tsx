import { Ionicons } from '@expo/vector-icons';
import { shouldShow360Button } from '@/utils/show360Button';
import { useRouter } from 'expo-router';
import React, { useRef } from 'react';
import {
  Alert,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export interface Product {
  id: string;
  name: string;
  price: string;
  source: string;
  emoji: string;
  is3D?: boolean;
  category?: string;
  imageUrl?: string;
  tag?: string;
  model3dUrl?: string;
}

interface Props {
  product: Product;
  onPress: (p: Product) => void;
  onBuy?: (p: Product) => void;
  onAddToCart?: (p: Product) => void;
}

export default function ProductCard({ product, onPress, onBuy, onAddToCart }: Props) {
  const router = useRouter();
  const [isLiked, setIsLiked] = React.useState(false);
  const showFitRoom = product.tag === 'FitRoom';
  const show360Button = shouldShow360Button(product.category, product.tag);
  const heartScale = useRef(new Animated.Value(1)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -8, duration: 1500, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  }, [floatAnim]);

  const handleLike = () => {
    setIsLiked(!isLiked);
    Animated.sequence([
      Animated.timing(heartScale, { toValue: 1.4, duration: 120, useNativeDriver: true }),
      Animated.timing(heartScale, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();
  };

  const handleBuy = () => {
    if (onBuy) onBuy(product);
    else Alert.alert('', 'Proceeding to buy!');
  };

  const handleCart = () => {
    if (onAddToCart) onAddToCart(product);
    else Alert.alert('', 'Added to cart!');
  };

  const openFitRoom = () => {
    router.push({
      pathname: '/fitroom',
      params: {
        productId: product.id,
        productImage: product.imageUrl ?? '',
        productName: product.name,
      },
    });
  };

  const openModel3d = () => {
    const url = product.model3dUrl ?? '';
    if (!url.trim()) {
      Alert.alert('3D модель', '3D модель ещё генерируется. Попробуйте позже.');
      return;
    }
    router.push({
      pathname: '/model3d',
      params: {
        productId: product.id,
        modelUrl: url,
        productName: product.name,
      },
    });
  };

  return (
    <View style={s.card}>
      <Pressable style={s.imgArea} onPress={() => onPress(product)}>
        <Animated.Text style={[s.emoji, { transform: [{ translateY: floatAnim }] }]}>
          {product.emoji}
        </Animated.Text>
        {show360Button && (
          <View style={s.badge}>
            <Text style={s.badgeT}>3D · 360°</Text>
          </View>
        )}
        <View style={s.actions}>
          <TouchableOpacity onPress={handleLike} style={s.btn}>
            <Animated.View style={{ transform: [{ scale: heartScale }] }}>
              <Ionicons
                name={isLiked ? 'heart' : 'heart-outline'}
                size={18}
                color={isLiked ? '#FF3B30' : '#666'}
              />
            </Animated.View>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleCart} style={s.btn}>
            <Ionicons name="bag-handle-outline" size={18} color="#111" />
          </TouchableOpacity>
        </View>
        <View style={s.src}>
          <Text style={s.srcT}>{product.source}</Text>
        </View>
      </Pressable>
      <View style={s.row}>
        <TouchableOpacity style={{ flex: 1 }} onPress={() => onPress(product)} activeOpacity={0.85}>
          <Text style={s.name}>{product.name}</Text>
          <Text style={s.price}>{product.price}</Text>
        </TouchableOpacity>
        <View style={s.rowCta}>
          {showFitRoom && (
            <TouchableOpacity style={s.fitRoomRow} onPress={openFitRoom} activeOpacity={0.85}>
              <Text style={s.fitRoomRowT}>👗 Примерить</Text>
            </TouchableOpacity>
          )}
          {show360Button && (
            <TouchableOpacity style={s.btn3D} onPress={openModel3d} activeOpacity={0.85}>
              <Text style={s.btn3DT}>🔄 360°</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={s.buy} onPress={handleBuy}>
            <Text style={s.buyT}>Купить</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    overflow: 'hidden',
    marginBottom: 12,
  },
  imgArea: {
    backgroundColor: '#f7f7f5',
    height: 260,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  emoji: { fontSize: 100 },
  badge: {
    position: 'absolute',
    top: 14,
    left: 14,
    backgroundColor: '#111',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  badgeT: { color: '#fff', fontSize: 10, fontWeight: '700' },
  actions: { position: 'absolute', top: 12, right: 12 },
  btn: {
    width: 36,
    height: 36,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
  },
  src: {
    position: 'absolute',
    bottom: 12,
    left: 14,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  srcT: { fontSize: 10, fontWeight: '600', color: '#555' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    paddingHorizontal: 16,
  },
  rowCta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontSize: 16, fontWeight: '800', color: '#111' },
  price: { fontSize: 13, color: '#888' },
  buy: { backgroundColor: '#111', borderRadius: 12, paddingHorizontal: 18, paddingVertical: 10 },
  buyT: { color: '#fff', fontSize: 13, fontWeight: '700' },
  fitRoomRow: {
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  fitRoomRowT: { color: '#111', fontSize: 12, fontWeight: '700' },
  btn3D: {
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  btn3DT: { color: '#111', fontSize: 12, fontWeight: '700' },
});
