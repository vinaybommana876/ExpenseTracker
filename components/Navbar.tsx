// components/Navbar.tsx (fixed)
import React, {useEffect, useRef, useState} from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
  Pressable,
} from 'react-native';
import {MaterialIcons} from '@expo/vector-icons';
import NetInfo from '@react-native-community/netinfo';

type MenuItem = {
  id: string | number;
  label: string;
  onPress?: () => void;
  icon?: React.ReactNode;
};

type Props = {
  logoSource?: any;
  title?: string;
  menuItems?: MenuItem[];
  notificationCount?: number;
  onNotificationPress?: () => void;
  statusBarStyle?: 'dark-content' | 'light-content';
};

const SCREEN_WIDTH = Dimensions.get('window').width;
const SIDEBAR_WIDTH = Math.min(320, Math.round(SCREEN_WIDTH * 0.78));

export default function Navbar({
  logoSource,
  title,
  menuItems = [],
  notificationCount = 0,
  onNotificationPress,
  statusBarStyle = 'light-content',
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [isConnected, setIsConnected] = useState<boolean | null>(true);

  const anim = useRef(new Animated.Value(0)).current; // 0 closed, 1 open

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    Animated.timing(anim, {
      toValue: isOpen ? 1 : 0,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [isOpen, anim]);

  const sidebarTranslateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [-SIDEBAR_WIDTH, 0],
  });

  const backdropOpacity = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.5],
  });

  // rotate for the top line (used tied to first line)
  const topLineRotate = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '45deg'],
  });

  // translate for top line
  const topLineTranslateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 6],
  });

  // middle line opacity
  const middleOpacity = anim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0.3, 0],
  });

  // bottom line: separate rotate and translate interpolations (avoid Animated.add/multiply)
  const bottomLineRotate = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-45deg'],
  });

  const bottomLineTranslateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -6],
  });

  function toggleMenu() {
    setIsOpen(v => !v);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle={statusBarStyle}
        backgroundColor="transparent"
        translucent
      />

      <View style={styles.container}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={isOpen ? 'Close menu' : 'Open menu'}
          onPress={toggleMenu}
          style={styles.hamburgerWrapper}
        >
          <Animated.View style={styles.hamburger}>
            {/* top line */}
            <Animated.View
              style={[
                styles.hLine,
                {
                  transform: [
                    { translateY: topLineTranslateY },
                    { rotate: topLineRotate },
                  ],
                },
              ]}
            />

            {/* middle line */}
            <Animated.View style={[styles.hLine, { opacity: middleOpacity }]} />

            {/* bottom line */}
            <Animated.View
              style={[
                styles.hLine,
                {
                  transform: [
                    { translateY: bottomLineTranslateY },
                    { rotate: bottomLineRotate },
                  ],
                },
              ]}
            />
          </Animated.View>
        </TouchableOpacity>

        <View style={styles.logoWrap}>
          {logoSource ? (
            <Image source={logoSource} style={styles.logo} resizeMode="contain" />
          ) : (
            <View style={styles.logoPlaceholder}>
              <Text style={styles.logoText}>App</Text>
            </View>
          )}
          {title ? <Text numberOfLines={1} style={styles.title}>{title}</Text> : null}
        </View>

        <View style={styles.rightIcons}>
          <View style={styles.netWrap}>
            <View
              style={[
                styles.netDot,
                isConnected ? styles.netOnline : styles.netOffline,
              ]}
            />
          </View>

          <Pressable onPress={onNotificationPress} style={styles.notifBtn}>
            <MaterialIcons name="notifications-none" size={24} />
            {notificationCount > 0 ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {notificationCount > 99 ? '99+' : String(notificationCount)}
                </Text>
              </View>
            ) : null}
          </Pressable>
        </View>
      </View>

      <Animated.View
        pointerEvents={isOpen ? 'auto' : 'none'}
        style={[styles.backdrop, { opacity: backdropOpacity }]}
      >
        <Pressable style={{ flex: 1 }} onPress={() => setIsOpen(false)} />
      </Animated.View>

      <Animated.View
        style={[
          styles.sidebar,
          {
            width: SIDEBAR_WIDTH,
            transform: [{ translateX: sidebarTranslateX }],
          },
        ]}
      >
        <View style={styles.sidebarInner}>
          {menuItems.length === 0 ? (
            <Text style={styles.sidebarEmpty}>No menu items</Text>
          ) : (
            menuItems.map(mi => (
              <TouchableOpacity
                key={mi.id}
                style={styles.menuItem}
                onPress={() => {
                  mi.onPress?.();
                  setIsOpen(false);
                }}
              >
                {mi.icon}
                <Text style={styles.menuLabel}>{mi.label}</Text>
              </TouchableOpacity>
            ))
          )}
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    zIndex: 50,
    backgroundColor: 'transparent',
  },
  container: {
    height: 56,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hamburgerWrapper: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hamburger: {
    width: 22,
    height: 18,
    justifyContent: 'space-between',
  },
  hLine: {
    height: 2.2,
    backgroundColor: '#111',
    borderRadius: 2,
  },
  logoWrap: {
    flex: 1,
    marginHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 36,
    height: 36,
    borderRadius: 8,
    marginRight: 8,
  },
  logoPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#e6e6e6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  logoText: { fontWeight: '700' },
  title: { fontSize: 16, fontWeight: '600', flexShrink: 1 },
  rightIcons: { flexDirection: 'row', alignItems: 'center' },
  notifBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    right: 6,
    top: 6,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    backgroundColor: '#FF3B30',
  },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  netWrap: { width: 18, alignItems: 'center', justifyContent: 'center', marginRight: 6 },
  netDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#bbb' },
  netOnline: { backgroundColor: '#4CD964' },
  netOffline: { backgroundColor: '#FF3B30' },
  backdrop: {
    position: 'absolute',
    top: Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000',
    zIndex: 40,
  },
  sidebar: {
    position: 'absolute',
    top: Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0,
    left: 0,
    bottom: 0,
    backgroundColor: '#fff',
    zIndex: 45,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
  },
  sidebarInner: { paddingTop: 20, paddingHorizontal: 16 },
  sidebarEmpty: { color: '#999' },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  menuLabel: { marginLeft: 12, fontSize: 16 },
});
