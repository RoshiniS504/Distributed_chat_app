import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Login from '../screens/Login';
import Register from '../screens/Register';
import Splash from '../screens/Splash';
import ChatList from '../screens/ChatList';
import ChatRoom from '../screens/ChatRoom';
import Search from '../screens/Search';
import CreateGroup from '../screens/CreateGroup';
import { ChatState } from '../context/ChatProvider';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const { user } = ChatState();

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: '#F9FAFB' }
        }}
      >
        {!user ? (
          <>
            <Stack.Screen
              name="Splash"
              component={Splash}
              options={{ animation: 'fade' }}
            />
            <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="Register" component={Register} />
          </>
        ) : (
          <>
            <Stack.Screen name="Main" component={ChatList} />
            <Stack.Screen name="ChatRoom" component={ChatRoom} />
            <Stack.Screen name="Search" component={Search} />
            <Stack.Screen name="CreateGroup" component={CreateGroup} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
