import React, { useCallback, useEffect } from 'react';
import { FlatList, useWindowDimensions, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFavorites, removeFavorite } from '../../store/slices/favoriteSlice';
import { ProductCard, StateMessage } from '../../components/ui';
import { theme } from '../../constants/theme';

const horizontalPadding = 18;
const columnGap = 12;

export default function FavoritesScreen({ navigation }) {
  const dispatch = useDispatch();
  const user = useSelector(state => state.auth.user);
  const { items, status, error } = useSelector(state => state.favorites);
  const { width } = useWindowDimensions();
  const columns = width >= 600 ? 3 : 2;
  const cardWidth = (width - horizontalPadding * 2 - columnGap * (columns - 1)) / columns;
  const favorites = items.filter(entry => entry.product);

  const load = useCallback(() => {
    if (user) dispatch(fetchFavorites(user._id));
  }, [dispatch, user?._id]);
  useEffect(load, [load]);

  if (!user) return <View style={{ flex: 1, justifyContent: 'center', backgroundColor: theme.colors.paper }}>
    <StateMessage title="Đăng nhập để lưu yêu thích" message="Danh sách yêu thích đồng bộ với tài khoản của bạn." action="Đăng nhập" onAction={() => navigation.navigate('Auth')} />
  </View>;

  return <FlatList
    key={`favorites-${columns}`}
    contentInsetAdjustmentBehavior="automatic"
    style={{ flex: 1, backgroundColor: theme.colors.paper }}
    data={favorites}
    numColumns={columns}
    columnWrapperStyle={{ gap: columnGap, alignItems: 'flex-start' }}
    contentContainerStyle={{ flexGrow: 1, paddingHorizontal: horizontalPadding, paddingTop: 12, paddingBottom: 28, gap: 12 }}
    keyExtractor={item => item._id}
    renderItem={({ item }) => <ProductCard
      product={item.product}
      cardWidth={cardWidth}
      imageHeight={Math.min(210, Math.round(cardWidth * 1.15))}
      onPress={() => navigation.navigate('Product', { id: item.product._id })}
      favorite
      onFavorite={() => dispatch(removeFavorite({ productId: item.product._id, ownerId: user._id }))}
    />}
    ListEmptyComponent={() => <View style={{ flexGrow: 1, minHeight: 320, justifyContent: 'center' }}>
      {status === 'loading' ? <StateMessage title="Đang tải yêu thích" loading /> : error ? <StateMessage title="Không thể tải danh sách" message={error} action="Thử lại" onAction={load} /> : <StateMessage title="Chưa có món yêu thích" message="Chạm vào biểu tượng trái tim ở sản phẩm để lưu lại." action="Khám phá" onAction={() => navigation.navigate('Catalog')} />}
    </View>}
  />;
}
