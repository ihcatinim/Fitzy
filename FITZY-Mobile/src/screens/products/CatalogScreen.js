import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../../store/slices/productSlice';
import { fetchCategories } from '../../store/slices/categorySlice';
import { addFavorite, removeFavorite } from '../../store/slices/favoriteSlice';
import { ProductCard, StateMessage } from '../../components/ui';
import { theme } from '../../constants/theme';

const sortOptions = [['newest', 'Mới nhất'], ['price_asc', 'Giá thấp'], ['price_desc', 'Giá cao']];
const sizes = ['', 'S', 'M', 'L', 'XL'];
const colors = ['', 'Đen', 'Trắng', 'Be'];

export default function CatalogScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const { items, status, error, pagination } = useSelector(state => state.products);
  const categories = useSelector(state => state.categories.items);
  const user = useSelector(state => state.auth.user);
  const favorites = useSelector(state => state.favorites.items);
  const [search, setSearch] = useState(route.params?.search || '');
  const [category, setCategory] = useState(route.params?.category || '');
  const [sort, setSort] = useState('newest');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [filters, setFilters] = useState({});
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    if (typeof route.params?.search === 'string') setSearch(route.params.search);
    if (typeof route.params?.category === 'string') setCategory(route.params.category);
  }, [route.params?.search, route.params?.category]);

  const load = useCallback((page = 1) => dispatch(fetchProducts({
    q: search || undefined,
    category: category || undefined,
    sort,
    limit: 12,
    page,
    ...filters
  })), [dispatch, search, category, sort, filters]);

  useEffect(() => { dispatch(fetchCategories()); }, [dispatch]);
  useEffect(() => { load(1); }, [load]);

  const activeFilterCount = [minPrice, maxPrice, size, color].filter(Boolean).length;
  const favoriteAction = { isFavorite: id => favorites.some(item => item.product?._id === id) };
  const onFavorite = id => {
    if (!user) return navigation.navigate('Auth');
    const favorite = favoriteAction.isFavorite(id);
    dispatch(favorite ? removeFavorite({ productId: id, ownerId: user._id }) : addFavorite({ productId: id, ownerId: user._id }));
  };
  const applyFilters = () => {
    setFilters({
      ...(minPrice ? { minPrice } : {}),
      ...(maxPrice ? { maxPrice } : {}),
      ...(size ? { size } : {}),
      ...(color ? { color } : {})
    });
    setFiltersOpen(false);
  };
  const clearFilters = () => {
    setMinPrice('');
    setMaxPrice('');
    setSize('');
    setColor('');
    setFilters({});
  };

  return <View style={{ flex: 1, backgroundColor: theme.colors.paper }}>
    <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8, gap: 9 }}>
      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Tìm sản phẩm"
        placeholderTextColor="#9c9890"
        returnKeyType="search"
        style={{ backgroundColor: '#fff', borderRadius: 13, paddingHorizontal: 14, height: 44, borderWidth: 1, borderColor: theme.colors.line, color: theme.colors.ink }}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7 }}>
        {[{ _id: '', name: 'Tất cả' }, ...categories].map(item => {
          const selected = category === item._id;
          return <Pressable key={item._id || 'all'} onPress={() => setCategory(item._id)} style={{ minHeight: 34, justifyContent: 'center', paddingHorizontal: 13, borderRadius: 99, backgroundColor: selected ? theme.colors.ink : '#fff', borderWidth: selected ? 0 : 1, borderColor: theme.colors.line }}>
            <Text style={{ color: selected ? '#fff' : theme.colors.ink, fontSize: 12, fontWeight: '600' }}>{item.name}</Text>
          </Pressable>;
        })}
      </ScrollView>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ gap: 6 }}>
          {sortOptions.map(([value, label]) => <Pressable key={value} onPress={() => setSort(value)} style={{ minHeight: 33, justifyContent: 'center', paddingHorizontal: 10, borderRadius: 9, backgroundColor: sort === value ? '#e9e1d5' : 'transparent' }}>
            <Text style={{ color: sort === value ? theme.colors.ink : theme.colors.muted, fontSize: 11, fontWeight: sort === value ? '700' : '500' }}>{label}</Text>
          </Pressable>)}
        </ScrollView>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: filtersOpen }} onPress={() => setFiltersOpen(value => !value)} style={{ minHeight: 35, paddingHorizontal: 11, borderRadius: 10, borderWidth: 1, borderColor: filtersOpen || activeFilterCount ? theme.colors.ink : theme.colors.line, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <Text style={{ color: theme.colors.ink, fontSize: 11, fontWeight: '700' }}>☷ Lọc</Text>
          {activeFilterCount ? <Text style={{ color: theme.colors.accent, fontSize: 10, fontWeight: '700' }}>{activeFilterCount}</Text> : null}
          <Text style={{ color: theme.colors.muted, fontSize: 10 }}>{filtersOpen ? '⌃' : '⌄'}</Text>
        </Pressable>
      </View>

      {filtersOpen ? <View style={{ padding: 11, gap: 9, borderRadius: 13, borderWidth: 1, borderColor: theme.colors.line, backgroundColor: '#fff' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
          <TextInput value={minPrice} onChangeText={setMinPrice} keyboardType="numeric" placeholder="Giá từ" placeholderTextColor="#9c9890" style={filterInput} />
          <Text style={{ color: theme.colors.muted }}>–</Text>
          <TextInput value={maxPrice} onChangeText={setMaxPrice} keyboardType="numeric" placeholder="Giá đến" placeholderTextColor="#9c9890" style={filterInput} />
          <Pressable onPress={applyFilters} style={{ minHeight: 37, paddingHorizontal: 12, justifyContent: 'center', borderRadius: 9, backgroundColor: theme.colors.ink }}><Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>Áp dụng</Text></Pressable>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
          <Text style={filterLabel}>Size</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            {sizes.map(value => <FilterChip key={value || 'any-size'} label={value || 'Mọi size'} selected={size === value} onPress={() => setSize(value)} />)}
          </ScrollView>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
          <Text style={filterLabel}>Màu</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            {colors.map(value => <FilterChip key={value || 'any-color'} label={value || 'Mọi màu'} selected={color === value} onPress={() => setColor(value)} />)}
          </ScrollView>
        </View>
        <Pressable accessibilityRole="button" onPress={clearFilters} style={{ alignSelf: 'flex-end', paddingVertical: 2, paddingHorizontal: 4 }}><Text style={{ color: theme.colors.muted, fontSize: 11, fontWeight: '600' }}>Xóa bộ lọc</Text></Pressable>
      </View> : null}
    </View>

    {status === 'loading' && !items.length ? <StateMessage title="Đang tải sản phẩm" loading /> : error && !items.length ? <StateMessage title="Không thể tải danh mục" message={error} action="Thử lại" onAction={() => load(1)} /> : <FlatList
      contentInsetAdjustmentBehavior="automatic"
      data={items}
      numColumns={2}
      columnWrapperStyle={{ gap: 12 }}
      contentContainerStyle={{ padding: 16, gap: 10 }}
      keyExtractor={item => item._id}
      renderItem={({ item }) => <ProductCard product={item} onPress={() => navigation.navigate('Product', { id: item._id })} favorite={favoriteAction.isFavorite(item._id)} onFavorite={() => onFavorite(item._id)} />}
      ListFooterComponent={pagination?.page < pagination?.pages ? <Pressable disabled={status === 'loading'} onPress={() => load(pagination.page + 1)} style={{ alignItems: 'center', padding: 14 }}>{status === 'loading' ? <ActivityIndicator color={theme.colors.ink} /> : <Text style={{ color: theme.colors.ink, fontWeight: '700' }}>Tải thêm</Text>}</Pressable> : null}
      ListEmptyComponent={<StateMessage title="Không tìm thấy sản phẩm" message="Hãy thử tên hoặc danh mục khác." />}
    />}
  </View>;
}

function FilterChip({ label, selected, onPress }) {
  return <Pressable onPress={onPress} style={{ minHeight: 30, justifyContent: 'center', paddingHorizontal: 10, borderRadius: 99, borderWidth: 1, borderColor: selected ? theme.colors.ink : theme.colors.line, backgroundColor: selected ? '#f2eee7' : '#fff' }}><Text style={{ color: theme.colors.ink, fontSize: 10, fontWeight: selected ? '700' : '500' }}>{label}</Text></Pressable>;
}

const filterLabel = { color: theme.colors.muted, fontSize: 10, fontWeight: '700', width: 33 };
const filterInput = { flex: 1, minWidth: 0, height: 37, paddingHorizontal: 10, borderWidth: 1, borderColor: theme.colors.line, backgroundColor: '#fff', borderRadius: 9, color: theme.colors.ink, fontSize: 11 };
