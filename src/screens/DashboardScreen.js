import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import styles, { COLORS } from './styles';

const SEARCH_ICON = 'https://img.icons8.com/ios-filled/50/8E8E9A/search--v1.png';
const ARROW_ICON = 'https://img.icons8.com/ios-filled/50/FFFFFF/forward-arrow.png';

const API_URL = 'https://dummyjson.com/products/search';

const DashboardScreen = ({ navigation }) => {
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const debounceRef = useRef(null);
  const abortRef = useRef(null);
  const hasLoadedOnce = useRef(false);

  const fetchProducts = useCallback(async (searchText) => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    if (!hasLoadedOnce.current) {
      setInitialLoading(true);
    } else {
      setRefreshing(true);
    }
    setError(null);

    try {
      const url = searchText.trim().length > 0
        ? `${API_URL}?q=${encodeURIComponent(searchText.trim())}`
        : 'https://dummyjson.com/products?limit=20';
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) {
        throw new Error('Something went wrong');
      }
      const data = await response.json();
      setProducts(data.products || []);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError('Unable to load products');
        setProducts([]);
      }
    } finally {
      if (abortRef.current === controller) {
        hasLoadedOnce.current = true;
        setInitialLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchProducts('');
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [fetchProducts]);

  const handleSearchChange = (text) => {
    setQuery(text);
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      fetchProducts(text);
    }, 400);
  };

  const renderItem = useCallback(({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() => navigation?.navigate?.('ProductDetail', { id: item.id })}
    >
      <Image source={{ uri: item.thumbnail }} style={styles.thumbnail} />
      <View style={styles.cardInfo}>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
        <View style={styles.cardFooter}>
          <Text style={styles.cardSubtitle} numberOfLines={1}>{item.brand || item.category}</Text>
          <View style={styles.arrowButton}>
            <Image source={{ uri: ARROW_ICON }} style={styles.arrowIcon} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  ), [navigation]);

  const renderEmpty = () => {
    if (initialLoading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>
          {error ? error : 'No products found'}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Product Listing</Text>
      </View>

      <View style={styles.searchContainer}>
        <Image source={{ uri: SEARCH_ICON }} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search anything..."
          placeholderTextColor={COLORS.textSecondary}
          value={query}
          onChangeText={handleSearchChange}
          returnKeyType="search"
        />
        {refreshing && (
          <ActivityIndicator size="small" color={COLORS.accent} />
        )}
      </View>

      {initialLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={COLORS.accent} />
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderEmpty}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </SafeAreaView>
  );
};

export default DashboardScreen;
