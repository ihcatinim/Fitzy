import React, { useEffect, useState } from 'react';
import { Alert, Image, Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { clearReview, deleteReview, submitReview, updateReview } from '../../store/slices/reviewSlice';
import { fetchProduct } from '../../store/slices/productSlice';
import { Button, Page, StateMessage } from '../../components/ui';
import { theme } from '../../constants/theme';

const ratingLabels = ['Chưa tốt', 'Tạm ổn', 'Bình thường', 'Hài lòng', 'Tuyệt vời'];

export default function ReviewScreen({ route, navigation }) {
  const dispatch = useDispatch();
  const user = useSelector(state => state.auth.user);
  const { productId, productName, orderId } = route.params;
  const { status, error, submitted } = useSelector(state => state.reviews);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewProduct, setReviewProduct] = useState(null);
  const [lookupStatus, setLookupStatus] = useState('loading');
  const [existingReview, setExistingReview] = useState(null);

  useEffect(() => {
    let active = true;
    dispatch(clearReview());
    setLookupStatus('loading');
    dispatch(fetchProduct(productId)).unwrap()
      .then(data => { if (active) { setReviewProduct(data); setLookupStatus('ready'); } })
      .catch(() => { if (active) setLookupStatus('failed'); });
    return () => { active = false; };
  }, [dispatch, productId]);

  useEffect(() => {
    if (lookupStatus !== 'ready') return;
    const review = (reviewProduct?.reviews || []).find(item => item.user?._id === user?._id || item.user === user?._id) || null;
    setExistingReview(review);
    if (review) {
      setRating(Number(review.rating) || 5);
      setComment(review.comment || '');
    }
  }, [lookupStatus, reviewProduct, user?._id]);

  if (!user) return <Page><StateMessage title="Đăng nhập để gửi đánh giá" action="Đăng nhập" onAction={() => navigation.navigate('Auth')} /></Page>;

  const product = reviewProduct?.product;
  const image = product?.images?.[0] || product?.variants?.[0]?.images?.[0];
  const busy = status === 'loading';

  const save = async () => {
    if (lookupStatus === 'loading') return;
    const result = await dispatch(existingReview
      ? updateReview({ id: existingReview._id, rating, comment: comment.trim() })
      : submitReview({ productId, orderId, rating, comment: comment.trim() }));
    const saved = existingReview ? updateReview.fulfilled.match(result) : submitReview.fulfilled.match(result);
    if (saved) {
      if (existingReview) dispatch(fetchProduct(productId));
      Alert.alert(existingReview ? 'Đã cập nhật đánh giá' : 'Cảm ơn bạn đã đánh giá', 'Ý kiến của bạn giúp FITZY phục vụ tốt hơn.', [{ text: 'Xong', onPress: () => { dispatch(clearReview()); navigation.goBack(); } }]);
    }
  };

  const remove = () => Alert.alert('Xóa đánh giá?', 'Đánh giá này sẽ bị xóa khỏi trang sản phẩm.', [
    { text: 'Giữ lại', style: 'cancel' },
    { text: 'Xóa đánh giá', style: 'destructive', onPress: async () => {
      const result = await dispatch(deleteReview(existingReview._id));
      if (deleteReview.fulfilled.match(result)) {
        dispatch(fetchProduct(productId));
        Alert.alert('Đã xóa đánh giá', 'Bạn có thể viết đánh giá mới từ đơn hàng đã hoàn tất.', [{ text: 'Đóng', onPress: () => { dispatch(clearReview()); navigation.goBack(); } }]);
      }
    } }
  ]);

  return (
    <Page contentStyle={{ paddingHorizontal: 18, paddingTop: 12, paddingBottom: 30, gap: 18 }}>
      <View style={{ gap: 6 }}>
        <Text style={{ color: theme.colors.accent, fontSize: 11, fontWeight: '800', letterSpacing: 1.7 }}>FITZY · REVIEW</Text>
        <Text selectable style={{ color: theme.colors.ink, fontSize: 27, fontWeight: '800', letterSpacing: -0.5 }}>{existingReview ? 'Chỉnh sửa đánh giá' : 'Bạn thấy món đồ này thế nào?'}</Text>
        <Text style={{ color: theme.colors.muted, fontSize: 14, lineHeight: 21 }}>Chia sẻ cảm nhận thật để giúp những khách hàng khác chọn được sản phẩm phù hợp.</Text>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 13, padding: 13, borderRadius: 18, backgroundColor: theme.colors.white, borderWidth: 1, borderColor: theme.colors.line }}>
        {image ? <Image source={{ uri: image }} resizeMode="cover" style={{ width: 68, height: 78, borderRadius: 12, backgroundColor: theme.colors.sand }} /> : <View style={{ width: 68, height: 78, borderRadius: 12, backgroundColor: theme.colors.sand, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="shirt-outline" size={24} color={theme.colors.muted} /></View>}
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ color: theme.colors.muted, fontSize: 11, fontWeight: '700', letterSpacing: 1 }}>SẢN PHẨM</Text>
          <Text selectable numberOfLines={2} style={{ color: theme.colors.ink, fontSize: 15, fontWeight: '700', lineHeight: 20 }}>{product?.name || productName || 'Sản phẩm FITZY'}</Text>
          <Text style={{ color: theme.colors.success, fontSize: 11, fontWeight: '600' }}>Đánh giá từ đơn hàng của bạn</Text>
        </View>
      </View>

      {lookupStatus === 'failed' ? <Pressable accessibilityRole="button" onPress={() => {
        setLookupStatus('loading');
        dispatch(fetchProduct(productId)).unwrap().then(data => { setReviewProduct(data); setLookupStatus('ready'); }).catch(() => setLookupStatus('failed'));
      }} style={{ padding: 12, borderRadius: 12, backgroundColor: '#fff5f3' }}><Text style={{ color: theme.colors.danger, lineHeight: 19 }}>Chưa tải được đánh giá hiện có. Chạm để thử lại trước khi gửi hoặc chỉnh sửa.</Text></Pressable> : null}

      <View style={{ alignItems: 'center', gap: 7, paddingVertical: 20, paddingHorizontal: 14, borderRadius: 20, backgroundColor: theme.colors.white, borderWidth: 1, borderColor: theme.colors.line }}>
        <Text style={{ color: theme.colors.ink, fontSize: 16, fontWeight: '700' }}>Mức độ hài lòng của bạn</Text>
        <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 9, marginTop: 5 }}>
          {[1, 2, 3, 4, 5].map(value => <Pressable key={value} accessibilityRole="radio" accessibilityLabel={`${value} sao, ${ratingLabels[value - 1]}`} accessibilityState={{ checked: rating === value }} onPress={() => setRating(value)} hitSlop={5} style={{ padding: 3 }}>
            <Ionicons name={value <= rating ? 'star' : 'star-outline'} size={34} color={value <= rating ? theme.colors.accent : '#d7d3cb'} />
          </Pressable>)}
        </View>
        <Text style={{ color: theme.colors.accent, fontWeight: '700' }}>{ratingLabels[rating - 1]}</Text>
      </View>

      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ color: theme.colors.ink, fontWeight: '700' }}>Chia sẻ trải nghiệm</Text>
          <Text style={{ color: comment.length >= 1200 ? theme.colors.danger : theme.colors.muted, fontSize: 11 }}>{comment.length}/1200</Text>
        </View>
        <TextInput
          accessibilityLabel="Nội dung đánh giá"
          value={comment}
          onChangeText={setComment}
          maxLength={1200}
          multiline
          textAlignVertical="top"
          placeholder="Chất liệu, phom dáng, màu sắc hoặc trải nghiệm sử dụng..."
          placeholderTextColor="#aaa69f"
          style={{ minHeight: 150, padding: 15, borderRadius: 16, borderWidth: 1, borderColor: theme.colors.line, backgroundColor: theme.colors.white, color: theme.colors.ink, fontSize: 14, lineHeight: 21 }}
        />
        <Text style={{ color: theme.colors.muted, fontSize: 11, lineHeight: 17 }}>Vui lòng dùng ngôn từ lịch sự và không chia sẻ thông tin cá nhân.</Text>
      </View>

      {error ? <View style={{ padding: 12, borderRadius: 12, backgroundColor: '#fff5f3', borderWidth: 1, borderColor: '#f0d4d0' }}><Text selectable style={{ color: theme.colors.danger, lineHeight: 20 }}>{error}</Text></View> : null}
      {submitted ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, backgroundColor: '#edf6f0' }}><Ionicons name="checkmark-circle" size={19} color={theme.colors.success} /><Text style={{ color: theme.colors.success, fontWeight: '600' }}>Đánh giá đã được lưu.</Text></View> : null}

      <Button title={existingReview ? 'Cập nhật đánh giá' : 'Gửi đánh giá'} loading={busy || lookupStatus === 'loading'} disabled={lookupStatus !== 'ready'} onPress={save} />
      {existingReview ? <Button title="Xóa đánh giá" variant="light" loading={busy} onPress={remove} /> : null}
    </Page>
  );
}
