// Hersvin

import React, { createContext, useReducer } from 'react';
import { Platform } from 'react-native';
import { useSafeAreaInsets, EdgeInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';

import { ValuesHome } from 'src/constants/Values';
import { useFetch } from 'src/hooks/useFetch';
import { ParamsTabNav, StateHome, TypeHandle, TypeNavStack } from 'src/types/Types';

type TypeContext = {
  insets: EdgeInsets;
  platform: string;
  params: ParamsTabNav | undefined;
  state: StateHome;
  setState: React.Dispatch<Partial<StateHome>>;
  handle: TypeHandle;
  setHandle: React.Dispatch<Partial<TypeHandle>>;

  onHandleEffectI: () => void;
  onHandleEffectII: () => void;
};

export const Context = createContext<TypeContext>({
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
  platform: '',
  params: undefined,
  state: ValuesHome.State,
  setState: () => {},
  handle: ValuesHome.Handle,
  setHandle: () => {},

  onHandleEffectI: () => {},
  onHandleEffectII: () => {},
});

export const CtxHome = ({ children }: { children: React.ReactNode }) => {
  const navigation: TypeNavStack['navigation'] = useNavigation();
  const insets: EdgeInsets = useSafeAreaInsets();
  const platform: string = Platform.OS;
  const params = useRoute().params as ParamsTabNav;

  const [state, setState] = useReducer(
    (state: StateHome, newState: Partial<StateHome>) => ({ ...state, ...newState }),
    ValuesHome.State,
  );

  const [handle, setHandle] = useReducer(
    (state: TypeHandle, newState: Partial<TypeHandle>) => ({ ...state, ...newState }),
    ValuesHome.Handle,
  );

  const onHandleEffectI = async () => {
    setHandle({ isLoading: false });
  };

  const onHandleEffectII = async () => {
    await useFetch.TimeOff(navigation, setState, handle, setHandle);
  };

  return (
    <Context.Provider
      value={{
        insets,
        platform,
        params,
        state,
        setState,
        handle,
        setHandle,

        onHandleEffectI,
        onHandleEffectII,
      }}
    >
      {children}
    </Context.Provider>
  );
};
