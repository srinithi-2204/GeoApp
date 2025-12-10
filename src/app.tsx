import React, {useEffect, useState} from 'react';
import {StyleSheet, View, Text, ActivityIndicator} from 'react-native';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Provider} from 'react-redux';
import {GestureHandlerRootView} from 'react-native-gesture-handler';

import {store} from '@state/store';
import {usePermissions} from '@core/hooks';
import {RideZone} from '@screens/RideZone';
import {RoadbookList, RoadbookDetails} from '@screens/Roadbook';
import RoadbookService from '@domain/services/RoadbookService';
import {Roadbook} from '@data/models';

type RootStackParamList = {
  Main: undefined;
  RoadbookDetails: {roadbook: Roadbook};
};

type MainTabParamList = {
  Ride: undefined;
  Roadbooks: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const RideScreen = () => {
  return <RideZone rideName="My Ride" leaderId="user-1" />;
};

const RoadbooksScreen = ({navigation}: {navigation: any}) => {
  const [roadbooks, setRoadbooks] = useState<Roadbook[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadRoadbooks();
  }, []);

  const loadRoadbooks = () => {
    const allRoadbooks = RoadbookService.getAllRoadbooks();
    setRoadbooks(allRoadbooks.sort((a, b) => b.createdAt - a.createdAt));
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadRoadbooks();
    setIsRefreshing(false);
  };

  const handleRoadbookPress = (roadbook: Roadbook) => {
    navigation.navigate('RoadbookDetails', {roadbook});
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Roadbooks</Text>
      </View>
      <RoadbookList
        roadbooks={roadbooks}
        onRoadbookPress={handleRoadbookPress}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      />
    </SafeAreaView>
  );
};

const RoadbookDetailsScreen = ({route, navigation}: {route: any; navigation: any}) => {
  const {roadbook} = route.params;

  return (
    <RoadbookDetails
      roadbook={roadbook}
      onBack={() => navigation.goBack()}
      onExport={(format, content) => {
        console.log(`Exported ${format}:`, content.substring(0, 100));
      }}
    />
  );
};

const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#4CAF50',
        tabBarInactiveTintColor: '#9E9E9E',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#F0F0F0',
        },
      }}>
      <Tab.Screen
        name="Ride"
        component={RideScreen}
        options={{
          tabBarLabel: 'Ride',
        }}
      />
      <Tab.Screen
        name="Roadbooks"
        component={RoadbooksScreen}
        options={{
          tabBarLabel: 'Roadbooks',
        }}
      />
    </Tab.Navigator>
  );
};

const PermissionScreen = ({onRequestPermissions}: {onRequestPermissions: () => void}) => {
  return (
    <View style={styles.permissionScreen}>
      <Text style={styles.permissionTitle}>Location Permission Required</Text>
      <Text style={styles.permissionText}>
        GeoApp needs access to your location to track your rides, even when the
        app is in the background.
      </Text>
      <View style={styles.permissionButton}>
        <Text style={styles.permissionButtonText} onPress={onRequestPermissions}>
          Grant Permission
        </Text>
      </View>
    </View>
  );
};

const AppContent = () => {
  const {hasAllPermissions, isChecking, requestPermissions} = usePermissions();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const init = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setIsReady(true);
    };
    init();
  }, []);

  if (!isReady || isChecking) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!hasAllPermissions) {
    return <PermissionScreen onRequestPermissions={requestPermissions} />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{headerShown: false}}>
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen
          name="RoadbookDetails"
          component={RoadbookDetailsScreen}
          options={{
            presentation: 'modal',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const App = () => {
  return (
    <GestureHandlerRootView style={styles.container}>
      <Provider store={store}>
        <SafeAreaProvider>
          <AppContent />
        </SafeAreaProvider>
      </Provider>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  screen: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    paddingTop: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  permissionScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    padding: 32,
  },
  permissionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 16,
  },
  permissionText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  permissionButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  permissionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default App;
