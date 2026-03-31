import React, {createContext, useState, useEffect} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api/client';

export const AuthContext = createContext();

export function AuthProvider({children}){
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(()=>{
    (async ()=>{
      const t = await AsyncStorage.getItem('token');
      if(t){
        setToken(t);
        api.setToken(t);
        // fetch user
        try{const res = await api.get('/users/me/'); setUser(res.data);}catch(e){console.warn(e)}
      }
    })();
  },[]);

  const login = async ({access})=>{
    setToken(access);
    api.setToken(access);
    await AsyncStorage.setItem('token', access);
    const res = await api.get('/users/me/');
    setUser(res.data);
  };

  const logout = async ()=>{
    setToken(null); setUser(null); api.setToken(null); await AsyncStorage.removeItem('token');
  };

  const refreshMe = async ()=>{
    if(!token) return;
    try{ const res = await api.get('/users/me/'); setUser(res.data);}catch(e){ console.warn(e); }
  };

  return <AuthContext.Provider value={{token, user, login, logout, refreshMe, setUser}}>{children}</AuthContext.Provider>
}
