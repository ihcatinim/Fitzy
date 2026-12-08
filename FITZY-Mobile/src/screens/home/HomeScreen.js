import React, { useCallback, useMemo, useState } from 'react';
import { Image, ImageBackground, Pressable, RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../../store/slices/productSlice';
import { fetchCategories } from '../../store/slices/categorySlice';
import { fetchPosts } from '../../store/slices/postSlice';
import { fetchFavorites, addFavorite, removeFavorite } from '../../store/slices/favoriteSlice';
import { fetchRecentReviews } from '../../store/slices/reviewSlice';
import { theme, formatVnd } from '../../constants/theme';
import { ProductCard, SectionTitle, StateMessage } from '../../components/ui';

const formatPostDate = value => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('vi-VN', { day: 'numeric', month: 'short' });
};

export default function HomeScreen({ navigation }) {
  const dispatch = useDispatch();
  const { items, status, error } = useSelector(state => state.products);
  const categories = useSelector(state => state.categories.items);
  const { items: posts, error: postsError, hasLoaded: postsLoaded } = useSelector(state => state.posts);
  const { recent: reviews, recentStatus: reviewStatus, recentError: reviewError } = useSelector(state => state.reviews);
  const favorites = useSelector(state => state.favorites.items);
  const user = useSelector(state => state.auth.user);
  const [search, setSearch] = useState('');

  const load = useCallback(() => {
    dispatch(fetchProducts({ limit: 8, sort: 'popular' }));
    dispatch(fetchCategories());
    dispatch(fetchPosts());
    dispatch(fetchRecentReviews());
    if (user) dispatch(fetchFavorites(user._id));
  }, [dispatch, user?._id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const isFavorite = useCallback(id => favorites.some(item => item.product?._id === id), [favorites]);
  const toggleFavorite = id => {
    if (!user) return navigation.navigate('Auth');
    dispatch(isFavorite(id) ? removeFavorite({ productId: id, ownerId: user._id }) : addFavorite({ productId: id, ownerId: user._id }));
  };
  const openCatalog = params => navigation.navigate('Catalog', { search: '', category: '', ...params });
  const submitSearch = () => openCatalog(search.trim() ? { search: search.trim() } : undefined);
  const leadProduct = items[0];
  const leadImage = leadProduct?.images?.[0] || leadProduct?.variants?.[0]?.images?.[0];
  const latestPosts = posts.slice(0, 3);
  const greeting = useMemo(() => user?.name?.trim().split(/\s+/).slice(-1)[0], [user?.name]);

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={<RefreshControl refreshing={status === 'loading' && items.length > 0} onRefresh={load} tintColor={theme.colors.ink} />}
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 28, gap: 25, backgroundColor: theme.colors.paper }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flex: 1, gap: 4, paddingRight: 8 }}>
          <Text style={{ color: theme.colors.muted, fontSize: 11, fontWeight: '700', letterSpacing: 2 }}>FITZY · YOUR EVERYDAY STYLE</Text>
          <Text selectable numberOfLines={2} style={{ color: theme.colors.ink, fontSize: 25, fontWeight: '800', letterSpacing: -0.5 }}>
            {greeting ? `Chào ${greeting},` : 'Chào bạn,'} mặc điều bạn thích.
          </Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Mở tư vấn phong cách FITZY" onPress={() => navigation.navigate('Stylist')} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: theme.colors.ink, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="sparkles-outline" size={21} color="#fff" />
        </Pressable>
      </View>

      <View style={{ minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 15, borderRadius: 16, borderWidth: 1, borderColor: theme.colors.line, backgroundColor: theme.colors.white }}>
        <Ionicons name="search-outline" size={19} color={theme.colors.muted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={submitSearch}
          returnKeyType="search"
          placeholder="Tìm món đồ dành cho bạn"
          placeholderTextColor="#9c9890"
          style={{ flex: 1, paddingVertical: 12, color: theme.colors.ink, fontSize: 15 }}
        />
        {search ? <Pressable accessibilityRole="button" accessibilityLabel="Xóa tìm kiếm" onPress={() => setSearch('')} hitSlop={8}><Ionicons name="close-circle" size={18} color={theme.colors.muted} /></Pressable> : null}
      </View>

      <Pressable accessibilityRole="button" onPress={() => leadProduct ? navigation.navigate('Product', { id: leadProduct._id }) : openCatalog()} style={{ height: 300, overflow: 'hidden', borderRadius: 24, backgroundColor: '#d9d1c6' }}>
        {leadImage ? <ImageBackground source={{ uri: leadImage }} resizeMode="cover" style={{ flex: 1, justifyContent: 'flex-end' }}>
          <View style={{ padding: 20, paddingTop: 50, backgroundColor: 'rgba(20,20,20,0.52)' }}>
            <Text style={{ color: '#f2e7d7', fontSize: 10, fontWeight: '700', letterSpacing: 2 }}>FITZY PICKS</Text>
            <Text selectable numberOfLines={2} style={{ color: '#fff', fontSize: 25, lineHeight: 31, fontWeight: '800', marginTop: 6 }}>{leadProduct?.name || 'Phong cách của riêng bạn'}</Text>
            <Text style={{ color: '#f4f1ec', marginTop: 5 }}>Khám phá lựa chọn được yêu thích tại FITZY.</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 14 }}><Text style={{ color: '#fff', fontWeight: '700' }}>Khám phá ngay</Text><Ionicons name="arrow-forward" size={16} color="#fff" /></View>
          </View>
        </ImageBackground> : <View style={{ flex: 1, justifyContent: 'flex-end', padding: 22 }}>
          <Text style={{ color: theme.colors.muted, fontSize: 11, fontWeight: '700', letterSpacing: 2 }}>FITZY · LOOKBOOK</Text>
          <Text style={{ color: theme.colors.ink, fontSize: 27, lineHeight: 33, fontWeight: '800', marginTop: 8 }}>Mỗi ngày, một phiên bản của bạn.</Text>
          <Pressable onPress={() => openCatalog()} style={{ marginTop: 14, alignSelf: 'flex-start', backgroundColor: theme.colors.ink, borderRadius: 99, paddingHorizontal: 16, paddingVertical: 10 }}><Text style={{ color: '#fff', fontWeight: '700' }}>Xem sản phẩm</Text></Pressable>
        </View>}
      </Pressable>

      <View style={{ gap: 13 }}>
        <SectionTitle title="Khám phá danh mục" action="Tất cả" onAction={() => openCatalog()} />
        {categories.length ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 9 }}>
          {categories.slice(0, 8).map((category, index) => <Pressable key={category._id} accessibilityRole="button" onPress={() => openCatalog({ category: category._id })} style={{ minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 15, borderRadius: 99, borderWidth: 1, borderColor: theme.colors.line, backgroundColor: index === 0 ? theme.colors.sand : theme.colors.white }}>
            <Text style={{ color: theme.colors.ink, fontWeight: '600' }}>{category.name}</Text><Ionicons name="arrow-forward" size={13} color={theme.colors.muted} />
          </Pressable>)}
        </ScrollView> : <Pressable onPress={() => openCatalog()} style={{ paddingVertical: 14, paddingHorizontal: 15, borderRadius: 15, backgroundColor: theme.colors.white }}><Text style={{ color: theme.colors.muted }}>Xem toàn bộ sản phẩm của FITZY →</Text></Pressable>}
      </View>

      <View style={{ gap: 13 }}>
        <SectionTitle title="Được yêu thích" action="Xem tất cả" onAction={() => openCatalog()} />
        {status === 'loading' && !items.length ? <StateMessage title="Đang chọn đồ đẹp" loading /> : null}
        {error && !items.length ? <StateMessage title="Chưa tải được sản phẩm" message={error} action="Thử lại" onAction={load} /> : null}
        {error && items.length ? <Text style={{ color: theme.colors.danger, fontSize: 12 }}>Không thể làm mới sản phẩm. Đang hiển thị danh sách đã tải trước đó.</Text> : null}
        {status !== 'loading' && !error && !items.length ? <StateMessage title="Chưa có sản phẩm" message="Sản phẩm mới sẽ sớm có mặt tại FITZY." action="Tải lại" onAction={load} /> : null}
        {items.length ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 13 }}>
          {items.slice(0, 6).map(product => <View key={product._id} style={{ width: 178 }}>
            <ProductCard product={product} onPress={() => navigation.navigate('Product', { id: product._id })} favorite={isFavorite(product._id)} onFavorite={() => toggleFavorite(product._id)} />
            <Text style={{ color: theme.colors.accent, fontWeight: '700', marginTop: -7 }}>{formatVnd(product.price)}</Text>
          </View>)}
        </ScrollView> : null}
      </View>

      <View style={{ gap: 13 }}>
        <SectionTitle title="Khách hàng nói gì?" action="Khám phá sản phẩm" onAction={() => openCatalog()} />
        {reviewError && !reviews.length ? <StateMessage title="Chưa tải được đánh giá" message={reviewError} action="Thử lại" onAction={() => dispatch(fetchRecentReviews())} /> : null}
        {reviewStatus === 'loading' && !reviews.length ? <StateMessage title="Đang tải đánh giá khách hàng" loading /> : null}
        {reviewError && reviews.length ? <Text style={{ color: theme.colors.muted, fontSize: 12 }}>Đang hiển thị các đánh giá đã tải trước đó.</Text> : null}
        {reviewStatus !== 'loading' && !reviewError && !reviews.length ? <View style={{ padding: 16, gap: 8, borderRadius: 17, backgroundColor: theme.colors.white, borderWidth: 1, borderColor: theme.colors.line }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Ionicons name="chatbubble-ellipses-outline" size={19} color={theme.colors.accent} /><Text style={{ color: theme.colors.ink, fontWeight: '700' }}>Chưa có đánh giá nào</Text></View>
          <Text style={{ color: theme.colors.muted, fontSize: 12, lineHeight: 18 }}>Đánh giá sẽ xuất hiện ở đây sau khi khách hàng nhận và trải nghiệm sản phẩm.</Text>
        </View> : null}
        {reviews.length ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
          {reviews.map(review => {
            const product = review.product;
            const image = product?.images?.[0];
            const rating = Math.max(1, Math.min(5, Number(review.rating) || 0));
            const date = review.createdAt ? new Date(review.createdAt).toLocaleDateString('vi-VN', { day: 'numeric', month: 'short' }) : '';
            return <Pressable key={review._id} accessibilityRole="button" onPress={() => product?._id && navigation.navigate('Product', { id: product._id })} style={{ width: 282, minHeight: 205, padding: 15, gap: 12, borderRadius: 18, backgroundColor: theme.colors.white, borderWidth: 1, borderColor: theme.colors.line }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                {image ? <Image source={{ uri: image }} resizeMode="cover" style={{ width: 48, height: 54, borderRadius: 10, backgroundColor: theme.colors.sand }} /> : <View style={{ width: 48, height: 54, borderRadius: 10, backgroundColor: theme.colors.sand, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="shirt-outline" size={19} color={theme.colors.muted} /></View>}
                <View style={{ flex: 1, gap: 4 }}>
                  <Text numberOfLines={2} style={{ color: theme.colors.ink, fontSize: 13, fontWeight: '700', lineHeight: 17 }}>{product?.name || 'Sản phẩm FITZY'}</Text>
                  <Text style={{ color: theme.colors.muted, fontSize: 11 }}>bởi {review.user?.name || 'Khách hàng FITZY'}</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={theme.colors.muted} />
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                {[1, 2, 3, 4, 5].map(value => <Ionicons key={value} name={value <= rating ? 'star' : 'star-outline'} size={13} color={value <= rating ? theme.colors.accent : '#d7d3cb'} />)}
                <Text style={{ color: theme.colors.muted, fontSize: 11, marginLeft: 5 }}>{rating}.0 {date ? `· ${date}` : ''}</Text>
              </View>
              <Text numberOfLines={3} style={{ color: theme.colors.ink, fontSize: 13, lineHeight: 19 }}>
                {review.comment?.trim() || 'Khách hàng đã gửi đánh giá cho sản phẩm này.'}
              </Text>
              {review.adminReply ? <Text numberOfLines={2} style={{ paddingTop: 8, borderTopWidth: 1, borderTopColor: theme.colors.line, color: theme.colors.muted, fontSize: 11, lineHeight: 16 }}>FITZY phản hồi: {review.adminReply}</Text> : null}
            </Pressable>;
          })}
        </ScrollView> : null}
      </View>

      <View style={{ gap: 13 }}>
        <SectionTitle title="Tin tức & thông báo" action="Tất cả" onAction={() => navigation.navigate('Posts')} />
        {!postsLoaded && !posts.length ? <StateMessage title="Đang tải tin mới" loading /> : null}
        {postsError && !posts.length ? <StateMessage title="Chưa tải được tin tức" message={postsError} action="Thử lại" onAction={() => dispatch(fetchPosts())} /> : null}
        {postsError && posts.length ? <Text style={{ color: theme.colors.muted, fontSize: 12 }}>Đang hiển thị tin đã tải trước đó.</Text> : null}
        {postsLoaded && !postsError && !posts.length ? <View style={{ padding: 16, gap: 7, borderRadius: 17, backgroundColor: theme.colors.white, borderWidth: 1, borderColor: theme.colors.line }}>
          <Text style={{ color: theme.colors.ink, fontWeight: '700' }}>Chưa có tin tức mới</Text>
          <Text style={{ color: theme.colors.muted, fontSize: 12, lineHeight: 18 }}>Bài viết và thông báo đã xuất bản sẽ xuất hiện tại đây.</Text>
        </View> : null}
        {latestPosts.map(post => {
          const description = post.excerpt?.trim() || post.content?.trim() || 'Mở để xem nội dung mới từ FITZY.';
          const date = formatPostDate(post.publishedAt || post.createdAt);
          const isAnnouncement = post.type === 'announcement';
          return <Pressable
            key={post._id}
            accessibilityRole="button"
            accessibilityLabel={`Mở ${isAnnouncement ? 'thông báo' : 'bài viết'}: ${post.title}`}
            onPress={() => navigation.navigate('Post', { slug: post.slug })}
            style={{ minHeight: 140, flexDirection: 'row', overflow: 'hidden', borderRadius: 18, backgroundColor: theme.colors.white, borderWidth: 1, borderColor: theme.colors.line }}
          >
            <View style={{ width: 116, height: 140, backgroundColor: theme.colors.sand }}>
              {post.image ? <Image source={{ uri: post.image }} resizeMode="cover" style={{ width: 116, height: 140 }} /> : <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={isAnnouncement ? 'megaphone-outline' : 'newspaper-outline'} size={26} color={theme.colors.accent} /></View>}
            </View>
            <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 12, gap: 5 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                <Ionicons name={isAnnouncement ? 'megaphone-outline' : 'newspaper-outline'} size={13} color={theme.colors.accent} />
                <Text style={{ flex: 1, color: theme.colors.accent, fontSize: 10, fontWeight: '700', letterSpacing: 0.8 }}>{isAnnouncement ? 'THÔNG BÁO' : 'BÀI VIẾT'}{date ? ` · ${date}` : ''}</Text>
              </View>
              <Text selectable numberOfLines={2} style={{ color: theme.colors.ink, fontSize: 15, fontWeight: '800', lineHeight: 20 }}>{post.title}</Text>
              <Text numberOfLines={2} style={{ color: theme.colors.muted, fontSize: 12, lineHeight: 17 }}>{description}</Text>
            </View>
            <View style={{ justifyContent: 'center', paddingRight: 11 }}><Ionicons name="chevron-forward" size={17} color={theme.colors.muted} /></View>
          </Pressable>;
        })}
      </View>
    </ScrollView>
  );
}
