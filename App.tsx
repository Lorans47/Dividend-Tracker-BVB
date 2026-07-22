import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { installDefaultFont, FONT_FAMILY } from './src/fonts';
import { PortfolioProvider } from './src/context/PortfolioContext';
import { MarketDataProvider } from './src/context/MarketDataContext';
import { I18nProvider, useT } from './src/i18n/I18nContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { HomeScreen } from './src/screens/HomeScreen';
import { DividendsScreen } from './src/screens/DividendsScreen';
import { StatsScreen } from './src/screens/StatsScreen';
import { CalculatorScreen } from './src/screens/CalculatorScreen';

installDefaultFont();

const Tab = createBottomTabNavigator();

const iconFor = (name: string): keyof typeof Ionicons.glyphMap => {
  switch (name) {
    case 'Home':
      return 'briefcase-outline';
    case 'Dividends':
      return 'cash-outline';
    case 'Stats':
      return 'stats-chart-outline';
    case 'Calculator':
      return 'calculator-outline';
    default:
      return 'ellipse-outline';
  }
};

const Tabs: React.FC = () => {
  const { t } = useT();
  const { colors, mode } = useTheme();
  return (
    <NavigationContainer
      theme={{
        dark: mode === 'dark',
        colors: {
          primary: colors.primary,
          background: colors.bg,
          card: colors.card,
          text: colors.text,
          border: colors.border,
          notification: colors.primary,
        },
        fonts: {
          regular: { fontFamily: FONT_FAMILY, fontWeight: '400' },
          medium: { fontFamily: FONT_FAMILY, fontWeight: '500' },
          bold: { fontFamily: FONT_FAMILY, fontWeight: '700' },
          heavy: { fontFamily: FONT_FAMILY, fontWeight: '900' },
        } as any,
      }}
    >
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textFaint,
          tabBarStyle: {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
            height: 64,
            paddingTop: 6,
            paddingBottom: 8,
          },
          tabBarLabelStyle: {
            fontFamily: FONT_FAMILY,
            fontSize: 11,
            fontWeight: '600',
            letterSpacing: 0.3,
          },
          tabBarIcon: ({ color, size }) => (
            <Ionicons name={iconFor(route.name)} size={size - 2} color={color} />
          ),
        })}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{ tabBarLabel: t.tabs.home }}
        />
        <Tab.Screen
          name="Dividends"
          component={DividendsScreen}
          options={{ tabBarLabel: t.tabs.dividends }}
        />
        <Tab.Screen
          name="Stats"
          component={StatsScreen}
          options={{ tabBarLabel: t.tabs.stats }}
        />
        <Tab.Screen
          name="Calculator"
          component={CalculatorScreen}
          options={{ tabBarLabel: t.tabs.calculator }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <MarketDataProvider>
        <PortfolioProvider>
          <I18nProvider>
            <Tabs />
            <StatusBar style="auto" />
          </I18nProvider>
        </PortfolioProvider>
      </MarketDataProvider>
    </ThemeProvider>
  );
}
