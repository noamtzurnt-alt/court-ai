import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';

const Tab = createBottomTabNavigator();

function HomeScreen() { return <Text>Home</Text>; }
function PlanScreen() { return <Text>Plan</Text>; }
function LibraryScreen() { return <Text>Library</Text>; }
function ProgressScreen() { return <Text>Progress</Text>; }
function ProfileScreen() { return <Text>Profile</Text>; }

export default function Tabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: true }}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Home' }} />
      <Tab.Screen name="Plan" component={PlanScreen} />
      <Tab.Screen name="Library" component={LibraryScreen} />
      <Tab.Screen name="Progress" component={ProgressScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
} 